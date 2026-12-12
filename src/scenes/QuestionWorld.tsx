import type { Place, WorldStop } from '../state/store';
import { buildModel, modelBounds } from '../models';
import { rand, type Build } from '../models/build';
import { Critter } from '../three/Critter';
import { Grass } from '../three/props';
import { WikiPicture } from '../three/WikiPicture';
import { Scenery } from './scenery/Scenery';
import { bush, flower, palm, pine, plinth, pol, rock, tree } from './scenery/bits';
import { Block, type Point } from './wonderGuide';

/**
 * The world for any question that has no hand-built one: a place (picked by
 * the AI, or by the article's own words), the article's picture, and a stand
 * per stop holding the thing Wondoo talks about there.
 */

/** One stand per stop. */
export const STANDS: Point[] = [[-3.6, 1.5, 0.4], [0, 1.5, -1], [3.6, 1.5, 0.4]];

/** Spots round the edge for whatever grows in a place, leaving the way in open. */
const EDGE: [number, number][] = Array.from({ length: 13 }, (_, i) => pol(((i - 6) / 13) * 5.1, 10.6 + rand(i, 3) * 2.2));
const edge = (draw: (b: Build, x: number, z: number, i: number) => void) => (b: Build) => EDGE.forEach(([x, z], i) => draw(b, x, z, i));
const meadow = (i: number): [number, number] => pol(i * 2.39996, 5.5 + ((i * 0.618) % 1) * 9);

interface Land {
  sky: { top: string; horizon: string; bottom: string };
  floor: string;
  rim: string;
  set: (b: Build) => void;
  grass?: string;
  /** Width of the low mounds round the edge (dunes, drifts, boulders), so Wondoo keeps clear of them. */
  mounds?: number;
}

export const LANDS: Record<Place, Land> = {
  meadow: {
    sky: { top: '#4aa8f0', horizon: '#e8f6ff', bottom: '#d8ecd0' },
    floor: '#9bdc72',
    rim: '#a9d68f',
    grass: '#7ccf5a',
    set: edge((b, x, z, i) => {
      if (i % 3) tree(b, x, z, 1 + rand(i) * 0.5, i % 2 ? '#5cc85e' : '#8ad35a');
      else pine(b, x, z, 1.3);
      bush(b, x * 0.88, z * 0.88, 0.7, undefined, i % 2 ? '#ff6b7d' : '#ffd257');
      for (let k = 0; k < 3; k++) flower(b, x * 0.9 + rand(i, k + 2) * 2 - 1, z * 0.9 + rand(i, k + 5) * 2 - 1, ['#ff7aa8', '#ffd23e', '#b48cff'][k], 1.6);
    }),
  },
  sea: {
    sky: { top: '#0b4f94', horizon: '#3fa6d8', bottom: '#1d6fa8' },
    floor: '#fff0c4',
    rim: '#cdb87f',
    set: edge((b, x, z, i) => {
      const id = i % 3 ? 'coral' : 'kelp';
      b.stamp(buildModel(id), [x, 0, z], i * 1.7, (i % 3 ? 2.2 : 3.6) / modelBounds(id).size.y);
      rock(b, x * 0.84, z * 0.84, 0.8 + rand(i) * 0.5, '#7f93a6');
      for (let k = 0; k < 4; k++) b.ball('#dff6ff', [x * 0.9, 0.8 + k * 0.9 + rand(i, k + 1), z * 0.9], 0.06 + rand(i, k + 3) * 0.05);
    }),
  },
  desert: {
    sky: { top: '#4d9fe6', horizon: '#ffe9c4', bottom: '#f3cf96' },
    floor: '#f2d596',
    rim: '#dcb469',
    mounds: 6,
    set: edge((b, x, z, i) => {
      if (i % 4 === 1) palm(b, x, z, 4.2, 0.6);
      else if (i % 2) b.lump('#eecb86', [x, -0.4, z], [3.4, 1.5, 2.2], [0, i, 0], 2);
      else
        b.at([x, 0, z], i, 1, () => {
          // a saguaro with two arms up
          b.body([[0, 0, 0, 0.3], [0, 1.4, 0, 0.34], [0, 2.6, 0, 0.3], [0, 2.9, 0, 0.08]], '#4f9c56', 10, 12);
          b.body([[0, 1.1, 0, 0.17], [0.7, 1.15, 0, 0.19], [0.8, 1.6, 0, 0.18], [0.8, 2.1, 0, 0.06]], '#57a75e', 9, 12);
          b.body([[0, 1.5, 0, 0.16], [-0.6, 1.55, 0, 0.17], [-0.68, 1.95, 0, 0.16], [-0.68, 2.35, 0, 0.05]], '#57a75e', 9, 12);
          b.ball('#ff7aa8', [0, 2.92, 0], 0.13);
        });
      rock(b, x * 0.83, z * 0.83, 0.7, '#c98f5e');
    }),
  },
  snow: {
    sky: { top: '#6fb6ee', horizon: '#f4fbff', bottom: '#dcecf8' },
    floor: '#f2f8ff',
    rim: '#c9def0',
    mounds: 4.8,
    set: edge((b, x, z, i) => {
      if (i % 2) pine(b, x, z, 1.2 + rand(i) * 0.5, '#8fc4c0');
      else b.lump('#ffffff', [x, -0.3, z], [2.6, 1.6, 2], [0, i, 0], 2);
      b.cone('#bfe6fb', [x * 0.83, 0, z * 0.83], 0.3, 1 + rand(i, 4), 5, [0.1, i, 0]);
      b.cone('#d8f1ff', [x * 0.83 + 0.4, 0, z * 0.83], 0.2, 0.6, 5, [0, i, -0.2]);
    }),
  },
  space: {
    sky: { top: '#050818', horizon: '#1a2350', bottom: '#0b1030' },
    floor: '#8d91a8',
    rim: '#6a6f8c',
    mounds: 4.5,
    set: edge((b, x, z, i) => {
      const r = 0.7 + rand(i, 3) * 0.5;
      rock(b, x, z, 1.4 + rand(i) * 1.2, '#9a9db3');
      b.disc('#757993', x * 0.8, z * 0.8, r, 0, 0.02);
      b.ring('#a9adc4', [x * 0.8, 0.02, z * 0.8], r, 0.07, [Math.PI / 2, 0, 0]);
      if (i % 3 === 0) b.ball(['#ff9d6b', '#8fd3e0', '#c79bff'][(i / 3) % 3], [x * 1.7, 7 + rand(i, 7) * 5, z * 1.7], 1 + rand(i, 5));
    }),
  },
};

const standSet = (b: Build) => STANDS.forEach(([x, , z]) => plinth(b, x, z, 0.75, 0.62));

export function QuestionWorld({ title, url, place, stops }: { title: string; url: string; place: Place; stops: WorldStop[] }) {
  const land = LANDS[place];
  return (
    <group>
      <group userData={{ skip: true }}>
        <Scenery make={land.set} />
        <Scenery make={standSet} />
        {land.grass && <Grass count={260} area={meadow} color={land.grass} />}
        <WikiPicture title={title} site={new URL(url).origin} position={[0, 5.2, -5.6]} width={4} height={3} />
        {[-1.4, 1.4].map((x) => (
          <mesh key={x} position={[x, 1.9, -5.75]}>
            <cylinderGeometry args={[0.07, 0.1, 3.8, 10]} />
            <meshStandardMaterial color="#8a5a32" roughness={0.8} />
          </mesh>
        ))}
        {stops.map((s, i) => s.model && <Critter key={i} id={s.model} position={[STANDS[i][0], 0.76, STANDS[i][2]]} fit={1.5} rotationY={0.6} />)}
      </group>
      {/* plain boxes stand in for the detailed pieces when Wondoo looks for free space */}
      <Block at={[0, 5.2, -5.6]} size={[4.5, 3.5, 0.4]} />
      <Block at={[0, 1.8, -5.7]} size={[3.2, 3.6, 0.3]} />
      {STANDS.map(([x, , z], i) => (
        <group key={i}>
          <Block at={[x, 1.25, z]} size={[1.9, 2.5, 1.5]} />
          <Block at={[x, 0.05, z]} size={[2.5, 0.1, 2.5]} />
        </group>
      ))}
      {EDGE.map(([x, z], i) => (
        <group key={i}>
          <Block at={[x, 2, z]} size={[2.4, 4, 2.4]} />
          <Block at={[x * 0.87, 0.4, z * 0.87]} size={[2, 0.9, 2]} />
          {land.mounds && <Block at={[x, 0.7, z]} size={[land.mounds, 1.4, land.mounds]} />}
        </group>
      ))}
    </group>
  );
}
