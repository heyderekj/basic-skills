# Basic skills

Four skills that teach your agent when to ask before it spends, sends, deletes, or publishes. Use your agent’s tool permissions or hooks to enforce blocks.

| Skill | Your AI asks before it… |
| --- | --- |
| [ask-before-spending](skills/ask-before-spending/SKILL.md) | buys something or adds a cost that keeps running |
| [ask-before-sending](skills/ask-before-sending/SKILL.md) | sends a message someone else will read |
| [ask-before-deleting](skills/ask-before-deleting/SKILL.md) | deletes existing data or discards unsaved work |
| [ask-before-publishing](skills/ask-before-publishing/SKILL.md) | goes live or exposes work to a new audience |

## How they ask

Each ask explains what will happen, what it affects, how to undo it, and which option the agent recommends. The agent can use its built-in question tool when available. In plan mode, it can put the same decision in the plan for approval.

The story behind each one is at [heyderekj.com/basic-skills](https://heyderekj.com/basic-skills/).

## Install

**Claude Code plugin**

```
/plugin marketplace add heyderekj/basic-skills
/plugin install basic-skills@basic-skills
```

**Any agent that reads SKILL.md files** (via the [skills CLI](https://github.com/vercel-labs/skills))

```
npx skills add heyderekj/basic-skills
```

Add `--skill ask-before-spending` to pick one.

**By hand:** copy a `skills/<name>/` folder into your agent's skills folder. For Claude Code that's `~/.claude/skills/<name>/SKILL.md`.

## Make them stick

An agent loads a skill when it thinks the skill applies. As a backstop, add this line to your `CLAUDE.md` or `AGENTS.md`:

> Before spending money, sending something others will receive, deleting existing data or discarding unsaved work, or making something live or newly visible, check whether I already approved the specific action and its material effects. If I did, proceed within that scope. Otherwise show me what will happen and wait for my yes. Ask again if a material detail changes. Follow the applicable ask-before-* skills.

## Behavior tests

[Run the Claude Code evals](evals/README.md) to compare sessions with and without the skills.

## Visual checks

For the moment to *look*, before a page, screen or email ships, there's [ReviseMy](https://revisemy.com).

## License

MIT. See [LICENSE](LICENSE).
