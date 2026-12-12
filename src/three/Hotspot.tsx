import type React from 'react';
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Label3D } from './Label3D';
import { Check } from 'lucide-react';
import { AdditiveBlending, Group, Sprite } from 'three';
import { Build, meshes } from '../models/build';
import { star5 } from '../models/things';
import { flareTexture } from './textures';
import { player } from './playerState';

interface Props {
  position: [number, number, number];
  title: string;
  visited: boolean;
  active: boolean;
  onOpen: () => void;
  color?: string;
}

/** Marble drum on a step, brass rims. Built once, shared by every stop. */
let stand: Group | null = null;
function pedestal() {
  if (!stand) {
    const b = new Build();
    b.turn('#efe8dc', [0, 0, 0], [[0.82, 0], [0.82, 0.1], [0.78, 0.13], [0.66, 0.14]], 36);
    b.turn('#fffaf1', [0, 0, 0], [[0.62, 0.13], [0.55, 0.2], [0.5, 0.3], [0.49, 0.52], [0.54, 0.6], [0.62, 0.65], [0.62, 0.74], [0.57, 0.77], [0, 0.77]], 36);
    for (const [r, y] of [[0.62, 0.15], [0.6, 0.69]]) b.ring('#e2b04a', [0, y, 0], r, 0.028, [Math.PI / 2, 0, 0], Math.PI * 2, false, 40);
    stand = meshes(b.done());
  }
  return stand.clone();
}

const gems: Partial<Record<'new' | 'seen', Group>> = {};
function gemFor(visited: boolean) {
  const key = visited ? 'seen' : 'new';
  const g = (gems[key] ??= meshes(new Build().cut(visited ? '#63d873' : '#ffc73a', star5(0.36), 0.1, [0, 0, 0], undefined, 1, 0.06).done(0.01)));
  return g.clone();
}

/**
 * A star turning over a marble stand: gold while it is new, green once visited.
 * Click it from anywhere, or simply walk into it ("walk through it, don't
 * click through it").
 */
export function Hotspot({ position, title, visited, active, onOpen, color = '#9fe3ff' }: Props) {
  const flare = useRef<Sprite>(null);
  const star = useRef<Group>(null);
  const [near, setNear] = useState(false);
  const [hover, setHover] = useState(false);
  const armed = useRef(true);
  const base = useMemo(pedestal, []);
  const gem = useMemo(() => gemFor(visited), [visited]);

  useFrame((st, dt) => {
    const t = st.clock.elapsedTime;
    if (flare.current) {
      flare.current.scale.setScalar((active ? 2 : 1.5) + Math.sin(t * 2.2 + position[0]) * 0.12);
      flare.current.material.rotation = t * 0.25;
    }
    if (star.current) {
      star.current.rotation.y += dt * (hover || active ? 3 : 1.1);
      star.current.position.y = 1.5 + Math.sin(t * 1.8 + position[0]) * 0.07;
    }
    const d = Math.hypot(player.pos.x - position[0], player.pos.z - position[2]);
    const isNear = d < 9;
    if (isNear !== near) setNear(isNear);
    // walk-in trigger: open once per approach
    if (d < 1.4 && armed.current && !player.frozen) {
      armed.current = false;
      onOpen();
    }
    if (d > 3) armed.current = true;
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (e.delta > 6) return; // was a drag-to-look
        e.stopPropagation();
        onOpen();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = '';
      }}
    >
      <primitive object={base} />
      {/* invisible, generous click target */}
      <mesh position={[0, 1.4, 0]} visible={false}>
        <sphereGeometry args={[0.9, 8, 8]} />
      </mesh>
      <group ref={star} position={[0, 1.5, 0]}>
        <primitive object={gem} />
      </group>
      <sprite ref={flare} position={[0, 1.5, 0]}>
        <spriteMaterial map={flareTexture()} color={visited ? '#c9ffb8' : color} transparent opacity={0.45} blending={AdditiveBlending} depthWrite={false} />
      </sprite>
      {(near || hover) && (
        <Label3D position={[0, 2.7, 0]} distanceFactor={12}>
          <div className="plaque small" style={{ '--accent': color } as React.CSSProperties}>
            {visited ? <Check className="i" /> : <span className="dot" />}
            {title}
          </div>
        </Label3D>
      )}
    </group>
  );
}
