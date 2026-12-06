export interface Stat { value: string; label: string }
export interface Value { title: string; text: string }
export const MAX_STATS = 4, MAX_VALUES = 4;
/** Shown until the showroom saves its own text in /admin/about. Generic wording, no claims about the business. */
export const ABOUT_DEFAULTS = {
  about_headline: 'Driven by Innovation. Committed to You.',
  about_intro: 'Welcome to our showroom. We help you find the right vehicle and look after you after the sale.',
  about_story_title: 'A Journey of Trust and Excellence',
  about_text: 'Tell your story here. Open Admin > About page to replace this text.',
  about_values_title: 'Building a Better Tomorrow',
  about_values_intro: 'Our values guide everything we do, from the vehicles we offer to the relationships we build.',
  about_team_intro: 'A passionate team of automotive professionals, here to help you find the perfect car.',
};
export const DEFAULT_VALUES: Value[] = [
  { title: 'Quality First', text: 'Uncompromising quality in every detail.' },
  { title: 'Customer Focus', text: 'Your satisfaction is our priority.' },
  { title: 'Innovation', text: 'Always moving forward.' },
  { title: 'Sustainability', text: 'For a greener, brighter future.' },
];
function readList<T>(raw: string | undefined, ok: (x: any) => boolean, max: number, fallback: T[]): T[] {
  if (raw === undefined) return fallback;
  try { const l = JSON.parse(raw); return Array.isArray(l) ? l.filter(ok).slice(0, max) : []; } catch { return []; }
}
export const readStats = (raw?: string): Stat[] => readList<Stat>(raw, (x) => x && x.value && x.label, MAX_STATS, []);
export const readValues = (raw?: string): Value[] => readList<Value>(raw, (x) => x && x.title, MAX_VALUES, DEFAULT_VALUES);
