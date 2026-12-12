import { rand, tone, type Build } from '../../models/build';
import { bush, fence, flower, house, lampPost, palm, pine, pol, rock, tree } from './bits';
import { dot, fill, type Poster } from './Scenery';

const HOMES: [number, number, number, string, string][] = [
  [-13.5, -11, 0.8, '#fff0d8', '#e0644a'],
  [-9, -15.5, 0.5, '#ffd9e2', '#5b7fd8'],
  [-3.5, -15.2, 0.1, '#dff1ff', '#e0644a'],
  [2.6, -16.6, -0.1, '#fff3b8', '#3f9a8f'],
  [8.4, -15.4, -0.45, '#e6f6d8', '#c9566a'],
  [13.8, -11.4, -0.85, '#fff0d8', '#5b7fd8'],
  [-16.4, -5, 1.3, '#e3dcff', '#e0644a'],
  [-16, 2.4, 1.6, '#fff3b8', '#c9566a'],
  [-14, 9, 2.1, '#dff1ff', '#3f9a8f'],
  [16.2, 5, -1.7, '#ffd9e2', '#3f9a8f'],
  [13.6, 11, -2.2, '#fff0d8', '#e0644a'],
  [-19.5, -13.5, 0.9, '#e6f6d8', '#c9566a'],
  [-14.5, -19.5, 0.6, '#fff0d8', '#3f9a8f'],
  [-6.6, -21.5, 0.2, '#e3dcff', '#c9566a'],
];

/** Map town: streets, a lighthouse, snowy peaks, and a table map of it all. */
export function socialSet(b: Build) {
  for (const [x, z, t, wall, roof] of HOMES) house(b, x, z, t, wall, roof, 2.7 + rand(Math.round(x * z)) * 0.8, 2.1 + rand(Math.round(x + z), 3) * 1.1);

  // town hall with its clock
  b.at([0.2, 0, -25], 0, 1, () => {
    b.box('#ffe9c9', [0, 0, 0], [9, 4.4, 5]);
    b.box('#5b7fd8', [0, 4.4, 0], [9.6, 0.4, 5.6]);
    b.box('#ffe9c9', [0, 4.4, 1], [3, 5, 3]);
    b.cone('#5b7fd8', [0, 9.4, 1], 2.6, 3, 4, [0, Math.PI / 4, 0]);
    b.cyl('#ffffff', [0, 7.6, 2.5], 1, 1, 0.1, 24, [Math.PI / 2, 0, 0]);
    b.ring('#e2b04a', [0, 7.6, 2.6], 1, 0.09);
    b.rod('#3d4a63', [0, 7.6, 2.64], [0, 8.3, 2.64], 0.06, 0.05, 6);
    b.rod('#3d4a63', [0, 7.6, 2.64], [0.5, 7.75, 2.64], 0.06, 0.05, 6);
    for (const x of [-3.3, -1.9, 1.9, 3.3]) b.box('#8fd3f5', [x, 1.4, 2.5], [0.8, 1.7, 0.08]);
    b.box('#8a5a34', [0, 0, 2.5], [1.6, 2.4, 0.1]);
    for (const x of [-1.3, 1.3]) b.cyl('#ffffff', [x, 0, 3.2], 0.2, 0.22, 3.2, 12);
    b.box('#ffffff', [0, 3.2, 3], [3.4, 0.3, 1.2]);
  });

  // lighthouse on the bay
  b.disc('#3f9fd8', 24, -13, 9.5, 0, 0.02, 48);
  b.disc('#8fd6f2', 24, -13, 9.5, 9.1, 0.03, 48);
  b.at([19.5, 0, -16.5], 0, 1, () => {
    rock(b, 0, 0, 3.4, '#9a9186');
    const R = (y: number) => 1.5 - y * 0.075;
    for (let i = 0; i < 6; i++) b.cyl(i % 2 ? '#ffffff' : '#e8504a', [0, 1 + i * 1.5, 0], R(i * 1.5 + 1.5), R(i * 1.5), 1.5, 22);
    b.cyl('#3d4a63', [0, 10, 0], 1.3, 1.1, 0.25, 22);
    b.cyl('#fff3b0', [0, 10.25, 0], 0.62, 0.62, 1.2, 16, undefined, true);
    for (let i = 0; i < 8; i++) b.rod('#3d4a63', [Math.sin(i * 0.785) * 0.7, 10.2, Math.cos(i * 0.785) * 0.7], [Math.sin(i * 0.785) * 0.7, 11.5, Math.cos(i * 0.785) * 0.7], 0.05, 0.05, 5);
    b.cone('#e8504a', [0, 11.45, 0], 1.05, 1, 18);
  });
  // sailing boats
  for (const [x, z, t, c] of [[25, -10, 0.5, '#ff8a5c'], [28.5, -16, -0.4, '#ffc23d']] as const)
    b.at([x, 0.1, z], t, 1, () => {
      b.body([[0, 0.45, 1.5, 0.05, 0.1], [0, 0.35, 0.8, 0.42, 0.3], [0, 0.3, -0.4, 0.5, 0.34], [0, 0.4, -1.2, 0.36, 0.24]], '#8a5a34', 12, 16);
      b.rod('#f4efe6', [0, 0.4, 0.2], [0, 3.6, 0.2], 0.05);
      b.cut(c, [[0.08, 0.2], [1.5, 0.2], [0.08, 2.9]], 0.03, [0, 0.6, 0.2], [0, Math.PI / 2, 0]);
      b.cut('#ffffff', [[-0.08, 0.2], [-1.1, 0.2], [-0.08, 2.5]], 0.03, [0, 0.6, 0.2], [0, Math.PI / 2, 0]);
    });

  // mountains, snow on top
  for (const [x, z, r, h] of [[-24, -38, 11, 16], [-10, -43, 10, 13], [8, -44, 12, 18], [24, -38, 9, 12], [-38, -24, 10, 13], [38, -22, 9, 11]] as const) {
    b.cone(tone('#7f93b8', (rand(x) - 0.5) * 0.05), [x, -2, z], r, h, 7, [0, rand(x, 3) * 3, 0]);
    b.cone('#ffffff', [x, -2 + h * 0.66, z], r * 0.345, h * 0.345, 7, [0, rand(x, 3) * 3, 0]);
  }

  // gardens between the houses
  for (let i = 0; i < 26; i++) {
    const [x, z] = pol(0.3 + (i / 26) * 5.7, 11.4 + (i % 2) * 7.5 + rand(i, 3) * 2);
    if ((z > 10 && Math.abs(x) < 4) || (x > 14 && z < -6) || HOMES.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 2.8)) continue;
    if (i % 3 === 0) pine(b, x, z, 1.1 + rand(i, 5) * 0.5);
    else if (i % 3 === 1) tree(b, x, z, 0.95 + rand(i, 5) * 0.4, i % 2 ? '#62bd58' : '#f0a24a');
    else bush(b, x, z, 1, '#63bd4e', '#ff6f8a');
  }
  for (const a of [-1.5, -0.95, -0.4, 0.4, 0.95, 1.5]) {
    const [x, z] = pol(a, 10.5);
    lampPost(b, x, z, 3.1);
  }
  for (const [a0, a1] of [[-1.42, -1.02], [-0.88, -0.47], [0.47, 0.88], [1.02, 1.42], [1.6, 2.2], [-2.2, -1.6]]) fence(b, ...pol(a0, 10.5), ...pol(a1, 10.5));
  for (let i = 0; i < 34; i++) {
    const [x, z] = pol(0.4 + (i / 34) * 5.5, 9.75 + rand(i, 3) * 0.5);
    flower(b, x, z, ['#ff6f8a', '#ffd23e', '#ffffff', '#a98bff'][i % 4], 1);
  }

  // map table: the town from above, pins and all. The map itself is TOWN_MAP.
  b.at([-8.5, 0, -0.9], 1.45, 1, () => {
    b.soft('#a9713f', [0, 0.72, 0], [2.7, 0.1, 1.9], 0.04, [0.16, 0, 0]);
    for (const x of [-1.15, 1.15]) {
      b.rod('#7d4f29', [x, 0, 0.7], [x, 0.66, 0.7], 0.06, 0.05);
      b.rod('#7d4f29', [x, 0, -0.7], [x, 0.9, -0.7], 0.06, 0.05);
    }
    for (const [x, z, c] of [[-0.7, 0.25, '#ff5d5d'], [0.2, -0.35, '#3f8fff'], [0.8, 0.3, '#ffc23d']] as const) {
      const y = 0.83 - z * 0.16;
      b.rod('#dfe6ee', [x, y, z], [x, y + 0.26, z], 0.012, 0.012, 5);
      b.ball(c, [x, y + 0.3, z], 0.07);
    }
    for (const s of [-1, 1]) b.cyl('#f0dcae', [s * 1.28, 0.86 + 0.1, -0.86], 0.07, 0.07, 1.74, 12, [Math.PI / 2 + 0.16, 0, 0]);
  });

  // treasure spot: sand, palm, a red cross and a spade
  b.lump('#f0d9a0', [0.4, -0.1, -9], [2.5, 0.2, 1.3], undefined, 3);
  palm(b, 2.2, -9.3, 3.2, 0.5);
  for (const t of [0.785, -0.785]) b.box('#e8444c', [-0.9, 0.085, -8.6], [0.85, 0.02, 0.16], [0, t, 0]);
  b.rod('#a9713f', [-1.6, 0, -8.8], [-1.75, 1.15, -8.9], 0.035);
  b.cyl('#8b9ab3', [-1.57, 0.02, -8.8], 0.12, 0.04, 0.3, 8);

  // recycling point
  for (const [z, c, icon] of [[-2.6, '#3f8fff', 0], [-3.55, '#ffc23d', 1], [-4.5, '#35b56a', 2]] as const)
    b.at([8.9 - (icon === 2 ? 0.55 : icon === 1 ? 0.2 : 0), 0, z], -1.25, 1, () => {
      b.soft(c, [0, 0.08, 0], [0.82, 1.05, 0.74], 0.08);
      b.soft(tone(c, -0.1), [0, 1.1, 0], [0.92, 0.16, 0.84], 0.06);
      b.soft('#24324d', [0, 1.16, 0.36], [0.5, 0.1, 0.16], 0.04);
      for (const s of [-1, 1]) b.cyl('#24324d', [s * 0.34, 0.1, -0.3], 0.1, 0.1, 0.08, 12, [0, 0, Math.PI / 2]);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
        const p = (d: number): [number, number, number] => [Math.cos(a + d) * 0.2, 0.6 + Math.sin(a + d) * 0.2, 0.385];
        b.rod('#ffffff', p(0.3), p(1.65), 0.028);
        b.cone('#ffffff', p(1.6), 0.065, 0.11, 8, [0, 0, a + 2.2]);
      }
    });

  // bench and letter box
  b.at([8.6, 0, 4.6], -2.2, 1, () => {
    for (let i = 0; i < 3; i++) b.box('#c08a50', [0, 0.48, -0.2 + i * 0.2], [1.8, 0.06, 0.17]);
    for (let i = 0; i < 2; i++) b.box('#c08a50', [0, 0.72 + i * 0.22, -0.34], [1.8, 0.16, 0.05], [-0.12, 0, 0]);
    for (const s of [-1, 1]) b.box('#3d4a63', [s * 0.75, 0, -0.04], [0.08, 0.5, 0.55]);
  });
  b.at([-8.4, 0, 4.4], 2.1, 1, () => {
    b.cyl('#e8444c', [0, 0, 0], 0.32, 0.34, 1.35, 20);
    b.ball('#e8444c', [0, 1.35, 0], [0.36, 0.2, 0.36]);
    b.ring('#c72f38', [0, 1.32, 0], 0.35, 0.03, [Math.PI / 2, 0, 0]);
    b.box('#24324d', [0, 1.08, 0.3], [0.36, 0.06, 0.06]);
    b.box('#fff6e2', [0, 0.62, 0.31], [0.26, 0.32, 0.04]);
  });
}

export const TOWN_MAP: Poster[] = [
  {
    at: [-8.5, 0.835, -0.9],
    turn: [-Math.PI / 2, 0, 1.45],
    size: [2.45, 1.7],
    draw: (c, w, h) => {
      fill(c, '#f6e7c1', 0, 0, w, h);
      fill(c, '#a9d98b', w * 0.04, h * 0.05, w * 0.92, h * 0.9);
      dot(c, '#7cc7ee', w * 0.86, h * 0.2, w * 0.2);
      c.strokeStyle = '#7cc7ee';
      c.lineWidth = 14;
      c.beginPath();
      c.moveTo(w * 0.72, h * 0.26);
      c.bezierCurveTo(w * 0.5, h * 0.4, w * 0.6, h * 0.7, w * 0.3, h);
      c.stroke();
      c.strokeStyle = '#fff6dd';
      c.lineWidth = 11;
      for (const [a, b2, d, e] of [[0.04, 0.5, 0.96, 0.62], [0.28, 0.05, 0.42, 0.95], [0.1, 0.8, 0.9, 0.86], [0.66, 0.35, 0.74, 0.95]]) {
        c.beginPath();
        c.moveTo(a * w, b2 * h);
        c.lineTo(d * w, e * h);
        c.stroke();
      }
      for (let i = 0; i < 15; i++) fill(c, ['#e0644a', '#5b7fd8', '#ffc23d'][i % 3], w * (0.08 + rand(i) * 0.8), h * (0.3 + rand(i, 3) * 0.58), 13, 13);
      for (let i = 0; i < 14; i++) dot(c, '#4f9e4a', w * (0.07 + rand(i, 5) * 0.5), h * (0.08 + rand(i, 7) * 0.32), 8);
      c.strokeStyle = '#d8363f';
      c.lineWidth = 8;
      c.setLineDash([12, 9]);
      c.beginPath();
      c.moveTo(w * 0.14, h * 0.86);
      c.quadraticCurveTo(w * 0.3, h * 0.3, w * 0.56, h * 0.2);
      c.stroke();
      c.setLineDash([]);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(w * 0.56 - 13, h * 0.2 - 13 * s);
        c.lineTo(w * 0.56 + 13, h * 0.2 + 13 * s);
        c.stroke();
      }
    },
  },
];
