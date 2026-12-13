import TOYS from '../models/modelIds.json';
import REALS from '../models/realIds.json';
import type { Place, WorldStop } from '../state/store';

/** Every model a question's world may show. */
export const WORLD_MODELS: string[] = [...new Set([...TOYS, ...REALS])];

const SEA = ['whale', 'octopus', 'jellyfish', 'clownfish', 'starfish', 'crab', 'coral', 'anemone', 'kelp', 'turtle'];
const SPACE = ['moon', 'astronaut', 'telescope'];
/** Everyday words that are also model names. */
const VAGUE = ['can', 'lock', 'book', 'star', 'scroll', 'compass', 'paddle', 'bottle', 'chest', 'fish', 'cricket', 'nest', 'lens', 'globe'];

/** Without the AI, the article's own words choose what stands in the world. */
export function plainWorld(title: string, texts: string[]): { place: Place; stops: WorldStop[] } {
  if (!texts.length) texts = [title]; // a world needs at least one stop
  const words = ` ${[title, ...texts].join(' ').toLowerCase().replace(/[^a-z]+/g, ' ')} `;
  const found = WORLD_MODELS.filter((id) => !VAGUE.includes(id) && new RegExp(` ${id.replace(/-organ$/, '').replace(/-/g, ' ')}s? `).test(words));
  const show = [...found, 'lens', 'globe', 'open-book'];
  const place = found.some((id) => SEA.includes(id)) ? 'sea' : found.some((id) => SPACE.includes(id)) ? 'space' : found.includes('penguin') ? 'snow' : 'meadow';
  return { place, stops: texts.map((text, i) => ({ text, model: show[i] })) };
}
