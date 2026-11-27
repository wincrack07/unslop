# Consistency across screens

How to check that the screens of one product match each other. Read this when the user asks to audit inconsistencies between screens, when two screens "feel different" and nobody can say why, or as the last check of a run that touched more than one screen.

A product built one prompt at a time has one button per prompt. The sidebar is 240 wide on one screen and 256 on the next, the page title is 24 here and 28 there, and "Save" is called three things. Each screen can pass the nine passes alone and the product still reads as several.

This is a different job from unslopping. It sets no direction and runs no passes. It measures, lists the differences with their numbers, says which value should win, and stops. Fixes come after the user picks.

## Choose the screens

- Two to six screens per run. With more, take one of each type, and check the rest against those afterwards.
- Compare like with like: a list with a list, a form with a form, a detail page with a detail page. The shell, which is the sidebar, the top bar, the page padding and the page title, is compared across all of them.
- Name a reference screen. It is the one the user says is right, or else the one the product's design system describes, or else the most finished one, which is usually the one with fewer mixed values inside it. Say which you took and why, and ask the user to confirm it in the report.
- A new screen in an existing product is compared with its closest sibling before anything else.

## Same conditions, or the differences are false

Every screen is captured and measured with:

- the same window width, and the height when the shell depends on it. Usually the desktop width the product is used at, and again at 390 when it runs on phones. When nothing says which width that is, use 1440 and say so;
- the same theme, the same zoom, 100%, and the same language;
- the same account and role, so the menus are the same;
- the page scrolled to the top, with no menu, dialog or tooltip open, and nothing hovered;
- the same kind of data. An empty list and a full one are two states, compare each with its like.

Write those conditions at the top of the report.

## Measure, do not eyeball

A screenshot will not tell you 14 from 15, or a row of 36 from a row of 40. People feel those differences without being able to name them, which is why they ask for this. The numbers come from the rendered page.

On the web:

1. Run [scripts/measure.js](../scripts/measure.js) in each screen, with the browser the session already has, and save what it returns as one JSON file per screen. The file is one expression: evaluate its whole text, without the line break at the end. In T3 Code that is `preview_evaluate`, elsewhere the evaluate tool of the browser you have, or the console. It reads the page and changes nothing you can see.
   - Name the screen first, so the report is readable: `window.__unslopMeasure = { name: "Customers" }`.
   - Some tools cut a long result. The same result is kept as text in `window.__unslopMeasured`, so read it in parts with `.slice(0, 60000)`, `.slice(60000, 120000)` and join them.
   - With Playwright installed and a screen that needs no login, `node <skill folder>/scripts/measure.mjs <url or file> customers.json --name Customers --width 1440` does the same and saves a screenshot beside it. Add `--light` or `--dark` to fix the theme. It only measures the page as it loads, with nothing open or hovered.
2. Compare them: `node <skill folder>/scripts/compare.mjs customers.json products.json orders.json`. It needs only Node. Add `--out report.md` to save it.
3. Keep the JSON files and captures in the session's scratch folder, not in the repository.

What it measures: the page, the sidebar, the top bar, the main area and the page title, and then every heading, button, input, checkbox, menu item, tab, table header, row and cell, badge, card, link, paragraph and icon it can find. For each one, its position, size, padding, gap, radius, border, background, text color, font, size, weight and line height.

It finds things by their tags and roles. A product that builds everything out of `div` needs to be told what is what, with a selector per kind. A name the script does not know becomes a kind of its own, compared by its height, padding, gap, radius, background, border and shadow:

```js
window.__unslopMeasure = {
  name: "Customers",
  kinds: { title: ".page-title", card: ".tile", button: ".btn", toolbar: ".toolbar" },
  skip: ".embedded-preview",
};
```

With the command, the same is `--kind card=.tile --skip .embedded-preview`. Use `skip` for an embedded preview and for anything that shows a customer's own content.

Check the first result before trusting it. If it has no title, no sidebar or three buttons on a screen with twenty, add selectors and measure again.

The report has five parts:

- **Shell and page title.** Parts every screen has once. A difference here makes the product jump when you move from one screen to the next.
- **Usual value of each kind.** The most common value on each screen, like the height of a filled button, with how many elements have it.
- **The same element on several screens.** The "Export" button or the "Customers" menu item, matched by its text, when it differs beyond what the kind already showed.
- **Mixed inside one screen.** One kind with two values on one screen, with the odd one named. Also a button beside an input of another height or radius, and a column whose header is aligned one way and its cells the other. Given one file, the script prints only this part.
- **Words on buttons and tabs.** Side by side, to read.

A difference of 1 to 3 is marked subtle, and so is a weight one step apart. A subtle one is usually a mistake, not a decision.

Read the numbers with care:

- The count at the top is lines, not causes. A sidebar 16 wider also moves the content's left edge, its width, and every menu item. That is one difference.
- A usual value with `×1` is one element, not a habit. Check it against the mixed part before calling it the screen's value.
- A distance is what the eye sees, from the edge of one box to the next. The code may hold another number, like a margin of 24 that measures 26 because the title sits centred in a taller row. Report the number in the code and mention the measured one.
- Sizes are rounded to half a pixel, and half a pixel between two sizes is ignored. Stroke widths and letter spacing are compared exactly.

What it cannot see, so you check it yourself: hover, focus and disabled states, menus and dialogs that are closed, other widths, margins between blocks other than the space under a heading, anything drawn on a canvas, the inside of an iframe from another origin, and emoji used as icons. Open the states that matter and measure again, naming each run, like `Customers, dialog open`.

Not on the web, like Flutter, SwiftUI or Compose, there is no page to run it in:

- Read the numbers from the code. For each screen, list the values it passes for padding, height, radius, text style and icon size, and mark which come from the theme and which are typed by hand. Search for the numbers typed by hand, they are where screens drift.
- Capture every screen on the same device and at the same text size, put the captures side by side at 100% and measure the shell in pixels.
- Golden tests, when the project has them, already hold a capture per screen. Use those.
- `compare.mjs` reads any file shaped like the script's result, `{ "name", "viewport": { "w" }, "items": [{ "kind": "button", "region": "main", "text": "Save", "h": 48 }] }`, so values you collected by hand can still be compared by it.

## What to compare

The script covers most of the first five. The rest is reading.

- **Shell.** Sidebar width, top bar height, page padding, the widest the content gets, and where the title sits. Move between two screens and nothing in the shell should shift.
- **Type.** One size, weight and line height for each role: page title, section heading, body, label, table text, caption. One family. One way of writing numbers, money and dates.
- **Controls.** One height for buttons and inputs that sit on one line together, one radius, one padding. A primary button has one color, and a secondary one has one style. Checkboxes and switches have one size.
- **Containers and tables.** Card padding, radius, border and shadow. Row height, cell padding, and how a header is written. Dialog widths.
- **Spacing.** The space under a title, between sections and between a label and its field.
- **Icons.** One set, one size and one stroke per place.
- **Color.** One color per role. The same green for every success, the same red for every error, the same grey for every secondary text. Two close shades of one color, like `#1f5f4a` and `#1e6650`, are one color typed twice.
- **Words.** One action has one name, so not `Guardar` on one screen and `Salvar` on the next, or `Nuevo cliente` beside `Agregar producto`. One thing has one name. The same case, the same way of addressing the reader, the same format for an empty value. The word that wins is the one the product uses most, unless a rule of its language says otherwise. For Spanish text, read [spanish.md](spanish.md) before this part.
- **Patterns.** Where the primary action sits, the order of cancel and confirm, how something is deleted and confirmed, how a table is filtered and sorted, how you go back, where errors appear.
- **States.** Empty, loading and error look like one family, and so do disabled and selected.

## Find where each difference comes from

Before reporting a difference, find it in the code. The cause decides the fix, and it is usually one of these:

- a value typed by hand on one screen, next to a token or a component that already holds the right one;
- a copy of a component, edited after it was copied;
- two components that do one job, like two buttons from two libraries;
- an override of a shared style from inside one screen;
- a screen written before the tokens existed, or by another tool.

Several differences often share one cause. Name that cause once, above the table. The table keeps one row for each thing a person would see as different, with its own numbers, and leaves out what only follows from another row.

## Which value wins

In this order:

1. The product's token or design system, when it has one. A screen that drifted from it goes back.
2. The reference screen.
3. The value most of the product uses. Count in the code, not only in the screens you measured.
4. When that is a tie, the one on the scale in [tokens.md](tokens.md), and the one that meets the sizes in [touch.md](touch.md) on a touch screen.

The reference can be wrong in one spot, like a value that is mixed inside the reference itself. There the next rule in the list decides, and the report says so.

Never a third value that no screen has today. The exception is when no current value is usable, like a target too small to touch. Then say so and propose one.

## Differences that stay

Not every difference is a mistake. These stay, and each one goes into the report as intended, in one line, so nobody reports it again:

- A screen that is dense on purpose, like a table of a thousand rows, next to one made for reading.
- A screen used by touch next to one used with a pointer.
- Login, onboarding and print views, which have no shell.
- A marketing page and the app behind it.
- An embedded preview and a customer's own brand.
- Real variants of one component, like a small and a regular button, when each is used for one purpose everywhere.
- The current item of a menu or a tab.

## Report and stop

Start with the screens, the conditions and the reference. Then one table, the most visible first:

| # | What | Customers | Products | Should be | Where it comes from | How visible |
|---|---|---|---|---|---|---|
| 1 | Sidebar width | 240 | 256 | 240 | `products.css` sets its own width over the layout's | clear |
| 2 | Primary button height | 36 | 40 | 36 | Products uses a second button component | clear |
| 3 | Input height | 36 | 38 | 36 | typed by hand in the filter bar | subtle |

- **clear**: anything in the shell that moves between screens, a size difference of 4 or more, another word for one action, a color you can tell apart at a glance for one role, another place for one action.
- **subtle**: 1 to 3 in a size, a weight one step apart, two shades of one color that only show side by side.
- A row with several changes takes the grade of its most visible one.
- **intended**: listed below the table with the reason.

After the table, add the capture of each screen, one after the other, what could not be measured, and what you did not check. There is no need to join them into one image.

Then stop and ask what to fix: everything, only the clear ones, or a selection. Ask in the same message whatever else is a decision, like the reference screen or which of two words to keep, each with the answer you would choose. When another agent started the run, that report with its questions is the result. There is no direction to hand back.

If the screens are also full of slop, say so. Unslop one of them first, agree on its direction, and make the others match it. Do not make five screens consistent with each other in a look that is about to change.

## Fix

- Fix the cause, in the shared component or token. Delete the copy and use the original. An override added to one screen to match another is a new difference waiting to happen.
- When there is nothing shared, because each screen carries its own styles, set each screen to the winning values and propose the shared file in the report. Creating it is a bigger change, and the user decides it.
- A shared file changes every screen that uses it. List those screens before the change, and look at them after. This is the one case where the rule in [existing-product.md](existing-product.md) about staying inside the screen's own files does not hold, so the user approves it first.
- One change per cause, so each can be undone alone.
- Change only what the report lists. This is not the moment for a new radius nobody asked for.
- Measure again under the same conditions and run the comparison again. The fixed lines are gone from it, and no new ones appeared. Put the numbers from before and after in the final report.
- Run the project's own checks. Screenshot and golden tests will change on the screens you fixed, so say which.

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
