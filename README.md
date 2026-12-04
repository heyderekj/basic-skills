# Basic skills

Small skills that make your AI stop and ask before it does something with real consequences.

| Skill | Your AI asks before it… |
| --- | --- |
| [ask-before-spending](skills/ask-before-spending/SKILL.md) | buys something or adds a cost that keeps running |
| [ask-before-sending](skills/ask-before-sending/SKILL.md) | sends a message someone else will read |
| [ask-before-deleting](skills/ask-before-deleting/SKILL.md) | deletes or overwrites anything it didn't make |
| [ask-before-publishing](skills/ask-before-publishing/SKILL.md) | deploys, publishes or makes anything public |

## How they ask

Each ask explains itself: what the agent wants to do, what it touches, how to undo it, and two to four options with the one it would pick and why. Where your agent has a built-in question tool (`AskUserQuestion` in Claude Code, `request_user_input` in Codex, `AskQuestion` in Cursor, `ask_user` in Gemini CLI), the skills use it, so you answer with a button. In plan mode, the step goes in the plan, marked as needing your yes.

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
