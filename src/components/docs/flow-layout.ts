/** Places the nodes and wires of a `FlowGraph` at build time, so the drawing ships as plain HTML and SVG. */

/** What a node is. Each kind has its own color, in `src/styles/tokens.css`. */
export type FlowNodeKind = 'terminal' | 'story' | 'task' | 'condition' | 'flow';

export interface FlowList {
  label?: string;
  kind?: 'task' | 'condition';
  items: string[];
}

export interface FlowNode {
  id: string;
  title: string;
  kind: FlowNodeKind;
  /** What the node holds, below its line */
  lists?: FlowList[];
  /** Names of the outputs, from top to bottom. Leave it out for a single one without a name */
  outputs?: string[];
}

/** `['from', 'to']`, or `['from:Output', 'to']` for one output of many */
export type FlowLink = [from: string, to: string];

export interface PlacedNode extends FlowNode {
  outputs: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  hasInput: boolean;
  hasOutput: boolean;
}

export interface FlowLayout {
  nodes: PlacedNode[];
  wires: Array<{ path: string; kind: FlowNodeKind }>;
  width: number;
  height: number;
}

/** Heights in px. `components.css` draws the rows with the same ones. */
export const TITLE_HEIGHT = 32;
export const PIN_HEIGHT = 24;
export const ROW_HEIGHT = 22;
const BODY_PADDING = 8;

const COLUMN_GAP = 52;
const ROW_GAP = 22;
const PADDING = 20;
const MIN_WIDTH = 92;
const MAX_WIDTH = 290;
const CORNER = 8;

/** A graph wider than this continues in another band below, like the lines of a text. */
const BAND_WIDTH = 690;
const BAND_GAP = 26;
const LANE_GAP = 9;

type Point = [x: number, y: number];

const getThreadY = (node: PlacedNode) => node.y + TITLE_HEIGHT + PIN_HEIGHT / 2;

const getOutputY = (node: PlacedNode, output: string | undefined) =>
  getThreadY(node) + Math.max(0, node.outputs.indexOf(output ?? '')) * PIN_HEIGHT;

function measure(node: FlowNode): Pick<PlacedNode, 'width' | 'height'> {
  const outputs = node.outputs ?? [];
  const lists = node.lists ?? [];
  const texts = [
    node.title.length * 7.3 + 30,
    ...outputs.map((name) => name.length * 6.6 + 64),
    ...lists.flatMap(({ label = '', items }) => [label.length * 6.4 + 28, ...items.map((item) => item.length * 6.5 + 40)]),
  ];
  const rows = lists.reduce((sum, { label, items }) => sum + (label ? 1 : 0) + items.length, 0);
  return {
    width: Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, ...texts))),
    height: TITLE_HEIGHT + Math.max(1, outputs.length) * PIN_HEIGHT + (rows > 0 ? rows * ROW_HEIGHT + BODY_PADDING : 0),
  };
}

/** Column of each node: the longest way to it. A link that goes back is not counted. */
function getColumns(nodes: FlowNode[], links: Array<{ from: string; to: string }>): Map<string, number> {
  const columns = new Map<string, number>();
  const open = new Set<string>();

  const visit = (id: string, column: number) => {
    if (open.has(id) || (columns.get(id) ?? -1) >= column) return;
    columns.set(id, column);
    open.add(id);
    links.filter(({ from }) => from === id).forEach(({ to }) => visit(to, column + 1));
    open.delete(id);
  };
  const reached = new Set(links.map(({ to }) => to));
  nodes.filter(({ id }) => !reached.has(id)).forEach(({ id }) => visit(id, 0));
  nodes.filter(({ id }) => !columns.has(id)).forEach(({ id }) => visit(id, 0));
  return columns;
}

/** Straight segments with round corners. */
function toPath(points: Point[]): string {
  return points
    .map(([x, y], idx) => {
      const previous = points[idx - 1];
      const next = points[idx + 1];
      if (!previous) return `M${x} ${y}`;
      if (!next) return `L${x} ${y}`;
      const before = Math.hypot(x - previous[0], y - previous[1]);
      const after = Math.hypot(next[0] - x, next[1] - y);
      const radius = Math.min(CORNER, before / 2, after / 2);
      if (radius < 1) return `L${x} ${y}`;
      const towards = ([tx, ty]: Point, length: number) =>
        `${x + ((tx - x) / length) * radius} ${y + ((ty - y) / length) * radius}`;
      return `L${towards(previous, before)}Q${x} ${y} ${towards(next, after)}`;
    })
    .join('');
}

/** Bands of columns, each one as wide as the page allows. */
function getBands(columns: PlacedNode[][]): PlacedNode[][][] {
  const bands: PlacedNode[][][] = [];
  let used = Infinity;
  for (const column of columns) {
    const width = Math.max(...column.map((node) => node.width));
    if (used + COLUMN_GAP + width > BAND_WIDTH - PADDING) {
      bands.push([]);
      used = PADDING - COLUMN_GAP;
    }
    bands.at(-1)!.push(column);
    used += COLUMN_GAP + width;
  }
  return bands;
}

export function layoutFlow(input: FlowNode[], links: FlowLink[]): FlowLayout {
  const byId = new Map<string, PlacedNode>();
  const getNode = (id: string) => {
    const node = byId.get(id);
    if (!node) throw new Error(`FlowGraph: a link uses "${id}", which is not a node.`);
    return node;
  };
  for (const node of input) {
    byId.set(node.id, { ...node, ...measure(node), outputs: node.outputs ?? [], x: 0, y: 0, hasInput: false, hasOutput: false });
  }
  const connections = links.map(([origin, target]) => {
    const [, from = origin, output] = origin.match(/^([^:]+):(.+)$/) ?? [];
    return { from: getNode(from), output, to: getNode(target) };
  });
  connections.forEach(({ from, to }) => {
    from.hasOutput = true;
    to.hasInput = true;
  });

  const nodes = [...byId.values()];
  const columnOf = getColumns(input, connections.map(({ from, to }) => ({ from: from.id, to: to.id })));
  const columns: PlacedNode[][] = [];
  nodes.forEach((node) => (columns[columnOf.get(node.id) ?? 0] ??= []).push(node));
  const bands = getBands(columns);
  const bandOf = new Map(bands.flatMap((band, index) => band.flat().map((node) => [node, index] as const)));
  const getBand = (node: PlacedNode) => bandOf.get(node)!;
  const isBackwards = (from: PlacedNode, to: PlacedNode) => columnOf.get(to.id)! <= columnOf.get(from.id)!;

  /** Horizontal lanes below each band. The wires that go to the same node share one. */
  const lanes = bands.map(() => [] as PlacedNode[]);
  for (const { from, to } of connections) {
    const isSameBand = getBand(from) === getBand(to);
    if (isSameBand && !isBackwards(from, to)) continue;
    const used = isSameBand ? [getBand(from)] : [getBand(from), getBand(to) - 1];
    used.filter((band) => band >= 0 && !lanes[band].includes(to)).forEach((band) => lanes[band].push(to));
  }

  const bottoms: number[] = [];
  let top = PADDING;
  for (const [index, band] of bands.entries()) {
    let x = PADDING;
    for (const column of band) {
      const wishes = column.map((node) => {
        const sources = connections.filter(({ from, to }) => to === node && !isBackwards(from, to));
        const heights = sources.map(({ from, output }) => getOutputY(from, output) - TITLE_HEIGHT - PIN_HEIGHT / 2);
        const wish = heights.length > 0 ? Math.min(...heights) : 0;
        return { node, wish, y: sources.some(({ from }) => getBand(from) === index) ? Math.max(top, wish) : top };
      });
      wishes.sort((a, b) => a.wish - b.wish);

      let bottom = -Infinity;
      for (const { node, y } of wishes) {
        node.x = x;
        node.y = Math.max(y, bottom + ROW_GAP);
        bottom = node.y + node.height;
      }
      x += Math.max(...column.map((node) => node.width)) + COLUMN_GAP;
    }
    bottoms.push(Math.max(...band.flat().map((node) => node.y + node.height)));
    top = bottoms[index] + BAND_GAP + lanes[index].length * LANE_GAP;
  }

  const right = Math.max(...nodes.map((node) => node.x + node.width));
  const getLane = (band: number, target: PlacedNode) =>
    band < 0 ? PADDING / 2 : bottoms[band] + BAND_GAP / 2 + lanes[band].indexOf(target) * LANE_GAP;

  const wires = connections.map(({ from, output, to }) => {
    const start: Point = [from.x + from.width, getOutputY(from, output)];
    const end: Point = [to.x, getThreadY(to)];
    const band = bands[getBand(from)];
    const isBlocked = (y: number, left: number, limit: number) =>
      band.flat().some((node) => node.x < limit && node.x + node.width > left && y > node.y - 6 && y < node.y + node.height + 6);

    // Neighbours turn at different places, so two wires do not run on top of each other
    const column = band.find((members) => members.includes(from))!;
    const shift = (column.indexOf(from) * 6 + Math.max(0, from.outputs.indexOf(output ?? '')) * 5) % 26;
    const leave = Math.max(...column.map((node) => node.x + node.width)) + 13 + shift;
    const arrive = end[0] - 13;

    const points: Point[] = [start];
    if (getBand(from) !== getBand(to)) {
      const down = getLane(getBand(from), to);
      points.push([leave, start[1]], [leave, down]);
      if (getBand(to) !== getBand(from) + 1) {
        const side = getBand(to) > getBand(from) ? right + 8 : 6;
        const across = getLane(getBand(to) - 1, to);
        points.push([side, down], [side, across], [arrive, across]);
      } else {
        points.push([arrive, down]);
      }
      points.push([arrive, end[1]]);
    } else if (isBackwards(from, to) || (isBlocked(end[1], leave, arrive) && isBlocked(start[1], leave, arrive))) {
      const lane = lanes[getBand(from)].includes(to) ? getLane(getBand(from), to) : bottoms[getBand(from)] + 8;
      points.push([leave, start[1]], [leave, lane], [arrive, lane], [arrive, end[1]]);
    } else if (start[1] !== end[1]) {
      const turn = isBlocked(end[1], leave, arrive) ? arrive : leave;
      points.push([turn, start[1]], [turn, end[1]]);
    }
    points.push(end);
    return { path: toPath(points), kind: from.kind };
  });

  return { nodes, wires, width: right + PADDING, height: top - BAND_GAP + PADDING };
}
