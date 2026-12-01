#!/usr/bin/env bun
/**
 * diagram-render.ts — Build-time SVG diagram renderer.
 *
 * Input: JSON graph definition (nodes + edges)
 * Output: SVG with auto-layout (left-to-right), orthogonal arrows, dark/light theme
 *
 * Usage: bun diagram-render.ts <input.json> [output.svg]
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

const COL_WIDTH = 200;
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

// ── Layout engine ────────────────────────────────────────────────────────────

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
  label: string;
  sub: string;
  style: string;
  parentCol: number;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

function layoutNodes(nodes: NodeDef[]): { laid: LayoutNode[]; cols: number; maxY: number } {
  const byCol = new Map<number, NodeDef[]>();
  let autoCol = 0;

  for (const n of nodes) {
    const col = n.column ?? autoCol++;
    if (!byCol.has(col)) byCol.set(col, []);
    byCol.get(col)!.push({ ...n, column: col });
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

  // Compute column X positions based on actual widths
  const sortedCols = [...byCol.keys()].sort((a, b) => a - b);
  const colX = new Map<number, number>();
  let curX = PAD_X;
  for (const col of sortedCols) {
    colX.set(col, curX);
    curX += (colMaxW.get(col) || BOX_W) + COL_GAP;
  }

  // Pass 2: layout nodes with proper X positions
  const laid: LayoutNode[] = [];
  let maxCol = 0;
  let maxY = 0;

  for (const [col, colNodes] of byCol) {
    colNodes.sort((a, b) => (a.row ?? 0) - (b.row ?? 0));
    let nextY = PAD_Y;
    const baseX = colX.get(col) || PAD_X;
    const colW = colMaxW.get(col) || BOX_W;

    for (const n of colNodes) {
      const y = n.row !== undefined ? PAD_Y + n.row * (ROW_HEIGHT + ROW_GAP) : nextY;
      const hasChildren = n.children && n.children.length > 0;

      let layoutChildren: LayoutChild[] | undefined;
      let groupH = BOX_H;
      let groupW = BOX_W;

      if (hasChildren) {
        const kids = n.children!;
        const totalChildW = kids.length * CHILD_W + (kids.length - 1) * CHILD_GAP;
        groupW = Math.max(BOX_W, totalChildW + CHILD_PAD * 2);
        const childStartX = baseX + (colW - totalChildW) / 2;
        const childY = y + BOX_H + CHILD_PAD;
        groupH = BOX_H + CHILD_PAD + CHILD_H + CHILD_PAD;

        layoutChildren = kids.map((c, i) => {
          const cx = childStartX + i * (CHILD_W + CHILD_GAP);
          return {
            id: c.id,
            label: c.label,
            sub: c.sub || '',
            style: resolveStyle(c),
            parentCol: col,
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

type Pt = [number, number];
interface Rect { id: string; x: number; y: number; w: number; h: number }
type AnyNode = LayoutNode | LayoutChild;

const innerX = (n: AnyNode) => 'parentX' in n ? n.parentX : n.x;
const innerW = (n: AnyNode) => 'parentW' in n ? n.parentW : n.w;
const colOf = (n: AnyNode) => 'col' in n ? n.col : n.parentCol;
const rightOf = (n: AnyNode) => innerX(n) + innerW(n);
const leftOf = (n: AnyNode) => innerX(n);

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

// Axis-aligned segments only; the 1.5 px inset matches the diagram audit.
function segmentHits(a: Pt, b: Pt, r: Rect, inset = 1.5): boolean {
  return Math.max(a[0], b[0]) > r.x + inset && Math.min(a[0], b[0]) < r.x + r.w - inset &&
    Math.max(a[1], b[1]) > r.y + inset && Math.min(a[1], b[1]) < r.y + r.h - inset;
}

function clear(pts: Pt[], obstacles: Rect[], skip: Set<string>, checkEndpoints = false): boolean {
  return pts.every((p, i) => i === 0 || obstacles.every(o => (skip.has(o.id) && !checkEndpoints) || !segmentHits(pts[i - 1], p, o)));
}

function colBounds(laid: LayoutNode[], col: number): { left: number; right: number } {
  const nodes = laid.filter(n => n.col === col);
  return { left: Math.min(...nodes.map(n => n.x)), right: Math.max(...nodes.map(n => n.x + n.w)) };
}

function overlapsCollinear(a1: Pt, a2: Pt, b1: Pt, b2: Pt, min = 4): boolean {
  const vertical = a1[0] === a2[0] && b1[0] === b2[0] && Math.abs(a1[0] - b1[0]) < 1;
  const horizontal = a1[1] === a2[1] && b1[1] === b2[1] && Math.abs(a1[1] - b1[1]) < 1;
  if (vertical) return Math.min(Math.max(a1[1], a2[1]), Math.max(b1[1], b2[1])) - Math.max(Math.min(a1[1], a2[1]), Math.min(b1[1], b2[1])) > min;
  if (horizontal) return Math.min(Math.max(a1[0], a2[0]), Math.max(b1[0], b2[0])) - Math.max(Math.min(a1[0], a2[0]), Math.min(b1[0], b2[0])) > min;
  return false;
}

function routeOverlaps(a: Pt[], b: Pt[]): boolean {
  for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++)
    if (overlapsCollinear(a[i - 1], a[i], b[j - 1], b[j])) return true;
  return false;
}

function directRoute(from: AnyNode, to: AnyNode): Pt[] {
  const fc = colOf(from), tc = colOf(to);
  if (fc === tc) {
    const down = to.cy >= from.cy;
    return [[from.cx, down ? from.y + from.h : from.y], [to.cx, down ? to.y : to.y + to.h]];
  }
  const forward = tc > fc;
  const x1 = forward ? rightOf(from) : leftOf(from);
  const x2 = forward ? leftOf(to) : rightOf(to);
  if (Math.abs(from.cy - to.cy) < 2) return [[x1, from.cy], [x2, to.cy]];
  const mx = Math.round((x1 + x2) / 2);
  return [[x1, from.cy], [mx, from.cy], [mx, to.cy], [x2, to.cy]];
}

function routeCandidates(from: AnyNode, to: AnyNode, laid: LayoutNode[], obstacles: Rect[]): Pt[][] {
  const fc = colOf(from), tc = colOf(to), skip = new Set([from.id, to.id]);
  const result: Pt[][] = [];
  if (fc === tc) {
    const fromParent = 'parentCol' in from;
    const toParent = 'parentCol' in to;
    const sameGroupParentChild = (fromParent && !toParent && from.parentCol === to.col)
      || (toParent && !fromParent && to.parentCol === from.col);
    if (sameGroupParentChild) {
      const parent = fromParent ? to : from, child = fromParent ? from : to;
      const overlapLeft = Math.max(innerX(parent), child.x), overlapRight = Math.min(rightOf(parent), child.x + child.w);
      if (overlapLeft <= overlapRight) {
        const x = Math.round((overlapLeft + overlapRight) / 2);
        const parentToChild: Pt[] = [[x, parent.y + parent.h], [x, child.y]];
        const route = from === parent ? parentToChild : [...parentToChild].reverse();
        if (clear(route, obstacles, skip, true)) result.push(route);
      }
    }
    // Same-row children use their facing side ports; this avoids a diagonal
    // through the source/target interiors before the lane search begins.
    if (Math.abs(from.cy - to.cy) < 2 && Math.abs(from.cx - to.cx) > 2) {
      const rightward = to.cx > from.cx;
      const startX = rightward ? rightOf(from) : leftOf(from);
      const endX = rightward ? leftOf(to) : rightOf(to);
      const sideRoute: Pt[] = [[startX, from.cy], [endX, to.cy]];
      if (clear(sideRoute, obstacles, skip, true)) result.push(sideRoute);
    }
    const down = to.cy >= from.cy;
    const y1 = down ? from.y + from.h : from.y;
    const y2 = down ? to.y : to.y + to.h;
    if (Math.abs(from.cx - to.cx) < 2) {
      const direct: Pt[] = [[from.cx, y1], [to.cx, y2]];
      if (clear(direct, obstacles, skip, true)) result.push(direct);
    }
    const bounds = colBounds(laid, fc);
    for (const offset of [6, 18, 30]) for (const side of [-1, 1]) for (const port of [12, -12, 0]) {
      const lane = side < 0 ? bounds.left - offset : bounds.right + offset;
      const fromX = from.cx + port, toX = to.cx + port;
      const fromApproach = y1 + (down ? 12 + offset : -12 - offset);
      const toApproach = y2 + (down ? -12 - offset : 12 + offset);
      const pts: Pt[] = [[fromX, y1], [fromX, fromApproach], [lane, fromApproach], [lane, toApproach], [toX, toApproach], [toX, y2]];
      if (clear(pts, obstacles, skip, true)) result.push(pts);
    }
    return result;
  }

  const forward = tc > fc;
  const direct = directRoute(from, to);
  if (forward && clear(direct, obstacles, skip)) result.push(direct);
  const portOffsets = [0, -8, 8, -16, 16];
  if (forward) for (const sourceOffset of portOffsets) for (const targetOffset of portOffsets) {
    if (!sourceOffset && !targetOffset) continue;
    const y1 = from.cy + sourceOffset, y2 = to.cy + targetOffset;
    const x1 = rightOf(from), x2 = leftOf(to), mx = Math.round((x1+x2)/2);
    const pts: Pt[] = Math.abs(y1-y2)<2 ? [[x1,y1],[x2,y2]] : [[x1,y1],[mx,y1],[mx,y2],[x2,y2]];
    if (clear(pts,obstacles,skip)) result.push(pts);
  }
  const lo = Math.min(fc, tc), hi = Math.max(fc, tc);
  const cols = [...new Set(laid.map(n => n.col))].filter(c => c >= lo && c <= hi).sort((a,b)=>a-b);
  const gaps = cols.slice(0, -1).map((c, i) => Math.round((colBounds(laid, c).right + colBounds(laid, cols[i + 1]).left) / 2));
  const ordered = forward ? [...gaps].reverse() : gaps;
  const x1 = forward ? rightOf(from) : leftOf(from);
  const x2 = forward ? leftOf(to) : rightOf(to);
  for (const sourceOffset of portOffsets) for (const targetOffset of portOffsets) {
    const y1 = from.cy + sourceOffset, y2 = (forward ? to.cy : to.y + to.h - 8) + targetOffset;
    for (const shift of [0, -12, 12, -24, 24]) for (const base of ordered) {
      const gx = base + shift;
      const pts: Pt[] = [[x1, y1], [gx, y1], [gx, y2], [x2, y2]];
      if (clear(pts, obstacles, skip)) result.push(pts);
    }
  }
  if (!gaps.length) return result;
  const spanned = laid.filter(n => n.col >= lo && n.col <= hi);
  const topY = Math.min(...spanned.map(n => n.y));
  // Prefer an upper channel when a grouped target makes the lower channel
  // impassable. Both source and target stubs enter along the side normal.
  for (const shift of [0, 12, 24, 36]) {
    const channelY = Math.max(6, topY - 14 - shift);
    const fromSide = forward ? rightOf(from) : leftOf(from);
    const toSide = forward ? leftOf(to) : rightOf(to);
    const firstGap = forward ? gaps[0] - shift / 2 : gaps[gaps.length - 1] + shift / 2;
    const lastGap = forward ? gaps[gaps.length - 1] + 8 + shift / 2 : gaps[0] - 8 - shift / 2;
    const sourceY = from.cy + (shift / 6 - 3);
    const targetY = to.y - 12 - shift / 3;
    const pts: Pt[] = [[fromSide, sourceY], [firstGap, sourceY], [firstGap, channelY], [lastGap, channelY], [lastGap, targetY], [to.cx, targetY], [to.cx, to.y]];
    if (clear(pts, obstacles, skip)) result.push(pts);
  }
  const baseY = Math.max(...spanned.map(n => n.y + (n.groupH || n.h))) + 14;
  const side = forward ? 1 : -1;
  const nearGap = forward ? gaps[gaps.length - 1] : gaps[0];
  const toBottom = to.y + to.h;
  for (const shift of [0, 14, 28, 42]) {
    const channelY = baseY + shift;
    const gx = nearGap + side * (12 + shift / 2);
    const ex = to.cx - side * (16 + shift / 3);
    const approachY = toBottom + 14 + shift;
    for (const startOffset of [-16, -8, 0, 8, 16]) {
      const sx = from.cx + startOffset;
      const fromSide = forward ? rightOf(from) : leftOf(from);
      const entryGap = forward ? gaps[0] + startOffset / 2 : gaps[gaps.length - 1] + startOffset / 2;
      const sidePts: Pt[] = [[fromSide, from.cy + startOffset / 2], [entryGap, from.cy + startOffset / 2], [entryGap, channelY], [gx, channelY], [gx, approachY], [ex, approachY], [ex, toBottom]];
      if (clear(sidePts, obstacles, skip)) result.push(sidePts);
      const pts: Pt[] = [[sx, from.y + from.h], [sx, channelY], [gx, channelY], [gx, approachY], [ex, approachY], [ex, toBottom]];
      if (clear(pts, obstacles, skip)) result.push(pts);
    }
  }
  return result;
}

interface LabelBox { x: number; y: number; w: number; h: number }
const edgeLabelWidth = (text: string) => Math.ceil([...text].length * 5.7 + 4);

function boxesOverlap(a: LabelBox, b: LabelBox, padding = 2): boolean {
  return a.x-padding < b.x+b.w && a.x+a.w+padding > b.x && a.y-padding < b.y+b.h && a.y+a.h+padding > b.y;
}

function labelPoint(text: string, route: Pt[], reserved: Pt[][], placed: LabelBox[], obstacles: Rect[], widthLimit: number, heightLimit: number): { x: number; y: number; anchor: string; box: LabelBox } {
  const width = edgeLabelWidth(text), height = 13;
  const segments = route.slice(1).map((b, i) => ({ a: route[i], b, len: Math.hypot(b[0]-route[i][0], b[1]-route[i][1]) }))
    .filter(s => s.len >= 12).sort((a,b)=>b.len-a.len);
  for (const seg of segments) {
    const horizontal = seg.a[1] === seg.b[1];
    if (reserved.some(r => r.slice(1).some((b,i)=>overlapsCollinear(seg.a,seg.b,r[i],b)))) continue;
    for (const ratio of [0.5, 0.3, 0.7]) {
      const p = { x: Math.round(seg.a[0]+(seg.b[0]-seg.a[0])*ratio), y: Math.round(seg.a[1]+(seg.b[1]-seg.a[1])*ratio) };
      const offsets = horizontal ? [-8, -32, -48, 13, 38, 54] : [0, 16, -16, 32, -32, 48];
      const placements = horizontal
        ? offsets.map(offset => ({ x:p.x, baseline:p.y+offset, anchor:"middle" }))
        : offsets.flatMap(offset => [{ x:p.x+8, baseline:p.y+offset, anchor:"start" }, { x:p.x-8, baseline:p.y+offset, anchor:"end" }]);
      for (const {x,baseline,anchor} of placements) {
        const box = { x:anchor==="middle"?x-width/2:anchor==="end"?x-width:x, y:baseline-height, w:width, h:height };
        const outside = box.x < 2 || box.y < 2 || box.x + box.w > widthLimit - 2 || box.y + box.h > heightLimit - 2;
        const hits = outside || obstacles.some(o => boxesOverlap(box,o)) || placed.some(other => boxesOverlap(box,other));
        if (!hits) return { x, y:baseline, anchor, box };
      }
    }
  }
  const a=route[0],b=route[1]||a;
  const x=Math.max(width/2+2,Math.min(widthLimit-width/2-2,Math.round((a[0]+b[0])/2)));
  const y=Math.max(height+2,Math.min(heightLimit-2,Math.round((a[1]+b[1])/2)-7));
  return {x,y,anchor:"middle",box:{x:x-width/2,y:y-height,w:width,h:height}};
}

// ── SVG rendering ────────────────────────────────────────────────────────────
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
    .edge-label { font-size: 10px; }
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
  const { laid, cols, maxY } = layoutNodes(graph.nodes);
  // Build node map including children
  const nodeMap = new Map<string, LayoutNode | LayoutChild>();
  for (const n of laid) {
    nodeMap.set(n.id, n);
    if (n.children) for (const c of n.children) nodeMap.set(c.id, c);
  }

  const obstacles: Rect[] = laid.flatMap(n => [
    { id: n.id, x: n.parentX, y: n.y, w: n.parentW, h: n.h },
    ...(n.children || []).map(c => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h })),
  ]);
  const routes = new Map<EdgeDef, Pt[]>();
  const usedRoutes: Pt[][] = [];
  let routedMaxX = 0, routedMaxY = 0;
  for (const e of graph.edges) {
    const from = nodeMap.get(e.from), to = nodeMap.get(e.to);
    if (!from || !to) continue;
    const candidates = routeCandidates(from, to, laid, obstacles);
    const parentChild = ('parentCol' in from && laid.find(n => n.id === e.to)?.children?.some(c => c.id === e.from))
      || ('parentCol' in to && laid.find(n => n.id === e.from)?.children?.some(c => c.id === e.to));
    const pts = (parentChild && candidates[0])
      || candidates.find(candidate => !usedRoutes.some(route => routeOverlaps(candidate, route)))
      || candidates[0]
      || directRoute(from, to);
    routes.set(e, pts);
    usedRoutes.push(pts);
    routedMaxX = Math.max(routedMaxX, ...pts.map(p => p[0]));
    routedMaxY = Math.max(routedMaxY, ...pts.map(p => p[1]));
  }

  // Compute total width accounting for nodes wider than COL_WIDTH
  let maxRight = 0;
  for (const n of laid) {
    maxRight = Math.max(maxRight, n.x + n.w);
  }
  const totalW = Math.max(maxRight, routedMaxX) + PAD_X;
  const routeBottom = routedMaxY ? routedMaxY + (graph.edges.some(edge => edge.label) ? 18 : 4) : 0;
  const totalH = Math.max(maxY + (graph.title ? 24 : 10), routeBottom + (graph.title ? 24 : 0));

  // Nodes SVG
  const nodesSvg = laid.map(n => {
    const labelY = n.sub ? n.y + n.h / 2 - 4 : n.y + n.h / 2 + 4;
    const subY = n.y + n.h / 2 + 14;
    // If node has children, centre the parent rect within the column
    const hasKids = n.children && n.children.length > 0;
    const parts = [
      `  <rect data-id="${esc(n.id)}" x="${n.parentX}" y="${n.y}" width="${n.parentW}" height="${n.h}" rx="${BOX_RX}" class="${n.style}"/>`,
      `  <text data-id="${esc(n.id)}" x="${n.cx}" y="${labelY}" text-anchor="middle" class="label">${esc(n.label)}</text>`,
      n.sub ? `  <text data-id="${esc(n.id)}" x="${n.cx}" y="${subY}" text-anchor="middle" class="sub">${esc(n.sub)}</text>` : '',
    ];

    // Render children group
    if (n.children && n.children.length) {
      // Dashed group container around parent + children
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
    if (!from || !to) return `<!-- missing: ${e.from} → ${e.to} -->`;

    const color = e.color || (e.accent ? '#3b82f6' : '#5070a0');
    const markerId = e.accent ? 'ahs' : 'ah';
    const pts = routes.get(e)!;
    const d = roundedPath(pts, ARROW_R);
    let svg = `  <path data-from="${esc(e.from)}" data-to="${esc(e.to)}" d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" marker-end="url(#${markerId})"/>`;

    if (e.label) {
      const otherRoutes = usedRoutes.filter(route => route !== pts);
      const { x, y, anchor, box } = labelPoint(e.label, pts, otherRoutes, placedLabels, obstacles, totalW, totalH);
      placedLabels.push(box);
      svg += `\n  <text data-from="${esc(e.from)}" data-to="${esc(e.to)}" x="${x}" y="${y}" text-anchor="${anchor}" class="sub edge-label">${esc(e.label)}</text>`;
    }
    return svg;
  }).join('\n');

  // Title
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
