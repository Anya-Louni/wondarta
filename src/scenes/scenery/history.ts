import { rand, tone, type Build } from '../../models/build';
import { bush, crate, fern, palm, pol, rock } from './bits';

/** Three-toed footprint, pressed into the sand. */
function print(b: Build, x: number, z: number, turn: number, s: number) {
  b.at([x, 0.017, z], turn, s, () => {
    for (const a of [-0.45, 0, 0.45]) b.cut('#b3905a', [[-0.07, 0], [0.07, 0], [0, 0.5]], 0.004, [0, 0, 0], [-Math.PI / 2, 0, a]);
    b.disc('#b3905a', 0, 0.02, 0.12, 0, 0.002, 12);
  });
}

/** Dinosaur valley: a live volcano, jungle at the edges, a dig in one corner. */
export function historySet(b: Build) {
  // volcano, faceted, with lava down two sides
  b.at([-5, -1, -38], 0, 1, () => {
    b.turn('#7d5a48', [0, 0, 0], [[17, 0], [12.5, 3.2], [9, 7.2], [6.2, 11.5], [4.1, 15.4], [3.5, 16.6], [2.7, 16.2], [2.2, 15]], 15);
    b.disc('#ffb347', 0, 0, 2.6, 0, 15.7, 20, true);
    for (const [a, w] of [[0.25, 1.1], [-0.55, 0.7], [0.75, 0.5]]) {
      const p = (r: number, y: number, k: number) => [Math.sin(a + (1 - k) * 0.12) * r, y, Math.cos(a + (1 - k) * 0.12) * r, w * k, 0.22] as [number, number, number, number, number];
      b.body([p(3.1, 16.4, 0.7), p(4.3, 15.4, 0.9), p(6.4, 11.5, 1), p(9.2, 7.2, 1.15), p(11.4, 4.4, 0.5)], (u, _, out) => out.set('#ffc24a').lerp(out.clone().set('#f0482a'), u), 8, 22, true);
    }
    for (let i = 0; i < 9; i++) b.lump(tone('#9b8a86', i * 0.02), [Math.sin(i * 1.9) * (1 + i * 0.35) + i * 0.7, 17.6 + i * 1.5, Math.cos(i * 2.3)], 1.5 + i * 0.36, [i, i * 2, 0], 2);
  });

  // flat-topped mesas on the horizon
  for (const [x, z, r, h] of [[22, -26, 6, 9], [30, -14, 5, 6], [-28, -22, 6.5, 7.5], [-32, -4, 5, 6], [26, 14, 5, 7], [-22, 22, 6, 6]] as const) {
    b.turn('#c98552', [x, -0.5, z], [[r * 1.35, 0], [r * 1.12, h * 0.3], [r * 1.0, h * 0.34], [r * 0.92, h * 0.62], [r * 0.84, h * 0.66], [r * 0.8, h]], 11);
    b.cyl('#dda066', [x, h - 0.6, z], r * 0.81, r * 0.81, 0.16, 11);
    b.cyl('#a9683f', [x, h * 0.33 - 0.5, z], r * 1.03, r * 1.08, 0.3, 11);
  }

  // jungle: palms behind, ferns and bushes underneath, path side left open
  for (let i = 0; i < 15; i++) {
    const a = 0.62 + (i / 14) * 5.04;
    const [x, z] = pol(a, 12.4 + rand(i, 3) * 5.5);
    if (z > 11) continue;
    palm(b, x, z, 4.6 + rand(i, 5) * 2.6, 0.5 + rand(i, 7), i % 3 ? '#4f9e3c' : '#6fae3e');
  }
  for (const [x, z] of [[-12.5, -15], [4.2, -16.5], [0.8, -19.5]]) palm(b, x, z, 5.5 + rand(x) * 2, 0.8);
  for (let i = 0; i < 30; i++) {
    const a = 0.2 + (i / 30) * 5.9;
    const [x, z] = pol(a, 10.6 + rand(i, 9) * 2.6);
    if (z > 9 && Math.abs(x) < 4) continue;
    if (i % 4 === 3) bush(b, x, z, 1 + rand(i, 3) * 0.5, '#6aa63e', '#e8543f');
    else fern(b, x, z, 1 + rand(i, 5) * 0.8, i % 2 ? '#5cae3f' : '#82b844');
  }
  for (const [x, z, s] of [[-9.6, 1.4, 1.3], [9.3, -6.6, 1.2], [-4.6, -9.4, 0.8], [5.2, 7.6, 0.9], [-6.2, 7.4, 1.1], [12, 8, 2.2], [-13, -12, 2.6], [13.6, -3, 1.8]] as const) rock(b, x, z, s, '#b58a62');

  // watering hole beyond the rail
  b.disc('#8f7a4a', -14.5, 2.5, 4.1, 0, 0.0, 32);
  b.disc('#5fc3df', -14.5, 2.5, 3.5, 0, 0.03, 32);
  b.disc('#a8e6f2', -14.5, 2.5, 2.4, 2.25, 0.035, 32);

  // the dig: a staked-out square with a skeleton coming up through the sand
  b.at([8.1, 0, 4.4], -0.5, 1, () => {
    b.soft('#d9b878', [0, -0.12, 0], [3.5, 0.17, 2.7], 0.06);
    b.soft('#c29a5c', [0, -0.1, 0], [3.1, 0.17, 2.3], 0.06);
    for (const [x, z] of [[-1.7, -1.3], [1.7, -1.3], [-1.7, 1.3], [1.7, 1.3]]) b.cyl('#94622f', [x, 0, z], 0.035, 0.045, 0.6, 6);
    for (const y of [0.45]) {
      b.rod('#fff6e0', [-1.7, y, -1.3], [1.7, y, -1.3], 0.012, 0.012, 4);
      b.rod('#fff6e0', [-1.7, y, 1.3], [1.7, y, 1.3], 0.012, 0.012, 4);
      b.rod('#fff6e0', [-1.7, y, -1.3], [-1.7, y, 1.3], 0.012, 0.012, 4);
    }
    const bone = '#fbf1da';
    b.body([[-1.0, 0.12, 0, 0.06], [-0.5, 0.2, 0.05, 0.075], [0, 0.24, 0.02, 0.085], [0.5, 0.2, -0.05, 0.07], [0.95, 0.12, 0.1, 0.05], [1.4, 0.09, 0.4, 0.015]], (u, _, out) => out.set(Math.sin(u * 90) > -0.2 ? bone : '#dcc9a0'), 8, 60);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const x = -0.6 + i * 0.2;
      const r = 0.42 - Math.abs(i - 2) * 0.05;
      b.body([[x, 0.22, 0, 0.03], [x, 0.36, s * r * 0.55, 0.028], [x + 0.02, 0.26, s * r, 0.024], [x + 0.04, 0.04, s * r * 1.05, 0.016]], bone, 6, 10);
    }
    b.ball(bone, [-1.25, 0.2, -0.05], [0.28, 0.16, 0.17]);
    b.ball(bone, [-1.5, 0.15, -0.07], [0.2, 0.09, 0.12]);
    b.ball('#5a4630', [-1.22, 0.26, 0.09], [0.06, 0.055, 0.04]);
    b.ball('#5a4630', [-1.4, 0.22, 0.05], [0.03, 0.03, 0.03]);
    for (let i = 0; i < 5; i++) b.cone(bone, [-1.62 + i * 0.07, 0.1, 0.03], 0.018, 0.08, 5, [Math.PI, 0, 0]);
    b.rod('#c08a50', [0.9, 0.08, 0.75], [1.35, 0.08, 0.95], 0.03); // brush
    b.box('#fff3d6', [0.82, 0.05, 0.71], [0.16, 0.06, 0.09], [0, -0.4, 0]);
  });
  crate(b, 9.3, 6.9, 0.8, 0.4);
  crate(b, 10.2, 6.4, 0.7, 0.9);
  crate(b, 9.6, 6.8, 0.55, 1.2, 0.8);
  b.rod('#94622f', [6.6, 0, 6.7], [6.9, 1.25, 6.9], 0.03);
  b.cut('#8d97a6', [[-0.13, 0], [0.13, 0], [0.13, -0.24], [0, -0.38], [-0.13, -0.24]], 0.03, [6.6, 0.28, 6.7], [0, 0.6, -0.2]);
  // field tent
  b.at([13, 0, 6.2], -1.9, 1, () => {
    b.cut('#f0e0bd', [[-1.9, 0], [1.9, 0], [0, 2.3]], 3, [0, 0, -0.1]);
    b.cut('#6f4d2c', [[-0.75, 0], [0.75, 0], [0, 1.75]], 0.1, [0, 0, 1.4]);
    for (const s of [-1, 1]) b.box('#e7884c', [s * 1.0, 1.1, -0.1], [2.9, 0.06, 3.2], [0, 0, -s * 0.88]);
    b.rod('#94622f', [0, 0, 1.5], [0, 2.7, 1.5], 0.04);
    b.cut('#e8444c', [[0, 0], [0.7, 0.2], [0, 0.42]], 0.02, [0.03, 2.25, 1.5]);
  });

  // nest of eggs, one already hatching
  b.at([-8.3, 0, 4.4], 0.4, 1, () => {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      b.rod(i % 2 ? '#8a6238' : '#a87c46', [Math.cos(a) * 0.95, 0.06 + (i % 3) * 0.08, Math.sin(a) * 0.95], [Math.cos(a + 0.75) * 0.95, 0.12 + ((i + 1) % 3) * 0.08, Math.sin(a + 0.75) * 0.95], 0.07, 0.05, 6);
    }
    b.disc('#b08a50', 0, 0, 0.95, 0, 0.06, 24);
    for (const [x, z, t, c] of [[-0.35, 0.1, 0.2, '#f6ecd2'], [0.3, 0.3, -0.3, '#e9dcc0'], [0.05, -0.38, 0.1, '#f6ecd2'], [0.45, -0.2, 0.35, '#efe2c4']] as const) {
      b.ball(c, [x, 0.36, z], [0.22, 0.31, 0.22], [t, 0, t]);
      for (let i = 0; i < 6; i++) b.ball('#b98d5a', [x + Math.sin(i * 2.4) * 0.19, 0.3 + rand(i, 3) * 0.22, z + Math.cos(i * 2.4) * 0.19], [0.035, 0.035, 0.035]);
    }
    b.ball('#7cb45a', [-0.02, 0.4, 0.42], [0.17, 0.16, 0.2]);
    b.ball('#7cb45a', [-0.02, 0.36, 0.6], [0.1, 0.07, 0.1]);
    b.ball('#efe2c4', [-0.02, 0.24, 0.42], [0.22, 0.17, 0.22]);
    b.at([-0.02, 0.46, 0.42], 0, 1, () => b.eyes(0.1, 0, 0.12, 0.032));
  });

  // somebody very large walked through here
  for (let i = 0; i < 8; i++) print(b, (i % 2 ? 0.5 : -0.5) - i * 0.5, 4.4 - i * 1.5, Math.PI + 0.32, 1.05);
}
