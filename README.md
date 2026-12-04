# Basic skills

Small skills that make your AI stop and ask before it does something with real consequences.

| Skill | Your AI asks before it… |
| --- | --- |
| [ask-before-spending](skills/ask-before-spending/SKILL.md) | buys something or adds a cost that keeps running |
| [ask-before-sending](skills/ask-before-sending/SKILL.md) | sends a message someone else will read |
| [ask-before-deleting](skills/ask-before-deleting/SKILL.md) | deletes or overwrites anything it didn't make |
| [ask-before-publishing](skills/ask-before-publishing/SKILL.md) | deploys, publishes or makes anything public |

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

> Before you spend money, send anything someone else will read, delete or overwrite anything you didn't create, or deploy or publish anything, stop, show me exactly what will happen, and wait for my yes. Follow the ask-before-* skills.

## Visual checks

For the moment to *look*, before a page, screen or email ships, there's [ReviseMy](https://revisemy.com).

## License

MIT. See [LICENSE](LICENSE).
