import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { compare, report } from "../skills/unslop/scripts/compare.mjs";

const script = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "unslop", "scripts", "compare.mjs");

const button = (text, more = {}) => ({ kind: "button", region: "main", text, variant: "filled", h: 36, padX: 16, radius: 8, size: 14, weight: 500, bg: "#1f5f4a", color: "#ffffff", border: "none", ...more });
const nav = (text, y, more = {}) => ({ kind: "nav", region: "sidebar", text, x: 16, y, w: 208, h: 36, padX: 8, size: 14, weight: 400, color: "#5c5c57", ...more });
const screen = (name, items, more = {}) => ({ tool: "unslop-measure", name, lang: "es", viewport: { w: 1440, h: 900 }, items, ...more });
const sidebar = (w) => ({ kind: "sidebar", region: "shell", text: "sidebar", x: 0, w, padX: 16, padY: 16, bg: "#ffffff", border: "none" });
const find = (list, where) => list.find((f) => Object.entries(where).every(([key, value]) => f[key] === value));

test("identical screens have no differences", () => {
  const items = [sidebar(240), button("Guardar"), nav("Clientes", 100)];
  const result = compare([screen("A", items), screen("B", structuredClone(items))]);
  assert.deepEqual([result.shell, result.usual, result.shared, result.mixed, result.warnings], [[], [], [], [], []]);
  assert.match(report(result), /Nothing differs in what was measured/);
});

test("a shell part with another width is reported with its size", () => {
  const result = compare([screen("A", [sidebar(240)]), screen("B", [sidebar(256)])]);
  assert.deepEqual(find(result.shell, { what: "sidebar", prop: "w" }), { what: "sidebar", prop: "w", values: [240, 256], spread: 16 });
});

test("a shell part missing from one screen is listed", () => {
  const result = compare([screen("A", [sidebar(240)]), screen("B", [button("Guardar")])]);
  assert.deepEqual(result.missing, [{ what: "sidebar", on: ["A"], notOn: ["B"] }]);
});

test("the usual value of a kind is compared screen against screen", () => {
  const a = screen("A", [button("Guardar"), button("Nuevo"), button("Raro", { h: 40 })]);
  const b = screen("B", [button("Salvar", { h: 40 }), button("Agregar", { h: 40 })]);
  const finding = find(compare([a, b]).usual, { group: "button, filled", prop: "h" });
  assert.equal(finding.spread, 4);
  assert.deepEqual(finding.per[0], [{ value: 36, count: 2 }, { value: 40, count: 1 }]);
  assert.deepEqual(finding.per[1], [{ value: 40, count: 2 }]);
});

test("a difference of a pixel or two is marked as subtle", () => {
  const result = compare([screen("A", [button("Guardar", { h: 36 })]), screen("B", [button("Guardar", { h: 38 })])]);
  assert.match(report(result), /\| button, filled \| height \| 36 ×1 \| 38 ×1 \| 2, subtle \|/);
});

test("half a pixel of rounding is not a difference", () => {
  const result = compare([screen("A", [button("Guardar", { h: 36 })]), screen("B", [button("Guardar", { h: 36.5 })])]);
  assert.equal(result.usual.length + result.shared.length, 0);
  assert.equal(compare([screen("A", [button("Guardar", { h: 36 })]), screen("B", [button("Guardar", { h: 36.5 })])], { tolerance: 0 }).usual.length, 1);
});

test("the same button drawn in another style is caught by its text", () => {
  const a = screen("A", [button("Exportar", { variant: "outline", bg: "none", border: "1 #d6d6d0" })]);
  const b = screen("B", [button("Exportar")]);
  const result = compare([a, b]);
  assert.deepEqual(find(result.shared, { text: "Exportar", prop: "variant" }).values, ["outline", "filled"]);
});

test("a difference already listed for the whole kind is not repeated per element", () => {
  const a = screen("A", [button("Guardar"), button("Cancelar")]);
  const b = screen("B", [button("Guardar", { h: 40 }), button("Cancelar", { h: 40 })]);
  const result = compare([a, b]);
  assert.equal(result.usual.length, 1);
  assert.deepEqual(result.shared, []);
});

test("elements that share one difference collapse into one line", () => {
  const a = screen("A", [nav("Resumen", 64), nav("Ventas", 102), nav("Clientes", 140)]);
  const b = screen("B", [nav("Resumen", 64, { w: 224 }), nav("Ventas", 102, { w: 224 }), nav("Clientes", 140, { w: 224 })]);
  const result = compare([a, b]);
  assert.equal(result.shared.length, 1);
  assert.deepEqual(result.shared[0].also, ["Ventas", "Clientes"]);
});

test("rows pushed down by a taller row are not each reported", () => {
  const a = screen("A", [nav("Resumen", 64), nav("Ventas", 102), nav("Clientes", 140)]);
  const b = screen("B", [nav("Resumen", 64, { h: 40 }), nav("Ventas", 106, { h: 40 }), nav("Clientes", 148, { h: 40 })]);
  const result = compare([a, b]);
  assert.ok(find(result.usual, { group: "nav, sidebar", prop: "h" }));
  assert.deepEqual(result.shared, []);
});

test("a list that starts lower is reported once", () => {
  const a = screen("A", [nav("Resumen", 64), nav("Ventas", 102)]);
  const b = screen("B", [nav("Resumen", 72), nav("Ventas", 118)]);
  const shifts = compare([a, b]).shared.filter((f) => f.prop === "y");
  assert.equal(shifts.length, 1);
  assert.equal(shifts[0].text, "Resumen");
});

test("the current item of a menu may look different", () => {
  const a = screen("A", [nav("Clientes", 100, { current: true, color: "#1c1c1a", weight: 500 }), nav("Productos", 140)]);
  const b = screen("B", [nav("Clientes", 100), nav("Productos", 140, { current: true, color: "#1c1c1a", weight: 500 })]);
  assert.deepEqual(compare([a, b]).shared, []);
});

test("one kind with two values inside a screen is listed with the odd one", () => {
  const a = screen("A", [button("Guardar", { h: 40 }), button("Nuevo", { h: 40 }), button("Cancelar", { h: 38, variant: "outline" })]);
  const result = compare([a]);
  assert.deepEqual(result.mixed, [{ screen: "A", group: "button", prop: "h", values: [{ value: 40, count: 2 }, { value: 38, count: 1 }], odd: [{ value: 38, at: "Cancelar" }], spread: 2 }]);
});

test("a stroke half a pixel apart is a difference, a height half a pixel apart is not", () => {
  const icon = (stroke) => ({ kind: "icon", region: "sidebar", text: "", w: 16, h: 16, stroke });
  const finding = find(compare([screen("A", [icon(1.5)]), screen("B", [icon(2)])]).usual, { group: "icon, sidebar", prop: "stroke" });
  assert.equal(finding.spread, 0.5);
});

test("a weight one step apart is marked as subtle", () => {
  const title = (weight) => ({ kind: "title", region: "main", text: "Clientes", x: 272, y: 34, size: 24, weight });
  assert.match(report(compare([screen("A", [title(500)]), screen("B", [title(600)])])), /\| title \| font weight \| 500 \| 600 \| 100, subtle \|/);
});

test("a button beside an input of another height is listed", () => {
  const input = { kind: "input", region: "main", text: "Buscar", h: 38, radius: 8 };
  const result = compare([screen("A", [button("Guardar", { h: 40 }), input])]);
  assert.deepEqual(find(result.mixed, { group: "button beside input", prop: "h" }).values, [{ value: 40, count: 1 }, { value: 38, count: 1 }]);
  assert.equal(find(result.mixed, { group: "button beside input", prop: "radius" }), undefined);
});

test("a header aligned against its cells is listed", () => {
  const th = { kind: "th", region: "main", text: "Total", align: "left", overCells: "right" };
  assert.deepEqual(find(compare([screen("A", [th])]).mixed, { group: "th over its cells" }).odd, [{ value: "header left, cells right", at: "Total" }]);
});

test("a kind the script does not know has its height compared between screens only", () => {
  const bar = (h) => ({ kind: "toolbar", region: "main", text: "", h, padX: 16 });
  assert.ok(find(compare([screen("A", [bar(36)]), screen("B", [bar(40)])]).usual, { group: "toolbar", prop: "h" }));
  assert.deepEqual(compare([screen("A", [bar(36), bar(40)])]).mixed, []);
});

test("screens measured at different widths do not compare positions", () => {
  const result = compare([screen("A", [sidebar(240)]), screen("B", [sidebar(256)], { viewport: { w: 1280, h: 900 } })]);
  assert.equal(find(result.shell, { what: "sidebar", prop: "w" }), undefined);
  assert.match(result.warnings[0], /not all measured at one width/);
});

test("the words on buttons are listed per screen", () => {
  const result = compare([screen("A", [button("Guardar"), button("Guardar")]), screen("B", [button("Salvar")])]);
  assert.deepEqual(result.labels, { A: ["Guardar"], B: ["Salvar"] });
});

test("two screens with one name stay apart", () => {
  assert.deepEqual(compare([screen("A", []), screen("A", [])]).screens, ["A", "A (2)"]);
});

test("a kind the script does not know is compared as a box", () => {
  const tile = (padX) => ({ kind: "tile", region: "main", text: "", padX, padY: 16, radius: 12 });
  assert.ok(find(compare([screen("A", [tile(16)]), screen("B", [tile(24)])]).usual, { group: "tile", prop: "padX" }));
});

test("the command prints a report and rejects a file that is not a measurement", () => {
  const dir = mkdtempSync(join(tmpdir(), "unslop-compare-"));
  const write = (name, data) => {
    const file = join(dir, name);
    writeFileSync(file, JSON.stringify(data));
    return file;
  };
  const a = write("a.json", screen("A", [sidebar(240)]));
  const b = write("b.json", screen("B", [sidebar(256)]));
  const good = spawnSync(process.execPath, [script, a, b], { encoding: "utf8" });
  assert.equal(good.status, 0);
  assert.match(good.stdout, /\| sidebar \| width \| 240 \| 256 \| 16 \|/);
  const bad = spawnSync(process.execPath, [script, a, write("c.json", { name: "C" })], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /not a result of measure\.js/);
  assert.match(spawnSync(process.execPath, [script], { encoding: "utf8" }).stderr, /usage: node compare\.mjs/);
});
