/**
 * Diagram Renderer — JSON graph definition → clean inline SVG
 *
 * Input: JSON with nodes (grouped into columns/stages) and directed edges
 * Output: SVG with auto-layout (left-to-right), orthogonal arrows, dark/light theme
 *
 * Usage: bun diagram-render.ts input.json [output.svg]
 *        or import { renderDiagram } from "./diagram-render.ts"
 */

// ── Semantic tag → CSS class mapping ──────────────────────────────────────────

const TAG_STYLES: Record<string, string> = {
  'web':        'box-accent',   // blue — frontends, browsers, UIs
  'backend':    'box-green',    // green — servers, APIs, runtimes
  'state':      'box',          // neutral — databases, stores, config files
  'artifacts':  'box-warm',     // amber — builds, files, models
  'processing': 'box-purple',   // purple — engines, pipelines, transforms
  'scripting':  'box-teal',     // teal — scripting, plugins, extensions
  'infra':      'box-slate',    // slate — containers, VMs, infrastructure
  'external':   'box-indigo',   // indigo — external services, APIs, providers
  'input':      'box-rose',     // rose — user input, sources, triggers
  'output':     'box-orange',   // orange — results, exports, destinations
  'monitor':    'box-cyan',     // cyan — monitoring, logging, observability
};

function resolveStyle(node: { tag?: string; style?: string }): string {
  if (node.style) return node.style;       // explicit override wins
  if (node.tag) return TAG_STYLES[node.tag] || 'box';
  return 'box';
}

// ── Types ────────────────────────────────────────────────────────────────────

interface NodeDef {
  id: string;
  label: string;
  sub?: string;           // subtitle line
  tag?: string;           // semantic tag: web, backend, state, artifacts, processing, scripting, infra, external, input, output, monitor
  style?: string;         // explicit CSS class override (box-accent | box-green | box-warm | box-purple | box-teal | box)
  column?: number;        // explicit column placement (0-based, left-to-right)
  row?: number;           // explicit row within column (0-based, top-to-bottom)
  children?: ChildDef[];  // sub-step nodes rendered below this node in a group
}

interface ChildDef {
  id: string;
  label: string;
  sub?: string;
  tag?: string;
  style?: string;
}

interface EdgeDef {
  from: string;
  to: string;
  label?: string;
  color?: string;         // stroke colour override
  accent?: boolean;       // use accent marker
}

interface GraphDef {
  title?: string;         // subtitle at bottom
  nodes: NodeDef[];
  edges: EdgeDef[];
}

// ── Layout constants ─────────────────────────────────────────────────────────

const COL_GAP = 60;
const ROW_HEIGHT = 72;
const ROW_GAP = 16;
const BOX_W = 180;
const BOX_H = 60;
const BOX_RX = 8;
const CHILD_W = 82;       // child box width
const CHILD_H = 48;       // child box height
const CHILD_GAP = 8;      // gap between children
const CHILD_PAD = 8;      // padding inside group container
const PAD_X = 30;
const PAD_Y = 30;
const ARROW_R = 14;       // rounded corner radius for orthogonal bends
const FONT_LABEL = 13;
const FONT_SUB = 11;

// ── Layout computation ───────────────────────────────────────────────────────

interface LayoutNode {
  id: string;
  label: string;
  sub: string;
  style: string;
  col: number;
  row: number;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;            // centre x
  cy: number;            // centre y
  parentX: number;       // inner parent rect x (for arrow routing)
  parentW: number;       // inner parent rect width
  children?: LayoutChild[];
  groupH?: number;       // total height including children group
}

interface LayoutChild {
  id: string;
  parentId: string;
  parentCol: number;
  label: string;
  sub: string;
  style: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

function layoutNodes(nodes: NodeDef[], edges: EdgeDef[] = []): { laid: LayoutNode[]; cols: number; maxY: number } {
  const byCol = new Map<number, NodeDef[]>();
  const colById = new Map<string, number>();
  const hasGroupById = new Set<string>();
  let autoCol = 0;

  for (const n of nodes) {
    const col = n.column ?? autoCol++;
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col)!.push({ ...n, column: col });
    colById.set(n.id, col);
    if (n.children?.length) {
      hasGroupById.add(n.id);
      for (const c of n.children) colById.set(c.id, col);
    }
  }

  // Pass 1: compute the widest node in each column
  const colMaxW = new Map<number, number>();
  for (const [col, colNodes] of byCol) {
    let maxW = BOX_W;
    for (const n of colNodes) {
      if (n.children && n.children.length > 0) {
        const totalChildW = n.children.length * CHILD_W + (n.children.length - 1) * CHILD_GAP;
        maxW = Math.max(maxW, totalChildW + CHILD_PAD * 2);
      }
    }
    colMaxW.set(col, maxW);
  }

  // Compute column X positions, widening only gaps that carry a wide horizontal label
  const sortedCols = [...byCol.keys()].sort((a, b) => a - b);
  const colIdx = new Map(sortedCols.map((c, i) => [c, i]));
  const gapAfter = new Map<number, number>();
  for (const e of edges) {
    if (!e.label) continue;
    const fc = colById.get(e.from), tc = colById.get(e.to);
    if (fc === undefined || tc === undefined) continue;
    const fi = colIdx.get(fc)!, ti = colIdx.get(tc)!;
    if (Math.abs(ti - fi) !== 1) continue;
    const leftCol = sortedCols[Math.min(fi, ti)];
    const pad = (hasGroupById.has(fi < ti ? e.from : e.to) ? CHILD_PAD : 0) +
                (hasGroupById.has(fi < ti ? e.to : e.from) ? CHILD_PAD : 0);
    const needed = edgeLabelWidth(e.label) + 16 + pad;
    if (needed > (gapAfter.get(leftCol) ?? COL_GAP)) gapAfter.set(leftCol, needed);
  }

  const colX = new Map<number, number>();
  let curX = PAD_X;
  for (const col of sortedCols) {
    colX.set(col, curX);
    curX += (colMaxW.get(col) || BOX_W) + (gapAfter.get(col) ?? COL_GAP);
  }

  // Pass 2: layout nodes with proper X positions
  const laid: LayoutNode[] = [];
  let maxCol = 0;
  let maxY = 0;

  for (const col of sortedCols) {
    const colNodes = byCol.get(col)!;
    colNodes.sort((a, b) => (a.row ?? 0) - (b.row ?? 0));
    let nextY = PAD_Y;
    const baseX = colX.get(col) || PAD_X;
    const colW = colMaxW.get(col) || BOX_W;

    for (const n of colNodes) {
      const y = n.row !== undefined ? PAD_Y + n.row * (ROW_HEIGHT + ROW_GAP) : nextY;
      const hasChildren = n.children && n.children.length > 0;

      let layoutChildren: LayoutChild[] | undefined;
      let groupH = BOX_H;

      if (hasChildren) {
        const kids = n.children!;
        const totalChildW = kids.length * CHILD_W + (kids.length - 1) * CHILD_GAP;
        const childStartX = baseX + (colW - totalChildW) / 2;
        const childY = y + BOX_H + CHILD_PAD;
        groupH = BOX_H + CHILD_PAD + CHILD_H + CHILD_PAD;

        layoutChildren = kids.map((c, i) => {
          const cx = childStartX + i * (CHILD_W + CHILD_GAP);
          return {
            id: c.id,
            parentId: n.id,
            parentCol: col,
            label: c.label,
            sub: c.sub || '',
            style: resolveStyle(c),
            x: cx, y: childY,
            w: CHILD_W, h: CHILD_H,
            cx: cx + CHILD_W / 2,
            cy: childY + CHILD_H / 2,
          };
        });
      }

      // Parent rect centred in column width
      const parentX = baseX + (colW - BOX_W) / 2;

      const node: LayoutNode = {
        id: n.id,
        label: n.label,
        sub: n.sub || '',
        style: resolveStyle(n),
        col, row: n.row ?? 0,
        x: baseX, y,
        w: colW, h: BOX_H,
        cx: baseX + colW / 2,
        cy: y + BOX_H / 2,
        parentX,
        parentW: BOX_W,
        children: layoutChildren,
        groupH,
      };
      laid.push(node);
      nextY = y + groupH + ROW_GAP;
      maxCol = Math.max(maxCol, col);
      maxY = Math.max(maxY, y + groupH);
    }
  }

  return { laid, cols: maxCol + 1, maxY };
}

// ── Orthogonal arrow routing ─────────────────────────────────────────────────
// Standard forward edges use orthoPath so fan-outs and fan-ins converge on a
// shared horizontal stem and column-gap spine. Only edges whose standard route
// would cross a box, or that point backwards to an earlier column, fall back
// to gap/channel routing below.

type Pt = [number, number];
interface Rect { id: string; x: number; y: number; w: number; h: number }
type AnyNode = LayoutNode | LayoutChild;

const innerX = (n: AnyNode) => 'parentX' in n ? n.parentX : n.x;
const innerW = (n: AnyNode) => 'parentW' in n ? n.parentW : n.w;
const rightOf = (n: AnyNode) => innerX(n) + innerW(n);
const leftOf = (n: AnyNode) => innerX(n);
const colOf = (n: AnyNode) => 'col' in n ? n.col : n.parentCol;

function orthoPath(from: AnyNode, to: AnyNode, r: number): string {
  const fromCol = colOf(from);
  const toCol = colOf(to);
  const isSameCol = fromCol >= 0 && toCol >= 0 && fromCol === toCol;

  if (isSameCol) {
    const down = to.cy >= from.cy;
    const x = from.cx;
    const y1 = down ? from.y + from.h : from.y;
    const y2 = down ? to.y : to.y + to.h;
    return `M${x},${y1} L${x},${y2}`;
  }

  // Horizontal with vertical offset — use inner parent rect bounds so fan-out
  // and fan-in edges share a single clean stem and vertical spine.
  const x1 = rightOf(from);
  const y1 = from.cy;
  const x2 = leftOf(to);
  const y2 = to.cy;

  if (Math.abs(y1 - y2) < 2) {
    return `M${x1},${y1} L${x2},${y2}`;
  }

  const mx = Math.round((x1 + x2) / 2);
  const dy = y2 > y1 ? 1 : -1;
  const ar = Math.min(r, Math.abs(y2 - y1) / 2, Math.abs(mx - x1) / 2);

  return [
    `M${x1},${y1}`,
    `L${mx - ar},${y1}`,
    `Q${mx},${y1} ${mx},${y1 + dy * ar}`,
    `L${mx},${y2 - dy * ar}`,
    `Q${mx},${y2} ${mx + ar},${y2}`,
    `L${x2},${y2}`,
  ].join(' ');
}

function roundedPath(raw: Pt[], r: number): string {
  const pts = raw.filter((p, i) => i === 0 || p[0] !== raw[i - 1][0] || p[1] !== raw[i - 1][1])
    .filter((p, i, a) => i === 0 || i === a.length - 1 ||
      !((a[i - 1][0] === p[0] && p[0] === a[i + 1][0]) || (a[i - 1][1] === p[1] && p[1] === a[i + 1][1])));
  const out = [`M${pts[0][0]},${pts[0][1]}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const a = Math.min(r, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
    out.push(`L${x - Math.sign(x - px) * a},${y - Math.sign(y - py) * a}`,
      `Q${x},${y} ${x + Math.sign(nx - x) * a},${y + Math.sign(ny - y) * a}`);
  }
  const last = pts[pts.length - 1];
  out.push(`L${last[0]},${last[1]}`);
  return out.join(' ');
}

function segmentHits(a: Pt, b: Pt, r: Rect, inset = 1.5): boolean {
  return Math.max(a[0], b[0]) > r.x + inset && Math.min(a[0], b[0]) < r.x + r.w - inset &&
    Math.max(a[1], b[1]) > r.y + inset && Math.min(a[1], b[1]) < r.y + r.h - inset;
}

function clear(pts: Pt[], obstacles: Rect[], skip: Set<string>, checkEndpoints = false): boolean {
  return pts.every((p, i) => i === 0 || obstacles.every(o => (skip.has(o.id) && !checkEndpoints) || !segmentHits(pts[i - 1], p, o)));
}

function overlapsCollinear(a1: Pt, a2: Pt, b1: Pt, b2: Pt, min = 4): boolean {
  const vertical = a1[0] === a2[0] && b1[0] === b2[0] && Math.abs(a1[0] - b1[0]) < 1;
  const horizontal = a1[1] === a2[1] && b1[1] === b2[1] && Math.abs(a1[1] - b1[1]) < 1;
  if (vertical) return Math.min(Math.max(a1[1], a2[1]), Math.max(b1[1], b2[1])) - Math.max(Math.min(a1[1], a2[1]), Math.min(b1[1], b2[1])) > min;
  if (horizontal) return Math.min(Math.max(a1[0], a2[0]), Math.max(b1[0], b2[0])) - Math.max(Math.min(a1[0], a2[0]), Math.min(b1[0], b2[0])) > min;
  return false;
}

function sharesNonConvergingSegment(pts: Pt[], fromId: string, toId: string, placed: { from: string; to: string; pts: Pt[] }[]): boolean {
  for (const other of placed) {
    // Edges sharing a source (fan-out) or target (fan-in) are meant to converge.
    if (other.from === fromId || other.to === toId) continue;
    for (let i = 1; i < pts.length; i++) for (let j = 1; j < other.pts.length; j++)
      if (overlapsCollinear(pts[i - 1], pts[i], other.pts[j - 1], other.pts[j])) return true;
  }
  return false;
}

function defaultPoints(from: AnyNode, to: AnyNode): Pt[] {
  const x1 = rightOf(from), x2 = leftOf(to);
  if (Math.abs(from.cy - to.cy) < 2) return [[x1, from.cy], [x2, to.cy]];
  const mx = Math.round((x1 + x2) / 2);
  return [[x1, from.cy], [mx, from.cy], [mx, to.cy], [x2, to.cy]];
}

function sameColRoute(from: AnyNode, to: AnyNode, laid: LayoutNode[], obstacles: Rect[], placed: { from: string; to: string; pts: Pt[] }[]): Pt[] | null {
  const skip = new Set([from.id, to.id]);
  const fromChild = 'parentId' in from, toChild = 'parentId' in to;
  if ((fromChild && !toChild && from.parentId === to.id) || (toChild && !fromChild && to.parentId === from.id)) {
    const parent = fromChild ? to : from, child = fromChild ? from : to;
    const lo = Math.max(innerX(parent), child.x) + 8, hi = Math.min(rightOf(parent), child.x + child.w) - 8;
    if (lo <= hi) {
      const mid = Math.round((lo + hi) / 2);
      for (const x of [mid, mid + 14, mid - 14]) {
        if (x < lo || x > hi) continue;
        const pts: Pt[] = from === parent ? [[x, parent.y + parent.h], [x, child.y]] : [[x, child.y], [x, parent.y + parent.h]];
        if (clear(pts, obstacles, skip, true) && !sharesNonConvergingSegment(pts, from.id, to.id, placed)) return pts;
      }
    }
  }
  if (Math.abs(from.cy - to.cy) < 2 && Math.abs(from.cx - to.cx) > 2) {
    const right = to.cx > from.cx;
    const pts: Pt[] = [[right ? rightOf(from) : leftOf(from), from.cy], [right ? leftOf(to) : rightOf(to), to.cy]];
    if (clear(pts, obstacles, skip, true) && !sharesNonConvergingSegment(pts, from.id, to.id, placed)) return pts;
  }
  const down = to.cy >= from.cy;
  const y1 = down ? from.y + from.h : from.y;
  const y2 = down ? to.y : to.y + to.h;
  if (Math.abs(from.cx - to.cx) < 2) {
    const direct: Pt[] = [[from.cx, y1], [to.cx, y2]];
    if (clear(direct, obstacles, skip, true) && !sharesNonConvergingSegment(direct, from.id, to.id, placed)) return direct;
  }
  const colNodes = laid.filter(n => n.col === colOf(from));
  const colLeft = Math.min(...colNodes.map(n => n.x)), colRight = Math.max(...colNodes.map(n => n.x + n.w));
  if (Math.abs(from.cx - to.cx) < 2) {
    for (const dx of [14, -14]) {
      const shifted: Pt[] = [[from.cx + dx, y1], [to.cx + dx, y2]];
      if (clear(shifted, obstacles, skip, true) && !sharesNonConvergingSegment(shifted, from.id, to.id, placed)) return shifted;
    }
  }
  // 2-bend C-route out of the box sides around an intervening row.
  for (const offset of [20, 32]) for (const side of [1, -1]) {
    const lane = side > 0 ? colRight + offset : colLeft - offset;
    const sx = side > 0 ? rightOf(from) : leftOf(from);
    const tx = side > 0 ? rightOf(to) : leftOf(to);
    const pts: Pt[] = [[sx, from.cy], [lane, from.cy], [lane, to.cy], [tx, to.cy]];
    if (clear(pts, obstacles, skip, true) && !sharesNonConvergingSegment(pts, from.id, to.id, placed)) return pts;
  }
  return null;
}

function fallbackRoute(from: AnyNode, to: AnyNode, laid: LayoutNode[], obstacles: Rect[], placed: { from: string; to: string; pts: Pt[] }[]): Pt[] | null {
  const skip = new Set([from.id, to.id]);
  const fc = colOf(from), tc = colOf(to);
  const forward = tc > fc;
  const x1 = forward ? rightOf(from) : leftOf(from);
  const x2 = forward ? leftOf(to) : rightOf(to);
  const ok = (pts: Pt[]) => clear(pts, obstacles, skip, true) && !sharesNonConvergingSegment(pts, from.id, to.id, placed);

  // 0 bends: straight horizontal anywhere in the vertical overlap of both boxes.
  const overlapTop = Math.max(from.y + 12, to.y + 12);
  const overlapBottom = Math.min(from.y + from.h - 12, to.y + to.h - 12);
  if (overlapTop <= overlapBottom) {
    const mid = Math.round((from.cy + to.cy) / 2);
    for (const y of [mid, mid + 14, mid - 14]) {
      if (y < overlapTop || y > overlapBottom) continue;
      const straight: Pt[] = [[x1, y], [x2, y]];
      if (ok(straight)) return straight;
    }
  }

  // 1 bend: L-route (horizontal out of source into target top/bottom, or vertical out of source into target side).
  if (Math.abs(to.cy - from.cy) >= 20) {
    const toEdgeY = to.cy > from.cy ? to.y : to.y + to.h;
    if ((forward && to.cx > x1 + 14) || (!forward && to.cx < x1 - 14)) {
      const l1: Pt[] = [[x1, from.cy], [to.cx, from.cy], [to.cx, toEdgeY]];
      if (ok(l1)) return l1;
    }
    const fromEdgeY = to.cy > from.cy ? from.y + from.h : from.y;
    if ((forward && x2 > from.cx + 14) || (!forward && x2 < from.cx - 14)) {
      const l2: Pt[] = [[from.cx, fromEdgeY], [from.cx, to.cy], [x2, to.cy]];
      if (ok(l2)) return l2;
    }
  }

  const lo = Math.min(fc, tc), hi = Math.max(fc, tc);
  const left = (c: number) => Math.min(...laid.filter(n => n.col === c).map(n => n.x));
  const right = (c: number) => Math.max(...laid.filter(n => n.col === c).map(n => n.x + n.w));
  const cols = [...new Set(laid.map(n => n.col))].filter(c => c >= lo && c <= hi).sort((a, b) => a - b);
  const gaps = cols.slice(0, -1).map((c, i) => Math.round((right(c) + left(cols[i + 1])) / 2));
  if (!gaps.length) return null;

  // 2 bends: Z-route through a clear column gap.
  const baseY2 = forward ? to.cy : to.y + to.h - 8;
  for (const dy of [0, 12, -12]) for (const gx of forward ? [...gaps].reverse() : gaps) {
    const pts: Pt[] = [[x1, from.cy + dy], [gx, from.cy + dy], [gx, baseY2 + (forward ? dy : 0)], [x2, baseY2 + (forward ? dy : 0)]];
    if (ok(pts)) return pts;
  }

  const spanned = laid.filter(n => n.col >= lo && n.col <= hi);
  const baseBottom = Math.max(...spanned.map(n => n.y + (n.groupH || n.h)));
  const side = forward ? 1 : -1;
  const nearGap = forward ? gaps[gaps.length - 1] : gaps[0];
  const firstGap = forward ? gaps[0] : gaps[gaps.length - 1];
  const fromHasKids = 'children' in from && !!from.children?.length;
  const toHasKids = 'children' in to && !!to.children?.length;

  // 2 bends: clean U-route below the spanned columns (bottom out -> across -> bottom in).
  if (!fromHasKids && !toHasKids) {
    for (const step of [0, 1, 2]) {
      const channelY = baseBottom + 20 + step * 16;
      const dx = step * 12;
      const u: Pt[] = [[from.cx + dx, from.y + from.h], [from.cx + dx, channelY], [to.cx - side * dx, channelY], [to.cx - side * dx, to.y + to.h]];
      if (ok(u)) return u;
    }
  }

  // 3 bends: bottom channel converging onto target's column-gap spine and side port,
  // or leaving a grouped source's side into the bottom channel and target's bottom.
  for (const step of [0, 1, 2]) {
    const channelY = baseBottom + 20 + step * 16;
    if (!fromHasKids) {
      for (const gx of [nearGap, nearGap + side * (12 + step * 8)]) {
        const intoSide: Pt[] = [[from.cx + step * 10, from.y + from.h], [from.cx + step * 10, channelY], [gx, channelY], [gx, to.cy], [x2, to.cy]];
        if (ok(intoSide)) return intoSide;
      }
    }
    if (!toHasKids) {
      const fg = firstGap - side * (step ? 12 : 0);
      const fromSide: Pt[] = [[x1, from.cy], [fg, from.cy], [fg, channelY], [to.cx - side * step * 12, channelY], [to.cx - side * step * 12, to.y + to.h]];
      if (ok(fromSide)) return fromSide;
    }
  }

  // 4 bends: when both endpoints block bottom entry/exit, use side ports via both gaps.
  for (const step of [0, 1, 2]) {
    const channelY = baseBottom + 20 + step * 16;
    const fg = firstGap - side * (12 + step * 8);
    const gx = nearGap + side * (step ? 12 + step * 8 : 0);
    const pts: Pt[] = [[x1, from.cy], [fg, from.cy], [fg, channelY], [gx, channelY], [gx, to.cy], [x2, to.cy]];
    if (ok(pts)) return pts;
  }

  // Last resort: upper channel when every bottom route is blocked.
  const topY = Math.min(...spanned.map(n => n.y));
  for (const step of [0, 1]) {
    const channelY = Math.max(12, topY - 16 - step * 14);
    const pts: Pt[] = [[from.cx, from.y], [from.cx, channelY], [to.cx, channelY], [to.cx, to.y]];
    if (ok(pts)) return pts;
    const fg = firstGap - side * 10, lg = nearGap + side * 10;
    const sidePts: Pt[] = [[x1, from.cy], [fg, from.cy], [fg, channelY], [lg, channelY], [lg, to.cy], [x2, to.cy]];
    if (ok(sidePts)) return sidePts;
  }
  return null;
}

// ── Edge label placement ─────────────────────────────────────────────────────

interface LabelBox { x: number; y: number; w: number; h: number }
const edgeLabelWidth = (text: string) => Math.ceil([...text].length * 6.2 + 4);
const boxesHit = (a: LabelBox, b: LabelBox, pad = 2) =>
  a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;

function placeLabel(
  text: string, from: AnyNode, to: AnyNode, pts: Pt[], outDegree: number,
  placed: LabelBox[], obstacles: Rect[], totalW: number, totalH: number,
): { x: number; y: number; anchor: string; box: LabelBox } {
  const w = edgeLabelWidth(text), h = 13;
  const make = (x: number, y: number, anchor: string) => {
    const bx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { x, y, anchor, box: { x: bx, y: y - 11, w, h } };
  };
  const fits = (box: LabelBox) =>
    box.x >= 2 && box.y >= 2 && box.x + box.w <= totalW - 2 && box.y + box.h <= totalH - 2 &&
    !obstacles.some(o => boxesHit(box, o)) && !placed.some(p => boxesHit(box, p));

  const sameCol = colOf(from) === colOf(to);
  const candidates: { x: number; y: number; anchor: string }[] = [];

  if (sameCol && pts.length === 2 && pts[0][0] === pts[1][0]) {
    candidates.push({ x: pts[0][0] + 12, y: Math.round((pts[0][1] + pts[1][1]) / 2) + 4, anchor: 'start' });
  } else if (pts.length === 2 && pts[0][1] === pts[1][1]) {
    // Centre in the visible gap outside any dashed child-group border.
    const gapLeft = ('children' in from && from.children?.length) ? from.x + from.w + CHILD_PAD : rightOf(from);
    const gapRight = ('children' in to && to.children?.length) ? to.x - CHILD_PAD : leftOf(to);
    const lx = gapRight > gapLeft ? Math.round((gapLeft + gapRight) / 2) : Math.round((pts[0][0] + pts[1][0]) / 2);
    candidates.push({ x: lx, y: pts[0][1] - 6, anchor: 'middle' }, { x: lx, y: pts[0][1] + 16, anchor: 'middle' });
  } else if (pts.length === 4 && pts[0][1] === pts[1][1] && pts[2][1] === pts[3][1]) {
    const mx = pts[1][0];
    if (outDegree > 1 && Math.abs(to.cy - from.cy) > 10) {
      // Fan-out branch: label near the target branch rather than the shared top stem.
      candidates.push({ x: mx - 6, y: pts[2][1] - 4, anchor: 'end' });
    }
    candidates.push({ x: mx, y: Math.round(Math.min(from.cy, to.cy)) - 6, anchor: 'middle' });
  }

  const segs = pts.slice(1).map((b, i) => ({ a: pts[i], b, len: Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]) }))
    .filter(s => s.len >= 16).sort((a, b) => b.len - a.len);
  for (const s of segs) {
    const mx = Math.round((s.a[0] + s.b[0]) / 2), my = Math.round((s.a[1] + s.b[1]) / 2);
    if (s.a[1] === s.b[1]) candidates.push({ x: mx, y: my - 6, anchor: 'middle' }, { x: mx, y: my + 15, anchor: 'middle' });
    else candidates.push({ x: mx + 8, y: my + 4, anchor: 'start' }, { x: mx - 8, y: my + 4, anchor: 'end' });
  }

  for (const c of candidates) {
    const m = make(c.x, c.y, c.anchor);
    if (fits(m.box)) return m;
  }
  const a = pts[0], b = pts[1] || a;
  const x = Math.max(Math.ceil(w / 2) + 2, Math.min(totalW - Math.ceil(w / 2) - 2, Math.round((a[0] + b[0]) / 2)));
  const y = Math.max(13, Math.min(totalH - 3, Math.round((a[1] + b[1]) / 2) - 6));
  return make(x, y, 'middle');
}

// ── SVG rendering ────────────────────────────────────────────────────────────

const THEME_CSS = `
    /* Default: light mode (for rsvg-convert and non-media-query agents) */
    .bg { fill: transparent; }
    .box { fill: #ffffff; stroke: #707070; stroke-width: 1.5; }
    .box-accent { fill: #dbeafe; stroke: #3b82f6; stroke-width: 1.5; }
    .box-green { fill: #74a7ff; stroke: #012f7b; stroke-width: 1.5; }
    .box-warm { fill: #fef3c7; stroke: #d97706; stroke-width: 1.5; }
    .box-purple { fill: #adadad; stroke: #000000; stroke-width: 1.5; }
    .box-teal { fill: #ebebeb; stroke: #474747; stroke-width: 1.5; }
    .box-slate { fill: #a7c6ff; stroke: #0042a9; stroke-width: 1.5; }
    .box-indigo { fill: #dfeed4; stroke: #4e7a27; stroke-width: 1.5; }
    .box-rose { fill: #dfeed4; stroke: #76bb40; stroke-width: 1.5; }
    .box-orange { fill: #ffedd5; stroke: #ea580c; stroke-width: 1.5; }
    .box-cyan { fill: #d9c9fe; stroke: #5e30eb; stroke-width: 1.5; }
    .label { fill: #1a2a40; }
    .sub { fill: #243b53; }
    text { font-family: -apple-system, "Segoe UI", Helvetica, sans-serif; }
    .label { font-size: ${FONT_LABEL}px; font-weight: 600; }
    .sub { font-size: ${FONT_SUB}px; }
    @media (prefers-color-scheme: dark) {
      .bg { fill: transparent; }
      .box { fill: #1a1e2a; stroke: #505050; }
      .box-accent { fill: #0d1e38; stroke: #2b5cb0; }
      .box-green { fill: #0a1a3a; stroke: #4a80d0; }
      .box-warm { fill: #221a10; stroke: #a06020; }
      .box-purple { fill: #222222; stroke: #666666; }
      .box-teal { fill: #1e1e1e; stroke: #666666; }
      .box-slate { fill: #0d1a38; stroke: #4a7ad0; }
      .box-indigo { fill: #1a2810; stroke: #5a8a30; }
      .box-rose { fill: #1a2810; stroke: #5aaa30; }
      .box-orange { fill: #2a1a08; stroke: #f97316; }
      .box-cyan { fill: #1a1030; stroke: #7040d0; }
      .label { fill: #d0daf0; }
      .sub { fill: #90a8c0; }
    }`;

export function renderDiagram(graph: GraphDef): string {
  const { laid, maxY } = layoutNodes(graph.nodes, graph.edges);
  const nodeMap = new Map<string, AnyNode>();
  for (const n of laid) {
    nodeMap.set(n.id, n);
    if (n.children) for (const c of n.children) nodeMap.set(c.id, c);
  }

  const obstacles: Rect[] = laid.flatMap(n => [
    { id: n.id, x: n.parentX, y: n.y, w: n.parentW, h: n.h },
    ...(n.children || []).map(c => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h })),
  ]);
  const outDegree = new Map<string, number>();
  for (const e of graph.edges) outDegree.set(e.from, (outDegree.get(e.from) || 0) + 1);

  const routes = new Map<EdgeDef, { d: string; pts: Pt[] }>();
  const placed: { from: string; to: string; pts: Pt[] }[] = [];
  let routedMaxX = 0, routedMaxY = 0;

  for (const e of graph.edges) {
    const from = nodeMap.get(e.from), to = nodeMap.get(e.to);
    if (!from || !to) continue;
    const fc = colOf(from), tc = colOf(to);
    const skip = new Set([from.id, to.id]);

    if (fc === tc) {
      const pts = sameColRoute(from, to, laid, obstacles, placed);
      if (pts) {
        const d = pts.length === 2 ? `M${pts[0][0]},${pts[0][1]} L${pts[1][0]},${pts[1][1]}` : roundedPath(pts, ARROW_R);
        routes.set(e, { d, pts });
        placed.push({ from: e.from, to: e.to, pts });
        routedMaxX = Math.max(routedMaxX, ...pts.map(p => p[0]));
        routedMaxY = Math.max(routedMaxY, ...pts.map(p => p[1]));
        continue;
      }
    }

    if (tc > fc) {
      const def = defaultPoints(from, to);
      if (clear(def, obstacles, skip)) {
        routes.set(e, { d: orthoPath(from, to, ARROW_R), pts: def });
        placed.push({ from: e.from, to: e.to, pts: def });
        continue;
      }
    }

    const fb = fallbackRoute(from, to, laid, obstacles, placed);
    if (fb) {
      routes.set(e, { d: roundedPath(fb, ARROW_R), pts: fb });
      placed.push({ from: e.from, to: e.to, pts: fb });
      routedMaxX = Math.max(routedMaxX, ...fb.map(p => p[0]));
      routedMaxY = Math.max(routedMaxY, ...fb.map(p => p[1]));
    } else {
      const def = defaultPoints(from, to);
      routes.set(e, { d: orthoPath(from, to, ARROW_R), pts: def });
    }
  }

  let maxRight = 0;
  for (const n of laid) maxRight = Math.max(maxRight, n.x + n.w);
  for (const { e, label } of graph.edges.map(e => ({ e, label: e.label })).filter(x => x.label)) {
    const r = routes.get(e);
    if (r) maxRight = Math.max(maxRight, Math.round((r.pts[0][0] + (r.pts[1]?.[0] ?? r.pts[0][0])) / 2) + Math.ceil(edgeLabelWidth(label!) / 2) - PAD_X + 4);
  }
  const totalW = Math.max(maxRight, routedMaxX) + PAD_X;
  const totalH = Math.max(maxY, routedMaxY ? routedMaxY + 4 : 0) + (graph.title ? 24 : 10);

  // Nodes SVG
  const nodesSvg = laid.map(n => {
    const labelY = n.sub ? n.y + n.h / 2 - 4 : n.y + n.h / 2 + 4;
    const subY = n.y + n.h / 2 + 14;
    const parts = [
      `  <rect data-id="${esc(n.id)}" x="${n.parentX}" y="${n.y}" width="${n.parentW}" height="${n.h}" rx="${BOX_RX}" class="${n.style}"/>`,
      `  <text data-id="${esc(n.id)}" x="${n.cx}" y="${labelY}" text-anchor="middle" class="label">${esc(n.label)}</text>`,
      n.sub ? `  <text data-id="${esc(n.id)}" x="${n.cx}" y="${subY}" text-anchor="middle" class="sub">${esc(n.sub)}</text>` : '',
    ];

    if (n.children && n.children.length) {
      const gx = n.x - CHILD_PAD;
      const gy = n.y - CHILD_PAD;
      const gw = n.w + CHILD_PAD * 2;
      const gh = (n.groupH || n.h) + CHILD_PAD * 2;
      parts.unshift(`  <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="12" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>`);

      for (const c of n.children) {
        const cLabelY = c.sub ? c.y + c.h / 2 - 3 : c.y + c.h / 2 + 4;
        const cSubY = c.y + c.h / 2 + 11;
        parts.push(
          `  <rect data-id="${esc(c.id)}" x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="6" class="${c.style}"/>`,
          `  <text data-id="${esc(c.id)}" x="${c.cx}" y="${cLabelY}" text-anchor="middle" class="label" style="font-size:11px">${esc(c.label)}</text>`,
          c.sub ? `  <text data-id="${esc(c.id)}" x="${c.cx}" y="${cSubY}" text-anchor="middle" class="sub" style="font-size:9px">${esc(c.sub)}</text>` : '',
        );
      }
    }

    return parts.filter(Boolean).join('\n');
  }).join('\n\n');

  // Edges SVG
  const placedLabels: LabelBox[] = [];
  const edgesSvg = graph.edges.map(e => {
    const from = nodeMap.get(e.from);
    const to = nodeMap.get(e.to);
    const route = routes.get(e);
    if (!from || !to || !route) return `<!-- missing: ${e.from} → ${e.to} -->`;

    const color = e.color || (e.accent ? '#3b82f6' : '#5070a0');
    const markerId = e.accent ? 'ahs' : 'ah';
    let svg = `  <path data-from="${esc(e.from)}" data-to="${esc(e.to)}" d="${route.d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" marker-end="url(#${markerId})"/>`;

    if (e.label) {
      const lbl = placeLabel(e.label, from, to, route.pts, outDegree.get(e.from) || 1, placedLabels, obstacles, totalW, totalH);
      placedLabels.push(lbl.box);
      const anchor = lbl.anchor === 'start' ? '' : ` text-anchor="${lbl.anchor}"`;
      svg += `\n  <text data-from="${esc(e.from)}" data-to="${esc(e.to)}" x="${lbl.x}" y="${lbl.y}"${anchor} class="sub edge-label">${esc(e.label)}</text>`;
    }
    return svg;
  }).join('\n');

  const titleSvg = graph.title
    ? `  <text x="${totalW / 2}" y="${totalH - 4}" text-anchor="middle" class="sub">${esc(graph.title)}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${totalH}">
  <style>${THEME_CSS}
  </style>
  <defs>
    <marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8z" fill="#5070a0" stroke="none"/>
    </marker>
    <marker id="ahs" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8z" fill="#3b82f6" stroke="none"/>
    </marker>
  </defs>
  <rect width="${totalW}" height="${totalH}" class="bg" rx="8"/>

${nodesSvg}

${edgesSvg}

${titleSvg}
</svg>`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── CLI ──────────────────────────────────────────────────────────────────────

if (import.meta.main) {
  await import("./project-paths");
  const [input, output] = Bun.argv.slice(2);
  if (!input) {
    console.log("Usage: bun diagram-render.ts <input.json> [output.svg]");
    process.exit(1);
  }
  const graph: GraphDef = await Bun.file(input).json();
  const svg = renderDiagram(graph);
  if (output) {
    await Bun.write(output, svg);
    console.log(`Wrote ${output}`);
  } else {
    console.log(svg);
  }
}
