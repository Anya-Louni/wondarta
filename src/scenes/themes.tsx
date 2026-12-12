import { Suspense, useMemo, useRef, type JSX } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Group, Shape } from 'three';
import type { CategoryId, Lang } from '../types/content';
import { getScene } from '../content/loader';
import { useApp } from '../state/store';
import { Model } from '../models';
import type { Build } from '../models/build';
import { BodyDisplay } from '../three/BodyDisplay';
import { Critter, type CritterMove } from '../three/Critter';
import { Nature } from '../models/kenney';
import { WikiPicture } from '../three/WikiPicture';
import { Posters, Scenery, Turning } from './scenery/Scenery';
import { ORGAN_SPOTS, cellSet, helixSet, scienceSet } from './scenery/science';
import { historySet } from './scenery/history';
import { oakSet, readingSet, seaSet } from './scenery/reading';
import { SCRIPTS, balloonA, balloonB, balloonC, placesSet } from './scenery/places';
import { gamesSet, gridSet } from './scenery/games';
import { Crowd, SCORE, sportsSet } from './scenery/sports';
import { GALLERY, MONA, artsSet } from './scenery/arts';
import { peopleSet } from './scenery/people';
import { TOWN_MAP, socialSet } from './scenery/social';

export interface MiniTheme {
  floor: string;
  rim: string;
  wall: string;
  bubble?: string;
  hotspotColor?: string;
  sky: { top: string; horizon: string; bottom: string };
  /** The country round the room: flat out to `flat` metres, then hills. */
  land: { base: string; hill: string; flat: number };
  lights?: { sky?: string; ground?: string; keyLight?: string; intensity?: number };
  Decor: () => JSX.Element;
}

/**
 * A tappable resident of a room. What Wondoo says when it is tapped is one of
 * that room's own checked facts, pulled by id, so nothing here can drift from
 * the reviewed content. `still` is for things that should not turn to look.
 */
function Talker({ id, scene, fact, still, ...rest }: { id: string; scene: Exclude<CategoryId, 'ocean'>; fact: string; position: [number, number, number]; fit: number; move?: CritterMove; rotationY?: number; still?: boolean }) {
  const lang = useApp((s) => s.lang);
  const text = getScene(scene).facts.find((f) => f.id === fact)?.text;
  return <Critter id={id} noticeRange={still ? 0 : 5} say={text ? text[lang] || text.en : undefined} {...rest} />;
}

/** Turn that faces (x, z) to the middle of the room. */
const face = (x: number, z: number) => Math.atan2(-x, -z);

// ---------------------------------------------------------------- science

function ScienceDecor() {
  const organ = (i: number, id: string, fact: string, fit: number, move: CritterMove = 'breathe') => {
    const [x, z] = ORGAN_SPOTS[i];
    return <Talker id={id} scene="science" fact={fact} move={move} position={[x, 0.95, z]} rotationY={face(x, z)} fit={fit} />;
  };
  return (
    <>
      <Scenery make={scienceSet} />
      <Turning position={[-10.9, 0, -8.6]} speed={0.35}>
        <Scenery make={helixSet} />
      </Turning>
      <Turning speed={0.06}>
        <Scenery make={cellSet} />
      </Turning>
      {organ(0, 'heart-organ', 'f-heart-beats', 1.15, 'hop')}
      {organ(1, 'brain', 'f-brain', 1.05)}
      {organ(2, 'lungs', 'f-lungs-lobes', 1.15)}
      {organ(3, 'stomach', 'f-stomach', 1.05)}
      {organ(4, 'kidneys', 'f-kidneys', 0.95)}
      {organ(5, 'liver', 'f-liver', 1.05)}
      <Talker id="microscope" scene="science" fact="f-germs-tiny" still position={[8.7, 0, 1.2]} rotationY={-2.2} fit={2.3} />
      <Talker id="white-cell" scene="science" fact="f-white-cells" move="flit" position={[-8.2, 1.3, 0.4]} fit={1.15} />
      <Talker id="germ" scene="science" fact="f-germs-tiny" move="flit" position={[8.5, 1.6, -1.2]} fit={0.7} />
      <Talker id="bone" scene="science" fact="f-bones-300" move="sway" position={[-8.5, 0, 2.5]} rotationY={0.9} fit={1.4} />
      {/* the real thing: MRI-built organs in a turning glass body (BodyParts3D) */}
      <BodyDisplay position={[0, 0, -6.8]} />
    </>
  );
}

// ---------------------------------------------------------------- history

function HistoryDecor() {
  return (
    <>
      <Scenery make={historySet} />
      <Talker id="trex" scene="history" fact="f-dino-humans" still position={[-2.6, 0, -14]} rotationY={0.95} fit={8.5} />
      <Talker id="diplodocus" scene="history" fact="f-dino-span" still position={[10, 0, -14.5]} rotationY={-1.05} fit={13} />
      <Talker id="triceratops" scene="history" fact="f-dino-extinct" move="graze" position={[-8.2, 0, -8.6]} rotationY={0.9} fit={4.8} />
      <Talker id="stegosaurus" scene="history" fact="f-trex-stego" move="graze" position={[-12.4, 0, -0.8]} rotationY={0.7} fit={5.6} />
      <Talker id="mammoth" scene="history" fact="f-mammoth" move="graze" position={[8.4, 0, -7]} rotationY={-0.9} fit={3.6} />
      <Talker id="eagle" scene="history" fact="f-dino-birds" move="flit" position={[3.6, 3, -7]} fit={1.5} />
      <Talker id="pterosaur" scene="history" fact="f-pterosaur-not-dino" move="flit" position={[8.4, 2.9, -0.8]} fit={2.4} />
      <Talker id="bone" scene="history" fact="f-fossil" still position={[6.3, 0, 3.4]} rotationY={0.6} fit={0.9} />
      {[0, 2.1, 4.4].map((a, i) => (
        <group key={a} rotation-y={a}>
          <Turning speed={-0.12 - i * 0.03} position={[0, 10 + i * 2, -6]} bob={0.6}>
            <Model id="pterosaur" position={[13 + i * 2, 0, 0]} fit={3.4} />
          </Turning>
        </group>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- reading

function ReadingDecor() {
  const explored = useApp((s) => s.explored);
  const storyOpen = explored.includes('reading/story');
  return (
    <>
      <Scenery make={readingSet} />
      <Talker id="owl" scene="reading" fact="f-fable" move="sway" position={[5.4, 0, -8]} rotationY={-0.6} fit={1.3} />
      <Talker id="starfish" scene="reading" fact="f-seastar" move="hop" position={[2.4, 0.02, -7.2]} fit={0.8} />
      <Talker id="open-book" scene="reading" fact="f-kalila" move="sway" position={[-4.4, 0, -7.4]} rotationY={0.5} fit={1.7} />
      {/* the riddle, spelled out in the air: star + sea */}
      <Turning position={[3, 3.2, -7]} speed={0.6}>
        <Model id="star" fit={1.5} anchor="center" />
      </Turning>
      <Html position={[4.3, 3.2, -7]} center zIndexRange={[5, 0]}>
        <div className="glyph3d">+</div>
      </Html>
      <group position={[5.8, 3.2, -7]} rotation-y={-0.4}>
        <Scenery make={seaSet} />
      </group>
      {/* Step into the story: once the fable is read, its world appears */}
      {storyOpen && (
        <group position={[0, 0, 2]}>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]}>
            <ringGeometry args={[4.2, 5.4, 48]} />
            <meshStandardMaterial color="#d9b77c" />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
            <circleGeometry args={[4.2, 48]} />
            <meshStandardMaterial color="#7bd35f" />
          </mesh>
          <Scenery make={oakSet} />
          <Suspense fallback={null}>
            <Nature id="fence_simple" position={[2.5, 0, 4.9]} fit={2} rotation-y={0.4} />
            <Nature id="flower_yellowA" position={[1.6, 0, -1.2]} fit={0.5} />
            <Nature id="flower_redA" position={[-2, 0, -1.8]} fit={0.5} />
          </Suspense>
          <Talker id="rabbit" scene="reading" fact="f-aesop" move="hop" position={[-1.4, 0, 1.2]} fit={1.1} />
          <Html position={[-1.4, 1.3, 1.2]} center zIndexRange={[5, 0]}>
            <div className="zzz">z Z z</div>
          </Html>
          <Talker id="tortoise" scene="reading" fact="f-moral" move="breathe" position={[4.8, 0, -1.2]} fit={1.02} />
          <Model id="finish-flag" position={[4.8, 0, 1.4]} fit={1.19} />
        </group>
      )}
    </>
  );
}

// ---------------------------------------------------------------- places

function PlacesDecor() {
  return (
    <>
      <Scenery make={placesSet} />
      <Posters list={SCRIPTS} />
      <Talker id="globe" scene="places" fact="f-languages-count" still position={[0, 0, -9.4]} fit={3.4} />
      <Talker id="parrot" scene="places" fact="f-hello-es" move="flit" position={[6, 2.5, -6.4]} fit={1.1} />
      <Talker id="speaker" scene="places" fact="f-hello-fr" position={[-5.8, 0, -6.4]} rotationY={0.7} fit={1.3} />
      <Talker id="scroll" scene="places" fact="f-chinese-chars" move="sway" position={[2.3, 0, -6.6]} fit={0.9} />
      <Talker id="pyramid" scene="places" fact="f-giza-age" still position={[8.2, 0, -2.2]} rotationY={-0.8} fit={1.8} />
      {([[balloonA, -11, 9, -13, 1], [balloonB, 4, 13, -30, 1.3], [balloonC, 15, 10, -7, 0.9]] as const).map(([make, x, y, z, k], i) => (
        <Turning key={i} position={[x, y, z]} speed={0.08} bob={0.8}>
          <group scale={k}>
            <Scenery make={make} />
          </group>
        </Turning>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- games (coding)

const ROUTE = getScene('games').hotspots.find((h) => h.puzzle?.type === 'command-route')?.puzzle;
const GRID = ROUTE?.type === 'command-route' ? ROUTE.grid : [];
const CELL = 1.9;
const gridMake: (b: Build) => void = gridSet(GRID, CELL);

/** The robot's maze, tilted up behind the rail so all of it can be read. */
function RobotGrid() {
  const bot = useRef<Group>(null);
  useFrame((st) => {
    if (bot.current) bot.current.position.y = 0.12 + Math.abs(Math.sin(st.clock.elapsedTime * 3)) * 0.2;
  });
  const spot = (ch: string): [number, number, number] => {
    const r = GRID.findIndex((row) => row.includes(ch));
    return [((GRID[r] ?? '').indexOf(ch) - (GRID.length - 1) / 2) * CELL, 0.12, r * CELL];
  };
  if (!GRID.length) return null;
  const [sx, , sz] = spot('S');
  return (
    <group position={[0, 4.1, -17]} rotation-x={0.55}>
      <Scenery make={gridMake} />
      <group ref={bot} position={[sx, 0.12, sz]}>
        <Model id="robot" fit={1.6} rotation-x={-0.4} />
      </group>
      <Turning position={[spot('G')[0], 0.9, spot('G')[2]]} speed={1.2}>
        <Model id="star" fit={1.1} anchor="center" />
      </Turning>
    </group>
  );
}

function GamesDecor() {
  return (
    <>
      <Scenery make={gamesSet} />
      <RobotGrid />
      <Talker id="cricket" scene="games" fact="f-bug" move="hop" position={[5.8, 0, -7]} rotationY={-0.7} fit={1.3} />
      <Talker id="scroll" scene="games" fact="f-ada" move="sway" position={[2.2, 0, -8.2]} fit={1.3} />
      <Talker id="computer" scene="games" fact="f-program" still position={[-2.3, 0, -8.2]} rotationY={0.25} fit={1.8} />
      <Talker id="robot" scene="games" fact="f-algorithm" move="sway" position={[-5.8, 0, -7]} rotationY={0.7} fit={2} />
    </>
  );
}

// ---------------------------------------------------------------- sports

function SportsDecor() {
  return (
    <>
      <Scenery make={sportsSet} />
      <Posters list={SCORE} glow={0.5} />
      <Crowd />
      <Talker id="soccer-ball" scene="sports" fact="f-soccer-11" move="hop" position={[1.3, 0, -2]} fit={0.7} />
      <Talker id="shuttlecock" scene="sports" fact="f-badminton" move="sway" position={[3.2, 0, -7.6]} fit={1} />
      <Talker id="paddle" scene="sports" fact="f-table-tennis" move="sway" position={[4.6, 0, -7.4]} fit={1} />
      <Talker id="curling-stone" scene="sports" fact="f-curling" position={[5.9, 0, -6.6]} fit={0.9} />
      <Talker id="cricket-bat" scene="sports" fact="f-cricket" move="sway" position={[7.1, 0, -5.6]} fit={1.2} />
      <Talker id="trophy" scene="sports" fact="f-olympics-1896" still position={[8.6, 0.95, -2.9]} rotationY={-1.25} fit={1.1} />
    </>
  );
}

// ---------------------------------------------------------------- arts

function ArtsDecor() {
  return (
    <>
      <Scenery make={artsSet} />
      <Posters list={GALLERY} />
      <Talker id="monarch" scene="arts" fact="f-mix-orange" move="flit" position={[2.6, 1.9, -6.6]} fit={0.7} />
      <Talker id="rose" scene="arts" fact="f-mix-purple" move="sway" position={[2.7, 0, -8.4]} fit={1} />
      <Talker id="tulip" scene="arts" fact="f-mix-green" move="sway" position={[-2.2, 0, -8.4]} fit={1} />
      <Talker id="palette" scene="arts" fact="f-primary" move="sway" position={[-6.3, 0, -5.2]} rotationY={0.8} fit={1.2} />
      <Talker id="didgeridoo" scene="arts" fact="f-didgeridoo" still position={[-9.5, 0.14, 0.7]} rotationY={1.2} fit={1.9} />
      <Talker id="sitar" scene="arts" fact="f-sitar" still position={[-9.5, 0.14, 2.5]} rotationY={1.6} fit={1.8} />
      <Talker id="koto" scene="arts" fact="f-koto" still position={[-8.2, 0.14, 1.9]} rotationY={1.5} fit={1.7} />
      {/* The Mona Lisa is in the public domain; image comes from Wikimedia Commons */}
      <WikiPicture title="Mona Lisa" position={MONA.position} rotationY={MONA.rotationY} width={1.5} height={2.2} />
    </>
  );
}

// ---------------------------------------------------------------- people

function PeopleDecor() {
  return (
    <>
      <Scenery make={peopleSet} />
      <Talker id="atom" scene="people" fact="f-curie-elements" move="flit" position={[-2, 1.6, -7.8]} fit={1} />
      <Talker id="book" scene="people" fact="f-curie-notebooks" move="sway" position={[-6.3, 0, -6]} rotationY={0.7} fit={0.9} />
      <Talker id="flask" scene="people" fact="f-curie-two" move="sway" position={[-7, 0, -3.4]} fit={0.9} />
      <Talker id="lens" scene="people" fact="f-haytham-optics" move="sway" position={[2, 0, -7.8]} fit={1} />
      <Talker id="telescope" scene="people" fact="f-haytham-experiments" still position={[6.4, 0, -6.4]} rotationY={2.4} fit={1.7} />
      <Talker id="astronaut" scene="people" fact="f-moon-gravity" move="hop" position={[8.6, 0.1, 3.6]} rotationY={-1.9} fit={1.9} />
      <WikiPicture title="Marie Curie" position={[-4.2, 2.6, -8.3]} width={1.8} height={2.4} />
      <WikiPicture title="Ibn al-Haytham" position={[4.2, 2.6, -8.3]} width={1.8} height={2.4} />
    </>
  );
}

// ---------------------------------------------------------------- social

const DIRS: Record<Lang, [string, string, string, string]> = {
  en: ['N', 'E', 'S', 'W'],
  fr: ['N', 'E', 'S', 'O'],
  ar: ['ش', 'ق', 'ج', 'غ'],
};

function CompassRose() {
  const lang = useApp((s) => s.lang);
  const shape = useMemo(() => {
    const s = new Shape();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 0.35 : i % 4 ? 1.2 : 2;
      const a = (i / 16) * Math.PI * 2;
      if (i === 0) s.moveTo(Math.sin(a) * r, Math.cos(a) * r);
      else s.lineTo(Math.sin(a) * r, Math.cos(a) * r);
    }
    s.closePath();
    return s;
  }, []);
  const d = DIRS[lang];
  // North points to -Z (straight ahead when you enter the room)
  const pos: [number, number][] = [
    [0, -2.5],
    [2.5, 0],
    [0, 2.5],
    [-2.5, 0],
  ];
  return (
    <group position={[-4, 0.03, -6.8]}>
      <mesh rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[shape]} />
        <meshStandardMaterial color="#2f6fe0" />
      </mesh>
      {pos.map(([x, z], i) => (
        <Html key={i} position={[x, 0.3, z]} center zIndexRange={[5, 0]}>
          <div className="plaque small">{d[i]}</div>
        </Html>
      ))}
    </group>
  );
}

function SocialDecor() {
  return (
    <>
      <Scenery make={socialSet} />
      <Posters list={TOWN_MAP} />
      <CompassRose />
      <Talker id="sunflower" scene="social" fact="f-sun-east" move="sway" position={[7.4, 0, -6]} fit={2.2} />
      <Talker id="globe" scene="social" fact="f-map-key" still position={[-8.3, 0, -3.6]} fit={1.5} />
      <Talker id="compass" scene="social" fact="f-compass-north" move="sway" position={[-6.9, 0, -5.6]} rotationY={0.8} fit={1.2} />
      <Talker id="scroll" scene="social" fact="f-caesar" move="sway" position={[2.9, 0, -7.4]} fit={1.3} />
      <Talker id="lock" scene="social" fact="f-shift-cipher" position={[5.4, 0, -6.9]} rotationY={-0.5} fit={1} />
      <Talker id="chest" scene="social" fact="f-compass-china" still position={[0.7, 0.08, -8.8]} fit={1.3} />
      <Talker id="bottle" scene="social" fact="f-glass-again" move="sway" position={[7.7, 0, -2]} fit={1} />
      <Talker id="can" scene="social" fact="f-can-energy" move="sway" position={[7.1, 0, -3.9]} fit={0.8} />
    </>
  );
}

// ---------------------------------------------------------------- registry

export const THEMES: Record<Exclude<CategoryId, 'animals' | 'ocean'>, MiniTheme> = {
  science: {
    floor: '#ffd6de', rim: '#ff8fa8', wall: '#ffe4ea', bubble: '#ffe0e6', hotspotColor: '#ffd1dc',
    sky: { top: '#ff8fa8', horizon: '#ffe8ee', bottom: '#ffc2cf' },
    land: { base: '#ffb9c6', hill: '#f58ea6', flat: 13 },
    lights: { sky: '#fff0f3', ground: '#ff9fb2', keyLight: '#fff0f0' },
    Decor: ScienceDecor,
  },
  history: {
    floor: '#ecd8a8', rim: '#c9a25a', wall: '#fff2d6', hotspotColor: '#ffe9b8',
    sky: { top: '#f59b52', horizon: '#ffe6c2', bottom: '#d9c28f' },
    land: { base: '#dfc286', hill: '#b9a35a', flat: 24 },
    lights: { sky: '#fff1dc', ground: '#c9a25a', keyLight: '#ffd9a8' },
    Decor: HistoryDecor,
  },
  reading: {
    floor: '#ecd2a8', rim: '#b98552', wall: '#e8f1ff', hotspotColor: '#c6e5ff',
    sky: { top: '#6f8cff', horizon: '#eef2ff', bottom: '#d6c8ff' },
    land: { base: '#a9c9a4', hill: '#9a8fd0', flat: 18 },
    Decor: ReadingDecor,
  },
  places: {
    floor: '#c8f0ff', rim: '#2fc5c0', wall: '#e0fbff', hotspotColor: '#bff5f2',
    sky: { top: '#2aa6e6', horizon: '#e6fbff', bottom: '#aee8d8' },
    land: { base: '#8fd48a', hill: '#6fc07a', flat: 30 },
    Decor: PlacesDecor,
  },
  games: {
    floor: '#34549a', rim: '#ff5ac8', wall: '#b9c9ff', bubble: '#ffd0f0', hotspotColor: '#ffd0f0',
    sky: { top: '#3a2a8a', horizon: '#8fd6ff', bottom: '#2a4a8a' },
    land: { base: '#26386f', hill: '#3b3f94', flat: 26 },
    lights: { sky: '#dcd6ff', ground: '#3a4a8a', keyLight: '#ffffff', intensity: 1.1 },
    Decor: GamesDecor,
  },
  sports: {
    floor: '#6fd35a', rim: '#ffffff', wall: '#e8ffe0', hotspotColor: '#ffe2b8',
    sky: { top: '#2aa6e6', horizon: '#eaf8ff', bottom: '#9fe487' },
    land: { base: '#7fc46a', hill: '#69b35a', flat: 28 },
    Decor: SportsDecor,
  },
  arts: {
    floor: '#fff7ec', rim: '#b46cff', wall: '#f6ecff', bubble: '#f1e2ff', hotspotColor: '#e6ccff',
    sky: { top: '#b46cff', horizon: '#fff4fb', bottom: '#ffd6ec' },
    land: { base: '#b9e3a0', hill: '#e6a9d6', flat: 17 },
    Decor: ArtsDecor,
  },
  people: {
    floor: '#f2efe9', rim: '#ff8a5c', wall: '#fff3ec', hotspotColor: '#ffd6c4',
    sky: { top: '#ff9f6b', horizon: '#fff6ef', bottom: '#ffe0c9' },
    land: { base: '#b7d199', hill: '#d99f74', flat: 24 },
    Decor: PeopleDecor,
  },
  social: {
    floor: '#e8f5d6', rim: '#5b8cff', wall: '#e6ecff', hotspotColor: '#d0ddff',
    sky: { top: '#5b8cff', horizon: '#eef3ff', bottom: '#cfeebd' },
    land: { base: '#93d27c', hill: '#74bb6c', flat: 30 },
    Decor: SocialDecor,
  },
};
