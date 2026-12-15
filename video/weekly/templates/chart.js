/* Tiny SVG chart helpers for localllm thread images.
   Charts are hand-rolled SVG: crisp at 2x, no chart lib look. */

const SVGNS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs) {
  const el = document.createElementNS(SVGNS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

function svgText(x, y, str, cls, anchor = "start", dy = 0) {
  const t = svgEl("text", { x, y: y + dy, class: cls, "text-anchor": anchor });
  t.textContent = str;
  return t;
}

/* Grouped horizontal bars.
   data: [{ group: "Q4_K_M", items: [{label, value, delta?, best?}] }]
   opts: { width, labelW, valueW, deltaW, barH, gap, groupGap, scaleMax,
          color(finding) -> fill, textColor(finding) }
   item.delta: optional right-pinned column between bars and value */
function renderBars(mount, data, opts) {
  const o = Object.assign(
    { labelW: 300, valueW: 150, deltaW: 0, barH: 52, gap: 16, groupGap: 32, headerGap: 44 },
    opts
  );
  const rows = [];
  let total = 0;
  for (const g of data) {
    total += o.groupGap + o.headerGap;
    for (const item of g.items) {
      rows.push({ ...item, group: g.group });
      total += o.barH + o.gap;
    }
  }
  const width = o.width;
  const height = total;
  const svg = svgEl("svg", { width, height, viewBox: `0 0 ${width} ${height}` });
  const maxVal = o.scaleMax || Math.max(...rows.map((r) => r.value));
  const trackX = o.labelW + 24;
  const trackW = width - trackX - o.valueW - o.deltaW;
  let y = 0;

  for (const g of data) {
    y += o.groupGap;
    // group header: small caps line, sits above its series
    svg.appendChild(svgText(0, y, g.group, "group-label"));
    y += o.headerGap;
    for (const item of g.items) {
      const cy = y + o.barH / 2;
      const dy = Math.round(o.barH * 0.38);
      const w = Math.max(2, (item.value / maxVal) * trackW);
      const fill = o.color(Object.assign({}, item, { group: g.group }));
      const bar = svgEl("rect", { x: trackX, y, width: w, height: o.barH, rx: 8, fill });
      svg.appendChild(bar);
      svg.appendChild(svgText(0, cy, item.label, "bar-label", "start", dy));
      if (item.delta) svg.appendChild(svgText(width - o.valueW - 12, cy, item.delta, "value", "end", dy));
      svg.appendChild(svgText(width - 8, cy, item.fmt || item.value.toFixed(2), item.best ? "value best" : "value", "end", dy));
      y += o.barH + o.gap;
    }
  }
  mount.appendChild(svg);
  return svg;
}

/* Paired before/after lanes (dumbbell style pair bars).
   lanes: [{label, before:{value,fmt}, after:{value,fmt}, delta, lowerBetter?}] */
function renderLanes(mount, lanes, opts) {
  const o = Object.assign({ labelW: 430, valueW: 170, barH: 46, pairGap: 10, laneGap: 54 }, opts);
  const width = o.width;
  let height = 0;
  for (const l of lanes) height += o.barH * 2 + o.pairGap + o.laneGap;
  const svg = svgEl("svg", { width, height, viewBox: `0 0 ${width} ${height}` });
  const maxVal = Math.max(...lanes.flatMap((l) => [l.before.value, l.after.value]));
  const trackX = o.labelW + 20;
  const trackW = width - trackX - o.valueW - 40;
  let y = 0;
  for (const l of lanes) {
    // lane label, vertically centered across the pair
    const cyy = y + o.barH + o.pairGap / 2;
    svg.appendChild(svgText(0, cyy, l.label, "lane-label", "start", Math.round(o.barH * 0.38)));
    for (const [part, key] of [["before", "before"], ["after", "after"]]) {
      const v = l[key];
      const w = Math.max(2, (v.value / maxVal) * trackW);
      svg.appendChild(svgEl("rect", {
        x: trackX, y, width: w, height: o.barH, rx: 8,
        fill: key === "after" ? "var(--accent)" : "var(--steel)",
      }));
      svg.appendChild(svgText(trackX + w + 16, y + o.barH / 2, v.fmt, "value", "start", Math.round(o.barH * 0.38)));
      y += o.barH + o.pairGap;
    }
    svg.appendChild(svgText(width - 8, cyy, l.delta, "delta", "end", Math.round(o.barH * 0.38)));
    y += o.laneGap - o.pairGap;
    if (l !== lanes[lanes.length - 1]) {
      svg.appendChild(svgEl("line", {
        x1: 0, y1: y - o.laneGap / 2, x2: width, y2: y - o.laneGap / 2,
        stroke: "var(--line)", "stroke-width": 2,
      }));
    }
  }
  mount.appendChild(svg);
  return svg;
}
