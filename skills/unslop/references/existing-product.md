# One screen of a bigger product

Rules for a screen that is one part of a product that already exists: a settings page inside an admin panel, a new section of a dashboard, one flow of an app. Read this before the passes when the rest of the product is not being redesigned with it. Where a rule here differs from the passes in the skill, this one wins.

Two sections apply to any screen, standalone ones included: "Text that was written for developers" and "Settings, forms and tables". The rest is only for a screen inside a product.

The skill says a screen should end up as one only this product could have. Here the product already decided who it is. A section that looks better than its neighbours and unlike them is a new kind of slop, so the job is to make the screen the best version of the product it lives in.

## Find the product's own rules

- Look for a design system before anything else: a `docs/design-system` folder, a `DESIGN_SYSTEM.md`, a tokens file in CSS, JSON or code, a component library, and the UI rules in `AGENTS.md` or `CLAUDE.md`.
- When it exists, it is the direction. Its accent, its spacing, its radii and its bans, like no gradients or no uppercase labels, replace the tokens of this skill wherever they differ.
- The audit gets a second list: every place where the screen breaks its own system, like a color typed by hand next to a token that holds the same value, or an icon from another set. Those are the first fixes.
- A rule of the system that you think is wrong still holds. Say so in the report.
- With no written system, the neighbouring screens are the system. Measure the closest one and this one, as [consistency.md](consistency.md) describes, and take the neighbour's values.

## Inherit the direction

- Do not invent a direction. Write the five lines from what the product already is: its palette, its type, its icon set, its tone of voice. The world and the signature are whatever the rest of the product uses, even if you would have chosen differently.
- Keep the family, the accent and the icon set of the product. A screen in another font, or with lucide icons inside a Font Awesome product, reads as bolted on.
- No dark theme, second accent or new component style that the product does not have. Those are suggestions for the report.
- This is polish mode by default. Fix what the audit finds, and write bigger ideas in the report as suggestions.
- When the user did ask for a new look, say in the direction which shared parts it would have to change, and wait for the answer.

## Stay inside the screen

- Change only this screen's own files. A shared stylesheet, layout, component or theme changes every other screen, so leave it alone and list in the report what you would change there.
- Scope new styles to the screen, with its root class or a prefix on its variables, like `--settings-border`. Never restyle a bare tag or a framework class, like `.btn` or `.card`, from this screen's file.
- Near identical values in this screen's styles become variables that point at the product's tokens when it has them. Do not start a second token system beside the first.
- Legacy frameworks stay. Work with Bootstrap, jQuery or an old grid as they are, override from the screen's scope, and do not load a second framework to fix one page.
- A shared component that looks wrong here is used here as it is. Report it.

## A screen inside the screen

- A preview of something else is content, not chrome. A simulated phone or kiosk, an email or receipt preview, a theme the customer designed, a rendered template. It imitates the real thing, so every pass skips it.
- The frame around the preview follows the passes and stays quiet, because the preview is this screen's moment.
- Colors and logos that a customer chose are data. Do not fix them.

## A brand that changes per customer

Rules for a white label product, where each business brings its own logo, colors and sometimes its font.

- The chrome is neutral and works without any brand. The customer's color arrives as the accent and goes where the accent goes, nowhere else.
- Never type in the color of the demo customer. It comes from the theme at run time.
- Text on the accent is chosen by contrast, dark or light, for whatever color arrives. Soft tints of the accent are derived from it the same way for every customer.
- Check the screen with a very light color, a very dark one and a loud one, like yellow, navy and red.
- A logo may be wide, square, dark or light. Give it a fixed box and a surface it survives on, and never stretch or recolor it.
- A customer's font may lack weights or glyphs. Name the fallback, and keep figures in the interface family.
- Differences between customers come from configuration, never from a copy of the screen.
- Run the project's contrast check, if it has one, after any change to how color is derived.

## Text that was written for developers

- Internal names do not reach the person using the screen. Keys like `checkout.tax_mode`, values like `ORDER_TYPE_2`, words like `uid`, `JSON`, `payload`, `null` or `true` shown as a value, and raw error codes, become the words that person would use: `Order types`, `Yes`, `The code is created for you`.
- If support staff do need the internal name, show it only to their role, and as quiet meta next to the plain label.
- An option is named by what it does for the person, not by its value in the code. `layout_3` becomes `Tabs on top`.
- An error says what happened and what to do next, in one or two plain sentences. No stack trace, no code alone.
- Text in a language other than the screen's, like an English label left in a Spanish page, is a sign. So is a string that only exists in one of the product's languages.

## Settings, forms and tables

Most screens of this kind are forms. The passes apply, with these additions.

- A label sits above its control and its help sits right under the label, closer to it than to anything else, like 4 below the label and 8 above the control.
- Do not add help text, a tagline or a second label to explain a control. Rename the control. Help that is already there stays only when it says something the label cannot.
- Every control in one row or toolbar has the same height.
- A long settings page is split into named groups with one way of moving between them, a list on the side or tabs on top, not both.
- Counts and badges next to a primary action are quiet text. Nothing competes with `Save`.
- A changed setting shows that it changed, and the screen says what will be saved before it saves.
- A destructive action is named by what it destroys, sits apart from the safe ones and asks first.
- A table keeps one row height, numbers aligned to the end of their column, and actions in the same place on every row.

## Check before handing back

- Open two other screens of the product next to this one. The same button, the same input and the same title should look the same.
- The screen works at the widths the product supports, with its longest strings and in each of its languages.
- Roles that see a different version of the screen were each checked.
- The report lists what was left alone on purpose: the embedded preview, shared styles, anything that needs a decision.

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
