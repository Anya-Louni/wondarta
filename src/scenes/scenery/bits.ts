import { tone, rand, type Build, type Station, type V3 } from '../../models/build';

/** Pieces more than one room uses. Every one stands at (x, z) on the floor. */

/** Point on a circle: angle 0 is straight ahead of the entrance (-Z). */
export const pol = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
/** Turn that faces a piece standing at (x, z) toward the middle of the room. */
export const inward = (x: number, z: number) => Math.atan2(-x, -z);

export function tree(b: Build, x: number, z: number, s = 1, leaf = '#58b848', y = 0) {
  const k = Math.round(x * 7 + z * 13);
  b.at([x, y, z], rand(k) * 6, s, () => {
    b.body([[0, 0, 0, 0.3], [0.03, 0.4, 0, 0.19], [0, 1.2, 0.05, 0.15], [0.1, 2.0, 0, 0.1]], '#8a5c38', 8, 8);
    b.rod('#8a5c38', [0, 1.2, 0], [0.62, 1.9, 0.2], 0.08, 0.04, 6);
    for (const [px, py, pz, r, l] of [[0, 2.45, 0, 1.05, 0], [0.72, 2.1, 0.25, 0.72, -0.03], [-0.68, 2.2, -0.15, 0.78, -0.02], [0.1, 3.05, -0.1, 0.72, 0.05], [-0.15, 2.2, 0.68, 0.66, 0.02], [0.1, 2.15, -0.7, 0.68, -0.04]] as const)
      b.lump(tone(leaf, l + (rand(k, 3) - 0.5) * 0.04), [px, py, pz], [r, r * 0.86, r], [px, py, pz], 2);
  });
}

export function pine(b: Build, x: number, z: number, s = 1, leaf = '#3f9c58', y = 0) {
  b.at([x, y, z], rand(Math.round(x * 5 + z * 9)) * 6, s, () => {
    b.cyl('#7b5132', [0, 0, 0], 0.1, 0.17, 0.9, 7);
    for (let i = 0; i < 4; i++) b.cone(tone(leaf, i * 0.03 - 0.03), [0, 0.6 + i * 0.62, 0], 1.12 - i * 0.24, 1.05 - i * 0.06, 9, [0, i * 0.7, 0]);
  });
}

export function bush(b: Build, x: number, z: number, s = 1, leaf = '#63bd4e', berry?: string) {
  const k = Math.round(x * 11 + z * 3);
  b.at([x, 0, z], rand(k) * 6, s, () => {
    for (const [px, py, pz, r] of [[0, 0.42, 0, 0.5], [0.42, 0.3, 0.12, 0.36], [-0.4, 0.32, 0.05, 0.38], [0.05, 0.3, 0.4, 0.36]] as const) b.lump(tone(leaf, (px + pz) * 0.06), [px, py, pz], [r, r * 0.9, r], [px, 0, pz], 2);
    if (berry) for (let i = 0; i < 11; i++) b.ball(berry, [Math.sin(i * 2.4) * 0.62, 0.35 + rand(i, 5) * 0.42, Math.cos(i * 2.4) * 0.5], 0.065);
  });
}

export function rock(b: Build, x: number, z: number, s = 1, color = '#a59a90') {
  const k = Math.round(x * 17 + z * 5);
  b.at([x, 0, z], rand(k) * 6, s, () => {
    b.lump(color, [0, 0.25, 0], [0.62, 0.48, 0.52], [rand(k, 3), 1, 0.2]);
    b.lump(tone(color, 0.04), [0.5, 0.14, 0.22], [0.3, 0.26, 0.32], [1, rand(k, 5), 0]);
  });
}

/** Arching leaves from one crown: ferns on the ground, palm tops in the air. */
function fronds(b: Build, at: V3, n: number, len: number, drop: number, color: string, w = 0.16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(i, 3) * 0.4;
    const L = len * (0.85 + rand(i, 7) * 0.3);
    const dx = Math.sin(a);
    const dz = Math.cos(a);
    const p = (k: number, y: number, wide: number): Station => [at[0] + dx * L * k, at[1] + y, at[2] + dz * L * k, wide, 0.012];
    b.body([p(0.02, 0, 0.03), p(0.3, len * 0.3, w), p(0.65, len * 0.24, w * 0.9), p(1, -drop, 0.01)], tone(color, (rand(i, 9) - 0.5) * 0.07), 6, 9);
  }
}

export function fern(b: Build, x: number, z: number, s = 1, color = '#5cae3f') {
  b.at([x, 0, z], 0, s, () => fronds(b, [0, 0.05, 0], 9, 0.9, 0.05, color));
}

export function palm(b: Build, x: number, z: number, h = 5, lean = 0.6, color = '#4fa843', y = 0) {
  const a = rand(Math.round(x * 3 + z * 7)) * 6;
  const top: V3 = [x + Math.sin(a) * lean, y + h, z + Math.cos(a) * lean];
  const st: Station[] = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    st.push([x + Math.sin(a) * lean * k * k, y + h * k, z + Math.cos(a) * lean * k * k, 0.24 - k * 0.1]);
  }
  b.body(st, (u, _, out) => out.set((u * h * 3) % 1 < 0.25 ? '#8a6238' : '#b08650'), 9, 34);
  fronds(b, top, 11, h * 0.42, h * 0.16, color, 0.2);
  for (let i = 0; i < 3; i++) b.ball('#7a4a24', [top[0] + Math.sin(i * 2.1) * 0.2, top[1] - 0.12, top[2] + Math.cos(i * 2.1) * 0.2], 0.14);
}

export function flower(b: Build, x: number, z: number, color: string, s = 1) {
  b.at([x, 0, z], rand(Math.round(x * 31 + z * 17)) * 6, s, () => {
    b.rod('#4fa843', [0, 0, 0], [0.02, 0.42, 0], 0.014, 0.012, 5);
    b.ball('#63bd4e', [0.09, 0.14, 0], [0.1, 0.015, 0.04], [0, 0, 0.5]);
    for (let i = 0; i < 6; i++) b.ball(color, [0.02 + Math.sin(i * 1.047) * 0.075, 0.44, Math.cos(i * 1.047) * 0.075], [0.055, 0.02, 0.055]);
    b.ball('#ffd23e', [0.02, 0.455, 0], 0.04);
  });
}

/** A little painted house: door, windows, gabled roof, chimney. */
export function house(b: Build, x: number, z: number, turn: number, wall: string, roof: string, w = 3, h = 2.4, y = 0) {
  b.at([x, y, z], turn, 1, () => {
    const d = w * 0.85;
    b.box(wall, [0, 0, 0], [w, h, d]);
    b.cut(wall, [[-w / 2, 0], [w / 2, 0], [0, w * 0.42]], d - 0.02, [0, h, 0]);
    for (const s of [-1, 1]) b.box(roof, [s * w * 0.29, h + w * 0.19, 0], [w * 0.74, 0.14, d + 0.5], [0, 0, -s * 0.7]);
    b.box(tone(roof, -0.12), [w * 0.25, h + w * 0.25, -d * 0.2], [0.34, 0.9, 0.34]);
    b.box('#8a5a34', [0, 0, d / 2], [0.62, 1.2, 0.08]);
    b.ball('#ffd257', [0.2, 0.6, d / 2 + 0.06], 0.04);
    for (const s of [-1, 1]) {
      b.box('#ffffff', [s * w * 0.32, h * 0.42, d / 2], [0.72, 0.72, 0.08]);
      b.box('#8fd3f5', [s * w * 0.32, h * 0.42 + 0.07, d / 2 + 0.02], [0.58, 0.58, 0.08]);
      b.box('#ffffff', [s * w * 0.32, h * 0.42 + 0.33, d / 2 + 0.05], [0.58, 0.05, 0.05]);
      b.box('#e8704a', [s * w * 0.32, h * 0.42 - 0.16, d / 2 + 0.1], [0.76, 0.16, 0.2]);
    }
  });
}

/** Display plinth with a moulded foot and cap; stand a `Talker` on it at y = h. */
export function plinth(b: Build, x: number, z: number, h = 0.9, r = 0.5, color = '#f7f2ea', trim = '#e2b04a') {
  b.turn(color, [x, 0, z], [[r * 1.25, 0], [r * 1.25, 0.1], [r * 1.05, 0.16], [r * 0.9, 0.24], [r * 0.84, h - 0.2], [r * 0.95, h - 0.12], [r * 1.12, h - 0.06], [r * 1.12, h], [0, h]], 28);
  b.ring(trim, [x, h - 0.16, z], r * 0.9, 0.018, [Math.PI / 2, 0, 0]);
}

export function bookStack(b: Build, x: number, z: number, n = 5, y = 0, s = 1) {
  const pal = ['#e0485a', '#3f7fe0', '#4fb45e', '#f3b93a', '#9a62e0', '#ff8a5c', '#27a5a0'];
  for (let i = 0; i < n; i++) {
    const k = Math.round(x * 3 + z * 5 + i);
    const t = (0.1 + rand(k, 3) * 0.07) * s;
    const w = (0.62 + rand(k, 5) * 0.16) * s;
    b.at([x, y, z], rand(k, 7) * 1.1 - 0.5, 1, () => {
      b.box(pal[Math.abs(k) % pal.length], [0, 0, 0], [w, t, w * 0.74]);
      b.box('#fff8ea', [w * 0.02, t * 0.14, w * 0.02], [w * 0.97, t * 0.72, w * 0.74]);
    });
    y += t;
  }
}

export function crate(b: Build, x: number, z: number, s = 0.8, turn = 0, y = 0) {
  b.at([x, y, z], turn, s, () => {
    b.box('#c08a50', [0, 0.03, 0], [0.92, 0.94, 0.92]);
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box('#94622f', [px * 0.45, 0, pz * 0.45], [0.12, 1, 0.12]);
    for (const y2 of [0, 0.88]) for (const s2 of [-1, 1]) {
      b.box('#94622f', [0, y2, s2 * 0.46], [1, 0.12, 0.09]);
      b.box('#94622f', [s2 * 0.46, y2, 0], [0.09, 0.12, 1]);
    }
  });
}

export function lampPost(b: Build, x: number, z: number, h = 3, glow = '#fff2b8', metal = '#3d4a63') {
  b.cyl(metal, [x, 0, z], 0.12, 0.2, 0.3, 12);
  b.cyl(metal, [x, 0.3, z], 0.05, 0.07, h - 0.5, 10);
  b.cyl(metal, [x, h - 0.22, z], 0.18, 0.08, 0.08, 12);
  b.ball(glow, [x, h, z], 0.2, undefined, true);
  b.cone(metal, [x, h + 0.12, z], 0.24, 0.2, 12);
}

/** Post and rail fence from a to b. */
export function fence(b: Build, ax: number, az: number, bx: number, bz: number, color = '#f4efe6') {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.3));
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n;
    const z = az + ((bz - az) * i) / n;
    b.box(color, [x, 0, z], [0.14, 0.95, 0.14]);
    b.cone(color, [x, 0.95, z], 0.11, 0.12, 4, [0, Math.PI / 4, 0]);
  }
  for (const y of [0.35, 0.7]) b.rod(color, [ax, y, az], [bx, y, bz], 0.045, 0.045, 6);
}

/** String between two poles with bunting or bulbs hanging from it. */
export function garland(b: Build, a: V3, c: V3, n: number, colors: string[], bulbs = false, sag = 0.8) {
  const p = (k: number): V3 => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (c[2] - a[2]) * k];
  const turn = Math.atan2(-(c[2] - a[2]), c[0] - a[0]);
  for (let i = 0; i < n; i++) {
    b.rod('#5b5468', p(i / n), p((i + 1) / n), 0.012, 0.012, 4);
    const q = p((i + 0.5) / n);
    const color = colors[i % colors.length];
    if (bulbs) b.ball(color, [q[0], q[1] - 0.1, q[2]], 0.09, undefined, true);
    else b.cut(color, [[-0.2, 0], [0.2, 0], [0, -0.42]], 0.015, q, [0, turn, 0]);
  }
}
