import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compare } from "../skills/unslop/scripts/compare.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, "..", "skills", "unslop", "scripts", "measure.mjs");
const example = (name) => join(here, "..", "examples", "consistency", `${name}.html`);
const NO_BROWSER = /Playwright is not installed|Executable doesn't exist/;

const run = (args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8", timeout: 60_000 });

// Measuring needs a real browser, so these skip on a machine without one.
const measured = (t, name, extra = []) => {
  const out = join(mkdtempSync(join(tmpdir(), "unslop-measure-")), `${name}.json`);
  const result = run([example(name), out, "--name", name, ...extra]);
  if (NO_BROWSER.test(result.stderr ?? "")) {
    t.skip("Playwright or Chromium is not installed here");
    return null;
  }
  assert.equal(result.status, 0, result.stderr);
  return { out, data: JSON.parse(readFileSync(out, "utf8")) };
};

test("no arguments prints the usage and exits 1", () => {
  const result = run([]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /usage: node measure\.mjs/);
});

test("a kind without a selector fails with a clear error", () => {
  const result = run([example("clientes"), "out.json", "--kind", "card"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /--kind takes a name and a selector/);
});

test("measures the shell, the title and the controls of a screen", (t) => {
  const run = measured(t, "clientes");
  if (!run) return;
  const { data, out } = run;
  const one = (kind, text) => data.items.find((item) => item.kind === kind && (text === undefined || item.text === text));
  assert.equal(data.name, "clientes");
  assert.equal(data.viewport.w, 1440);
  assert.equal(one("sidebar").w, 240);
  assert.deepEqual([one("main").x, one("main").padX], [240, 32]);
  assert.deepEqual([one("title").size, one("title").weight, one("title").below], [24, 500, 26]);
  assert.deepEqual([one("button", "Guardar").h, one("button", "Guardar").variant, one("button", "Guardar").bg], [36, "filled", "#1f5f4a"]);
  assert.equal(one("button", "Exportar").variant, "outline");
  assert.deepEqual([one("nav", "Clientes").h, one("nav", "Clientes").current, one("nav", "Ventas").current], [36, true, undefined]);
  assert.deepEqual([one("icon").w, one("icon").stroke], [16, 1.5]);
  assert.equal(one("row").h, 44);
  assert.deepEqual([one("th", "Total").align, one("th", "Total").overCells], ["right", undefined]);
  assert.deepEqual([one("th", "Última compra").align, one("th", "Última compra").overCells], ["left", "right"]);
  // The product's data stays out of the result.
  assert.ok(data.items.filter((item) => item.kind === "cell").every((item) => item.text === ""));
  assert.ok(existsSync(out.replace(/\.json$/, ".png")));
});

test("the two example screens differ where they were made to", (t) => {
  const a = measured(t, "clientes");
  if (!a) return;
  const b = measured(t, "productos");
  const result = compare([a.data, b.data]);
  const has = (list, where) => list.some((f) => Object.entries(where).every(([key, value]) => f[key] === value));
  assert.ok(has(result.shell, { what: "sidebar", prop: "w", spread: 16 }));
  assert.ok(has(result.shell, { what: "title", prop: "size", spread: 4 }));
  assert.ok(has(result.usual, { group: "button, filled", prop: "h", spread: 4 }));
  assert.ok(has(result.usual, { group: "input", prop: "h", spread: 2 }));
  assert.ok(has(result.usual, { group: "row", prop: "h", spread: 8 }));
  assert.ok(has(result.shared, { text: "Exportar", prop: "variant" }));
  assert.ok(has(result.mixed, { screen: "productos", group: "button", prop: "h" }));
  assert.ok(has(result.usual, { group: "icon, sidebar", prop: "stroke", spread: 0.5 }));
  assert.ok(has(result.usual, { group: "th", prop: "track", spread: 0.88 }));
  assert.ok(has(result.mixed, { screen: "productos", group: "button beside input", prop: "radius" }));
  assert.ok(has(result.mixed, { screen: "clientes", group: "th over its cells" }));
  // The active menu item changing color is not a finding.
  assert.ok(!has(result.shared, { kind: "nav", prop: "color" }));
});

test("an extra selector adds a kind, and a skipped part is left out", (t) => {
  const run = measured(t, "clientes", ["--kind", "brand=.brand", "--skip", "table"]);
  if (!run) return;
  assert.equal(run.data.items.filter((item) => item.kind === "brand").length, 1);
  assert.equal(run.data.items.filter((item) => item.kind === "row" || item.kind === "cell" || item.kind === "th").length, 0);
});
