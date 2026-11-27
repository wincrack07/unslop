import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Opens a page, runs measure.js in it and saves the result, with a
// screenshot beside it. For a screen behind a login, run measure.js in the
// browser the session already has instead: this one starts signed out.
const usage =
  'usage: node measure.mjs <url or local file> <out.json> [--name "Customers"] [--width 1440] [--height 900] [--dark | --light] [--kind card=.tile] [--skip .preview]';
const args = process.argv.slice(2);
const positionals = [];
const kinds = {};
let width = 1440;
let height = 900;
let name;
let skip;
const fail = (message) => {
  console.error(message);
  process.exit(1);
};
const size = (flag, value) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) fail(`--${flag} must be a whole number above 0, got "${value}"`);
  return n;
};
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  const match = /^--(width|height|name|kind|skip)(?:=(.*))?$/s.exec(arg);
  if (match) {
    const value = match[2] ?? args[++i];
    if (value === undefined || value === "") fail(`--${match[1]} needs a value\n${usage}`);
    if (match[1] === "width") width = size("width", value);
    else if (match[1] === "height") height = size("height", value);
    else if (match[1] === "name") name = value;
    else if (match[1] === "skip") skip = value;
    else {
      const cut = value.indexOf("=");
      if (cut < 1 || cut === value.length - 1) fail(`--kind takes a name and a selector, like --kind card=.tile, got "${value}"`);
      kinds[value.slice(0, cut).trim()] = value.slice(cut + 1).trim();
    }
  } else if (!arg.startsWith("--")) {
    positionals.push(arg);
  } else if (arg !== "--dark" && arg !== "--light") {
    fail(`unknown option ${arg}\n${usage}`);
  }
}
const [url, out] = positionals;
if (!url || !out) fail(usage);
const scheme = args.includes("--dark") ? "dark" : args.includes("--light") ? "light" : "no-preference";
const target = statSync(url, { throwIfNoEntry: false })?.isFile() ? pathToFileURL(resolve(url)).href : url;
const snippet = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "measure.js"), "utf8");

async function browserKit() {
  for (const kit of ["playwright", "playwright-core"]) {
    try {
      return await import(kit);
    } catch {}
    try {
      return createRequire(join(process.cwd(), "package.json"))(kit);
    } catch {}
  }
  fail(
    "Playwright is not installed. Run measure.js in the browser your session already has, or in your project run `npm install -D playwright` followed by `npx playwright install chromium`.",
  );
}

const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));
const { chromium } = await browserKit();
const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
try {
  const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
  await page.goto(target, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.evaluate((options) => {
    window.__unslopMeasure = options;
  }, { name, kinds, skip });
  const result = await page.evaluate(snippet);
  const file = resolve(out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result, null, 1));
  await page.screenshot({ path: file.replace(/\.json$/, "") + ".png", fullPage: true });
  for (const error of result.errors) console.error(error);
  console.log(`measured ${result.items.length} elements of "${result.name}" at ${width} wide, saved ${file}`);
} finally {
  await browser.close();
}
