import { rand, tone, type Build } from '../../models/build';
import { inward, plinth, pol } from './bits';

/** Where the organs stand, on plinths round the glass body. */
export const ORGAN_SPOTS: [x: number, z: number][] = [
  [-6.6, -5.6],
  [6.6, -5.6],
  [3.3, -8.5],
  [-3.3, -8.5],
  [-8.6, -3],
  [8.7, -3.9],
];

/** A walk inside the body: ribs overhead, vessels all round, cells on the hills. */
export function scienceSet(b: Build) {
  for (const [x, z] of ORGAN_SPOTS) plinth(b, x, z, 0.9, 0.52, '#fff6f4', '#ff7f9a');

  // rib cage arching over the far end of the room
  for (let i = 0; i < 6; i++) {
    const z = -10.5 - i * 2.6;
    const k = 1 - i * 0.05;
    const bone = tone('#fff0e4', -i * 0.012);
    b.ball(bone, [0, 10.6 * k, z], [0.8, 0.6, 0.8]);
    b.ball(tone(bone, -0.04), [0, 10.6 * k, z - 1.3], [0.55, 0.42, 0.6]);
    for (const s of [-1, 1])
      b.body([[0, 10.5 * k, z, 0.34, 0.3], [s * 4.4 * k, 10.7 * k, z + 0.2, 0.36, 0.28], [s * 8.4 * k, 8 * k, z + 0.5, 0.36, 0.27], [s * 9.8 * k, 4 * k, z + 0.9, 0.34, 0.25], [s * 9.2 * k, 0.6, z + 1.4, 0.3, 0.22], [s * 8.8 * k, -0.6, z + 1.6, 0.26, 0.2]], bone, 10, 26);
  }

  // an artery and a vein sweeping past, with branches into the ground
  for (const [s, c] of [[-1, '#e8465a'], [1, '#4f86e6']] as const) {
    b.body([[s * 15, -1, 9, 0.95], [s * 12.6, 2.4, 4.5, 0.9], [s * 12.4, 3.4, -1, 0.85], [s * 13.6, 1.8, -6, 0.8], [s * 17, -0.8, -10, 0.75]], c, 16, 40);
    b.body([[s * 12.4, 3.2, 1.6, 0.5], [s * 11.2, 4.6, 0.8, 0.4], [s * 11.6, 6.6, 0.4, 0.3], [s * 13.2, 8.2, 0, 0.2], [s * 15.4, 8.8, -0.6, 0.06]], c, 12, 22);
    b.body([[s * 12.8, 2.8, -3.8, 0.46], [s * 11.1, 2.2, -4.4, 0.34], [s * 10.7, 0.8, -5.2, 0.26], [s * 10.9, -0.4, -5.8, 0.22]], c, 12, 16);
    for (let i = 0; i < 4; i++) b.ring(tone(c, 0.07), [s * (12.45 + i * 0.12), 3.2 - i * 0.5, -i * 1.5 + 1.5], 0.89, 0.07, [0, 0, 0], Math.PI * 2, false, 24);
  }

  // big soft cells resting on the hills, nucleus showing
  const skin = ['#ffb3c4', '#ffc9a8', '#e6b8f2', '#ffd7de'];
  for (let i = 0; i < 18; i++) {
    const a = 0.5 + (i / 18) * 5.4 + (rand(i) - 0.5) * 0.2;
    const r = 15 + rand(i, 3) * 11;
    const [x, z] = pol(a, r);
    const s = 1.1 + rand(i, 5) * 1.3;
    const c = skin[i % 4];
    const y = Math.max(0, r - 14) * 0.32;
    b.ball(c, [x, y + s * 0.5, z], [s, s * 0.7, s]);
    const f = inward(x, z);
    b.ball(tone(c, -0.18), [x + Math.sin(f) * s * 0.62, y + s * 0.82, z + Math.cos(f) * s * 0.62], [s * 0.4, s * 0.32, s * 0.4]);
  }

  // lab benches either side of the entrance
  for (const s of [-1, 1])
    b.at([s * 8.3, 0, 4.9], s > 0 ? -2.1 : 2.1, 1, () => {
      b.soft('#ffffff', [0, 0.86, 0], [3, 0.1, 1], 0.04);
      b.box('#7fd0e8', [0, 0, -0.1], [2.8, 0.86, 0.7]);
      for (let i = 0; i < 3; i++) {
        b.soft('#a6e2f2', [-0.93 + i * 0.93, 0.12, 0.25], [0.84, 0.62, 0.05], 0.03);
        b.box('#3f86a8', [-0.93 + i * 0.93, 0.56, 0.29], [0.3, 0.04, 0.04]);
      }
      // rack of test tubes
      b.box('#c08a50', [-0.95, 0.96, 0], [0.95, 0.05, 0.26]);
      b.box('#c08a50', [-0.95, 1.2, 0], [0.95, 0.04, 0.26]);
      for (let i = 0; i < 6; i++) {
        const c = ['#ff5f7e', '#ffc23d', '#58cf7a', '#4aa8ff', '#b06bff', '#ff8a5c'][i];
        b.cyl(c, [-1.32 + i * 0.15, 1.0, 0], 0.045, 0.045, 0.26, 10);
        b.cyl('#eefaff', [-1.32 + i * 0.15, 1.26, 0], 0.047, 0.045, 0.14, 10);
      }
      // flasks of colour
      for (const [x, c, k] of [[0.1, '#58cf7a', 1], [0.6, '#b06bff', 0.75], [1.1, '#ffc23d', 0.9]] as const) {
        b.turn(c, [x, 0.96, 0], [[0, 0], [0.22 * k, 0.01], [0.24 * k, 0.06], [0.13 * k, 0.26 * k]], 20);
        b.turn('#eefaff', [x, 0.96, 0], [[0.13 * k, 0.26 * k], [0.06 * k, 0.4 * k], [0.06 * k, 0.56 * k], [0.08 * k, 0.58 * k]], 20);
        for (let i = 0; i < 3; i++) b.ball('#ffffff', [x + (i - 1) * 0.06 * k, 1.04 + i * 0.05, 0.2 * k - i * 0.045], 0.018, undefined, true);
      }
      b.cyl('#eefaff', [0.36, 0.96, 0.3], 0.16, 0.16, 0.04, 20);
      for (let i = 0; i < 5; i++) b.ball('#7ed05a', [0.36 + Math.sin(i * 2.4) * 0.08, 1.005, 0.3 + Math.cos(i * 2.4) * 0.08], [0.03, 0.01, 0.03]);
    });

  // a heartbeat traced across the floor, in front of the body
  const beat: [number, number][] = [[-3.4, 0], [-1.5, 0], [-1.15, -0.35], [-0.85, 0.1], [-0.5, -1.5], [-0.05, 1.0], [0.3, -0.2], [0.75, -0.5], [1.15, 0], [3.4, 0]];
  for (let i = 0; i < beat.length - 1; i++) {
    const [ax, az] = beat[i];
    const [cx, cz] = beat[i + 1];
    const L = Math.hypot(cx - ax, cz - az);
    b.box('#ff5f7e', [(ax + cx) / 2, 0.016, (az + cz) / 2 - 2.6], [L + 0.1, 0.012, 0.12], [0, Math.atan2(-(cz - az), cx - ax), 0]);
  }
  b.disc('#ff9db2', 0, -2.6, 4.2, 4.05, 0.016, 64);
}

/** Red cells drifting round the room: dished discs, thin in the middle. */
export function cellSet(b: Build) {
  const prof: [number, number][] = [[0, -0.05], [0.16, -0.07], [0.32, -0.14], [0.44, -0.12], [0.5, 0], [0.44, 0.12], [0.32, 0.14], [0.16, 0.07], [0, 0.05]];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = 7.5 + rand(i, 3) * 4;
    b.turn(tone('#e2404f', (rand(i) - 0.5) * 0.08), [Math.sin(a) * r, 3.4 + rand(i, 5) * 3.2, Math.cos(a) * r], prof, 20, [a, a * 2, 0.4], 0.8 + rand(i, 7) * 0.7);
  }
}

/** Two strands and their paired rungs, spinning beside the body. */
export function helixSet(b: Build) {
  const H = 8;
  const turns = 2.2;
  const strand = (off: number) =>
    Array.from({ length: 34 }, (_, i) => {
      const k = i / 33;
      const a = k * turns * Math.PI * 2 + off;
      return [Math.cos(a) * 1.1, 0.3 + k * H, Math.sin(a) * 1.1, 0.15] as [number, number, number, number];
    });
  b.body(strand(0), '#ff7fa0', 10, 110);
  b.body(strand(Math.PI), '#6fb4ff', 10, 110);
  const pairs = [['#ffc23d', '#58cf7a'], ['#ff8a5c', '#b06bff'], ['#58cf7a', '#ffc23d'], ['#b06bff', '#ff8a5c']];
  for (let i = 1; i < 26; i++) {
    const k = i / 26;
    const a = k * turns * Math.PI * 2;
    const y = 0.3 + k * H;
    const [p, q] = pairs[i % 4];
    b.rod(p, [Math.cos(a) * 1.1, y, Math.sin(a) * 1.1], [0, y, 0], 0.08);
    b.rod(q, [-Math.cos(a) * 1.1, y, -Math.sin(a) * 1.1], [0, y, 0], 0.08);
  }
  b.turn('#fff6f4', [0, 0, 0], [[1.5, 0], [1.5, 0.14], [1.25, 0.24], [0, 0.24]], 36);
}
