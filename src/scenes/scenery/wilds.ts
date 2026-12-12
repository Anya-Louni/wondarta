import { rand, tone, type Build, type Station, type V3 } from '../../models/build';
import { bookStack, crate, fence, garland, inward, pine, pol, rock, tree } from './bits';

/** Scenery for the three big places: the ocean floor, the living world and the Den. */

// ---------------------------------------------------------------- ocean

const CORAL = ['#ff6f91', '#ff9a4d', '#b57bff', '#ffd24a', '#3fd0c0', '#ff5d6c'];

/** Branching coral: each arm splits in two, three times over. */
function antler(b: Build, x: number, y: number, z: number, s: number, color: string) {
  const grow = (p: V3, tilt: number, spin: number, len: number, r: number, depth: number, k: number) => {
    const q: V3 = [p[0] + Math.sin(tilt) * Math.sin(spin) * len, p[1] + Math.cos(tilt) * len, p[2] + Math.sin(tilt) * Math.cos(spin) * len];
    b.rod(color, p, q, r, r * 0.75, 5);
    if (!depth) return void b.lump(tone(color, 0.14), q, r * 1.1, undefined, 0);
    grow(q, tilt * 0.6 + 0.35, spin + 0.5 + rand(k), len * 0.75, r * 0.75, depth - 1, k * 2 + 1);
    grow(q, tilt * 0.6 + 0.3, spin - 1.5 - rand(k, 3), len * 0.7, r * 0.72, depth - 1, k * 2 + 2);
  };
  for (let i = 0; i < 4; i++) grow([x, y, z], 0.45, i * 1.6 + x, 0.5 * s, 0.1 * s, 2, i * 9 + Math.round(x * 3));
}

function tubes(b: Build, x: number, y: number, z: number, s: number, color: string) {
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4;
    const h = (0.6 + rand(i, 3) * 0.9) * s;
    b.turn(tone(color, (rand(i) - 0.5) * 0.08), [x + Math.sin(a) * 0.3 * s, y, z + Math.cos(a) * 0.3 * s], [[0.1 * s, 0], [0.13 * s, h * 0.5], [0.17 * s, h], [0.12 * s, h * 1.02], [0.09 * s, h * 0.7]], 10, [Math.cos(a) * 0.14, 0, -Math.sin(a) * 0.14]);
  }
}

/** Flat plates on a stalk, where little fish hide. */
function tableCoral(b: Build, x: number, y: number, z: number, s: number, color: string) {
  b.turn(color, [x, y, z], [[0.25 * s, 0], [0.16 * s, 0.4 * s], [0.5 * s, 0.75 * s], [1.15 * s, 0.9 * s], [1.15 * s, 0.97 * s], [0, 0.93 * s]], 15);
  b.turn(tone(color, 0.05), [x + 0.5 * s, y + 0.5 * s, z + 0.3 * s], [[0.1 * s, 0], [0.4 * s, 0.4 * s], [0.75 * s, 0.5 * s], [0.75 * s, 0.56 * s], [0, 0.53 * s]], 13);
}

function brainCoral(b: Build, x: number, y: number, z: number, s: number, color: string) {
  b.ball(color, [x, y + 0.1 * s, z], [0.6 * s, 0.48 * s, 0.6 * s]);
  for (let i = -3; i <= 3; i++) {
    const r = Math.sqrt(1 - (i / 4.2) ** 2);
    b.ring(tone(color, 0.1), [x + i * 0.14 * s, y + 0.1 * s, z], 0.605 * r * s, 0.028 * s, [0, Math.PI / 2, 0], Math.PI, false, 16);
  }
}

function fan(b: Build, x: number, y: number, z: number, s: number, turn: number, color: string) {
  b.at([x, y, z], turn, s, () => {
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.24;
      b.rod(color, [0, 0, 0], [Math.sin(a) * 1.2, Math.cos(a) * 1.35, 0], 0.035, 0.018, 5);
    }
    for (const r of [0.45, 0.7, 0.95, 1.18]) b.ring(tone(color, 0.06), [0, 0.05, 0], r, 0.018, [0, 0, Math.PI / 2 - 1], 2, false, 18);
  });
}

/** A reef head: rock with a bit of everything growing on it. */
function reef(b: Build, x: number, z: number, s: number, k: number) {
  b.lump('#8f83a0', [x, 0.1 * s, z], [1.6 * s, 1.05 * s, 1.35 * s], [k, k * 2, 0], 2);
  b.lump('#a090ae', [x + 1.1 * s, 0.05, z + 0.6 * s], [0.9 * s, 0.6 * s, 0.9 * s], [k, 1, 2], 2);
  const c = (i: number) => CORAL[(k + i) % CORAL.length];
  antler(b, x - 0.3 * s, 0.95 * s, z, 0.95 * s, c(0));
  tableCoral(b, x + 1.15 * s, 0.5 * s, z + 0.6 * s, 0.7 * s, c(1));
  tubes(b, x - 1.1 * s, 0.35 * s, z + 0.7 * s, 0.8 * s, c(2));
  brainCoral(b, x + 0.3 * s, 0.2 * s, z + 1.35 * s, 0.9 * s, c(3));
  fan(b, x + 0.5 * s, 0.75 * s, z - 0.5 * s, 1.1 * s, k, c(4));
  antler(b, x - 1.4 * s, 0, z - 0.5 * s, 0.75 * s, c(5));
}

/** An old wooden ship, resting on its side with a hole in the planks. */
function wreck(b: Build) {
  const L = 13;
  const at = (u: number, th: number, side: number): V3 => {
    const w = 2.3 * Math.pow(Math.sin(Math.min(1, 0.16 + u * 0.84) * Math.PI), 0.55);
    return [(u - 0.5) * L, 2.5 - Math.cos(th) * 2.4 * (0.75 + 0.25 * Math.sin(u * Math.PI)) + Math.abs(u - 0.45) ** 2 * 3, side * Math.sin(th) * w];
  };
  for (const side of [-1, 1])
    for (let r = 0; r < 7; r++) {
      const th = 0.16 + r * 0.22;
      const wood = tone('#7d5a3c', (rand(r * 3 + side, 3) - 0.5) * 0.08);
      // the hole: planks stop short amidships on the side you see first
      const parts = side > 0 && r > 1 && r < 5 ? [[0.02, 0.34 + rand(r) * 0.06], [0.56 - rand(r, 5) * 0.06, 0.97]] : [[0.02, 0.97]];
      for (const [u0, u1] of parts) {
        const st: Station[] = [];
        for (let i = 0; i <= 8; i++) st.push([...at(u0 + ((u1 - u0) * i) / 8, th, side), 0.07, 0.3]);
        b.body(st, wood, 6, 22);
      }
    }
  for (let i = 1; i < 10; i++) for (const side of [-1, 1]) {
    const st: Station[] = [];
    for (let k = 0; k <= 5; k++) {
      const p = at(i / 10, 0.05 + k * 0.3, side);
      st.push([p[0], p[1], p[2] * 0.94, 0.09]);
    }
    b.body(st, '#5d412b', 6, 10);
  }
  for (let i = 0; i < 11; i++) if (i % 4 !== 2) b.box(tone('#8a6546', (rand(i) - 0.5) * 0.08), [-4.6 + i * 0.85, 2.35, 0], [0.74, 0.1, 3.6 - Math.abs(i - 5) * 0.16], [0, (rand(i, 5) - 0.5) * 0.08, 0]);
  // stern cabin
  b.box('#7d5a3c', [-5.2, 2.4, 0], [2, 1.7, 3]);
  b.box('#5d412b', [-5.2, 4.1, 0], [2.4, 0.16, 3.3]);
  for (const z of [-0.8, 0, 0.8]) b.box('#ffdf8a', [-4.18, 2.9, z], [0.05, 0.6, 0.5], undefined, true);
  // masts, one snapped
  b.rod('#6b4b30', [0.4, 1.2, 0], [1.1, 9.2, 0.3], 0.2, 0.11);
  b.rod('#6b4b30', [-0.7, 6.9, -1.7], [2.4, 7.1, 2.1], 0.1);
  b.rod('#6b4b30', [3.6, 1.2, 0], [3.8, 4.6, 0], 0.18, 0.15);
  b.rod('#6b4b30', [3.9, 4.5, 0.1], [6.8, 1.6, 2.6], 0.14, 0.08);
  b.rod('#6b4b30', [6, 3.6, 0], [8.4, 5, 0], 0.15, 0.06);
  b.cut('#d9cfb2', [[-1.8, 0], [-1.2, -2.6], [-0.5, -1.5], [0.2, -3.1], [0.9, -1.7], [1.6, -2.4], [1.9, 0]], 0.05, [0.85, 6.9, 0.2], [0, 0.9, 0.05]);
}

/** Sea floor: reef heads along the way, a wreck, sunken columns, rock arches. */
export function oceanSet(b: Build) {
  const heads: [number, number, number][] = [[-4.6, 9.4, 0.75], [5, 10.4, 0.7], [-14.6, -10, 1.5], [-9.8, -11.6, 1.15], [-16.6, -3.6, 1.25], [-11.2, -2.4, 0.85], [-6, -1.6, 0.7], [4.6, -3.4, 0.8], [14.6, -12.6, 1.1], [-9, -17.6, 1.1], [-15.8, 11.5, 1.2], [16.8, 0.6, 1.3], [-24, 3, 2], [24, -8, 2.2], [-3, -29, 2]];
  heads.forEach(([x, z, s], i) => reef(b, x, z, s, i));
  b.at([8.5, -0.5, -21], [0.16, 0.42, 0.06], 1, () => wreck(b));

  // rock arch behind the whale's stop
  b.body([[-3.6, -0.6, 1.2, 1.1], [-3.2, 2.2, 0.9, 0.95], [-1.4, 4.4, 0.4, 0.8], [1.1, 4.5, -0.2, 0.85], [2.9, 2.4, -0.8, 1.0], [3.3, -0.6, -1.1, 1.2]].map(([x, y, z, w]) => [x, y, z - 20, w] as Station), '#847a96', 9, 18);
  for (let i = 0; i < 7; i++) {
    const k = -0.9 + i * 0.3;
    tubes(b, Math.sin(k) * 3.2, Math.cos(k) * 4.4 + 0.55, -19.8, 0.4, CORAL[i % 6]);
  }
  // sunken temple
  for (const [x, z, h] of [[13.4, 13.5, 3.4], [16.2, 11, 2.2], [17.6, 14.6, 4]] as const) {
    b.turn('#cfd6cf', [x, 0, z], [[0.75, 0], [0.75, 0.25], [0.52, 0.4], [0.46, h]], 16);
    for (let i = 0; i < 8; i++) b.cyl('#e0e6de', [x + Math.sin(i * 0.785) * 0.45, 0.4, z + Math.cos(i * 0.785) * 0.45], 0.08, 0.09, h - 0.45, 6);
  }
  b.cyl('#cfd6cf', [12.2, 0.4, 16], 0.46, 0.46, 3, 16, [Math.PI / 2, 0, 0.7]);
  b.box('#cfd6cf', [16.9, 3.7, 12.8], [0.9, 0.5, 4.6], [0.14, 0.36, 0]);
  // jars and an anchor
  for (const [x, z, t] of [[4.2, -14.6, 1.3], [5, -15.2, 0], [3.3, -15.4, 1.5]] as const) b.turn('#c98a5c', [x, t ? 0.35 : 0, z], [[0.1, 0], [0.34, 0.3], [0.38, 0.62], [0.14, 0.95], [0.16, 1.1]], 16, [0, x, t]);
  b.at([-2.6, 0, 3.6], [0, 0.5, 0.35], 1, () => {
    b.rod('#5b6675', [0, 0.1, 0], [0, 2.1, 0], 0.09);
    b.ring('#5b6675', [0, 2.28, 0], 0.2, 0.05);
    b.rod('#5b6675', [-0.5, 1.8, 0], [0.5, 1.8, 0], 0.06);
    b.ring('#5b6675', [0, 0.85, 0], 0.78, 0.09, [0, 0, Math.PI], Math.PI, false, 18);
    for (const s of [-1, 1]) b.cone('#5b6675', [s * 0.78, 0.75, 0], 0.17, 0.36, 4);
  });
  for (let i = 0; i < 22; i++) {
    const [x, z] = pol(i * 2.4, 4 + rand(i, 3) * 15);
    rock(b, x, z, 0.35 + rand(i, 5) * 0.7, '#8d8798');
    if (i % 3 === 0) b.ball('#fff1dc', [x + 0.7, 0.05, z + 0.4], [0.16, 0.06, 0.13]);
  }
}

// ---------------------------------------------------------------- animals

/** Flat-topped savanna tree. */
function acacia(b: Build, x: number, z: number, h: number) {
  b.at([x, 0, z], rand(Math.round(x * 3 + z)) * 6, h / 5, () => {
    b.body([[0, 0, 0, 0.32], [0.15, 1.2, 0, 0.2], [0.05, 2.3, 0.1, 0.16], [0.6, 3.6, 0.2, 0.08]], '#8a6040', 8, 12);
    b.rod('#8a6040', [0.08, 2, 0.08], [-1.2, 3.7, -0.2], 0.12, 0.05, 6);
    b.rod('#8a6040', [0.08, 2.3, 0.1], [0.3, 3.5, -1.1], 0.1, 0.05, 6);
    for (const [px, py, pz, r, l] of [[0.7, 3.95, 0.3, 1.7, 0.02], [-1.3, 4.0, -0.2, 1.35, 0], [0.2, 4.1, -1.2, 1.3, -0.02], [0, 4.45, 0.2, 1.35, 0.05], [-0.3, 3.9, 1.1, 1.1, -0.01]] as const) b.lump(tone('#86b043', l), [px, py, pz], [r, 0.42, r * 0.9], [0, px, 0], 2);
  });
}

export function wildSet(b: Build) {
  for (const [x, z, h] of [[-17, -3, 5.5], [-6, 3.5, 4.6], [-19, -15, 5], [-11, -18, 4.2], [-23, 2, 6], [-24, -8, 5.2]]) acacia(b, x, z, h);
  for (const [x, z, h] of [[-5, -20, 7], [0, -23, 6], [9, -21, 7.5], [11, -15, 5.5], [-7, -12, 5.2], [7, -24.5, 6.5], [15, -24, 7], [-9, -24, 6.5], [18, -17, 6.5], [4, -27, 8]]) pine(b, x, z, h / 3.2, h > 6 ? '#3b9150' : '#4aa65a');
  tree(b, -2.5, -11.5, 2.2, '#4fae45'); // the mighty oak of the oak hotspot
  tree(b, -1.5, -20.5, 1.5, '#63b94a');
  tree(b, 13, -20, 1.4, '#58b04a');
  for (const [x, z, s] of [[22, 5, 1.6], [20, 14, 1.5], [9, 19, 1.5], [-9, 19, 1.6], [-20, 14, 1.5], [22.5, -8, 1.7]]) tree(b, x, z, s, '#6cc24a');

  // ranger's jeep
  b.at([5.8, 0, -4.6], -2.3, 1.1, () => {
    const c = '#e8a23c';
    b.soft(c, [0, 0.45, 0], [1.5, 0.5, 3], 0.12);
    b.soft(c, [0, 0.9, 0.95], [1.4, 0.2, 1], 0.08);
    for (let i = 0; i < 4; i++) b.soft('#fff3dc', [0, 0.62, 1.5], [0.12, 0.26, 0.04], 0.02, [0, 0, 0]);
    for (const s of [-1, 1]) {
      b.ball('#fff6c8', [s * 0.5, 0.78, 1.5], [0.15, 0.15, 0.07], undefined, true);
      for (const z of [-0.95, 0.95]) {
        b.cyl('#2b2f38', [s * 0.62, 0.42, z], 0.42, 0.42, 0.32 * s, 20, [0, 0, -Math.PI / 2]);
        b.cyl('#d9dde6', [s * 0.9, 0.42, z], 0.2, 0.2, 0.08 * s, 14, [0, 0, -Math.PI / 2]);
      }
      for (const z of [-1.3, 0.42]) b.rod('#3a3f4a', [s * 0.68, 0.9, z], [s * 0.64, 2.1, z - 0.05], 0.045);
      b.soft('#7a4d2c', [s * 0.35, 0.9, -0.35], [0.5, 0.55, 0.16], 0.05);
      b.soft('#7a4d2c', [s * 0.35, 0.9, -0.1], [0.5, 0.2, 0.5], 0.05);
    }
    b.soft('#f5ecd6', [0, 2.08, -0.45], [1.5, 0.1, 2], 0.05);
    b.box('#bfe6f5', [0, 1.15, 0.5], [1.3, 0.62, 0.04], [-0.12, 0, 0]);
    b.ring('#2b2f38', [-0.35, 1.22, 0.25], 0.17, 0.03, [-0.5, 0, 0]);
    crate(b, 0, -1.1, 0.5, 0.2, 0.95);
    for (let i = 0; i < 5; i++) b.box('#5a3b20', [-0.76, 0.6, -1 + i * 0.45], [0.02, 0.22, 0.12], [0.4, 0, 0]);
  });

  // lookout tower over the savanna
  b.at([-21, 0, 9], 2, 1, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.rod('#8a6040', [x * 1.4, 0, z * 1.4], [x * 1.1, 4.6, z * 1.1], 0.12, 0.1);
    for (const s of [-1, 1]) {
      b.rod('#8a6040', [-1.35, 0.5, s * 1.35], [1.15, 4, s * 1.15], 0.06);
      b.rod('#8a6040', [s * 1.35, 0.5, 1.35], [s * 1.15, 4, -1.15], 0.06);
    }
    b.box('#b98552', [0, 4.6, 0], [3, 0.16, 3]);
    for (const s of [-1, 1]) {
      b.box('#b98552', [0, 5.3, s * 1.42], [3, 0.1, 0.08]);
      b.box('#b98552', [s * 1.42, 5.3, 0], [0.08, 0.1, 3]);
      for (const z of [-1.4, 1.4]) b.cyl('#8a6040', [s * 1.4, 4.7, z], 0.06, 0.06, 2, 8);
    }
    b.cone('#d9b45c', [0, 6.6, 0], 2.7, 1.6, 12);
    for (let i = 0; i < 11; i++) b.rod('#c99254', [-0.35, 0.3 + i * 0.42, 1.95 - i * 0.06], [0.35, 0.3 + i * 0.42, 1.95 - i * 0.06], 0.035, 0.035, 6);
    for (const s of [-1, 1]) b.rod('#c99254', [s * 0.35, 0, 2], [s * 0.35, 4.9, 1.35], 0.045);
  });

  // camp by the entrance
  b.at([-14, 0, 12.5], 2.1, 1, () => {
    b.cut('#f3e6c8', [[-1.8, 0], [1.8, 0], [0, 2.2]], 3, [0, 0, 0]);
    b.cut('#6f5a3c', [[-0.7, 0], [0.7, 0], [0, 1.6]], 0.1, [0, 0, 1.5]);
    for (const s of [-1, 1]) b.box('#4fae7a', [s * 0.96, 1.06, 0], [2.85, 0.06, 3.2], [0, 0, -s * 0.885]);
    for (let i = 0; i < 9; i++) rock(b, Math.sin(i * 0.7) * 0.6, 4 + Math.cos(i * 0.7) * 0.6, 0.28);
    for (let i = 0; i < 4; i++) b.rod('#6b4628', [Math.sin(i * 1.57) * 0.4, 0.05, 4 + Math.cos(i * 1.57) * 0.4], [0, 0.45, 4], 0.06);
    b.cone('#ff9a3d', [0, 0.1, 4], 0.22, 0.6, 8);
    b.ball('#ffd45a', [0, 0.35, 4], [0.14, 0.25, 0.14], undefined, true);
    for (const s of [-1, 1]) b.cyl('#8a6040', [s * 1.5, 0.22, 4.4], 0.22, 0.22, 1.2, 10, [Math.PI / 2, 0, 0]);
  });

  // jetty, beehives and fences
  for (let i = 0; i < 7; i++) b.box(tone('#b98552', (rand(i) - 0.5) * 0.06), [17.4, 0.26, 4.4 - i * 0.42], [1.3, 0.07, 0.36]);
  for (const x of [16.8, 18]) for (const z of [4.4, 3.1, 1.9]) b.cyl('#8a6040', [x, 0, z], 0.08, 0.09, 0.62, 8);
  for (const [x, z, c] of [[18.6, 10.4, '#ffd24a'], [19, 11.9, '#ffffff'], [17.8, 13.4, '#ffb0c8']] as const)
    b.at([x, 0, z], inward(x - 12, z - 9), 1, () => {
      for (const s of [-1, 1]) b.box('#8a6040', [s * 0.3, 0, 0], [0.08, 0.35, 0.6]);
      for (let i = 0; i < 3; i++) b.soft(i % 2 ? tone(c, -0.06) : c, [0, 0.35 + i * 0.32, 0], [0.8, 0.31, 0.7], 0.03);
      b.box('#e7edf2', [0, 1.31, 0], [0.92, 0.1, 0.82]);
      b.box('#4a3524', [0, 0.4, 0.35], [0.4, 0.06, 0.03]);
    });
  for (const [ax, az, bx, bz] of [[-3, 13.6, -11, 16], [3, 13.6, 8, 15.6], [9.5, 15.6, 16, 16.8]]) fence(b, ax, az, bx, bz, '#c99254');
}

// ---------------------------------------------------------------- the Den

export function denSet(b: Build) {
  // a star-chart rug
  b.disc('#6f7fd0', 0, -0.4, 2.25, 2.1, 0.022, 64);
  for (let i = 0; i < 12; i++) b.at([0, 0.023, -0.4], (i / 12) * Math.PI * 2, 1, () => b.cut(i % 3 ? '#b9c5f2' : '#ffd86b', [[-0.07, 1.5], [0.07, 1.5], [0, i % 3 ? 1.85 : 2.05]], 0.002, [0, 0, 0], [-Math.PI / 2, 0, 0]));
  // low shelves of books and toys round the wall
  for (const a of [-1.15, -0.75, 0.75, 1.15]) {
    const [x, z] = pol(a, 6.5);
    b.at([x, 0, z], inward(x, z), 1, () => {
      b.soft('#f3efff', [0, 0, 0], [2.3, 0.1, 0.5], 0.03);
      b.soft('#f3efff', [0, 0.62, 0], [2.3, 0.08, 0.5], 0.03);
      b.soft('#f3efff', [0, 1.2, 0], [2.3, 0.08, 0.5], 0.03);
      for (const s of [-1, 0, 1]) b.box('#e0dafa', [s * 1.1, 0.05, 0], [0.08, 1.2, 0.48]);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) {
        const k = i + r * 20 + Math.round(a * 50);
        if (i === 7 || rand(k, 13) > 0.85) continue;
        b.box(['#ff7a8a', '#6fa8ff', '#ffd86b', '#7fd6a0', '#b794f6', '#ffa86b'][Math.floor(rand(k, 3) * 6)], [-0.98 + i * 0.14, 0.1 + r * 0.6, 0], [0.11, 0.34 + rand(k, 5) * 0.14, 0.34]);
      }
    });
  }
  // on top: a rocket, blocks, a little ringed planet
  b.at([...((p) => [p[0], 1.28, p[1]] as V3)(pol(0.75, 6.4))], 0, 0.5, () => {
    b.turn('#ffffff', [0, 0.3, 0], [[0.3, 0], [0.42, 0.5], [0.36, 1.2], [0, 1.9]], 18);
    b.turn('#ff6f7f', [0, 0.3, 0], [[0.365, 1.2], [0.2, 1.62], [0, 1.92]], 18);
    b.ball('#6fa8ff', [0, 1.1, 0.38], [0.15, 0.15, 0.06]);
    for (let i = 0; i < 3; i++) b.at([0, 0, 0], i * 2.1, 1, () => b.cut('#ff6f7f', [[0.3, 0.95], [0.75, 0.2], [0.75, 0], [0.3, 0.35]], 0.08, [0, 0, 0]));
  });
  const [px, pz] = pol(-0.75, 6.4);
  b.ball('#ffb86b', [px, 1.75, pz], 0.3);
  b.ring('#ffe3b0', [px, 1.75, pz], 0.48, 0.045, [1.2, 0.3, 0]);
  b.cyl('#b794f6', [px, 1.28, pz], 0.05, 0.16, 0.2, 14);
  const [bx, bz] = pol(1.15, 6.4);
  for (const [dx, y, c] of [[-0.3, 1.28, '#ff7a8a'], [0.1, 1.28, '#6fa8ff'], [-0.1, 1.6, '#ffd86b']] as const) b.soft(c, [bx + dx * 0.5, y, bz - dx], [0.32, 0.32, 0.32], 0.04, [0, 0.4 + dx, 0]);
  bookStack(b, -4.6, 2.9, 4, 0, 0.8);
  bookStack(b, 4.4, 3.2, 3, 0, 0.8);
  // beanbags
  for (const [x, z, c] of [[4.5, 1.8, '#7fd6c2'], [-4.7, 1.4, '#ff9db0']] as const) {
    b.ball(c, [x, 0.32, z], [0.75, 0.42, 0.75]);
    b.ball(tone(c, 0.03), [x * 1.07, 0.62, z * 1.05], [0.55, 0.45, 0.5]);
  }
  // string of warm lights round the dome
  for (let i = 0; i < 14; i++) {
    const p = (k: number): V3 => ((q) => [q[0], 2.5, q[1]] as V3)(pol(-2.5 + (k / 14) * 5, 6.9));
    garland(b, p(i), p(i + 1), 6, ['#ffe9a8', '#ffc9d8', '#bfe4ff'], true, 0.3);
  }
}
