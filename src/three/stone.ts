import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, MeshStandardMaterial, Shape, ShapeGeometry, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { marbleTexture } from './textures';

/**
 * The hall's stonework. Everything that stands still is merged into one mesh,
 * so fluted columns, cornice, garden wall and fountain cost one draw call.
 * Soft shading in the corners is stored in the vertices, not computed.
 */

type Shade = (x: number, y: number, z: number) => number;

/** Scale the UVs to fit the piece and bake corner shading into vertex colours. */
function dress(g: BufferGeometry, u: number, v: number, shade: Shade = () => 1) {
  const uv = g.attributes.uv;
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
    const k = shade(p.getX(i), p.getY(i), p.getZ(i));
    // shadow in pale stone leans cool
    col[i * 3] = k * k;
    col[i * 3 + 1] = k * (0.12 + 0.88 * k);
    col[i * 3 + 2] = k;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

/** Turn a profile of [radius, height] points. Shared corners stay crisp. */
function lathe(profile: [number, number][], seg: number) {
  const pts = profile.map(([r, y]) => new Vector2(r, y));
  return new LatheGeometry(pts, seg);
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Darker where the column meets the ground and tucks under the cornice. */
const columnShade: Shade = (_, y) => 0.72 + 0.28 * smooth(0, 0.9, y) - 0.2 * smooth(5, 5.7, y);

function column() {
  const shaft = new CylinderGeometry(0.29, 0.35, 4.9, 48, 5, true);
  const p = shaft.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const k = 1 - 0.11 * Math.pow(Math.abs(Math.sin(a * 6)), 0.7); // twelve flutes
    p.setXYZ(i, p.getX(i) * k, p.getY(i) + 2.95, p.getZ(i) * k);
  }
  shaft.computeVertexNormals();
  const base = lathe([[0.56, 0], [0.56, 0.2], [0.5, 0.2], [0.53, 0.28], [0.5, 0.36], [0.41, 0.4], [0.43, 0.46], [0.36, 0.52]], 24);
  const cap = lathe([[0.29, 5.35], [0.34, 5.38], [0.34, 5.44], [0.3, 5.48], [0.4, 5.62], [0.52, 5.72], [0.56, 5.74], [0.56, 5.9]], 24);
  return mergeGeometries([dress(shaft, 1, 2, columnShade), dress(base, 1, 0.3, columnShade), dress(cap, 1, 0.3, columnShade)])!;
}

/** Glasshouse bars: arches over the top, tied by two rings. */
function domeBars() {
  const out: BufferGeometry[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new TorusGeometry(1, 0.0055, 6, 56, Math.PI);
    g.scale(20.5, 8, 20.5);
    out.push(dress(g.rotateY((i / 12) * Math.PI).translate(0, 6.3, 0), 1, 1));
  }
  for (const a of [0.5, 1.0]) {
    const g = new TorusGeometry(20.5 * Math.cos(a), 0.08, 6, 96);
    out.push(dress(g.rotateX(Math.PI / 2).translate(0, 6.3 + 8 * Math.sin(a), 0), 1, 1));
  }
  // only ever seen from below, in their own shade: lift them back to painted white
  for (const g of out) {
    const c = g.attributes.color;
    for (let i = 0; i < c.count; i++) c.setXYZ(i, 1.15, 1.24, 1.42);
  }
  return out;
}

let hall: BufferGeometry | null = null;
export function hallStonework() {
  if (hall) return hall;
  const parts: BufferGeometry[] = [];
  const col = column();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    parts.push(col.clone().rotateY(a).translate(Math.sin(a) * 20.5, 0, Math.cos(a) * 20.5));
  }
  // cornice: stepped mouldings, seen from inside and below
  const cornice = lathe([[20.9, 5.88], [20.9, 6.72], [19.8, 6.72], [19.8, 6.6], [19.9, 6.46], [20.02, 6.4], [20.02, 6.16], [20.1, 6.12], [20.1, 5.88], [20.9, 5.88]], 96);
  parts.push(dress(cornice, 40, 1, (_, y) => 0.74 + 0.26 * smooth(5.9, 6.5, y)));
  // garden wall between the columns
  const wall = lathe([[20.9, -0.3], [20.9, 0.55], [20.98, 0.55], [20.98, 0.68], [20.02, 0.68], [20.02, 0.55], [20.1, 0.55], [20.1, 0]], 96);
  parts.push(dress(wall, 40, 1, (_, y) => 0.68 + 0.32 * smooth(0, 0.6, y)));
  parts.push(...domeBars());

  // fountain: moulded basin, then a pedestal carrying the upper bowl
  const basin = lathe([[2.84, 0], [2.84, 0.12], [2.7, 0.16], [2.62, 0.24], [2.58, 0.46], [2.66, 0.56], [2.78, 0.6], [2.8, 0.66], [2.76, 0.72], [2.42, 0.72], [2.36, 0.68], [2.34, 0.06]], 64);
  parts.push(dress(basin, 10, 1, (x, y, z) => (Math.hypot(x, z) < 2.35 ? 0.8 : 0.7 + 0.3 * smooth(0, 0.55, y))));
  const pedestal = lathe([[0.55, 0.05], [0.55, 0.5], [0.4, 0.6], [0.26, 0.8], [0.2, 1.15], [0.24, 1.4], [0.34, 1.5], [0.26, 1.58], [0.5, 1.68], [0.92, 1.86], [1.12, 2.06], [1.16, 2.12], [1.1, 2.15], [0.9, 2.04], [0, 1.98]], 48);
  parts.push(dress(pedestal, 4, 2, (_, y) => 0.76 + 0.24 * smooth(0.5, 1.2, y) - 0.12 * smooth(1.5, 1.7, y) * (1 - smooth(1.9, 2.1, y))));

  // two lantern posts where the walk to the Den begins
  for (const s of [-1, 1]) {
    const post = lathe([[0.44, 0], [0.44, 0.22], [0.36, 0.3], [0.27, 0.4], [0.23, 0.6], [0.2, 1.7], [0.26, 1.76], [0.26, 1.82], [0.36, 1.92], [0.36, 2.02], [0, 2.02]], 28);
    parts.push(dress(post, 1, 1, (_, y) => 0.7 + 0.3 * smooth(0, 0.7, y)).translate(s * 2.6, 0, 13.4));
  }
  hall = mergeGeometries(parts)!;
  return hall;
}

const R = 1.17; // half the opening
const SPRING = 2.5; // where the arch starts to curve

function band(outer: number, inner: number, depth: number, bevel: number) {
  const s = new Shape();
  s.moveTo(-outer, 0);
  s.lineTo(-outer, SPRING);
  s.absarc(0, SPRING, outer, Math.PI, 0, true);
  s.lineTo(outer, 0);
  s.lineTo(inner, 0);
  s.lineTo(inner, SPRING);
  s.absarc(0, SPRING, inner, 0, Math.PI, false);
  s.lineTo(-inner, 0);
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 20 });
  return g.translate(0, 0, -depth / 2 + bevel);
}

let arch: BufferGeometry | null = null;
/** A stone doorway: stepped arch, plinths, imposts, keystone and threshold. */
export function archStonework() {
  if (arch) return arch;
  const shade: Shade = (x, y) => (0.74 + 0.26 * smooth(0, 0.8, y)) * (Math.hypot(x, Math.max(0, y - SPRING)) < R + 0.04 ? 0.84 : 1);
  const box = (w: number, h: number, d: number, x: number, y: number) =>
    dress(new BoxGeometry(w, h, d).translate(x, y, 0).toNonIndexed(), 0.5, 0.5, shade);
  const key = new BoxGeometry(0.44, 0.66, 0.72);
  const p = key.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setX(i, p.getX(i) * 0.68);
  key.computeVertexNormals();
  arch = mergeGeometries([
    dress(band(1.62, R + 0.16, 0.5, 0.05), 0.4, 0.4, shade),
    dress(band(1.38, R, 0.34, 0.03), 0.4, 0.4, shade),
    box(0.58, 0.42, 0.66, -1.42, 0.21),
    box(0.58, 0.42, 0.66, 1.42, 0.21),
    box(0.56, 0.16, 0.62, -1.42, SPRING),
    box(0.56, 0.16, 0.62, 1.42, SPRING),
    box(3.7, 0.08, 1.5, 0, 0.04),
    dress(key.translate(0, SPRING + 1.42, 0).toNonIndexed(), 0.5, 0.5),
  ])!;
  return arch;
}

let opening: BufferGeometry | null = null;
/** The arched pane the portal light fills, with UVs running 0 to 1. */
export function archOpening() {
  if (opening) return opening;
  const s = new Shape();
  s.moveTo(-R, 0);
  s.lineTo(R, 0);
  s.lineTo(R, SPRING);
  s.absarc(0, SPRING, R, 0, Math.PI, false);
  s.closePath();
  opening = new ShapeGeometry(s, 20);
  const uv = opening.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + R) / (2 * R), uv.getY(i) / (SPRING + R));
  return opening;
}

let mat: MeshStandardMaterial | null = null;
export function stoneMaterial() {
  return (mat ??= new MeshStandardMaterial({ map: marbleTexture(), vertexColors: true, roughness: 0.42, envMapIntensity: 1.1 }));
}

let pot: BufferGeometry | null = null;
/** A thrown pot with its soil, in one piece; the colours live in the vertices. */
export function potGeometry() {
  if (pot) return pot;
  const g = lathe([[0.4, 0], [0.46, 0.04], [0.56, 0.3], [0.62, 0.52], [0.7, 0.54], [0.71, 0.66], [0.66, 0.68], [0.6, 0.66], [0.58, 0.58], [0, 0.6]], 28);
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const soil = i % 10 >= 8;
    const k = 0.6 + 0.4 * smooth(0, 0.4, p.getY(i));
    col.set(soil ? [0.09, 0.05, 0.03] : [0.62 * k, 0.25 * k, 0.13 * k], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  pot = g;
  return g;
}
