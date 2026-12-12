import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, LatheGeometry, MeshStandardMaterial, Object3D, Vector2 } from 'three';
import { Build, rand, type Build as B, type V3 } from '../../models/build';
import { useQuality } from '../../three/quality';
import { fill, write, type Poster } from './Scenery';

const ROWS = 7;
const row = (i: number) => ({ r: 14.4 + i * 1.15, y: 0.9 + i * 0.82 });
/** The stands run all the way round, open only where you walk in. */
const GAP = 0.42;

/** Stadium: pitch, running track, stands, floodlights. */
export function sportsSet(b: B) {
  const arc = (color: string, pts: [number, number][], glow = false, from = GAP, len = Math.PI * 2 - GAP * 2) => b.add(new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), 72, from, len), color, undefined, undefined, 1, glow);

  // running track outside the rail
  b.disc('#d8694a', 0, 0, 13.3, 10.05, 0.0, 80);
  for (let i = 0; i < 4; i++) b.disc('#ffffff', 0, 0, 10.75 + i * 0.64, 10.69 + i * 0.64, 0.02, 96);
  arc('#f4f6fa', [[13.75, 1.0], [13.55, 1.0], [13.55, 0]]);
  for (let i = 0; i < 26; i++) {
    const a = GAP + 0.12 + (i / 26) * (Math.PI * 2 - GAP * 2 - 0.1);
    b.box(['#ff5d5d', '#3f8fff', '#ffc23d', '#35b56a'][i % 4], [Math.sin(a) * 13.5, 0.18, Math.cos(a) * 13.5], [2.4, 0.66, 0.05], [0, a, 0]);
  }
  // terraces
  for (let i = 0; i < ROWS; i++) {
    const { r, y } = row(i);
    arc('#dfe4ee', [[r + 0.6, y], [r - 0.55, y], [r - 0.55, y - 0.82]]);
    arc(i % 2 ? '#3f7fe0' : '#4f8ff0', [[r + 0.36, y + 0.62], [r + 0.28, y + 0.62], [r + 0.28, y + 0.22], [r - 0.14, y + 0.22], [r - 0.14, y]]);
  }
  const top = row(ROWS - 1);
  arc('#ffffff', [[top.r + 1.1, top.y + 3.4], [top.r + 1.0, top.y + 3.4], [top.r + 0.7, 0]]);
  // canopy on slim posts
  arc('#ffffff', [[top.r + 1.4, top.y + 3.3], [top.r - 3.6, top.y + 4.3]]);
  arc('#c3d6ee', [[top.r - 3.6, top.y + 4.25], [top.r + 1.4, top.y + 3.25]], true);
  for (let i = 0; i < 18; i++) {
    const a = GAP + 0.1 + (i / 17) * (Math.PI * 2 - GAP * 2 - 0.2);
    b.rod('#b9c8de', [Math.sin(a) * (top.r + 0.8), top.y, Math.cos(a) * (top.r + 0.8)], [Math.sin(a) * (top.r - 3.2), top.y + 4.2, Math.cos(a) * (top.r - 3.2)], 0.09, 0.06, 6);
    const c = ['#ff5d5d', '#ffc23d', '#35b56a', '#3f8fff', '#b46cff'][i % 5];
    b.rod('#e8edf5', [Math.sin(a) * top.r, top.y + 4, Math.cos(a) * top.r], [Math.sin(a) * top.r, top.y + 6.6, Math.cos(a) * top.r], 0.05, 0.04, 6);
    b.cut(c, [[0, 0], [1.5, 0.12], [1.5, 0.85], [0, 0.95]], 0.03, [Math.sin(a) * top.r, top.y + 5.6, Math.cos(a) * top.r], [0, a + 1.3, 0]);
  }
  // floodlights
  for (const [x, z] of [[-17, -19], [17, -19], [-19, 14], [19, 14]]) {
    b.cyl('#c3cedd', [x, 0, z], 0.22, 0.42, 17, 10);
    b.at([x, 17, z], Math.atan2(-x, -z), 1, () => {
      b.box('#8b9ab3', [0, 0, 0], [4.4, 2.6, 0.3], [0.25, 0, 0]);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) b.cyl('#fffdf0', [-1.7 + i * 0.85, 0.5 + r * 0.8, 0.14 + r * 0.2], 0.33, 0.33, 0.1, 12, [Math.PI / 2 + 0.25, 0, 0], true);
    });
  }
  // scoreboard frame; the picture is SCORE
  b.soft('#22314f', [0, 12.4, -20.6], [10.8, 4.9, 0.6], 0.15);
  for (const s of [-1, 1]) b.cyl('#8b9ab3', [s * 4, 0, -20.9], 0.25, 0.3, 12.6, 10);

  // pitch markings
  const line = (x: number, z: number, w: number, d: number) => b.box('#ffffff', [x, 0.014, z], [w, 0.008, d]);
  b.disc('#ffffff', 0, 0, 3, 2.86, 0.02, 64);
  b.disc('#ffffff', 0, 0, 0.2, 0, 0.02, 20);
  line(0, 0, 18.8, 0.12);
  line(0, -5.6, 6.4, 0.12);
  for (const s of [-1, 1]) line(s * 3.2, -7.3, 0.12, 3.4);
  line(0, -9, 8.4, 0.12);

  // goal, with a net that sags at the back
  const post = '#ffffff';
  for (const s of [-1, 1]) {
    b.cyl(post, [s * 2, 0, -9], 0.075, 0.075, 2.2, 12);
    b.rod(post, [s * 2, 2.2, -9], [s * 2, 1.7, -9.7], 0.03);
    b.rod(post, [s * 2, 1.7, -9.7], [s * 2, 0, -10.3], 0.03);
  }
  b.rod(post, [-2.07, 2.2, -9], [2.07, 2.2, -9], 0.075, 0.075, 12);
  const back = (k: number): [number, number] => (k < 0.3 ? [2.2 - k * 1.67, -9 - k * 2.33] : [1.7 - ((k - 0.3) / 0.7) * 1.7, -9.7 - ((k - 0.3) / 0.7) * 0.6]);
  for (let i = 0; i <= 16; i++) {
    const x = -2 + i * 0.25;
    for (const [p, q] of [[0, 0.3], [0.3, 1]]) b.rod('#f3f7ff', [x, ...back(p)] as V3, [x, ...back(q)] as V3, 0.009, 0.009, 3);
  }
  for (let i = 1; i <= 10; i++) {
    const [y, z] = back(i / 10);
    b.rod('#f3f7ff', [-2, y, z], [2, y, z], 0.009, 0.009, 3);
    for (const s of [-1, 1]) if (y < 2.1) b.rod('#f3f7ff', [s * 2, y, z], [s * 2, y, -9], 0.009, 0.009, 3);
  }

  // basketball hoop
  b.at([-8.7, 0, -2.6], 1.25, 1, () => {
    b.soft('#39466e', [0, 0, -0.6], [1, 0.3, 1], 0.08);
    b.body([[0, 0.2, -0.6, 0.11], [0, 2.2, -0.6, 0.1], [0, 3.1, -0.35, 0.09], [0, 3.35, 0.2, 0.08]], '#39466e', 10, 16);
    b.soft('#ffffff', [0, 2.75, 0.22], [1.9, 1.25, 0.07], 0.03);
    b.box('#ff5d3d', [0, 2.98, 0.262], [0.66, 0.05, 0.02]);
    b.box('#ff5d3d', [0, 3.42, 0.262], [0.66, 0.05, 0.02]);
    for (const s of [-1, 1]) b.box('#ff5d3d', [s * 0.31, 2.98, 0.262], [0.05, 0.46, 0.02]);
    b.ring('#ff5d3d', [0, 2.9, 0.62], 0.3, 0.03, [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      for (const s of [-1, 1]) b.rod('#ffffff', [Math.sin(a) * 0.3, 2.9, 0.62 + Math.cos(a) * 0.3], [Math.sin(a + s * 0.5) * 0.17, 2.42, 0.62 + Math.cos(a + s * 0.5) * 0.17], 0.009, 0.009, 3);
    }
    b.ball('#f0803a', [0.75, 0.24, 0.8], 0.24);
    for (const r of [[0, 0, 0], [0, Math.PI / 2, 0], [Math.PI / 2, 0, 0]] as V3[]) b.ring('#3a2416', [0.75, 0.24, 0.8], 0.241, 0.006, r);
  });

  // winners' podium
  b.at([8.6, 0, -2.9], -1.25, 1, () => {
    for (const [x, h, c] of [[0, 0.95, '#ffc93c'], [-1.05, 0.66, '#d5dde8'], [1.05, 0.44, '#e09a5c']] as const) {
      b.soft('#ffffff', [x, 0, 0], [1.02, h, 1], 0.04);
      b.box(c, [x, h - 0.06, 0], [1.04, 0.08, 1.02]);
      const m = (x + 1.05) / 1.05;
      for (let i = 0; i < (m === 1 ? 1 : m === 0 ? 2 : 3); i++) b.ball(c, [x + (i - ((m === 1 ? 1 : m === 0 ? 2 : 3) - 1) / 2) * 0.22, h * 0.45, 0.505], [0.085, 0.085, 0.012]);
    }
  });

  // rings of the Olympic flag on a stand
  b.at([-6.2, 2.9, -10.9], 0.42, 1.15, () => {
    const R: [string, number, number, number][] = [['#0081c8', -1.1, 0, 0.02], ['#111111', 0, 0, 0.02], ['#ee334e', 1.1, 0, 0.02], ['#fcb131', -0.55, -0.5, -0.02], ['#00a651', 0.55, -0.5, -0.02]];
    for (const [c, x, y, t] of R) b.ring(c, [x, y, 0], 0.48, 0.065, [t * 3, t * 4, 0], Math.PI * 2, false, 40);
    for (const s of [-1, 1]) b.cyl('#ffffff', [s * 0.55, -2.55, 0], 0.07, 0.1, 1.55, 10);
    b.soft('#ffffff', [0, -2.55, 0], [2.6, 0.2, 0.9], 0.06);
  });

  // hurdles, cones and a rack of balls
  for (const a of [-0.9, -0.62, 0.62, 0.9])
    b.at([Math.sin(a) * 11.6, 0, -Math.cos(a) * 11.6], -a + Math.PI / 2, 1, () => {
      for (const s of [-1, 1]) {
        b.box('#39466e', [s * 0.6, 0, 0], [0.06, 0.9, 0.06]);
        b.box('#39466e', [s * 0.6, 0, 0.2], [0.07, 0.06, 0.6]);
      }
      for (let i = 0; i < 5; i++) b.box(i % 2 ? '#ff5d5d' : '#ffffff', [-0.52 + i * 0.26, 0.78, 0], [0.26, 0.16, 0.06]);
    });
  for (let i = 0; i < 6; i++) {
    const x = 3.2 + i * 0.75;
    b.box('#ff7a2e', [x, 0, 4.9 - i * 0.12], [0.34, 0.03, 0.34]);
    b.cone('#ff7a2e', [x, 0.02, 4.9 - i * 0.12], 0.14, 0.42, 14);
    b.cyl('#ffffff', [x, 0.15, 4.9 - i * 0.12], 0.075, 0.098, 0.09, 14);
  }
  b.at([-7.6, 0, 5.1], 2.2, 1, () => {
    for (const s of [-1, 1]) b.box('#39466e', [s * 0.9, 0, 0], [0.08, 1.25, 0.5]);
    for (let r = 0; r < 3; r++) {
      b.box('#8b9ab3', [0, 0.14 + r * 0.42, 0], [1.8, 0.05, 0.44]);
      for (let i = 0; i < 5; i++) b.ball(['#ff5d5d', '#ffc23d', '#f6f8fb', '#35b56a', '#3f8fff'][(i + r * 2) % 5], [-0.7 + i * 0.35, 0.33 + r * 0.42, 0], 0.15);
    }
  });
  for (const s of [-1, 1]) {
    b.cyl('#ffffff', [s * 9.2, 0, 0], 0.03, 0.03, 1.5, 8);
    b.cut('#ff5d5d', [[0, 0], [0.55, 0.16], [0, 0.34]], 0.015, [s * 9.2, 1.14, 0], [0, 0.4, 0]);
  }
}

export const SCORE: Poster[] = [
  {
    at: [0, 14.85, -20.27],
    size: [10, 4.2],
    draw: (c, w, h) => {
      fill(c, '#101c38', 0, 0, w, h);
      write(c, 'WONDARTA CUP', '#ffd257', w / 2, h * 0.2, h * 0.19);
      fill(c, '#e8465a', w * 0.06, h * 0.4, w * 0.2, h * 0.42);
      fill(c, '#3f8fff', w * 0.74, h * 0.4, w * 0.2, h * 0.42);
      write(c, '3 : 2', '#ffffff', w / 2, h * 0.62, h * 0.46);
      write(c, '★', '#ffffff', w * 0.16, h * 0.62, h * 0.28);
      write(c, '★', '#ffffff', w * 0.84, h * 0.62, h * 0.28);
    },
  },
];

/** A full house, doing the wave. One instanced draw; the hop is done on the GPU. */
export function Crowd() {
  const low = useQuality((s) => s.tier === 'low');
  const per = low ? 34 : 76;
  const n = per * ROWS;
  const ref = useRef<InstancedMesh>(null);
  const geo = useMemo(() => {
    const b = new Build();
    b.lump('#ffffff', [0, 0.95, 0], 0.19, undefined, 1);
    b.cyl('#ffffff', [0, 0.1, 0], 0.17, 0.25, 0.7, 7);
    return b.done(0.01).solid!;
  }, []);
  const time = useMemo(() => ({ value: 0 }), []);
  const mat = useMemo(() => {
    const m = new MeshStandardMaterial({ roughness: 0.8 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = time;
      s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uTime;\nvoid main() {').replace(
        '#include <color_vertex>',
        // heads in many skin tones, shirts in the seat colour
        `#include <color_vertex>
        if (position.y > 0.77) vColor.rgb = mix(vec3(0.30, 0.15, 0.08), vec3(0.95, 0.66, 0.48), fract(instanceMatrix[3].x * 7.3 + instanceMatrix[3].z * 3.1));`,
      ).replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ang = atan(instanceMatrix[3].x, instanceMatrix[3].z);
        float wave = max(0.0, sin(ang * 2.0 - uTime * 1.6));
        transformed.y += pow(wave, 6.0) * 0.55 + abs(sin(uTime * 5.0 + ang * 91.0)) * 0.05;`,
      );
    };
    return m;
  }, [time]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new Object3D();
    const c = new Color();
    const shirts = ['#ff5d5d', '#ffc23d', '#3f8fff', '#35b56a', '#ffffff', '#b46cff', '#ff8ac4', '#ff9a4d'];
    for (let i = 0; i < n; i++) {
      const r = row(Math.floor(i / per));
      const a = GAP + 0.06 + (((i % per) + ((Math.floor(i / per) * 0.38) % 1)) / per) * (Math.PI * 2 - GAP * 2 - 0.1) + (rand(i, 3) - 0.5) * 0.03;
      d.position.set(Math.sin(a) * (r.r + 0.05), r.y + 0.1, Math.cos(a) * (r.r + 0.05));
      d.rotation.y = a + Math.PI;
      d.scale.setScalar(rand(i, 5) > 0.12 ? 0.9 + rand(i, 7) * 0.3 : 0);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, c.set(shirts[Math.floor(rand(i, 11) * shirts.length)]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [n, per]);
  useFrame((st) => {
    time.value = st.clock.elapsedTime;
  });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
}
