import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Lang, SceneId } from '../types/content';
import { safeLocal, safeSession } from './safeStorage';

export type ProviderState = 'ok' | 'unconfigured' | 'exhausted';

/** A word the explorer kept, with the meaning they read, in the language they read it. */
export interface SavedWord {
  word: string;
  meaning: string;
  lang: Lang;
  at: number;
}

/** The kinds of land a question's world can stand on. */
export const PLACES = ['meadow', 'sea', 'desert', 'snow', 'space'] as const;
export type Place = (typeof PLACES)[number];
/** One stop of a question's world: what Wondoo says there, and the 3D model on show. */
export interface WorldStop {
  title?: string;
  text: string;
  model?: string;
}

/** The little world Wondoo builds for a question: a hand-made one, or one made from Wikipedia. */
export type WonderVisit =
  | { kind: 'built'; id: string }
  | { kind: 'wiki'; title: string; place: Place; stops: WorldStop[]; url: string; videoTitle?: string; question?: string };

export interface MascotSpeech {
  text: string;
  /** changes on every new line so the bubble re-animates */
  key: number;
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Wondarta Premium: the AI-written words (Ask answers and Den chat) are a
 * Premium feature. Free explorers get a taste every visit; everything else
 * (worlds, games, facts, journal, the 3D question worlds) stays free.
 * Business logic only: no payments are taken in the app.
 */
export const FREE_ASKS_PER_SESSION = 3;
export const FREE_CHATS_PER_SESSION = 5;
const ASK_KEY = 'wondarta.asksUsed';
const CHAT_KEY = 'wondarta.chatsUsed';

interface State {
  // --- persisted (cross-session relationship memory) ---
  lang: Lang;
  explored: string[];
  /** Best star rating (1-3) earned on each playable hotspot. */
  stars: Record<string, number>;
  visitDays: string[];
  sound: boolean;
  /** 'premium' unlocks unlimited AI answers and chat. */
  plan: 'free' | 'premium';
  /** The explorer's first name. Kept on this device only, never sent to an AI. */
  name: string;
  tourDone: boolean;
  /** The explorer's own journal: saved words, and how many of each fountain fish were caught. */
  words: SavedWord[];
  fish: Record<string, number>;

  // --- session ---
  scene: SceneId;
  prevScene: SceneId | null;
  /** Hotspot to walk to / open after a scene change (linked topics). */
  focusHotspot: string | null;
  openHotspot: string | null;
  askOpen: boolean;
  asksUsed: number;
  chatsUsed: number;
  premiumOpen: boolean;
  mascotSpeech: MascotSpeech | null;
  bedtime: boolean;
  providers: { groq: ProviderState; gemini: ProviderState };
  sceneFlags: Record<string, boolean>;
  roomMode: 'play' | 'chat';
  journalOpen: boolean;
  wonder: WonderVisit | null;
  /** The fish just caught at the fountain, for the little announcement. */
  caught: { id: string; isNew: boolean; key: number } | null;

  setLang: (l: Lang) => void;
  goTo: (scene: SceneId, focusHotspot?: string | null) => void;
  open: (hotspotId: string) => void;
  close: () => void;
  markExplored: (hotspotId: string) => void;
  /** Record a result; only ever raises the stored rating. */
  award: (hotspotId: string, stars: number) => void;
  recordVisit: () => void;
  toggleSound: () => void;
  setAskOpen: (v: boolean) => void;
  consumeAsk: () => boolean;
  asksLeft: () => number;
  /** One AI chat reply from Wondoo; false once the free ones for this visit are used. */
  consumeChat: () => boolean;
  setPremiumOpen: (v: boolean) => void;
  say: (text: string | null) => void;
  setBedtime: (v: boolean) => void;
  setProvider: (p: 'groq' | 'gemini', s: ProviderState) => void;
  setFlag: (k: string, v: boolean) => void;
  setRoomMode: (m: 'play' | 'chat') => void;
  setName: (n: string) => void;
  setTourDone: (v: boolean) => void;
  /** Grown-up action: forget the name, stars and visited cards on this device. */
  resetProgress: () => void;
  saveWord: (w: Omit<SavedWord, 'at'>) => void;
  removeWord: (word: string, lang: Lang) => void;
  catchFish: (id: string) => void;
  setJournalOpen: (v: boolean) => void;
  /** Wondoo: "Follow me!" */
  visitWonder: (v: WonderVisit) => void;
}

let speechKey = 0;

/** Letters (any alphabet), spaces, hyphens and apostrophes; 16 characters at most. */
export const cleanName = (n: string) => n.replace(/[^\p{L}\p{M} '-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      lang: 'en',
      explored: [],
      stars: {},
      visitDays: [],
      sound: true,
      plan: 'free',
      name: '',
      tourDone: false,
      words: [],
      fish: {},
      journalOpen: false,
      wonder: null,
      caught: null,

      scene: 'hub',
      prevScene: null,
      focusHotspot: null,
      openHotspot: null,
      askOpen: false,
      asksUsed: Number(safeSession.getItem(ASK_KEY) ?? 0) || 0,
      chatsUsed: Number(safeSession.getItem(CHAT_KEY) ?? 0) || 0,
      premiumOpen: false,
      mascotSpeech: null,
      bedtime: false,
      providers: {
        groq: __HAS_GROQ__ || window.__WONDARTA_API_BASE__ ? 'ok' : 'unconfigured',
        gemini: __HAS_GEMINI__ || window.__WONDARTA_API_BASE__ ? 'ok' : 'unconfigured',
      },
      sceneFlags: {},
      roomMode: 'play',

      setLang: (lang) => set({ lang }),
      goTo: (scene, focusHotspot = null) =>
        set({ scene, prevScene: get().scene, focusHotspot, openHotspot: null, askOpen: false, mascotSpeech: null }),
      open: (openHotspot) => set({ openHotspot, focusHotspot: null }),
      close: () => set({ openHotspot: null, mascotSpeech: null }),
      markExplored: (id) => {
        if (!get().explored.includes(id)) set({ explored: [...get().explored, id] });
      },
      award: (id, n) => {
        const best = Math.max(get().stars[id] ?? 0, Math.min(3, Math.max(1, Math.round(n))));
        if (best !== get().stars[id]) set({ stars: { ...get().stars, [id]: best } });
      },
      recordVisit: () => {
        const d = today();
        if (!get().visitDays.includes(d)) set({ visitDays: [...get().visitDays, d].slice(-400) });
      },
      toggleSound: () => set({ sound: !get().sound }),
      setAskOpen: (askOpen) => set({ askOpen, openHotspot: askOpen ? null : get().openHotspot }),
      consumeAsk: () => {
        if (get().plan === 'premium') return true;
        if (get().asksUsed >= FREE_ASKS_PER_SESSION) return false;
        const asksUsed = get().asksUsed + 1;
        safeSession.setItem(ASK_KEY, String(asksUsed));
        set({ asksUsed });
        return true;
      },
      asksLeft: () => (get().plan === 'premium' ? Infinity : Math.max(0, FREE_ASKS_PER_SESSION - get().asksUsed)),
      consumeChat: () => {
        if (get().plan === 'premium') return true;
        if (get().chatsUsed >= FREE_CHATS_PER_SESSION) return false;
        const chatsUsed = get().chatsUsed + 1;
        safeSession.setItem(CHAT_KEY, String(chatsUsed));
        set({ chatsUsed });
        return true;
      },
      setPremiumOpen: (premiumOpen) => set({ premiumOpen, askOpen: false, openHotspot: premiumOpen ? null : get().openHotspot }),
      say: (text) => set({ mascotSpeech: text ? { text, key: ++speechKey } : null }),
      setBedtime: (bedtime) => set({ bedtime }),
      setProvider: (p, s) => set({ providers: { ...get().providers, [p]: s } }),
      setFlag: (k, v) => set({ sceneFlags: { ...get().sceneFlags, [k]: v } }),
      setRoomMode: (roomMode) => set({ roomMode }),
      setName: (name) => set({ name: cleanName(name) }),
      setTourDone: (tourDone) => set({ tourDone }),
      saveWord: (w) => {
        const same = (x: SavedWord) => x.lang === w.lang && x.word.toLowerCase() === w.word.toLowerCase();
        if (!get().words.some(same)) set({ words: [{ ...w, at: Date.now() }, ...get().words].slice(0, 300) });
      },
      removeWord: (word, lang) => set({ words: get().words.filter((x) => !(x.lang === lang && x.word === word)) }),
      catchFish: (id) => {
        const n = get().fish[id] ?? 0;
        set({ fish: { ...get().fish, [id]: n + 1 }, caught: { id, isNew: n === 0, key: Date.now() } });
      },
      visitWonder: (wonder) => set({ wonder, scene: 'wonder', prevScene: get().scene, askOpen: false, openHotspot: null, journalOpen: false, mascotSpeech: null }),
      setJournalOpen: (journalOpen) => set({ journalOpen, askOpen: false, openHotspot: journalOpen ? null : get().openHotspot }),
      resetProgress: () => set({ words: [], fish: {}, name: '', tourDone: false, explored: [], stars: {}, visitDays: [], scene: 'hub', openHotspot: null, mascotSpeech: null }),
    }),
    {
      name: 'wondarta',
      version: 1,
      storage: createJSONStorage(() => safeLocal),
      partialize: (s) => ({ lang: s.lang, explored: s.explored, stars: s.stars, visitDays: s.visitDays, sound: s.sound, plan: s.plan, name: s.name, tourDone: s.tourDone, words: s.words, fish: s.fish }),
    },
  ),
);

/** The mascot is "asleep" for LLM features when the kid put it to bed, or a provider is out of free quota. */
export function llmAwake(p: 'groq' | 'gemini'): boolean {
  const s = useApp.getState();
  return !s.bedtime && s.providers[p] === 'ok';
}
