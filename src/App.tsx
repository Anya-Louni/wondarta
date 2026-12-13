import { Component, Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useGameOn } from './activities/puzzles/Board3D';
import { PerformanceMonitor, useProgress } from '@react-three/drei';
import { useTranslation } from 'react-i18next';
import type { SceneId } from './types/content';
import { useApp } from './state/store';
import { player } from './three/playerState';
import { ANTIALIAS, useQuality } from './three/quality';
import { Hub } from './scenes/Hub';
// Worlds load when a child walks into one, so the first screen only downloads the hall.
const LivingWorld = lazy(() => import('./scenes/LivingWorld').then((m) => ({ default: m.LivingWorld })));
const Aquarium = lazy(() => import('./scenes/Aquarium').then((m) => ({ default: m.Aquarium })));
const MiniScene = lazy(() => import('./scenes/MiniScene').then((m) => ({ default: m.MiniScene })));
const MascotRoom = lazy(() => import('./scenes/MascotRoom').then((m) => ({ default: m.MascotRoom })));
import { Hud } from './ui/Hud';
import { Welcome } from './ui/Welcome';
import { FishToast, JournalPanel } from './ui/Journal';
import { VoiceWarm } from './ui/VoiceWarm';
import { WonderTour } from './ui/WonderTour';
import { WonderWorld } from './scenes/Wonder';
import { InfoCard } from './ui/InfoCard';
import { AskPanel } from './ui/AskPanel';
import { PremiumPanel } from './ui/Premium';
import { MascotRoomUI } from './ui/MascotRoomUI';
import { LoadingWorld } from './ui/LoadingWorld';
import { WondooAvatar } from './ui/Parts';

class GlBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Keeps the frame rate ahead of the picture: drei samples the real refresh
 * rate, and we spend what's left on resolution. It only starts watching a few
 * seconds after a scene mounts, so loading hitches don't get mistaken for a
 * slow machine, and a sustained shortfall drops the whole tier.
 */
/**
 * A tall phone screen squeezes a fixed 62° view into a slit. On portrait
 * screens the view widens until about 58° fits across (never past 88° tall),
 * so Wondoo and the doorways stay in the picture. Landscape is untouched.
 */
function FitView() {
  const camera = useThree((s) => s.camera);
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    if (!('fov' in camera) || !height) return;
    const aspect = width / height;
    const across = (2 * Math.atan(Math.tan((29 * Math.PI) / 180) / aspect) * 180) / Math.PI;
    camera.fov = Math.min(88, Math.max(62, across));
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

function AutoQuality() {
  const setDpr = useQuality((s) => s.setDpr);
  const demote = useQuality((s) => s.demote);
  const reclamp = useQuality((s) => s.reclamp);
  const [watching, setWatching] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setWatching(true), 3000);
    window.addEventListener('resize', reclamp);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', reclamp);
    };
  }, [reclamp]);
  if (!watching) return null;
  return (
    <PerformanceMonitor
      ms={300}
      iterations={6}
      flipflops={4}
      factor={0.7}
      bounds={(refresh) => [Math.min(48, refresh * 0.7), refresh]}
      onChange={({ factor }) => setDpr(0.8 + factor * 0.5)}
      onFallback={demote}
    />
  );
}

/** Dev only: expose the renderer, scene and camera for checks from the console. */
function DevHandle() {
  const three = useThree();
  if (import.meta.env.DEV) Object.assign(window, { __gl: three.gl, __scene: three.scene, __camera: three.camera, __app: useApp });
  return null;
}

/**
 * A first visit has to compile every material, which froze the page for
 * seconds. Here the driver does it in parallel in the background, and the
 * world starts moving once it is ready. A slow or odd driver is never waited
 * on for long.
 */
function Warmup({ onReady }: { onReady: (ready: boolean) => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    const done = () => {
      if (live) onReady(true);
      live = false;
    };
    const timer = window.setTimeout(done, 9000);
    // asking for error logs forces the driver to finish each shader in turn
    gl.debug.checkShaderErrors = import.meta.env.DEV;
    gl.compileAsync(scene, camera).then(done, done);
    return () => {
      live = false;
      window.clearTimeout(timer);
      onReady(false);
    };
  }, [gl, scene, camera, onReady]);
  return null;
}

/** Models that still stream in once a world is open get a small card. */
function Loading() {
  const { t } = useTranslation();
  const { active, progress } = useProgress();
  const [show, setShow] = useState(false);
  // only for real waits: a quick load never flashes the card
  useEffect(() => {
    if (!active) return setShow(false);
    const id = window.setTimeout(() => setShow(true), 400);
    return () => window.clearTimeout(id);
  }, [active]);
  if (!show) return null;
  return (
    <div className="slab loading-card" role="status">
      <WondooAvatar />
      <span>{t('app.loading')}</span>
      <progress value={progress} max={100} />
    </div>
  );
}

function SceneSwitch({ scene }: { scene: SceneId }) {
  switch (scene) {
    case 'hub':
      return <Hub />;
    case 'mascot-room':
      return <MascotRoom />;
    case 'animals':
      return <LivingWorld />;
    case 'ocean':
      return <Aquarium />;
    case 'wonder':
      return <WonderWorld />;
    default:
      return <MiniScene key={scene} sceneId={scene as Exclude<typeof scene, 'animals' | 'ocean' | 'wonder'>} />;
  }
}

export default function App() {
  const { t } = useTranslation();
  const scene = useApp((s) => s.scene);
  const openHotspot = useApp((s) => s.openHotspot);
  const premiumOpen = useApp((s) => s.premiumOpen);
  const gameOn = useGameOn() > 0;
  const askOpen = useApp((s) => s.askOpen);
  const tourDone = useApp((s) => s.tourDone);
  const journalOpen = useApp((s) => s.journalOpen);
  const wonder = useApp((s) => s.wonder);
  const recordVisit = useApp((s) => s.recordVisit);
  const dpr = useQuality((s) => s.dpr);
  const [ready, setReady] = useState(false);
  // Building a world holds the page up, so the loading screen is drawn first and the world starts a moment later.
  const [stage, setStage] = useState(scene);
  useEffect(() => {
    if (stage === scene) return;
    const id = window.setTimeout(() => {
      setReady(false);
      setStage(scene);
    }, 80);
    return () => window.clearTimeout(id);
  }, [stage, scene]);
  const warming = !ready || stage !== scene;

  useEffect(() => {
    recordVisit();
  }, [recordVisit]);
  // Don't let a walk-in hotspot trigger while the kid is typing a question.
  useEffect(() => {
    player.frozen = askOpen;
  }, [askOpen]);

  return (
    <>
      <GlBoundary fallback={<div className="toast">{t('app.glError')}</div>}>
        <Canvas
          frameloop={gameOn || warming ? 'never' : 'always'}
          shadows="percentage"
          dpr={dpr}
          gl={{ antialias: ANTIALIAS, powerPreference: 'high-performance', toneMappingExposure: 1.05 }}
          camera={{ fov: 62, near: 0.1, far: 400, position: [0, 1.55, 6] }}
          style={{ position: 'fixed', inset: 0, touchAction: 'none' }}
        >
          <AutoQuality />
          <FitView />
          {import.meta.env.DEV && <DevHandle />}
          <Suspense fallback={null}>
            <SceneSwitch key={stage} scene={stage} />
            <Warmup key={`warm-${stage}`} onReady={setReady} />
          </Suspense>
        </Canvas>
      </GlBoundary>
      <LoadingWorld warming={warming} />
      {!warming && <Loading />}

      <Hud />
      {openHotspot && <InfoCard key={openHotspot} hotspotId={openHotspot} />}
      {askOpen && <AskPanel />}
      {premiumOpen && <PremiumPanel />}
      {journalOpen && <JournalPanel />}
      <FishToast />
      <VoiceWarm />
      {scene === 'mascot-room' && !askOpen && <MascotRoomUI />}
      {scene === 'wonder' && !askOpen && <WonderTour key={JSON.stringify(wonder)} />}
      {scene === 'hub' && !askOpen && !openHotspot && !tourDone && <Welcome />}
      <div key={scene} className="fade-screen" aria-hidden />
    </>
  );
}
