# Beyond React and Tailwind

The passes are written in the words of CSS, but slop looks the same in every toolkit. Read the section for what the screen is built with before the passes, and translate each rule into that toolkit's own terms. The values in [tokens.md](tokens.md) hold everywhere, since a logical pixel in Flutter, a point in SwiftUI and a `dp` in Compose all stand for the same size on the glass.

In every stack, the project's own tokens and components come first. Find the file that holds its colors, spacing and type, and change values there or use them from there. A literal color or size typed into a screen is the first thing to fix.

## Flutter

**What the signs look like**

- A hue gradient is a `LinearGradient` or `RadialGradient` inside a `BoxDecoration`. Gradient text is a `ShaderMask` over a `Text`. A glow is a `BoxShadow` with a colored `color` and a large `blurRadius`. Glass is a `BackdropFilter` under a translucent card.
- Emoji as icons are `Text('🏠')`. Mixed icon sets are Material `Icons.*` next to the project's set.
- Loud type is `FontWeight.w800` or `w900`, a `.toUpperCase()` on a label with wide `letterSpacing`, or negative `letterSpacing` on small text.
- Uneven spacing is `EdgeInsets.only(top: 13)` or `SizedBox(height: 7)`.
- Everything a pill is `StadiumBorder` or `BorderRadius.circular(999)` on every surface.
- Motion for nothing is an `AnimationController` on `repeat()` behind decoration, or `Curves.elasticOut` and `Curves.bounceOut` on plain interface changes.

**How the passes translate**

- **Spacing.** Multiples of 4 through the project's spacing constants. Equal things share one constant, not one number typed twice.
- **Color.** Every color comes from the `ColorScheme` or the project's `ThemeExtension`. No `Colors.*` and no `Color(0xFF…)` inside a widget. A hairline is the text color at 6 to 10% alpha on a `Border`.
- **Icons.** One icon package, one `size`, and the color from `IconTheme` or the text style beside it. Never a text glyph, an emoji or a `CustomPaint` standing in for an icon.
- **Copy.** Strings live in the project's translation files, ARB or JSON, with the same key in every language. Regenerate the localization code if the project generates it, and leave no literal in a widget when the project forbids them.
- **Type.** Styles come from the `TextTheme`, with weights `w400`, `w500` and `w600` at most. Figures get `fontFeatures: [FontFeature.tabularFigures()]`. Line height is the `height` multiplier.
- **Layout.** Use the project's breakpoints. A screen that shows overflow stripes at a supported size is broken, so check the narrowest and the widest. Do not pin heights that clip when the system text size goes up.
- **Details.** Nested radius through `BorderRadius.circular`. Pressed and focused states stay, through `InkWell` or the project's own pressable.
- **Motion.** One curve, `Curves.easeOutQuint`, and the durations from the tokens. Honor `MediaQuery.disableAnimations`.

**Checking**

- Run what the project runs, usually `dart format`, `flutter analyze` and `flutter test`.
- Golden tests fail on purpose after a visual change. Update only the goldens of the screen you changed, look at the new images, and say in the report that you updated them. Never update every golden to get a green run.
- See the screen through the project's own preview or demo entry point, or a simulator. When you cannot run it, widget tests check structure but not looks, so say that the look is unverified.

## SwiftUI and UIKit

- The system's own materials are not slop. A tab bar, a sheet or a toolbar drawn by the system, glass included, stays as the platform draws it. Hand built glass, glow or gradient on content cards is slop.
- Colors come from the asset catalog or semantic colors, like `.primary` and `.secondary`. No literal `Color(red:green:blue:)` in a view.
- SF Symbols are the icon set. Give them the weight and scale of the text beside them, and one rendering mode for the screen.
- Type uses text styles so Dynamic Type works, weights regular to semibold, and `.monospacedDigit()` on figures.
- Spacing and padding are multiples of 4, and tap targets are at least 44 points.
- Motion is `.easeOut` with a short duration. No bouncy `.spring` on plain interface changes, and honor `accessibilityReduceMotion`.
- Strings go in the string catalog or the project's localization files, in every language.
- An app whose text, order and colors arrive from a server or a config file gets fixed there, in the defaults or in the code that draws them, not by hard coding one screen.

## Jetpack Compose

- Colors, type and shapes come from `MaterialTheme` or the project's own theme object. No `Color(0xFF…)` in a composable.
- Sizes are `dp` in multiples of 4. Touch targets keep `minimumInteractiveComponentSize`, which is 48 dp.
- Figures use the `tnum` font feature. One icon set at one size.
- Strings live in resources, in every language.

## Server templates with a CSS framework

A view in PHP, Blade, Twig, ERB or Jinja, usually with Bootstrap, jQuery and an icon font.

- The screen has three places to change: the template, its stylesheet and its script. A script that builds HTML in strings carries class names and text too, so search it before renaming or removing a class.
- Do not rename an `id`, a `name`, a `data-` attribute or a class that a script or a test reads. Add a class for style and leave the hook alone.
- Inline `style` attributes move into the screen's stylesheet.
- Work with the framework's own scale. Bootstrap's spacing classes are already steps of 4, so prefer them to custom margins, and set its variables inside the screen's scope instead of overriding its classes.
- An icon font keeps one style and one size on the screen. Give the icons a fixed width, like `fa-fw`, so labels line up.
- Text comes from the language files. A string typed into the template or built in the script is a sign.
- Run the project's own check command, and its translation check when the copy changed.

## Tailwind with rules, CSS Modules and plain CSS

- Where the linter rejects arbitrary values, like `text-[13px]` or `mt-[13px]`, the fix is a step from the project's scale, never a rule switched off.
- In Tailwind 4 the tokens live in the stylesheet's `@theme` block. Add or change a value there, not in a class name.
- With CSS Modules or plain CSS, every color, size and radius is a custom property from the project's token file.
- A product with no dark theme has no `dark:` classes. Remove the ones a template left behind.
- When the project has a contrast or accessibility script, run it after the Color pass.

## Screens drawn from configuration

- When a renderer builds the screen from JSON, a theme document or an API response, the fix belongs in the renderer or in the default values. Editing one customer's configuration fixes one customer.
- A value a customer chose, like their color or their order of sections, is their content. Report a bad one, do not change it.
- Check the renderer with a sparse configuration, a full one and a strange one.

## One product, several clients

- When the same product has a web app, a mobile app or a kiosk that must match, a change to a shared token goes into the shared source so every client gets it.
- If the tokens are copied by hand between clients, change every copy, or change one and list the others in the report.
- The client the project names as its visual reference decides when two of them disagree.

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
