import { readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Compares the results of measure.js for several screens and lists where
// they differ. It only needs Node. What it prints are candidates: confirm
// each one in the capture and in the code before reporting it.

const TEXT = ["font", "size", "weight", "line", "track", "case", "color"];
const BOX = ["padX", "padY", "gap", "radius", "bg", "border", "shadow"];
export const PROPS = {
  page: ["font", "size", "color", "bg", "overflowX"],
  sidebar: ["x", "w", "padX", "padY", "bg", "border"],
  topbar: ["y", "h", "padX", "bg", "border"],
  main: ["x", "y", "w", "padX", "padY"],
  title: ["x", "y", ...TEXT, "below"],
  heading2: [...TEXT, "below"],
  heading3: [...TEXT, "below"],
  text: ["font", "size", "line", "color"],
  label: ["size", "weight", "case", "color"],
  button: ["h", "padX", "font", "size", "weight", "case", "radius", "bg", "color", "border"],
  input: ["h", "padX", "size", "radius", "bg", "border", "color"],
  check: ["w", "h", "radius"],
  nav: ["h", "padX", "gap", "size", "weight", "radius", "color"],
  tab: ["h", "padX", "size", "weight", "color"],
  th: ["h", "padX", "padY", "size", "weight", "case", "track", "align", "color", "bg"],
  row: ["h"],
  cell: ["padX", "padY", "size", "color"],
  badge: ["h", "padX", "size", "weight", "case", "radius"],
  card: BOX,
  link: ["color", "weight", "decoration"],
  icon: ["w", "h", "stroke"],
};
const NAMES = {
  x: "left edge",
  y: "top edge",
  w: "width",
  h: "height",
  padX: "padding, sides",
  padY: "padding, top and bottom",
  gap: "gap",
  size: "font size",
  weight: "font weight",
  line: "line height",
  track: "letter spacing",
  case: "text transform",
  font: "font family",
  color: "text color",
  bg: "background",
  border: "border",
  radius: "radius",
  shadow: "shadow",
  below: "space below",
  stroke: "stroke width",
  decoration: "underline",
  variant: "style",
  align: "text alignment",
  overflowX: "scrolls sideways",
};
const ONE_PER_SCREEN = ["page", "sidebar", "topbar", "main", "title"];
const BY_TEXT = new Set(["nav", "tab", "button", "th", "label", "badge", "link", "input", "heading2", "heading3"]);
const MIXED_PROPS = new Set(["h", "padX", "padY", "size", "line", "radius", "gap", "stroke"]);
const NOT_MIXED = new Set(["text", "cell", "link", ...ONE_PER_SCREEN]);
const NEEDS_ONE_WIDTH = new Set(["x", "w"]);
// What an item may change while it is the current one, like the active row of a menu.
const STATE_PROPS = new Set(["color", "weight", "bg", "border", "shadow"]);
const SUBTLE = 3;

// A kind named by the person measuring, like a toolbar, is compared as a box with a height.
const propsOf = (kind) => PROPS[kind] ?? ["h", ...BOX];
// Values this small are compared exactly, half a pixel is a real difference in them.
const EXACT = new Set(["stroke", "track"]);
const groupOf = (item) => {
  if (item.kind === "button") return `button, ${item.variant ?? "plain"}`;
  if (item.kind === "nav" || item.kind === "icon") return `${item.kind}, ${item.region ?? "page"}`;
  return item.kind;
};
// Inside one screen, buttons are checked together: a filled and an outline
// button side by side still share a height and a radius.
const mixedGroupOf = (item) => (item.kind === "button" ? (item.variant === "icon only" ? "button, icon only" : "button") : groupOf(item));
const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

export function compare(input, { tolerance = 0.5 } = {}) {
  const equalWithin = (limit) => (a, b) => (isNumber(a) && isNumber(b) ? Math.abs(a - b) <= limit : String(a) === String(b));
  const loose = equalWithin(tolerance);
  const exact = equalWithin(0.001);
  const equal = (a, b, prop) => (EXACT.has(prop) ? exact : loose)(a, b);
  const allEqual = (values, prop) => values.every((value) => equal(value, values[0], prop));
  const spread = (values) => (values.length && values.every(isNumber) ? Math.round((Math.max(...values) - Math.min(...values)) * 100) / 100 : null);
  // Values with how often each appears, the most common first.
  const tally = (entries, prop) => {
    const buckets = [];
    for (const { value, item } of entries) {
      const bucket = buckets.find((candidate) => equal(candidate.value, value, prop));
      if (bucket) {
        bucket.count++;
        bucket.items.push(item);
      } else buckets.push({ value, count: 1, items: [item] });
    }
    return buckets.sort((a, b) => b.count - a.count);
  };

  const used = new Map();
  const screens = input.map((screen, index) => {
    if (!screen || !Array.isArray(screen.items)) throw new Error(`screen ${index + 1} has no "items" list, so it is not a result of measure.js`);
    let name = String(screen.name || `Screen ${index + 1}`).trim() || `Screen ${index + 1}`;
    const times = (used.get(name) ?? 0) + 1;
    used.set(name, times);
    if (times > 1) name = `${name} (${times})`;
    return { ...screen, name };
  });
  const names = screens.map((screen) => screen.name);
  const warnings = [];

  const widths = screens.map((screen) => screen.viewport?.w).filter(isNumber);
  const oneWidth = widths.length === screens.length && allEqual(widths);
  if (screens.length > 1 && !oneWidth)
    warnings.push(
      `The screens were not all measured at one width (${screens.map((screen) => `${screen.name} ${screen.viewport?.w ?? "unknown"}`).join(", ")}). Left edges and widths were not compared. Measure again at one width.`,
    );
  const langs = [...new Set(screens.map((screen) => screen.lang).filter(Boolean))];
  if (langs.length > 1) warnings.push(`The screens are in different languages (${langs.join(", ")}), so elements could not be matched by their text.`);
  for (const screen of screens) {
    if (!screen.items.length) warnings.push(`${screen.name}: nothing was measured.`);
    for (const [kind, more] of Object.entries(screen.truncated ?? {})) warnings.push(`${screen.name}: ${more} more "${kind}" elements were left out of the measurement.`);
    for (const error of screen.errors ?? []) warnings.push(`${screen.name}: ${error}`);
  }
  const comparable = (prop) => oneWidth || !NEEDS_ONE_WIDTH.has(prop);

  // 1. Parts every screen has once: the page, the shell and the page title.
  const shell = [];
  const missing = [];
  for (const kind of ONE_PER_SCREEN) {
    const found = screens.map((screen) => {
      const all = screen.items.filter((item) => item.kind === kind);
      return (kind === "title" && all.find((item) => item.region === "main")) || all[0] || null;
    });
    const present = found.filter(Boolean);
    if (!present.length) continue;
    if (present.length < screens.length) missing.push({ what: kind, on: names.filter((_, i) => found[i]), notOn: names.filter((_, i) => !found[i]) });
    if (present.length < 2) continue;
    for (const prop of propsOf(kind)) {
      if (!comparable(prop)) continue;
      const values = found.map((item) => (item ? (item[prop] ?? null) : null));
      const there = values.filter((_, i) => found[i]);
      if (there.every((value) => value === null) || allEqual(there, prop)) continue;
      shell.push({ what: kind, prop, values, spread: spread(there.filter((value) => value !== null)) });
    }
  }

  // 2. The usual value of each kind of element, screen against screen.
  const groups = new Map();
  screens.forEach((screen, index) => {
    for (const item of screen.items) {
      if (ONE_PER_SCREEN.includes(item.kind)) continue;
      const group = groupOf(item);
      if (!groups.has(group)) groups.set(group, { kind: item.kind, per: screens.map(() => []) });
      groups.get(group).per[index].push(item);
    }
  });
  const usual = [];
  const usualIndex = new Map();
  for (const [group, { kind, per }] of groups) {
    for (const prop of propsOf(kind)) {
      const tallies = per.map((items) => {
        const entries = items.filter((item) => item[prop] !== undefined && item[prop] !== null).map((item) => ({ value: item[prop], item }));
        return entries.length ? tally(entries, prop) : null;
      });
      const modes = tallies.filter(Boolean).map((buckets) => buckets[0].value);
      if (modes.length < 2 || allEqual(modes, prop)) continue;
      const finding = { group, prop, per: tallies.map((buckets) => buckets && buckets.map(({ value, count }) => ({ value, count }))), spread: spread(modes) };
      usual.push(finding);
      usualIndex.set(`${group}|${prop}`, finding);
    }
  }

  // 3. One element that appears on several screens, matched by its text.
  const byKey = new Map();
  screens.forEach((screen, index) => {
    for (const item of screen.items) {
      if (!BY_TEXT.has(item.kind) || !item.text) continue;
      const key = `${item.kind}|${item.region}|${item.text.toLowerCase()}`;
      if (!byKey.has(key)) byKey.set(key, screens.map(() => null));
      const slot = byKey.get(key);
      if (!slot[index]) slot[index] = item;
    }
  });
  const shared = [];
  const collapsed = new Map();
  const shifted = new Set();
  for (const found of byKey.values()) {
    const present = found.filter(Boolean);
    if (present.length < 2) continue;
    const first = present[0];
    const chrome = first.region === "sidebar" || first.region === "topbar";
    const props = [...propsOf(first.kind), ...(first.kind === "button" ? ["variant"] : []), ...(chrome ? ["x", "y", "w"] : [])];
    const oneState = present.every((item) => Boolean(item.current) === Boolean(first.current));
    for (const prop of new Set(props)) {
      if (!comparable(prop)) continue;
      if (!oneState && STATE_PROPS.has(prop)) continue;
      // Rows under a taller row all start lower. That is the height's
      // difference again, so only the first shifted row of a list is kept.
      if (prop === "y") {
        const list = `${first.kind}|${first.region}`;
        if (usualIndex.has(`${groupOf(first)}|h`) || shifted.has(list)) continue;
      }
      const values = found.map((item) => (item ? (item[prop] ?? null) : null));
      const there = values.filter((_, i) => found[i]);
      if (there.every((value) => value === null) || allEqual(there, prop)) continue;
      // Already said once for the whole kind, so not repeated per element.
      const explained = found.every((item, i) => {
        if (!item) return true;
        const finding = usualIndex.get(`${groupOf(item)}|${prop}`);
        return Boolean(finding?.per[i]) && equal(finding.per[i][0].value, item[prop], prop);
      });
      if (explained) continue;
      const numbers = there.filter((value) => value !== null);
      const shape = numbers.every(isNumber) && numbers.length === there.length ? there.map((value) => Math.round((value - there[0]) * 100) / 100).join(",") : values.join(",");
      const signature = `${first.kind}|${first.region}|${prop}|${found.map((item) => (item ? 1 : 0)).join("")}|${shape}`;
      const earlier = collapsed.get(signature);
      if (earlier) {
        earlier.also.push(first.text);
        continue;
      }
      const finding = { kind: first.kind, region: first.region, text: first.text, prop, values, spread: spread(numbers), also: [] };
      if (prop === "y") shifted.add(`${first.kind}|${first.region}`);
      collapsed.set(signature, finding);
      shared.push(finding);
    }
  }

  // 4. More than one value for the same kind inside one screen.
  const mixed = [];
  screens.forEach((screen, index) => {
    const inside = new Map();
    for (const item of screen.items) {
      if (NOT_MIXED.has(item.kind)) continue;
      const group = mixedGroupOf(item);
      if (!inside.has(group)) inside.set(group, { kind: item.kind, items: [] });
      inside.get(group).items.push(item);
    }
    for (const [group, { kind, items }] of inside) {
      // The height of a kind the script does not know may follow its content.
      const props = propsOf(kind).filter((prop) => (MIXED_PROPS.has(prop) && (PROPS[kind] || prop !== "h")) || ((kind === "icon" || kind === "check") && prop === "w"));
      for (const prop of props) {
        const entries = items.filter((item) => item[prop] !== undefined && item[prop] !== null).map((item) => ({ value: item[prop], item }));
        const buckets = tally(entries, prop);
        if (buckets.length < 2) continue;
        const odd = buckets
          .slice(1)
          .flatMap((bucket) => bucket.items.map((item) => ({ value: bucket.value, at: item.text || item.where || "" })))
          .slice(0, 3);
        mixed.push({ screen: names[index], group, prop, values: buckets.map(({ value, count }) => ({ value, count })), odd, spread: spread(buckets.map((bucket) => bucket.value)) });
      }
    }
    // Buttons and inputs sit on one line together, so they share a height and a radius.
    const controls = ["button", "input"].map((group) => inside.get(group)?.items ?? []);
    if (controls.every((items) => items.length)) {
      for (const prop of ["h", "radius"]) {
        const [buttons, inputs] = controls.map((items) => tally(items.filter((item) => item[prop] !== undefined && item[prop] !== null).map((item) => ({ value: item[prop], item })), prop)[0]);
        if (!buttons || !inputs || equal(buttons.value, inputs.value, prop)) continue;
        const values = [buttons, inputs].map(({ value, count }) => ({ value, count }));
        mixed.push({ screen: names[index], group: "button beside input", prop, values, odd: [{ value: inputs.value, at: `input ${inputs.items[0].text}`.trim() }], spread: spread(values.map((entry) => entry.value)) });
      }
    }
    // A column whose header is aligned one way and its cells the other.
    for (const item of screen.items) {
      if (item.kind !== "th" || !item.overCells) continue;
      mixed.push({ screen: names[index], group: "th over its cells", prop: "align", values: [{ value: item.align, count: 1 }, { value: item.overCells, count: 1 }], odd: [{ value: `header ${item.align}, cells ${item.overCells}`, at: item.text }], spread: null });
    }
  });

  // 5. The words on buttons and tabs, to check that one action has one name.
  const labels = {};
  screens.forEach((screen, index) => {
    const words = screen.items.filter((item) => (item.kind === "button" || item.kind === "tab") && item.text).map((item) => item.text);
    labels[names[index]] = [...new Set(words)].slice(0, 30);
  });

  return { screens: names, widths: screens.map((screen) => screen.viewport?.w ?? null), warnings, shell, usual, shared, mixed, missing, labels };
}

const cell = (value) => {
  if (value === null || value === undefined) return "not there";
  return String(value).replace(/\|/g, "\\|");
};
// A weight counts in steps of 100, everything else in pixels.
const gap = (finding) => {
  if (finding.spread === null) return "";
  if (finding.prop === "weight") return finding.spread <= 100 ? `${finding.spread}, subtle` : String(finding.spread);
  return finding.spread <= SUBTLE ? `${finding.spread}, subtle` : String(finding.spread);
};
const counted = (buckets) =>
  buckets
    ? buckets
        .slice(0, 5)
        .map(({ value, count }) => `${cell(value)} ×${count}`)
        .join(", ") + (buckets.length > 5 ? `, +${buckets.length - 5} more` : "")
    : "not there";
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");
const prop = (name) => NAMES[name] ?? name;

export function report(result) {
  const { screens, warnings, shell, usual, shared, mixed, missing, labels } = result;
  const out = [`# Consistency: ${screens.join(", ")}`, ""];
  const across = shell.length + usual.length + shared.length;
  out.push(
    screens.length > 1
      ? `${across} ${across === 1 ? "difference" : "differences"} between screens, and ${mixed.length} mixed ${mixed.length === 1 ? "value" : "values"} inside single screens. Sizes are in CSS pixels. Several lines can come from one cause, like a wider sidebar that also moves the content. These are candidates: confirm each in the capture and in the code.`
      : `${mixed.length} mixed ${mixed.length === 1 ? "value" : "values"} inside this screen. Give it a second screen to compare them. Sizes are in CSS pixels.`,
    "",
  );
  for (const warning of warnings) out.push(`- Warning: ${warning}`);
  if (warnings.length) out.push("");

  if (shell.length || missing.length) {
    out.push("## Shell and page title", "", "Parts every screen has once. A difference here makes the product jump when you move between screens.", "");
    if (shell.length) out.push(table(["Part", "Property", ...screens, "Difference"], shell.map((f) => [f.what, prop(f.prop), ...f.values.map(cell), gap(f)])), "");
    for (const m of missing) out.push(`- ${m.what}: on ${m.on.join(", ")}, not on ${m.notOn.join(", ")}`);
    if (missing.length) out.push("");
  }
  if (usual.length) {
    out.push("## Usual value of each kind", "", "The most common value on each screen, with how many elements have it. The first value in a cell is the one compared.", "");
    out.push(table(["Kind", "Property", ...screens, "Difference"], usual.map((f) => [f.group, prop(f.prop), ...f.per.map(counted), gap(f)])), "");
  }
  if (shared.length) {
    out.push("## The same element on several screens", "", "Matched by kind, place and text. Differences already listed for the whole kind are not repeated.", "");
    const who = (f) => `${f.kind}, ${f.region} "${cell(f.text)}"` + (f.also.length ? ` and ${f.also.length} more with the same difference (${f.also.slice(0, 4).map(cell).join(", ")}${f.also.length > 4 ? ", …" : ""})` : "");
    out.push(table(["Element", "Property", ...screens, "Difference"], shared.map((f) => [who(f), prop(f.prop), ...f.values.map(cell), gap(f)])), "");
  }
  if (mixed.length) {
    out.push("## Mixed inside one screen", "", "One kind of element with more than one value on the same screen. Some are real variants, like a small and a regular button.", "");
    const odd = (f) => f.odd.map((o) => `${cell(o.value)} at "${cell(o.at)}"`).join("; ");
    out.push(table(["Screen", "Kind", "Property", "Values", "The odd ones"], mixed.map((f) => [cell(f.screen), f.group, prop(f.prop), counted(f.values), odd(f)])), "");
  }
  if (Object.values(labels).some((words) => words.length)) {
    out.push("## Words on buttons and tabs", "", "Read them side by side: one action has one name.", "");
    for (const [screen, words] of Object.entries(labels)) out.push(`- ${screen}: ${words.length ? words.join(" · ") : "none"}`);
    out.push("");
  }
  if (screens.length > 1 && !across && !mixed.length) out.push("Nothing differs in what was measured. Hover and focus states, closed menus, other widths and anything drawn on a canvas were not measured.", "");
  return out.join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const usage = "usage: node compare.mjs <screen.json> [more.json ...] [--out report.md] [--json] [--tolerance 0.5]";
  const args = process.argv.slice(2);
  const files = [];
  let outFile;
  let tolerance = 0.5;
  const stop = (message) => {
    console.error(message);
    process.exit(1);
  };
  for (let i = 0; i < args.length; i++) {
    const match = /^--(out|tolerance)(?:=(.*))?$/.exec(args[i]);
    if (match) {
      const value = match[2] ?? args[++i];
      if (value === undefined || value === "") stop(`--${match[1]} needs a value\n${usage}`);
      if (match[1] === "out") outFile = value;
      else {
        tolerance = Number(value);
        if (!Number.isFinite(tolerance) || tolerance < 0) stop(`--tolerance must be a number from 0 up, got "${value}"`);
      }
    } else if (args[i] === "--json") continue;
    else if (args[i].startsWith("--")) stop(`unknown option ${args[i]}\n${usage}`);
    else files.push(args[i]);
  }
  if (!files.length) stop(usage);
  const screens = files.map((file) => {
    let data;
    try {
      data = JSON.parse(readFileSync(file, "utf8"));
    } catch (error) {
      stop(`could not read ${file}: ${error.message}`);
    }
    if (!data || !Array.isArray(data.items)) stop(`${file} has no "items" list, so it is not a result of measure.js`);
    return { ...data, name: data.name || basename(file).replace(/\.json$/, "") };
  });
  const result = compare(screens, { tolerance });
  const text = args.includes("--json") ? JSON.stringify(result, null, 1) : report(result);
  if (outFile) {
    writeFileSync(resolve(outFile), text + "\n");
    console.log(`saved ${resolve(outFile)}`);
  } else console.log(text);
}
