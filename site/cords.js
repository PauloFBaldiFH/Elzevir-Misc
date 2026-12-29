// SPDX-License-Identifier: GPL-3.0-or-later

// Cords of the open record on the landing page: one line with rounded corners
// from each block to the blocks that depend on it, as on the record screen of
// the new interface. `data-node` names a block and `data-from` lists the
// blocks its cords come from. The page works without this module: the blocks
// still show, in order, under their headings.

const SVG = "http://www.w3.org/2000/svg";
// The same width at which site.css puts the blocks in columns.
const WIDE = matchMedia("(min-width: 1080px)");
const RADIUS = 11;
// Height of a block's heading, where its cords leave and arrive.
const HEADING = 22;

function draw(name, attributes, parent) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) {
    node.setAttribute(key, String(value));
  }
  parent.append(node);
  return node;
}

/** A path that goes across, turns, goes up or down, turns, and arrives. */
function elbow(x1, y1, x2, y2) {
  const middle = (x1 + x2) / 2;
  const height = y2 - y1;
  if (Math.abs(height) < 1) {
    return `M${x1} ${y1}H${x2}`;
  }
  const r = Math.min(RADIUS, Math.abs(height) / 2, (x2 - x1) / 2);
  const down = Math.sign(height) * r;
  return `M${x1} ${y1}H${middle - r}Q${middle} ${y1} ${middle} ${y1 + down}`
    + `V${y2 - down}Q${middle} ${y2} ${middle + r} ${y2}H${x2}`;
}

function setUp(record) {
  const nodes = new Map([...record.querySelectorAll("[data-node]")].map((node) => [node.dataset.node, node]));
  const links = [...nodes].flatMap(([name, node]) =>
    (node.dataset.from ?? "").split(" ").filter(Boolean).map((from) => ({ from, to: name })));
  const svg = draw("svg", { class: "cords", "aria-hidden": "true", width: "100%", height: "100%" }, record);

  // Where a cord meets a block: its heading, or the middle of a short one.
  const port = (node, origin) => {
    const box = node.getBoundingClientRect();
    return {
      left: box.left - origin.left,
      right: box.right - origin.left,
      y: box.top - origin.top + Math.min(HEADING, box.height / 2),
    };
  };

  const redraw = () => {
    svg.replaceChildren();
    if (!WIDE.matches) {
      return;
    }
    const origin = record.getBoundingClientRect();
    for (const link of links) {
      const from = port(nodes.get(link.from), origin);
      const to = port(nodes.get(link.to), origin);
      const kind = link.from.split("-")[0];
      link.group = draw("g", { class: `from-${kind}` }, svg);
      draw("path", { d: elbow(from.right, from.y, to.left, to.y) }, link.group);
      draw("circle", { cx: from.right, cy: from.y, r: 4 }, link.group);
    }
  };

  // Pointing at a block lights it, everything it comes from and all it leads to.
  const chain = (start) => {
    const lit = new Set([start]);
    const walk = (name, near, far) => {
      for (const link of links) {
        if (link[near] === name && !lit.has(link[far])) {
          lit.add(link[far]);
          walk(link[far], near, far);
        }
      }
    };
    walk(start, "to", "from");
    walk(start, "from", "to");
    return lit;
  };
  const light = (name) => {
    const lit = name ? chain(name) : new Set();
    record.toggleAttribute("data-lit", Boolean(name));
    for (const [key, node] of nodes) {
      node.classList.toggle("lit", lit.has(key));
    }
    for (const link of links) {
      link.group?.classList.toggle("lit", lit.has(link.from) && lit.has(link.to));
    }
  };
  record.addEventListener("pointerover", (event) => {
    if (WIDE.matches) {
      light(event.target.closest("[data-node]")?.dataset.node);
    }
  });
  record.addEventListener("pointerleave", () => light(undefined));

  new ResizeObserver(redraw).observe(record);
  document.fonts?.ready.then(redraw);
}

for (const record of document.querySelectorAll(".record")) {
  setUp(record);
}
