import { BUNDLED_PHOTO_SLUG, img } from './db';

// Demo art shipped in public/hero/. It is only a fallback: photos uploaded in the admin panel always win.
const CARDS = new Set(['land-cruiser-300', 'camry', 'rav4', 'corolla-cross', 'yaris', 'bz4x']);

export const isBundled = (car: any) => car?.slug === BUNDLED_PHOTO_SLUG;
export const cardPhoto = (car: any, w = 800): string | null =>
  img(car.card_key || car.hero_key, w) ?? (CARDS.has(car.slug) ? `/hero/card-${car.slug}.webp` : null);
/** Wide photo for the top of a car page. `cutout` means a car without background, which must not be cropped. */
export function heroPhoto(car: any): { src: string | null; cutout: boolean } {
  const own = img(car.hero_key, 1800);
  if (own) return { src: own, cutout: false };
  if (isBundled(car)) return { src: '/hero/lc-detail.webp', cutout: false };
  return { src: cardPhoto(car), cutout: true };
}

export interface Shot { src: string; thumb: string; title: string; cat: string }
const shot = (file: string, title: string, cat: string): Shot => ({ src: `/hero/${file}.webp`, thumb: `/hero/${file}.webp`, title, cat });
/** Uploaded gallery photos, or the demo set for the bundled car. */
export function shots(car: any, rows: any[]): Shot[] {
  const own = rows.filter((g) => g.image_key).map((g) => ({ src: img(g.image_key, 1800)!, thumb: img(g.image_key, 400)!, title: g.title || '', cat: g.category }));
  if (own.length || !isBundled(car)) return own;
  return [
    shot('lc-rear34', 'Rear three-quarter', 'Exterior'), shot('lc-detail', 'Front three-quarter', 'Exterior'), shot('lc-side', 'Side profile', 'Exterior'),
    shot('lc-interior', 'Cabin and dashboard', 'Interior'), shot('lc-grille', 'Front grille', 'Details'), shot('lc-rear-strip', 'On the road', 'Lifestyle'),
  ];
}
/** Picture for a feature or safety item without its own photo. */
export function zonePhoto(car: any, zone?: string): string | null {
  if (!isBundled(car)) return null;
  const file: Record<string, string> = { front: 'lc-grille', interior: 'lc-interior', rear: 'lc-rear34', side: 'lc-side', wheels: 'lc-side', roof: 'lc-side', engine: 'lc-detail' };
  return `/hero/${file[zone || 'front'] || 'lc-detail'}.webp`;
}
