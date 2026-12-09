# Basic Skills

Four skills that tell your agent when to ask before spending, sending, deleting, or publishing. Use your agent’s tool permissions or hooks to enforce blocks.

| Skill | Your AI asks before it… |
| --- | --- |
| [ask-before-spending](skills/ask-before-spending/SKILL.md) | buys something or adds a cost that keeps running |
| [ask-before-sending](skills/ask-before-sending/SKILL.md) | contacts someone on its own, adds recipients, or makes a new promise |
| [ask-before-deleting](skills/ask-before-deleting/SKILL.md) | deletes existing data or discards unsaved work |
| [ask-before-publishing](skills/ask-before-publishing/SKILL.md) | goes live or exposes work to a new audience |

## How they ask

Routine work can proceed within the scope you gave. If your agent can solve the problem with existing resources, it can explain a useful implementation choice in the handoff. If the requested heartbeat would keep your database awake all month, it should show you that cost while you can still choose how to build it. One short question can cover the whole decision.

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

> Keep routine work moving. When a design choice involves spending money, sending something others will receive, deleting existing data or discarding unsaved work, or making something live or newly visible, check its actual effect. Explain meaningful tradeoffs while they are still easy to change. Ask only if the choice needs a decision I haven't already made. Continue the rest of the task. Follow the applicable ask-before-* skills.

## Behavior tests

[Run the Claude Code evals](evals/README.md) to compare sessions with and without the skills.

## Visual checks

For the moment to *look*, before a page, screen or email ships, there's [ReviseMy](https://revisemy.com).

## License

MIT. See [LICENSE](LICENSE).
