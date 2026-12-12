import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Group, MathUtils, MeshBasicMaterial, Vector3, type Camera, type Object3D } from 'three';
import { useApp } from '../state/store';
import { mascotBus, player, type MascotReaction } from './playerState';
import { Glow } from './Environment';
import { armsGeo, ballGeo, clothMat, earGeo, foldedEarGeo, handGeo, headGeo, inkMat, lidGeo, lidMat, shineMat, skinMat, sleeveGeo, suitGeo, TILT } from './wondoo';

/** Somewhere for Wondoo to fly, and how big he should be there (1 is his usual size). */
export interface MascotSpot {
  current: Vector3 | null;
  size?: number;
}

interface Props {
  mode: 'follow' | 'stay';
  /** 'stay' position, or where to go while sleeping in the den */
  home?: [number, number, number];
  /** Extra target that overrides home (e.g. chasing the ball in Play mode). */
  chase?: MascotSpot;
  sleeping?: boolean;
  onPoke?: () => void;
  showSpeech?: boolean;
  name?: string;
}

/** Where the speech bubble goes: above Wondoo, but never past the screen edges or under the top bar. */
const at = new Vector3();
function onScreen(el: Object3D, camera: Camera, size: { width: number; height: number }) {
  at.setFromMatrixPosition(el.matrixWorld).project(camera);
  const x = ((at.x + 1) / 2) * size.width;
  const y = ((1 - at.y) / 2) * size.height;
  const half = Math.min(125, size.width / 2 - 8);
  return [Math.min(Math.max(x, half + 8), size.width - half - 8), Math.min(Math.max(y, 90), size.height - 60)];
}

/**
 * Wondoo: a glossy blue octopus zipped into a plush rabbit onesie.
 * Follows the player through every scene, delivers quiz lines in a speech
 * bubble, and sleeps when put to bed or when the free LLM tier is exhausted.
 */
export function Mascot({ mode, home = [0, 1.2, 0], chase, sleeping: sleepProp, onPoke, showSpeech = true, name }: Props) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const eyes = useRef<Group>(null);
  // all feeling is in the eyes, ears and arms: no mouth, no eyebrows
  const open = useRef<Group[]>([]);
  const lids = useRef<Group[]>([]);
  const arcs = useRef<Group[]>([]);
  const squints = useRef<Group[]>([]);
  const cheeks = useRef<MeshBasicMaterial[]>([]);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const look = useRef({ x: 0, y: 0, tx: 0, ty: 0, next: 1 });
  const arms = useRef<Group>(null);
  const earL = useRef<Group>(null);
  const earR = useRef<Group>(null);
  const speech = useApp((s) => s.mascotSpeech);
  // each line fades once there has been time to read it (4 to 12 s by length)
  const [readKey, setReadKey] = useState(0);
  useEffect(() => {
    if (!speech) return;
    const words = speech.text.split(/\s+/).length;
    const id = window.setTimeout(() => setReadKey(speech.key), Math.min(12000, Math.max(4000, 2500 + words * 400)));
    return () => window.clearTimeout(id);
  }, [speech]);
  const bedtime = useApp((s) => s.bedtime);
  // the open panel already shows Wondoo's line; avoid a duplicate floating bubble
  const panelOpen = useApp((s) => Boolean(s.openHotspot) || s.askOpen);
  const sleeping = sleepProp ?? bedtime;
  const reaction = useRef<{ r: MascotReaction; t: number } | null>(null);
  const goal = useRef(new Vector3(...home));
  const blink = useRef(0);

  useEffect(() => mascotBus.on((r) => (reaction.current = { r, t: 0 })), []);

  useFrame((st, dt) => {
    const g = root.current;
    if (!g || !body.current || !eyes.current) return;
    const t = st.clock.elapsedTime;

    if (chase?.current) goal.current.copy(chase.current);
    else if (mode === 'follow') {
      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);
      // hover ahead and up-left of the player: always in view, never blocking what's ahead
      goal.current.set(player.pos.x - sin * 3.6 - cos * 1.45, 1.95, player.pos.z - cos * 3.6 + sin * 1.45);
    } else goal.current.set(...home);
    if (sleeping) goal.current.y = home[1] - 0.35;

    g.position.lerp(goal.current, 1 - Math.pow(0.02, dt));
    g.scale.setScalar(MathUtils.damp(g.scale.x, (mode === 'follow' ? 0.62 : 1) * (chase?.size ?? 1), 4, dt));
    const hover = sleeping ? Math.sin(t * 0.8) * 0.03 : Math.sin(t * 2) * 0.08;
    body.current.position.y = hover;

    // face the player (yaw only)
    const want = Math.atan2(player.pos.x - g.position.x, player.pos.z - g.position.z);
    let diff = want - g.rotation.y;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    g.rotation.y += diff * Math.min(1, dt * 4);

    // reactions
    let sx = 1;
    let sy = 1;
    const rc = reaction.current;
    if (rc) {
      rc.t += dt;
      const k = rc.t;
      if (rc.r === 'happy') {
        body.current.position.y += Math.abs(Math.sin(k * 10)) * 0.35 * Math.max(0, 1 - k);
        body.current.rotation.y = k * Math.PI * 2 * Math.max(0, 1 - k / 1.2);
      } else if (rc.r === 'squish') {
        const s = Math.sin((Math.min(k, 0.6) * Math.PI) / 0.6) * 0.3;
        sy = 1 - s;
        sx = 1 + s * 0.6;
      } else if (rc.r === 'sad') {
        body.current.rotation.z = Math.sin(k * 12) * 0.15 * Math.max(0, 1 - k);
      } else if (rc.r === 'wave') {
        body.current.rotation.z = Math.sin(k * 14) * 0.2 * Math.max(0, 1 - k);
      }
      if (k > (rc.r === 'think' ? 6 : 1.3)) {
        reaction.current = null;
        body.current.rotation.set(0, 0, 0);
      }
    }
    body.current.scale.set(sx, sy, sx);

    if (arms.current) arms.current.rotation.y = Math.sin(t * 1.4) * 0.18;

    // blink or sleep
    blink.current -= dt;
    if (blink.current < -0.12) blink.current = 2 + Math.random() * 3;
    // which face to make
    const r = reaction.current?.r;
    const face: 'sleep' | 'happy' | 'sad' | 'surprised' | 'think' | 'talk' | 'idle' = sleeping
      ? 'sleep'
      : r === 'happy' || r === 'wave'
        ? 'happy'
        : r === 'sad'
          ? 'sad'
          : r === 'squish' || r === 'surprised'
            ? 'surprised'
            : r === 'think'
              ? 'think'
              : speech && !panelOpen
                ? 'talk'
                : 'idle';
    // little glances around, like a curious kid; looking up and aside while thinking
    const lk = look.current;
    lk.next -= dt;
    if (lk.next < 0) {
      lk.next = 1.5 + Math.random() * 2.5;
      lk.tx = (Math.random() - 0.5) * 0.05;
      lk.ty = (Math.random() - 0.5) * 0.03;
    }
    if (face === 'think') {
      lk.tx = 0.04;
      lk.ty = 0.045;
    }
    lk.x += (lk.tx - lk.x) * Math.min(1, dt * 8);
    lk.y += (lk.ty - lk.y) * Math.min(1, dt * 8);
    eyes.current.position.set(lk.x, lk.y - 0.015, 0);
    const ease = Math.min(1, dt * 9);

    // eyes: big and shiny; ^^ when happy, > < when squished, closed curves asleep or mid-blink
    const squished = face === 'surprised' && r === 'squish';
    const shut = face === 'sleep' || (blink.current < 0 && face !== 'happy');
    const kind = squished ? 'squint' : face === 'happy' || shut ? 'arc' : 'open';
    const wide = face === 'surprised' ? 1.28 : face === 'talk' ? 1.04 + Math.sin(t * 9) * 0.04 : face === 'sad' ? 0.94 : 1;
    open.current.forEach((o) => {
      o.visible = kind === 'open';
      o.scale.setScalar(o.scale.x + (wide - o.scale.x) * ease);
    });
    arcs.current.forEach((a) => {
      a.visible = kind === 'arc';
      a.rotation.z = face === 'happy' ? 0 : Math.PI;
    });
    squints.current.forEach((a) => (a.visible = kind === 'squint'));
    // lids: outer corners drop when sad, one half closes when thinking
    lids.current.forEach((l, i) => {
      const s = i ? 1 : -1;
      const low = face === 'sad' ? 0.3 : face === 'think' && i === 0 ? 0.35 : 0.98;
      l.visible = kind === 'open' && (face === 'sad' || face === 'think');
      l.position.y += (low * 0.08 - l.position.y) * ease;
      l.rotation.z += ((face === 'sad' ? -s * 0.42 : face === 'think' ? 0.12 : 0) - l.rotation.z) * ease;
    });
    const blush = face === 'happy' ? 1 : face === 'surprised' ? 0.9 : 0.7;
    cheeks.current.forEach((m) => (m.opacity += (blush - m.opacity) * Math.min(1, dt * 6)));

    // ears: up when startled, wiggling when happy, drooping when sad or asleep
    const bob = Math.sin(t * 2 + 1) * 0.06;
    const spread = face === 'sad' ? 1.15 : face === 'sleep' ? 0.95 : face === 'surprised' ? 0.02 : face === 'happy' ? 0.24 + Math.sin(t * 13) * 0.13 : 0.24 + bob * 0.5;
    if (earL.current && earR.current) {
      earL.current.rotation.z += (spread - earL.current.rotation.z) * ease;
      earR.current.rotation.z += (-spread - (face === 'think' ? 0.5 : 0) - earR.current.rotation.z) * ease;
      earL.current.rotation.x = earR.current.rotation.x = face === 'sleep' ? -0.35 : -0.1 + bob;
    }
    // sleeves: one waves, both go up for joy, one comes to his chin to think
    const lift = face === 'happy' && r !== 'wave' ? 1.25 + Math.sin(t * 12) * 0.2 : face === 'surprised' ? 0.75 : face === 'sad' || face === 'sleep' ? -0.5 : bob;
    const right = r === 'wave' ? 1.35 + Math.sin(t * 11) * 0.35 : face === 'think' ? 0.75 : face === 'talk' ? 0.35 + Math.sin(t * 5) * 0.25 : lift;
    if (armL.current && armR.current) {
      armL.current.rotation.z += (-lift - armL.current.rotation.z) * ease;
      armR.current.rotation.z += (right - armR.current.rotation.z) * ease;
      armR.current.rotation.y += ((face === 'think' ? -1.2 : 0) - armR.current.rotation.y) * ease;
    }
  });

  return (
    <group ref={root} position={home} name={name} scale={mode === 'follow' ? 0.62 : 1}>
      <group
        ref={body}
        onClick={(e) => {
          if (e.delta > 6 || !onPoke) return;
          e.stopPropagation();
          onPoke();
        }}
      >
        {/* a size down and a little higher than his head's middle, so he fits where he always has */}
        <group scale={0.84} position={[0, 0.2, 0]}>
          <mesh geometry={suitGeo} material={clothMat} />
          <group ref={arms}>
            <mesh geometry={armsGeo} material={skinMat} />
          </group>
          {[-1, 1].map((s) => (
            <group key={s} ref={s < 0 ? armL : armR} position={[s * 0.27, -0.5, 0.03]}>
              <group scale={[s, 1, 1]}>
                <mesh geometry={sleeveGeo} material={clothMat} />
                <mesh geometry={handGeo} material={skinMat} />
              </group>
            </group>
          ))}
          <group ref={earL} position={[-0.2, 0.42, -0.04]}>
            <mesh geometry={earGeo} material={clothMat} />
          </group>
          <group ref={earR} position={[0.2, 0.42, -0.04]}>
            <mesh geometry={foldedEarGeo} material={clothMat} />
          </group>
          <group rotation-x={TILT}>
            {/* light on his forehead */}
            <mesh geometry={headGeo} material={skinMat} />
          <mesh geometry={ballGeo} material={shineMat} position={[-0.13, 0.15, 0.39]} rotation={[-0.35, -0.35, 0.5]} scale={[0.05, 0.026, 0.01]} />
          <group ref={eyes}>
            {[-1, 1].map((s, i) => (
              <group key={s} position={[s * 0.128, 0, 0.414]} rotation-y={s * 0.3}>
                <group ref={(g) => void (g && (open.current[i] = g))}>
                  <mesh geometry={ballGeo} material={inkMat} scale={[0.058, 0.078, 0.03]} />
                  <mesh geometry={ballGeo} material={shineMat} position={[0.018, 0.03, 0.026]} scale={[0.021, 0.024, 0.008]} />
                  <mesh geometry={ballGeo} material={shineMat} position={[-0.018, -0.03, 0.026]} scale={[0.01, 0.011, 0.006]} />
                </group>
                <group ref={(g) => void (g && (lids.current[i] = g))} position={[0, 0.078, 0]}>
                  <mesh geometry={lidGeo} material={lidMat} scale={[0.074, 0.1, 0.044]} />
                </group>
                <group ref={(g) => void (g && (arcs.current[i] = g))} visible={false} position={[0, 0, 0.018]}>
                  <mesh material={inkMat} position={[0, -0.02, 0]}>
                    <torusGeometry args={[0.05, 0.014, 8, 18, Math.PI]} />
                  </mesh>
                </group>
                <group ref={(g) => void (g && (squints.current[i] = g))} visible={false} position={[0, 0, 0.018]} scale={[s, 1, 1]}>
                  {[1, -1].map((up) => (
                    <mesh key={up} material={inkMat} position={[0, up * 0.024, 0]} rotation-z={up * -1}>
                      <capsuleGeometry args={[0.014, 0.06, 4, 8]} />
                    </mesh>
                  ))}
                </group>
              </group>
            ))}
          </group>
          {[-1, 1].map((s, i) => (
            <mesh key={s} geometry={ballGeo} position={[s * 0.205, -0.1, 0.378]} rotation-y={s * 0.55} scale={[0.046, 0.028, 0.012]}>
              <meshBasicMaterial ref={(m) => void (m && (cheeks.current[i] = m))} color="#ff9fb8" transparent opacity={0.7} />
            </mesh>
          ))}
          </group>
        </group>
        <Glow color="#bfeaff" size={2.2} opacity={0.35} />
      </group>

      {sleeping ? (
        <Html position={[0.35, 0.9, 0]} center zIndexRange={[12, 0]}>
          <div className="zzz" aria-hidden>
            z Z z
          </div>
        </Html>
      ) : (
        showSpeech &&
        !panelOpen &&
        speech &&
        readKey !== speech.key && (
          <Html key={speech.key} position={[0, 1.2, 0]} center calculatePosition={onScreen} zIndexRange={[12, 0]}>
            <div className="bubble3d">{speech.text}</div>
          </Html>
        )
      )}
    </group>
  );
}
