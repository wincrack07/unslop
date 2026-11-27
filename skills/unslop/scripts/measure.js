/*
 * unslop measure. Run this file's contents in a page, as one expression,
 * and it returns the sizes, spacing, type and colors of what the page
 * shows, as plain data. Save one result per screen and give them to
 * compare.mjs. It reads the page and changes nothing you can see.
 *
 * Some tools cut a long returned value. The result is also kept as text in
 * window.__unslopMeasured, so it can be read in parts with
 * window.__unslopMeasured.slice(0, 60000), then .slice(60000, 120000).
 *
 * Optional, set before running:
 *   window.__unslopMeasure = {
 *     name: "Customers",                      // the screen's name in the report
 *     kinds: { card: ".tile", title: ".page-title" },  // extra selectors per kind
 *     skip: ".embedded-preview",              // parts to leave out
 *   };
 */
(() => {
  const options = window.__unslopMeasure || {};
  const CAP = { text: 40, cell: 40, row: 40, icon: 60, link: 40 };
  const round = (n) => Math.round(n * 2) / 2;
  const px = (value) => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? round(n) : value;
  };
  // Stroke widths and letter spacing are small, so they keep two decimals.
  const fine = (value) => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : value;
  };
  const side = (value) => (value === "start" || value === "-webkit-auto" ? "left" : value === "end" ? "right" : value.replace("-webkit-", ""));
  const same = (list) => list.every((value) => value === list[0]);

  const ink = document.createElement("canvas").getContext("2d");
  const seenColors = new Map();
  const color = (value) => {
    if (!value) return "none";
    if (seenColors.has(value)) return seenColors.get(value);
    let out = value;
    if (ink) {
      ink.fillStyle = "#000";
      ink.fillStyle = value;
      out = String(ink.fillStyle);
    }
    if (value === "transparent" || /^rgba\(.*,\s*0\)$/.test(out)) out = "none";
    seenColors.set(value, out);
    return out;
  };

  const errors = [];
  const pick = (selector) => {
    try {
      return [...document.querySelectorAll(selector)];
    } catch {
      errors.push(`not a valid selector: ${selector}`);
      return [];
    }
  };
  const skipped = options.skip ? pick(options.skip) : [];
  const visible = (el) => {
    if (skipped.some((part) => part.contains(el))) return false;
    const box = el.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return false;
    if (typeof el.checkVisibility === "function") return el.checkVisibility({ checkVisibilityCSS: true });
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden";
  };

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sidebar = pick("aside, nav, [role=navigation], [class*=sidebar i], [class*=drawer i]")
    .filter(visible)
    .find((el) => {
      const box = el.getBoundingClientRect();
      return box.height >= vh * 0.6 && box.width >= 48 && box.width <= vw * 0.4;
    });
  const topbar = pick("header, [role=banner], [class*=topbar i], [class*=navbar i], [class*=appbar i]")
    .filter(visible)
    .find((el) => {
      const box = el.getBoundingClientRect();
      return box.top + window.scrollY <= 16 && box.width >= vw * 0.5 && box.height <= 160 && !(sidebar && sidebar.contains(el));
    });
  const main = pick("main, [role=main]").filter(visible)[0];

  const region = (el) => {
    if (el.closest("dialog, [role=dialog], [aria-modal=true]")) return "dialog";
    if (sidebar && sidebar.contains(el)) return "sidebar";
    if (topbar && topbar.contains(el)) return "topbar";
    if (el.closest("footer")) return "footer";
    if (el.closest("main, [role=main]")) return "main";
    return "page";
  };

  const label = (el) => {
    let text = el.getAttribute("aria-label") || "";
    if (!text && el.matches("input, select, textarea")) text = (el.labels && el.labels[0] && el.labels[0].innerText) || el.placeholder || el.name || el.type || "";
    if (!text) text = el.innerText || el.textContent || el.getAttribute("title") || el.value || "";
    return String(text).replace(/\s+/g, " ").trim().slice(0, 48);
  };

  const where = (el) => {
    const parts = [];
    for (let node = el; node && node !== document.body && parts.length < 3; node = node.parentElement) {
      const classes = typeof node.className === "string" ? node.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
      parts.unshift(node.tagName.toLowerCase() + (node.id ? `#${node.id}` : classes.length ? `.${classes.join(".")}` : ""));
    }
    return parts.join(" > ").slice(0, 96);
  };

  const pair = (a, b) => (a === b ? a : `${a}/${b}`);

  const border = (style) => {
    const sides = ["Top", "Right", "Bottom", "Left"]
      .map((side) => ({ side: side.toLowerCase(), width: px(style[`border${side}Width`]), style: style[`border${side}Style`], color: color(style[`border${side}Color`]) }))
      .filter((edge) => edge.width > 0 && edge.style !== "none" && edge.color !== "none");
    if (!sides.length) return "none";
    const text = sides.map((edge) => `${edge.width} ${edge.color}`);
    if (sides.length === 4 && same(text)) return text[0];
    return sides.map((edge, i) => `${edge.side} ${text[i]}`).join(", ");
  };

  const radius = (style, box) => {
    const corners = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((corner) => style[`border${corner}Radius`]);
    if (corners.some((value) => value.includes("%") || value.includes(" "))) return same(corners) ? corners[0] : corners.join(" ");
    const sizes = corners.map(px);
    const least = Math.min(...sizes);
    if (least > 0 && least >= Math.min(box.width, box.height) / 2 - 0.5) return Math.abs(box.width - box.height) < 1 ? "round" : "pill";
    return same(sizes) ? sizes[0] : sizes.join(" ");
  };

  // The space under a heading, up to the next thing that starts below it.
  // A sibling on the same line, like the actions beside a title, is not it.
  const below = (el) => {
    const bottom = el.getBoundingClientRect().bottom;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    walker.currentNode = el;
    for (let seen = 0, next = walker.nextNode(); next && seen < 300; next = walker.nextNode(), seen++) {
      if (el.contains(next) || !visible(next)) continue;
      const top = next.getBoundingClientRect().top;
      if (top >= bottom - 0.5) return round(top - bottom);
    }
    return undefined;
  };

  const TEXTLESS = new Set(["text", "cell", "row", "icon"]);
  const measure = (el, kind) => {
    const style = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const item = {
      kind,
      region: region(el),
      // The words in cells and paragraphs are the product's data, which the
      // comparison does not need, so they stay out of the result.
      text: TEXTLESS.has(kind) ? "" : label(el),
      where: where(el),
      x: round(box.left + window.scrollX),
      y: round(box.top + window.scrollY),
      w: round(box.width),
      h: round(box.height),
    };
    if (kind === "icon") {
      const stroke = fine(style.strokeWidth);
      if (style.stroke !== "none" && typeof stroke === "number") item.stroke = stroke;
      item.color = color(style.stroke !== "none" ? style.stroke : style.fill !== "none" ? style.fill : style.color);
      return item;
    }
    Object.assign(item, {
      font: style.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
      size: px(style.fontSize),
      weight: Number(style.fontWeight) || style.fontWeight,
      line: style.lineHeight === "normal" ? "normal" : px(style.lineHeight),
      track: style.letterSpacing === "normal" ? 0 : fine(style.letterSpacing),
      case: style.textTransform,
      color: color(style.color),
      bg: style.backgroundImage !== "none" ? (style.backgroundImage.includes("gradient") ? "gradient" : "image") : color(style.backgroundColor),
      border: border(style),
      radius: radius(style, box),
      padX: pair(px(style.paddingLeft), px(style.paddingRight)),
      padY: pair(px(style.paddingTop), px(style.paddingBottom)),
      shadow: style.boxShadow === "none" ? "none" : style.boxShadow.slice(0, 80),
    });
    // Rows, cells and paragraphs are many and only a few values of each are
    // compared, so they carry less.
    if (kind === "row") return { kind, region: item.region, text: "", where: item.where, h: item.h };
    if (kind === "th" || kind === "cell") item.align = side(style.textAlign);
    // A header aligned one way over cells aligned the other.
    if (kind === "th" && el.cellIndex >= 0) {
      const table = el.closest("table");
      const under = table && table.tBodies[0] && table.tBodies[0].rows[0] && table.tBodies[0].rows[0].cells[el.cellIndex];
      if (under && side(getComputedStyle(under).textAlign) !== item.align) item.overCells = side(getComputedStyle(under).textAlign);
    }
    if (kind === "cell" || kind === "text") {
      for (const key of ["x", "y", "w", "weight", "track", "case", "bg", "border", "radius", "shadow"]) delete item[key];
      return item;
    }
    if (/flex|grid/.test(style.display)) {
      const gap = (value) => (value === "normal" ? 0 : px(value));
      item.gap = pair(gap(style.rowGap), gap(style.columnGap));
    }
    if (kind === "button") item.variant = !item.text ? "icon only" : item.bg !== "none" ? "filled" : item.border !== "none" ? "outline" : "plain";
    if (kind === "link") item.decoration = style.textDecorationLine;
    // The item for the place you are in looks different on purpose.
    if (el.matches("[aria-current]:not([aria-current=false]), [aria-selected=true], [aria-pressed=true], .active, .current, .selected, .is-active, .on")) item.current = true;
    if (kind === "title" || kind === "heading2" || kind === "heading3") item.below = below(el);
    return item;
  };

  const kinds = [
    ["check", "input[type=checkbox], input[type=radio], [role=checkbox], [role=switch], [role=radio]"],
    ["input", "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=range]):not([type=file]):not([type=color]):not([type=image]), select, textarea, [role=combobox], [role=textbox], [role=searchbox]"],
    ["tab", "[role=tab]"],
    ["nav", "nav a, aside a, [role=navigation] a, nav button, [role=navigation] button, [role=menuitem]"],
    ["button", "button, [role=button], input[type=submit], input[type=button], input[type=reset], a[class*=btn i], a[class*=button i]"],
    ["th", "th, [role=columnheader]"],
    ["row", "tbody tr, [role=rowgroup] [role=row]"],
    ["cell", "td, [role=cell], [role=gridcell]"],
    ["title", "h1, [role=heading][aria-level='1']"],
    ["heading2", "h2, [role=heading][aria-level='2']"],
    ["heading3", "h3, [role=heading][aria-level='3']"],
    ["label", "label, legend"],
    ["badge", "[class*=badge i], [class*=chip i], [class*=pill i], [class*=tag i]:not([class*=stage i])"],
    ["card", "[class*=card i], [class*=panel i], [class*=tile i], article, dialog, [role=dialog]"],
    ["link", "main a[href], [role=main] a[href]"],
    ["text", "p, dd"],
    ["icon", "svg, i[class*=icon i], span[class*=icon i], [class*=material-symbols], [class*=material-icons]"],
  ];
  // A selector given for a kind this file already knows is tried first, so
  // it wins the element; a new name becomes a kind of its own.
  const custom = Object.entries(options.kinds || {}).filter(([, selector]) => typeof selector === "string" && selector.trim());
  const order = [...custom, ...kinds];

  const items = [];
  const taken = new Set();
  const counts = {};
  const truncated = {};
  for (const [kind, selector] of order) {
    for (const el of pick(selector)) {
      if (taken.has(el) || !visible(el)) continue;
      if (kind === "icon") {
        const box = el.getBoundingClientRect();
        if (box.width > 64 || box.height > 64 || (el.parentElement && el.parentElement.closest("svg"))) continue;
      } else if (el.closest("svg")) continue;
      taken.add(el);
      counts[kind] = (counts[kind] || 0) + 1;
      if (counts[kind] > (CAP[kind] || 80)) {
        truncated[kind] = (truncated[kind] || 0) + 1;
        continue;
      }
      items.push(measure(el, kind));
    }
  }

  const shell = (el, kind) => el && items.push({ ...measure(el, kind), kind, region: "shell", text: kind });
  shell(sidebar, "sidebar");
  shell(topbar, "topbar");
  shell(main, "main");
  const root = document.documentElement;
  const page = measure(document.body, "page");
  if (page.bg === "none") page.bg = color(getComputedStyle(root).backgroundColor);
  items.push({ ...page, region: "shell", text: "page", w: root.scrollWidth, h: root.scrollHeight, overflowX: root.scrollWidth > root.clientWidth + 1 });

  const result = {
    tool: "unslop-measure",
    version: 1,
    name: options.name || document.title || location.pathname,
    url: location.origin + location.pathname,
    lang: root.lang || "",
    viewport: { w: vw, h: vh, scale: window.devicePixelRatio },
    items,
    truncated,
    errors,
  };
  window.__unslopMeasured = JSON.stringify(result);
  return result;
})()
