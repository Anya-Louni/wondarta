import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  BufferGeometry,
} from 'three';
import type { Object3D } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * One-mesh modelling. Colour and soft corner shading live in the vertices, so
 * a whole dinosaur, or a whole stadium, is one geometry and one draw call.
 *
 * Boxes, cylinders, cones and turned shapes stand on their `pos`; balls and
 * rings are centred on it.
 */

export type V3 = [number, number, number];
type Scale = V3 | number;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Repeatable 0..1 noise, so every visit builds the same room. */
export const rand = (i: number, salt = 1) => Math.abs(Math.sin(i * 12.9898 * salt + salt * 78.233) * 43758.5453) % 1;

const tint = new Color();
/** The same colour, lighter (k > 0) or darker (k < 0). */
export const tone = (c: string, k: number) => '#' + tint.set(c).offsetHSL(0, 0, k).getHexString();

/** One ring of a swept body: centre, then half-width and (optional) half-height. */
export type Station = [x: number, y: number, z: number, w: number, h?: number];

/** Colours a swept body. `u` runs nose to tail, `up` is 1 on the back, -1 on the belly. */
export type Hide = (u: number, up: number, out: Color) => void;

/** Countershading with optional bands across the back: what most real hides do. */
export function hide(back: string, belly: string, bands = 0, band = tone(back, -0.1), line = -0.25): Hide {
  const B = new Color(back);
  const L = new Color(belly);
  const S = new Color(band);
  return (u, up, out) => {
    out.copy(L).lerp(B, smooth(line - 0.25, line + 0.25, up));
    if (bands) out.lerp(S, smooth(0.35, 0.75, Math.sin(u * bands * Math.PI * 2)) * smooth(-0.1, 0.6, up));
  };
}

/** A smooth body stretched over a row of rings: necks, tails, whole dinosaurs. */
export function sweep(stations: Station[], paint: Hide | string, around = 16, along = stations.length * 4) {
  const at = (get: (s: Station) => number) => stations.map(get);
  const path = new CatmullRomCurve3(stations.map((s) => new Vector3(s[0], s[1], s[2])), false, 'centripetal');
  const lerpAt = (list: number[], t: number) => {
    const f = t * (list.length - 1);
    const i = Math.min(list.length - 2, Math.floor(f));
    return list[i] + (list[i + 1] - list[i]) * smooth(0, 1, f - i);
  };
  const ws = at((s) => s[3]);
  const hs = at((s) => s[4] ?? s[3]);
  const flat = typeof paint === 'string' ? new Color(paint) : null;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const c = new Vector3();
  const t = new Vector3();
  const side = new Vector3(1, 0, 0);
  const nrm = new Vector3();
  const out = new Color();
  for (let i = 0; i <= along; i++) {
    const u = i / along;
    path.getPoint(u, c);
    path.getTangent(u, t);
    // carry the sideways direction along the curve so the body never twists
    side.addScaledVector(t, -side.dot(t));
    if (side.lengthSq() < 1e-4) side.set(0, 0, 1).addScaledVector(t, -t.z);
    side.normalize();
    nrm.crossVectors(t, side);
    // a painted back must stay on top; a plain tube must not flip halfway
    if (!flat && nrm.y < -0.01 && Math.abs(t.y) < 0.95) nrm.negate();
    const w = lerpAt(ws, u);
    const h = lerpAt(hs, u);
    for (let k = 0; k <= around; k++) {
      const a = (k / around) * Math.PI * 2;
      const x = Math.cos(a);
      const y = Math.sin(a);
      pos.push(c.x + side.x * x * w + nrm.x * y * h, c.y + side.y * x * w + nrm.y * y * h, c.z + side.z * x * w + nrm.z * y * h);
      if (flat) out.copy(flat);
      else (paint as Hide)(u, y, out);
      col.push(out.r, out.g, out.b);
      if (i < along && k < around) {
        const q = i * (around + 1) + k;
        idx.push(q, q + 1, q + around + 1, q + 1, q + around + 2, q + around + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // the winding depends on which way the path runs: make sure normals face out
  const n = g.attributes.normal;
  const mid = Math.floor(along / 2) * (around + 1);
  path.getPoint(Math.floor(along / 2) / along, c);
  t.set(pos[mid * 3] - c.x, pos[mid * 3 + 1] - c.y, pos[mid * 3 + 2] - c.z);
  if (t.x * n.getX(mid) + t.y * n.getY(mid) + t.z * n.getZ(mid) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  // the seam has two copies of each point: share their normals
  for (let i = 0; i <= along; i++) {
    const a = i * (around + 1);
    const b = a + around;
    t.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, t.x, t.y, t.z);
    n.setXYZ(b, t.x, t.y, t.z);
  }
  return g;
}

const solidMat = new MeshStandardMaterial({ vertexColors: true, color: new Color(1.14, 1.14, 1.14), roughness: 0.62, envMapIntensity: 1 });
const litMat = new MeshBasicMaterial({ vertexColors: true });

export interface Built {
  solid: BufferGeometry | null;
  lit: BufferGeometry | null;
}

export class Build {
  private solid: BufferGeometry[] = [];
  private lit: BufferGeometry[] = [];
  private m = new Matrix4();
  /** `fine` scales how many segments round shapes get; small counts are kept, since they are shapes of their own. */
  constructor(private fine = 1) {}
  private n(seg: number) {
    return seg <= 8 ? seg : Math.max(8, Math.round(seg * this.fine));
  }

  /** Everything drawn inside `fn` is moved, turned and scaled together. */
  at(pos: V3, turn: number | V3, scale: Scale, fn: () => void) {
    const keep = this.m;
    this.m = keep.clone().multiply(place(pos, typeof turn === 'number' ? [0, turn, 0] : turn, scale));
    fn();
    this.m = keep;
    return this;
  }

  add(src: BufferGeometry, color: string | null, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: Scale = 1, glow = false) {
    // everything indexed, so shared corners are stored (and shaded) once
    const g = src;
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k);
    if (color) {
      const c = tint.set(color);
      const col = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < col.length; i += 3) col.set([c.r, c.g, c.b], i);
      g.setAttribute('color', new BufferAttribute(col, 3));
    }
    const m = this.m.clone().multiply(place(pos, rot, scale));
    g.applyMatrix4(m);
    if (m.determinant() < 0) flip(g);
    (glow ? this.lit : this.solid).push(g);
    return this;
  }

  box(color: string, pos: V3, size: V3, rot?: V3, glow?: boolean) {
    return this.add(new BoxGeometry(...size).translate(0, size[1] / 2, 0), color, pos, rot, 1, glow);
  }
  /** Box with soft edges, for furniture and anything seen close. */
  soft(color: string, pos: V3, size: V3, r = 0.05, rot?: V3) {
    return this.add(new RoundedBoxGeometry(...size, 2, Math.min(r, ...size.map((s) => s / 2.01))).translate(0, size[1] / 2, 0), color, pos, rot);
  }
  cyl(color: string, pos: V3, top: number, base: number, h: number, seg = 16, rot?: V3, glow?: boolean) {
    return this.add(new CylinderGeometry(top, base, h, this.n(seg)).translate(0, h / 2, 0), color, pos, rot, 1, glow);
  }
  cone(color: string, pos: V3, r: number, h: number, seg = 16, rot?: V3, scale?: Scale) {
    return this.add(new ConeGeometry(r, h, this.n(seg)).translate(0, h / 2, 0), color, pos, rot, scale);
  }
  ball(color: string, pos: V3, r: Scale, rot?: V3, glow?: boolean) {
    const big = typeof r === 'number' ? r : Math.max(...r);
    return this.add(big < 0.12 ? new SphereGeometry(1, 8, 6) : new SphereGeometry(1, this.n(20), this.n(14)), color, pos, rot, r, glow);
  }
  /** Faceted lump: rocks, hills, bushes. */
  lump(color: string, pos: V3, r: Scale, rot?: V3, detail = 1) {
    return this.add(new IcosahedronGeometry(1, this.fine < 0.7 ? Math.min(1, detail) : detail), color, pos, rot, r);
  }
  ring(color: string, pos: V3, r: number, tube: number, rot?: V3, arc = Math.PI * 2, glow?: boolean, seg = 28) {
    return this.add(new TorusGeometry(r, tube, this.fine < 1 ? 6 : 8, this.n(seg), arc), color, pos, rot, 1, glow);
  }
  /** Turned on a lathe: [radius, height] points, bottom to top on the outside. */
  turn(color: string, pos: V3, profile: [number, number][], seg = 24, rot?: V3, scale?: Scale) {
    return this.add(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), this.n(seg)), color, pos, rot, scale);
  }
  /** A slice of a lathe shape, from angle `from` (0 is +Z) round by `arc`. */
  gore(color: string, profile: [number, number][], from: number, arc: number, seg = 4) {
    return this.add(new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), seg, from, arc), color);
  }
  rod(color: string, a: V3, b: V3, r: number, r2 = r, seg = 8, glow?: boolean) {
    const A = new Vector3(...a);
    const d = new Vector3(...b).sub(A);
    const g = new CylinderGeometry(r2, r, d.length(), this.n(seg), 1, seg < 7).translate(0, d.length() / 2, 0);
    g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()));
    return this.add(g, color, a, undefined, 1, glow);
  }
  body(stations: Station[], paint: Hide | string, around?: number, along?: number, glow?: boolean) {
    return this.add(sweep(stations, paint, around && this.n(around), along && Math.max(stations.length, this.n(along))), null, undefined, undefined, 1, glow);
  }
  /** Flat outline with a little thickness, standing up and facing +Z. */
  cut(color: string, outline: Shape | [number, number][], depth: number, pos: V3, rot?: V3, scale?: Scale, bevel = 0) {
    const s = outline instanceof Shape ? outline : new Shape(outline.map(([x, y]) => new Vector2(x, y)));
    return this.add(new ExtrudeGeometry(s, { depth, curveSegments: 10, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1 }).translate(0, 0, -depth / 2), color, pos, rot, scale);
  }
  /** Flat ring lying on the floor (r0 = 0 for a full disc). */
  disc(color: string, x: number, z: number, r1: number, r0 = 0, y = 0.018, seg = 40, glow?: boolean, from = 0, arc = Math.PI * 2) {
    return this.add(new RingGeometry(r0, r1, this.n(seg), 1, from, arc), color, [x, y, z], [-Math.PI / 2, 0, 0], 1, glow);
  }
  /** Copy a finished model (one built with this kit) into this piece. */
  stamp(model: Object3D, pos: V3, turn = 0, scale: Scale = 1) {
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (!(o instanceof Mesh) || !o.geometry.attributes.color) return;
      this.add((o.geometry as BufferGeometry).clone().applyMatrix4(o.matrixWorld), null, pos, [0, turn, 0], scale, o.material === litMat);
    });
    return this;
  }
  /** Glossy toy eyes, mirrored left and right. */
  eyes(x: number, y: number, z: number, r: number, iris?: string) {
    for (const s of [-1, 1]) {
      if (iris) this.ball(iris, [s * x, y, z], r * 1.3);
      this.ball('#10161c', [s * (x + (iris ? r * 0.35 : 0)), y, z + (iris ? r * 0.55 : 0)], r);
      this.ball('#ffffff', [s * (x + r * 0.55), y + r * 0.4, z + r * (iris ? 1.15 : 0.65)], r * 0.3, undefined, true);
    }
    return this;
  }

  /**
   * Merge, and darken each piece a little toward the floor and underneath,
   * the way a corner of a real room is. `lift` is how high that shade reaches.
   */
  done(lift = 0.7): Built {
    for (const g of this.solid) {
      const p = g.attributes.position;
      const n = g.attributes.normal;
      const c = g.attributes.color;
      for (let i = 0; i < p.count; i++) {
        const k = (0.7 + 0.3 * smooth(-0.05, lift, p.getY(i))) * (1 - 0.22 * Math.max(0, -n.getY(i)));
        c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
      }
    }
    const join = (list: BufferGeometry[]) => {
      if (!list.length) return null;
      const g = mergeGeometries(list)!;
      list.forEach((x) => x.dispose());
      g.computeBoundingSphere();
      return g;
    };
    return { solid: join(this.solid), lit: join(this.lit) };
  }
}

function place(pos: V3, rot: V3, scale: Scale) {
  const s = typeof scale === 'number' ? new Vector3(scale, scale, scale) : new Vector3(...scale);
  return new Matrix4().compose(new Vector3(...pos), new Quaternion().setFromEuler(new Euler(...rot)), s);
}

/** Mirrored pieces come out inside-out; swap two corners of every triangle. */
function flip(g: BufferGeometry) {
  const a = g.index!.array;
  for (let t = 0; t < a.length; t += 3) [a[t + 1], a[t + 2]] = [a[t + 2], a[t + 1]];
}

/** A finished piece as a plain group, ready for the model registry. */
export function assemble(make: (b: Build) => void, lift?: number) {
  const b = new Build();
  make(b);
  return meshes(b.done(lift));
}

export function meshes({ solid, lit }: Built) {
  const g = new Group();
  if (solid) g.add(new Mesh(solid, solidMat));
  if (lit) g.add(new Mesh(lit, litMat));
  return g;
}
