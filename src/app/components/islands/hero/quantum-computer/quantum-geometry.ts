export interface DrawingPath {
  readonly d: string;
  readonly fill: string;
  readonly stroke: string;
  readonly width: number;
}

function metal(id: string, colors: readonly [number, string][]) {
  return {id, stops: colors.map(([offset, color]) => ({offset: offset + '%', color}))};
}

export const QUANTUM_GRADIENTS = [
  metal('qc-brass', [[0, '#65431e'], [13, '#cc994b'], [25, '#ffe3a1'], [38, '#9d6b29'],
    [55, '#c99440'], [65, '#f4d896'], [84, '#81571e'], [100, '#dcc18a']]),
  metal('qc-steel', [[0, '#56575a'], [16, '#b4bab7'], [25, '#e1e3d7'], [44, '#858881'],
    [62, '#d7d8c9'], [85, '#525457'], [100, '#a5a89f']]),
  metal('qc-copper', [[0, '#6c4030'], [22, '#d4976e'], [33, '#edbc90'], [61, '#a56847'],
    [82, '#bb825b'], [100, '#f6c699']]),
  metal('qc-machined', [[0, '#5b3c1d'], [18, '#8a6537'], [38, '#aa8047'], [52, '#77502a'],
    [72, '#5d4024'], [90, '#97703c'], [100, '#745028']]),
];

const brass = 'url(#qc-brass) #bd914c';
const steel = 'url(#qc-steel) #b8bbb2';
const copper = 'url(#qc-copper) #c08a67';
const goldEdge = '#e2c083';
const goldShade = '#896230';
const tau = Math.PI * 2;
const centerX = 260;
const round = (n: number) => Math.round(n * 10) / 10;
const pair = (x: number, y: number) => round(x) + ' ' + round(y);
const path = (d: string, fill: string, stroke = 'none', width = 0.75): DrawingPath =>
  ({d, fill, stroke, width});
const line = (d: string, stroke: string, width = 0.75) => path(d, 'none', stroke, width);

function ellipse(x: number, y: number, radius: number, minor: number) {
  const arc = 'a' + pair(radius, minor) + ' 0 1 0 ';
  return 'M' + pair(x - radius, y) + arc + pair(radius * 2, 0) + arc + pair(-radius * 2, 0) + 'Z';
}

interface Plate {
  height: number;
  radius: number;
  thickness: number;
}

const plates: Plate[] = [
  {height: 53, radius: 148, thickness: 9},
  {height: 123, radius: 136, thickness: 7},
  {height: 187, radius: 127, thickness: 5.5},
  {height: 246, radius: 116, thickness: 5},
  {height: 300, radius: 108, thickness: 4.5},
  {height: 352, radius: 104, thickness: 6},
];

// Positive depth faces the reader. Looking slightly up exposes the feedthroughs
// on each plate's underside, as on a suspended dilution refrigerator.
class Projection {
  readonly depthScale: number;
  private readonly heightScale: number;

  readonly yaw: number;

  constructor(yaw: number, tilt: number) {
    this.yaw = yaw;
    const elevation = 0.205 + Math.max(-0.14, Math.min(0.14, tilt));
    this.depthScale = Math.sin(elevation);
    this.heightScale = Math.cos(elevation);
  }

  y(height: number) {
    return 245 + (height - 245) * this.heightScale;
  }

  sector(bearing: number) {
    const cosine = Math.cos(this.yaw + bearing);
    const sine = Math.sin(this.yaw + bearing);
    const point = (radius: number, tangent: number, height: number) =>
      pair(centerX + radius * cosine - tangent * sine,
        this.y(height) - this.depthScale * (radius * sine + tangent * cosine));
    return {point, depth: sine};
  }
}

type Sector = ReturnType<Projection['sector']>;

function platePaths(view: Projection, plate: Plate, index: number) {
  const {height, radius, thickness} = plate;
  const cap = index === 0;
  const y = view.y(height);
  const bottom = view.y(height + thickness);
  const minor = radius * view.depthScale;
  const rim = 'M' + pair(centerX - radius, y) + 'a' + pair(radius, minor) + ' 0 0 1 '
    + pair(radius * 2, 0) + 'V' + round(bottom) + 'a' + pair(radius, minor) + ' 0 0 1 '
    + pair(-2 * radius, 0) + 'Z';
  const paths = [
    path(rim, cap ? steel : brass, cap ? '#b8bab0' : goldEdge),
    path(ellipse(centerX, bottom, radius, minor), cap ? '#343536' : '#70502a',
      cap ? '#c4c5b7' : goldEdge),
    path(ellipse(centerX, bottom, radius * 0.93, minor * 0.93),
      cap ? '#4d504e' : 'url(#qc-machined) #855f30', cap ? '#82877e' : '#b58d4f', 0.7),
    line(ellipse(centerX, bottom, radius * 0.63, minor * 0.63), cap ? '#72766f' : '#ad8248', 0.65),
    path(ellipse(centerX, bottom, radius * 0.22, minor * 0.22),
      cap ? '#333735' : '#614521', cap ? '#b0b2a7' : '#c8a267'),
  ];
  let bores = '';
  let heads = '';
  const count = cap ? 24 : 20;
  for (let i = 0; i < count; i++) {
    const angle = view.yaw + (i + 0.5) * tau / count;
    const r = radius * 0.86;
    const x = centerX + r * Math.cos(angle);
    const by = bottom - r * Math.sin(angle) * view.depthScale;
    bores += ellipse(x, by, cap ? 2.8 : 2.15, 1);
    heads += 'M' + pair(x - 0.8, by + 0.55) + 'h1.6';
    if (i % 2 === 0) {
      bores += ellipse(centerX + 0.65 * r * Math.cos(angle), bottom - 0.65 * r
        * Math.sin(angle) * view.depthScale, 1.2, 0.65);
    }
  }
  paths.push(path(bores, '#342a20', cap ? '#90948a' : '#b59560', 0.5),
    line(heads, '#dec9a0', 0.55));
  return paths;
}

function stalk(sector: Sector, radius: number, top: number, end: number) {
  const p = sector.point;
  const d = 'M' + p(radius, 0, top) + 'L' + p(radius, 0, end);
  const couplings = 'M' + p(radius, 0, top + 1) + 'L' + p(radius, 0, top + 8)
    + 'M' + p(radius, 0, end - 9) + 'L' + p(radius, 0, end - 2);
  return [line(d, '#615947', 3.5), line(d, '#c8c4ad', 1.75),
    line(couplings, goldShade, 5), line(couplings, goldEdge, 2.5)];
}

function coaxRibbon(sector: Sector, level: number, top: Plate, next: Plate) {
  const p = sector.point;
  const a = top.height + top.thickness;
  const b = next.height + 1;
  const r = top.radius * 0.79;
  const s = next.radius * 0.79;
  const span = b - a;
  const wireCount = level < 2 ? 8 : 6;
  let bright = '';
  let dark = '';
  let sockets = '';
  for (let i = 0; i < wireCount; i++) {
    const t = (i - (wireCount - 1) / 2) * 2.65;
    // Bends supply slack between thermal anchors. Successive stages bend
    // in opposite directions and stay registered with their connectors.
    const bend = level % 2 === 0 ? 15 : -15;
    const d = 'M' + p(r, t, a + 3) + 'C' + p(r + 2, t, a + span * 0.47) + ' '
      + p(s + 13, t + bend, b - span * 0.45) + ' ' + p(s + 8, t + bend * 0.68, b - 15)
      + 'S' + p(s, t, b - 10) + ' ' + p(s, t, b);
    if (i % 3 === 0) dark += d;
    else bright += d;
    sockets += 'M' + p(r, t, a + 1) + 'L' + p(r, t, a + 7)
      + 'M' + p(s, t, b - 6) + 'L' + p(s, t, b);
  }
  const near = sector.depth > -0.1;
  const silver = level === 1 || level === 3;
  return [
    line(dark, near ? '#997950' : '#675a42', 1.4),
    line(bright, silver ? (near ? '#dedcc9' : '#8a8c80') : (near ? '#dfb56b' : '#a78450'), 1.1),
    line(sockets, near ? '#d3a658' : '#997036', 2),
  ];
}

function helicalTube(view: Projection, sector: Sector, radius: number, top: number, bottom: number) {
  const p = sector.point;
  const turns = 4;
  const coilRadius = 7;
  const start = top + 10;
  const end = bottom - 9;
  // Each half-turn projects to a sloping half ellipse. Keep the same helix
  // radius as the viewer orbits a tube mounted around the vertical cold head.
  const pitch = (end - start) / (turns * 2);
  const dy = coilRadius * view.depthScale + pitch * 0.5;
  let d = 'M' + p(radius, 0, top) + 'L' + p(radius, 0, start);
  for (let turn = 0; turn < turns; turn++) {
    d += 'q' + pair(-2 * coilRadius, -dy) + ' ' + pair(-2 * coilRadius, pitch)
      + 't' + pair(2 * coilRadius, pitch);
  }
  d += 'L' + p(radius, 0, bottom);
  return [line(d, sector.depth > 0 ? '#b8b8a5' : '#6f7369', 0.95)];
}

function spine(view: Projection, level: number, top: number, end: number) {
  const r = level < 2 ? 10 : 7;
  const a = view.y(top);
  const b = view.y(end);
  const paths = [
    path('M' + pair(centerX - r, a) + 'h' + 2 * r + 'V' + round(b) + 'h-' + 2 * r + 'Z', steel, '#898b80'),
  ];
  let ribs = '';
  for (let y = a + 3; y < b - 2; y += level === 2 ? 3.3 : 10) {
    ribs += 'M' + pair(centerX - r, y) + 'q' + pair(r, 2.5) + ' ' + pair(r * 2, 0);
  }
  paths.push(line(ribs, '#54574f', level === 2 ? 1.2 : 1.8));
  return paths;
}

function bellows(view: Projection, bearing: number, radius: number, top: number, end: number) {
  const angle = view.yaw + bearing;
  const depth = radius * Math.sin(angle);
  const x = centerX + radius * Math.cos(angle);
  const a = view.y(top) - depth * view.depthScale;
  const b = view.y(end) - depth * view.depthScale;
  const r = 10;
  let folds = '';
  for (let y = a + 4; y < b - 3; y += 3.8) {
    folds += 'M' + pair(x - r, y) + 'q' + pair(r, 3.4) + ' ' + pair(2 * r, 0);
  }
  return {
    depth,
    paths: [
      path('M' + pair(x - r, a) + 'h20V' + round(b) + 'h-20Z', copper, '#815a37'),
      line(folds, '#754a2a', 1.8),
      path(ellipse(x, b, r + 1, 2), brass, '#ceaa69'),
    ],
  };
}

interface Part {
  depth: number;
  paths: DrawingPath[];
}

function paint(parts: Part[]) {
  return parts.sort((a, b) => a.depth - b.depth).flatMap(part => part.paths);
}

function suspension(view: Projection, level: number, top: Plate, next: Plate) {
  const parts: Part[] = [{depth: 0, paths: spine(view, level, top.height, next.height + 2)}];
  if (level === 0) {
    parts.push(bellows(view, 2.66, 72, top.height + top.thickness, next.height - 8),
      bellows(view, 5.87, 72, top.height + top.thickness, next.height - 8));
  }
  for (let i = 0; i < 7; i++) {
    const sector = view.sector((i + 0.13) * tau / 7);
    parts.push({
      depth: sector.depth * top.radius * 0.79,
      paths: coaxRibbon(sector, level, top, next)
    });
  }
  for (let i = 0; i < 4; i++) {
    const sector = view.sector((i + 0.37) * tau / 4);
    const radius = next.radius * 0.9;
    parts.push({
      depth: sector.depth * radius,
      paths: stalk(sector, radius, top.height + top.thickness, next.height + 1)
    });
  }
  for (let i = 0; i < 3; i++) {
    const sector = view.sector((i + 0.4) * tau / 3);
    const radius = next.radius * 0.47;
    parts.push({
      depth: sector.depth * radius, paths: helicalTube(view, sector, radius,
        top.height + top.thickness, next.height + 1)
    });
  }
  return paint(parts);
}

function coldFingers(view: Projection) {
  const parts: Part[] = [];
  for (let i = 0; i < 8; i++) {
    const sector = view.sector((i + 0.13) * tau / 8);
    const p = sector.point;
    let wires = '';
    let jacks = '';
    for (let k = 0; k < 7; k++) {
      const t = (k - 3) * 2.85;
      const anchor = 82;
      const bottom = 440 + 2 * t;
      wires += 'M' + p(anchor, t, 361) + 'C' + p(anchor, t, 392) + ' '
        + p(96 + t * 0.35, t - 7, bottom + 8) + ' ' + p(65, t - 5, bottom)
        + 'S' + p(32, t + 4, 413) + ' ' + p(19, t * 0.4, 426);
      jacks += 'M' + p(anchor, t, 358) + 'L' + p(anchor, t, 369);
    }
    parts.push({
      depth: sector.depth * 65, paths: [
        line(wires, sector.depth > 0 ? '#d6d5c7' : '#787d78', 1.05),
        line(jacks, sector.depth > 0 ? '#c99746' : '#876433', 2.5),
      ]
    });
  }
  for (let i = 0; i < 3; i++) {
    const sector = view.sector((i + 0.21) * tau / 3);
    const p = sector.point;
    const rect = (a: number, b: number, w: number) => 'M' + p(47, -w, a)
      + 'L' + p(47, w, a) + 'L' + p(47, w, b) + 'L' + p(47, -w, b) + 'Z';
    let clamps = '';
    for (let h = 384; h < 423; h += 5) clamps += 'M' + p(48, -9, h) + 'L' + p(48, 9, h);
    parts.push({
      depth: sector.depth * 47, paths: [
        line('M' + p(47, 0, 358) + 'L' + p(47, 0, 384), '#c7b287', 3.2),
        path(rect(380, 424, 7), copper, '#c69067'),
        line(clamps, '#e0d6b4', 1.3),
        path(rect(424, 430, 9.5), copper, '#cd9f74'),
      ]
    });
  }
  const stem = spine(view, 4, 355, 420);
  const chipSector = view.sector(1.2);
  const chipCorners = [0, 1, 2, 3].map(i => view.sector(Math.PI / 4 + i * tau / 4));
  const outline = (h: number) => chipCorners.map((corner, i) =>
    (i === 0 ? 'M' : 'L') + corner.point(26, 0, h)).join('') + 'Z';
  stem.push(path(outline(426), copper, '#edc294'));
  for (let i = 0; i < 4; i++) {
    const a = chipCorners[i];
    const b = chipCorners[(i + 1) % 4];
    if (a.depth + b.depth > 0) {
      stem.push(path('M' + a.point(26, 0, 426) + 'L' + b.point(26, 0, 426)
        + 'L' + b.point(26, 0, 436) + 'L' + a.point(26, 0, 436) + 'Z', copper, '#d09d78'));
    }
  }
  stem.push(path(outline(436), '#875835', '#d8aa7f'));
  let pins = '';
  for (let i = -4; i <= 4; i++) {
    pins += 'M' + chipSector.point(8, i * 2, 437) + 'l' + pair(i * 0.35, 5);
  }
  stem.push(line(pins, '#e8c278', 1.1));
  parts.push({depth: 0, paths: stem});
  return paint(parts);
}

/** Orthographic view of an open cryostat. Angles are in radians relative to its resting view. */
export function renderCryostat(yaw = 0, tilt = 0): DrawingPath[] {
  // At the front of the cylinder a decreasing bearing moves a detail to the right.
  const view = new Projection(0.18 - yaw, tilt);
  const paths = platePaths(view, {height: 43, radius: 154, thickness: 7}, 0);
  for (let i = 0; i < plates.length; i++) {
    paths.push(...platePaths(view, plates[i], i));
    if (i + 1 < plates.length) paths.push(...suspension(view, i, plates[i], plates[i + 1]));
  }
  paths.push(...coldFingers(view));
  return paths;
}
