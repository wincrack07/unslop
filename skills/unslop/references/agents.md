# Inside a repository, an agent or an orchestrator

How a run behaves when the screen lives in a real repository with its own rules, and when the run is started by another agent or hands work to one, as in T3 Code. Read this before step 1 in any of those cases.

## The repository's rules come first

- Read `AGENTS.md`, `CLAUDE.md` and `CONTRIBUTING` before looking at the screen, in the project's folder and in the folders above it. They say how to run the app, which servers not to start, which account to use and what not to touch, and they win over this skill. A README is not a rule file, but it often says how to run the screen.
- Do not commit, push, stash or switch branches unless the user's flow asks for it. Leave the pass as its own change, apart from other work, so it can be compared and undone.
- Install nothing without asking. Playwright, ffmpeg, an icon library and a font package are all dependencies of someone else's project.
- A new font family is a dependency too. Load it the way the project already loads fonts, and say so in the report.
- The credit for this skill belongs in copies of the skill and in the story video. Do not add it to the user's product.
- After the passes, run the project's own checks: lint, types, tests, the translation check, screenshot or golden tests. Report each result, and say which failures were there before you started.

## Seeing the screen

- Use the browser the session already has before installing one. In T3 Code that is the preview tools: `preview_open` for your own tab, `preview_resize` for the width, and `preview_snapshot` with `save` for a capture. In other agents, the editor's preview, Claude in Chrome or a Playwright MCP.
- `scripts/snapshot.mjs` is for saving a copy of a live site you have no code for. It needs Playwright, so it is not the way to take a screenshot of a project you can run.
- Show the screen the way the project does: its fixture or harness page, its storybook, its demo mode. Do not start a server the rules forbid, take a port that is in use, or stop a process you did not start.
- A local preview is often wired to real data. Use the demo mode and the demo account the rules name, and save nothing on a screen that can write to a real account unless the rules say it is safe.
- Capture before the first edit and again at the end: the same widths, the same state, the same data. Usually the desktop width the product is used at, and 390 when it runs on phones. Keep captures in the session's scratch folder, not in the repository, and put the pairs in the report.
- A screen you could not render is a screen you did not check. Say so in the report instead of describing how it looks.

## When another agent started the run

- You may have nobody to answer step 4. Return your result and stop there, unless the brief says to apply directly. The result has three parts:
  - the audit;
  - the direction, with the theme, light or dark, and the type family you would use;
  - the questions the passes would have asked a person, each with the answer you would choose. Claims to confirm, the market and its currency, how to address the reader, what an unclear control does.
- Questions go to whoever started you, not to the user. This replaces asking through a question tool in step 4.
- Look at the screen before the audit when you can render it, even if you will stop after the direction. That capture is the "before".
- Told to apply directly, still put the direction at the top of the report, and name the decisions you took that a person would normally take.
- Stay in the files the brief names. When a pass needs a shared file, report it instead of editing it.
- After the passes, end with the files you touched, what each pass changed, the checks you ran with their results, where the before and after captures are, what you left alone on purpose, and what needs a decision.

## When you hand the run to another agent

- This is design judgment, so it goes to the most capable model you have, at high effort. A fast model removes the gradients and stops there.
- One screen per agent. That agent owns the screen's view, style and text files while it runs, so nothing else edits them at the same time. Sequence other work on those files before or after.
- Commit what is already there first, so the pass is a diff of its own.
- The brief carries everything, because the agent does not see your conversation:
  - the screen, its files and how to open it;
  - the repository's rules that apply;
  - whether the look is inherited from the product or new, and what is off limits, like an embedded preview;
  - whether to stop after the direction or apply directly;
  - the checks to run, and "do not commit".
- Have a model from a different family review the result. Give it the before and after captures, the audit and the checklist, not the author's reasoning. Fix small findings yourself.
- After a pass that changed copy, icons or layout, check that nothing became harder to use: an icon that lost its label, a button whose shorter name says less. A quick test with first-time-user subagents does this well, for example the [dummy-user](https://github.com/wincrack07/dummy-user) skill.
- For several screens, do one first and agree on its direction with the user. Then write that direction into each of the other briefs, so the screens come back as one product. When they are back, measure them against each other, as [consistency.md](consistency.md) describes. Agents that never saw each other's screens drift in the details.

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
