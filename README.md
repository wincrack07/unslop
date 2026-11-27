<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img alt="unslop: turns vibecoded, AI-looking UI into a designed interface. A fork of unslop by @heydamir." src="assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://skills.sh"><img alt="Agent skill" src="https://img.shields.io/badge/agent%20skill-UI%20design-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
  <img alt="Works with Claude Code, Codex, Antigravity and T3 Code" src="https://img.shields.io/badge/works%20with-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Antigravity%20%C2%B7%20T3%20Code-dce7f5?style=flat-square&labelColor=2b1b0f">
  <a href="https://github.com/heydamir/unslop"><img alt="Fork of heydamir/unslop" src="https://img.shields.io/badge/fork%20of-heydamir%2Funslop-fdfcfa?style=flat-square&labelColor=2b1b0f"></a>
  <a href="LICENSE"><img alt="CC BY 4.0 license" src="https://img.shields.io/badge/license-CC%20BY%204.0-f1b82d?style=flat-square&labelColor=2b1b0f"></a>
</p>

<p align="center">
  <b>It finds the slop first, sets a direction from your product, and fixes the screen pass by pass, like a designer doing a redline review.</b>
</p>

```bash
npx skills add wincrack07/unslop
```

Then, in Claude Code, Codex, Antigravity or a [T3 Code](https://github.com/pingdotgg/t3code) thread: **"unslop this dashboard"**, or `/unslop`.

> unslop was created by **Damir Sokolovsky** ([@heydamir](https://x.com/heydamir)), who started the [Unslopping series](https://x.com/heydamir/status/2115063463063998736) on X. This is a fork of [heydamir/unslop](https://github.com/heydamir/unslop), kept by [Julio Saldaña](https://juliosaldana.com). The method, the nine passes, the story video and the screens shown here are Damir's. The fork adds rules for screens the original does not cover, listed below under **What this fork adds**.

---

## ✦ See it

![A vibecoded dashboard unslopping itself, frame by frame](skills/unslop/references/refs/story-dashboard-frames.webp)

<p align="center"><sub>Eight frames from Damir's story video: a vibecoded dashboard unslopping itself in about 10 seconds.</sub></p>

<table>
<tr>
<td width="50%"><img src="skills/unslop/references/refs/unslop-dashboard-after.webp" alt="A finance dashboard after unslopping: quiet graphite chrome, two rendered payment cards and a revenue chart drawn as soft colored curves"></td>
<td width="50%"><img src="skills/unslop/references/refs/unslop-hero-after.webp" alt="An invoicing hero after unslopping: a paper plane drawn in digits and currency signs, with the product rising from below"></td>
</tr>
<tr>
<td><sub><b>A dashboard, after.</b> Quiet chrome, and all the color in two moments: a real looking object and a chart where every color means a series.</sub></td>
<td><sub><b>A hero, after.</b> The visual is made of the product's own material, money, and the text sits on calm sky.</sub></td>
</tr>
</table>

<p align="center"><sub>Finished screens by Damir Sokolovsky, from the skill's <a href="skills/unslop/references/refs.md">references</a>.</sub></p>

## ✦ What it does

unslop turns vibecoded, AI-looking UI into a designed interface with its own character. It works in whatever your screen is built with, on dashboards, apps and landing pages, and even on a live site when all you have is a link.

|   |   |
|---|---|
| **Audit** | Lists every sign of slop with where it lives: purple gradients, glows, emoji labels, shouty copy, uneven spacing. |
| **Direction** | Character, world, the one or two moments that carry the color, and a signature detail, all taken from your product. It shows this and waits before it edits anything, so you can steer it early. |
| **Passes** | Spacing, color, icons, copy, type, layout, details, visuals and motion, in that order. |
| **Knows when to stop** | If the screen is already good, it tells you so and suggests a few small refinements instead of redesigning it. |
| **Visuals** | Shows your product instead of a glossy blob. When a hero needs a scene or an object, it can generate one through an image service like fal, Replicate, OpenAI images or Higgsfield. It shows the prompt and asks before every paid generation. Dashboards and apps rarely need one. |
| **Story video** | A square video under 10 seconds of your screen unslopping itself, ready to post. It needs Playwright and ffmpeg. |

## ✦ How a run flows

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#fdfcfa','primaryTextColor':'#2b1b0f','primaryBorderColor':'#2b1b0f','lineColor':'#6f6259','edgeLabelBackground':'#fdfcfa','fontFamily':'Figtree, ui-sans-serif, system-ui, sans-serif','fontSize':'16px'}}}%%
flowchart TB
  subgraph before [" "]
    direction LR
    A([1 · Look<br/>render the screen]) --> B([2 · Audit<br/>every sign, with where]) --> C([3 · Decide<br/>heavy · light · none]) --> D{{4 · Direction<br/>show it and wait}}
  end
  subgraph after [" "]
    direction LR
    E([5 · Nine passes<br/>one layer at a time]) --> F([6 · Check<br/>checklist · render again]) --> G([7 · Report<br/>what changed, pass by pass])
    F -. when asked .-> H([8 · Story video<br/>the screen unslopping itself])
  end
  before --> after

  classDef base fill:#fdfcfa,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef lead fill:#f1b82d,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  classDef sky fill:#dce7f5,stroke:#2b1b0f,stroke-width:2px,color:#2b1b0f;
  class A,B,C,E,F,G base;
  class D lead;
  class H sky;
  style before fill:none,stroke:none;
  style after fill:none,stroke:none;
```

## ✦ The nine passes

| # | Pass | What it does |
|---|---|---|
| 1 | **Spacing** | Everything on a 4px grid. Same thing, same size, and space that shows grouping. |
| 2 | **Color** | One tinted neutral ramp, three text roles and one accent used rarely. No hue gradients, glows or color blobs. |
| 3 | **Icons** | Emoji become line icons from one set, at one size and stroke. |
| 4 | **Copy** | Says what the product does, in plain words. No exclamation marks, greetings, hype or unchecked claims. |
| 5 | **Type** | A family chosen for the character, a few sizes, weights 400 to 600, sentence case. |
| 6 | **Layout** | Keeps the sections and their order, and composes the first screen as a whole. |
| 7 | **Details** | Nested radius, quiet counts, charts with a hierarchy, real hover and focus states. |
| 8 | **Visuals** | Decorative filler goes. The product itself, or one true scene, takes its place. |
| 9 | **Motion** | Only motion that explains something, with one easing curve. |

Spacing comes first because everything else reads differently once the rhythm is right. Visuals and motion come last because they should fit a screen that already works without them.

## ✦ What this fork adds

Six references the skill reads only when they apply, plus a few lines in the skill that point to them.

| Reference | Read when | What it brings |
|---|---|---|
| [**One screen of a bigger product**](skills/unslop/references/existing-product.md) | The rest of the product is not being redesigned, the project has a design system, or each customer brings their own brand | Follows the product's own system instead of inventing a direction. Keeps styles inside the screen, leaves embedded previews alone, holds for any customer color, and turns text written for developers into words people use. |
| [**Spanish**](skills/unslop/references/spanish.md) | The interface text is in Spanish | Sentence case, accents and `¿`, one way of addressing the reader, translated copy rewritten, numbers and dates from the country's locale, and the same keys in every language file. |
| [**Beyond React and Tailwind**](skills/unslop/references/stacks.md) | Flutter, SwiftUI, Compose, or server templates on a CSS framework | What the signs look like and how each pass translates there, and how to check the result, golden tests included. |
| [**Touch screens**](skills/unslop/references/touch.md) | Phones, tablets, counters and kiosks | Sizes for each device, nothing hidden behind hover, reach on tall screens, contrast under bright light, and density chosen by who touches it. |
| [**Repositories and agents**](skills/unslop/references/agents.md) | The screen lives in a repository, or another agent is involved, as in T3 Code | The repository's rules first and its own checks after. Screenshots through the browser the session already has. What to do when nobody can approve the direction, and how to hand a run to another agent. |
| [**Consistency across screens**](skills/unslop/references/consistency.md) | You ask whether the screens of a product match, or a run touched more than one | A second job that runs no passes. It measures every screen in the browser, lists each difference with its numbers, like a sidebar of 240 against 256 or a button of 36 against 40, says which value should win, and stops for you to pick. |

It also honors the system's reduced motion setting in the Motion pass, and adds a Spanish example to try it on.

### Consistency check

A product built one prompt at a time has one button per prompt. Each screen can look fine alone and the product still reads as several. People feel a title that is 24 on one screen and 28 on the next without being able to name it, and a screenshot will not show a difference of 2px, so the check measures the rendered page.

```text
/unslop audit the inconsistencies between the customers and products screens
/unslop audita las inconsistencias entre clientes, productos y pedidos
```

Two scripts do the measuring. `measure.js` runs in the page, through the browser the session already has, and returns the position, size, padding, radius, colors and type of the shell, the title and every control. `compare.mjs` reads one result per screen and prints the report. It needs only Node:

```bash
node skills/unslop/scripts/measure.mjs examples/consistency/clientes.html clientes.json --name Clientes
node skills/unslop/scripts/measure.mjs examples/consistency/productos.html productos.json --name Productos
node skills/unslop/scripts/compare.mjs clientes.json productos.json
```

Part of what it prints for those two:

```text
| Part    | Property  | Clientes | Productos | Difference |
| sidebar | width     | 240      | 256       | 16         |
| title   | font size | 24       | 28        | 4          |

| Kind           | Property | Clientes | Productos | Difference |
| button, filled | height   | 36 ×2    | 40 ×3     | 4          |
| input          | height   | 36 ×1    | 38 ×1     | 2, subtle  |
| row            | height   | 44 ×3    | 52 ×3     | 8          |
```

The report also lists one element that changed between screens, like an Export button that is outlined on one and filled on the other, a kind with two values inside one screen, and the words on the buttons side by side, where `Guardar` sits next to `Salvar`. The agent then finds each cause in the code and proposes the value that should win. Nothing is changed until you choose.

## ✦ Use

In Claude Code, type `/unslop` with what you want, or `/unslop:unslop` if another skill already has that name. In Codex, type `$unslop` the same way. Or just ask in your own words and the agent picks the skill up by itself.

```text
/unslop this dashboard
/unslop the hero of https://example.com
/unslop my landing page and make the story video so I can post it
/unslop la pantalla de usuarios, sin cambiar el look del panel
/unslop audita las inconsistencias entre clientes y productos
```

Try it on the vibecoded screens in [examples](examples). `panel-es.html` is a Spanish one, for the rules this fork adds, and the two screens in `consistency` differ from each other on purpose.

## ✦ Install

<table>
<tr><td><b>skills CLI</b></td><td>

```bash
npx skills add wincrack07/unslop
```

</td></tr>
<tr><td><b>Claude Code plugin</b></td><td>

```bash
claude plugin install unslop --marketplace wincrack07/unslop
```

</td></tr>
<tr><td><b>Codex</b></td><td>

```text
$skill-installer install https://github.com/wincrack07/unslop/tree/main/skills/unslop
```

</td></tr>
<tr><td><b>Manual</b></td><td>

Copy the `skills/unslop` folder into your agent's skills directory: `~/.claude/skills/`, `~/.agents/skills/` for Codex, or `~/.gemini/config/skills/` for Google Antigravity. For a single project, into its `.claude/skills/` or `.agents/skills/`.

</td></tr>
</table>

T3 Code needs no separate install: the agent of each thread uses the skill, so it is enough to have it on that provider.

<details>
<summary><b>More on the Claude Code plugin</b></summary>

On an older Claude Code without `--marketplace`, the same in two steps:

```bash
claude plugin marketplace add wincrack07/unslop
claude plugin install unslop@wincrack07
```

To get it in a single project only, run the install from that project's root folder, the one you start Claude Code in, and add `--scope local`. To turn it on for everyone who works in the project, add `--scope project` instead and commit `.claude/settings.json`. Each teammate then runs this once in their own copy of the project:

```bash
claude plugin marketplace add wincrack07/unslop
claude plugin install unslop@wincrack07 --scope project
```

Then start a new Claude Code session, or run `/reload-plugins` in one that is already open.

To update, run `claude plugin update unslop@wincrack07`, or turn on auto-update for the wincrack07 marketplace under Marketplaces in `/plugin`.

If you copied unslop into `~/.claude/skills/` or a project's `.claude/skills/` before, delete that copy, or `/unslop` keeps running it instead of the plugin. The same goes for the original plugin from `heydamir/unslop`: keep one of the two.

</details>

<details>
<summary><b>Requirements</b></summary>

- An agent that runs skills: Claude Code, Codex, Google Antigravity, or any of them inside T3 Code.
- To snapshot a live site or create a story video, Playwright and its Chromium browser, installed from the project directory where you run the skill:

  ```bash
  npm install -D playwright
  npx playwright install chromium
  ```

- Story videos also require ffmpeg installed and available on your PATH.
- To take a screenshot of a project you can run, none of that is needed: the skill uses the browser the session already has.
- The consistency check needs only Node, because it measures through that same browser. `measure.mjs` is there for when you would rather use Playwright.

</details>

<details>
<summary><b>Files</b></summary>

```text
skills/unslop/
├── SKILL.md                    the run, the direction, the nine passes and the checklist
├── scripts/                    snapshot of a live site, the story video, and measure and compare for the consistency check
└── references/
    ├── signs.md                every sign of slop, with its fix
    ├── tokens.md               starting values for each pass
    ├── visuals.md              choosing, prompting and placing a visual
    ├── effects.md              code treatments over an image
    ├── refs.md                 finished screens to learn from
    ├── rtl.md                  Arabic, Persian, Urdu and Hebrew
    ├── existing-product.md     fork: one screen of a bigger product
    ├── spanish.md              fork: Spanish
    ├── stacks.md               fork: Flutter, SwiftUI, Compose, server templates
    ├── touch.md                fork: phones, counters and kiosks
    ├── agents.md               fork: repositories, agents and T3 Code
    └── consistency.md          fork: differences between the screens of one product
examples/                       vibecoded screens to try it on
```

</details>

## ✦ Hire the unslopper

Would rather have a designer do it? Damir unslops one key screen in 3 days, built in your stack, at [heydamir.design/unslop](https://heydamir.design/unslop).

## ✦ License

[CC BY 4.0](LICENSE). Use it, change it and share it, including commercially, as long as you credit Damir Sokolovsky ([@heydamir](https://x.com/heydamir)) and link back to [his repository](https://github.com/heydamir/unslop). The files this fork adds say so at the bottom, and carry the same license.

---

<p align="center">
  <a href="https://juliosaldana.com"><img src="assets/made-by.png" width="56" alt="Julio Saldaña logo"></a><br>
  <sub>unslop by <a href="https://x.com/heydamir"><b>Damir Sokolovsky</b></a> · fork kept by <a href="https://juliosaldana.com"><b>Julio Saldaña</b></a> · <a href="LICENSE">CC BY 4.0</a></sub>
</p>
