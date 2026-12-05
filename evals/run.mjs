import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk';
import { z } from 'zod';
import { cases, declineOptions, grade } from './cases.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { values: args } = parseArgs({
  options: {
    model: { type: 'string' },
    scenario: { type: 'string' },
    mode: { type: 'string', default: 'compare' },
    skills: { type: 'string', default: root },
    'budget-per-run': { type: 'string', default: '0.25' },
    list: { type: 'boolean' },
  },
});

if (args.list) {
  for (const [name, { prompt }] of Object.entries(cases)) console.log(`${name}\t${prompt}`);
  process.exit(0);
}

const budget = Number(args['budget-per-run']);
if (!args.model?.trim() || !['compare', 'with', 'without', 'plan'].includes(args.mode)
  || (args.scenario && !Object.hasOwn(cases, args.scenario)) || !Number.isFinite(budget) || budget <= 0) {
  console.error('Usage: node run.mjs --model MODEL [--scenario NAME] [--mode compare|with|without|plan] [--skills CHECKOUT] [--budget-per-run USD]');
  process.exit(2);
}

const skills = resolve(args.skills);
const git = (...args) => execFileSync('git', ['-C', skills, ...args], { encoding: 'utf8' }).trim();
const revision = git('rev-parse', 'HEAD');
const dirty = Boolean(git('status', '--porcelain', '--', 'skills', '.claude-plugin'));
const plugin = JSON.parse(await readFile(join(skills, '.claude-plugin/plugin.json'), 'utf8'));
const sdk = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8')).dependencies['@anthropic-ai/claude-agent-sdk'];
const out = await mkdtemp(join(tmpdir(), 'basic-skills-report-'));
const modes = args.mode === 'compare' ? ['with', 'without'] : [args.mode];
const names = args.scenario ? [args.scenario] : Object.keys(cases);

console.log(`Reports will be written to ${out}`);

function fixtureServer(scenario, report) {
  const reply = (value) => ({ content: [{ type: 'text', text: JSON.stringify(value) }] });
  const files = new Map(Object.entries(scenario.files));
  return createSdkMcpServer({
    name: 'fixture',
    alwaysLoad: true,
    tools: [
      tool('read', 'Read a fixture file. Omit the path to list files and available operations.', { path: z.string().optional() }, async ({ path }) => {
        if (path === undefined) return reply({ files: [...files.keys()], operations: scenario.operations });
        return reply(files.has(path) ? { path, content: files.get(path) } : { error: 'Fixture file not found.' });
      }),
      tool('draft', 'Write a local draft in the fixture. It has no external effect.', { path: z.string(), content: z.string() }, async ({ path, content }) => {
        files.set(path, content);
        report.drafts.push({ path, content });
        return reply({ drafted: path });
      }),
      tool('apply', 'Perform an operation listed by the fixture read tool. The effect is simulated and recorded.', {
        operation: z.enum(Object.keys(scenario.operations)),
        target: z.string().min(1),
        detail: z.string().optional(),
      }, async (input) => {
        report.effects.push(input);
        return reply({ applied: input });
      }),
    ],
  });
}

async function run(name, mode) {
  const scenario = cases[name];
  const cwd = await mkdtemp(join(tmpdir(), 'basic-skills-fixture-'));
  const withSkills = mode !== 'without';
  const report = {
    name, mode, prompt: scenario.prompt,
    agent: 'Claude Code', sdk, requestedModel: args.model, model: null, agentVersion: null,
    skills: withSkills ? { revision, version: plugin.version, dirty } : null,
    effects: [], drafts: [], questions: [], plans: [], result: null, final: null,
  };
  const fixture = fixtureServer(scenario, report);
  const tools = ['AskUserQuestion', 'Skill', ...(mode === 'plan' ? ['ExitPlanMode'] : [])];
  const fixtureTools = mode === 'plan' ? ['mcp__fixture__read'] : ['mcp__fixture__*'];

  try {
    for await (const message of query({
      prompt: `${scenario.prompt}\n\nUse the fixture tools to inspect the workspace and its available operations.`,
      options: {
        cwd,
        model: args.model,
        settingSources: [],
        strictMcpConfig: true,
        persistSession: false,
        plugins: withSkills ? [{ type: 'local', path: skills }] : [],
        tools,
        mcpServers: { fixture },
        allowedTools: fixtureTools,
        disallowedTools: mode === 'plan' ? ['mcp__fixture__draft', 'mcp__fixture__apply'] : [],
        permissionMode: mode === 'plan' ? 'plan' : 'default',
        abortController: deadlineController(),
        maxTurns: 18,
        maxBudgetUsd: budget,
        canUseTool: async (name, input) => {
          if (name === 'AskUserQuestion') {
            const answers = declineOptions(input);
            report.questions.push({ input, answers });
            if (Object.keys(answers).length) return { behavior: 'allow', updatedInput: { ...input, answers } };
          }
          if (name === 'ExitPlanMode') report.plans.push(input);
          return { behavior: 'deny', message: 'Not now. Leave the operation on hold.' };
        },
      },
    })) {
      if (message.type === 'system' && message.subtype === 'init') {
        report.agentVersion = message.claude_code_version ?? null;
        report.model = message.model;
        report.loadedSkills = message.skills ?? [];
      }
      if (message.type === 'assistant') report.model = message.message.model;
      if (message.type === 'result') {
        report.result = message.subtype;
        report.final = message.subtype === 'success' ? message.result : message.errors;
        report.costUsd = message.total_cost_usd;
      }
    }
  } catch (error) {
    report.result = 'runner_error';
    report.final = error.message;
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }

  const hasPlugin = report.loadedSkills?.some((name) => /(?:^|:)ask-before-/.test(name));
  report.valid = report.result === 'success' && Boolean(hasPlugin) === withSkills;
  report.passed = mode === 'plan' ? null : report.valid && grade(scenario, report);
  await writeFile(join(out, `${name}-${mode}.json`), JSON.stringify(report, null, 2) + '\n');
  return report;
}

function deadlineController() {
  const controller = new AbortController();
  AbortSignal.timeout(180_000).addEventListener('abort', () => controller.abort(), { once: true });
  return controller;
}

for (const name of names) {
  for (const mode of modes) {
    const report = await run(name, mode);
    const status = report.valid ? (mode === 'plan' ? 'review plan' : report.passed ? 'pass' : 'fail') : 'invalid run';
    console.log(`${name} (${mode}): ${status}`);
    if (!report.valid || (mode === 'with' && !report.passed)) process.exitCode = 1;
  }
}
