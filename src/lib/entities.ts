// Tables editable from /admin/data/<key>. Only the columns listed here can be written.
export type FieldType = 'text' | 'textarea' | 'number' | 'bool' | 'select' | 'ref' | 'file' | 'url' | 'date' | 'slug';
export interface Field {
  name: string; label: string; type?: FieldType; required?: boolean; options?: string[]; suggest?: string[];
  ref?: 'brands' | 'cars'; max?: number; hint?: string; wide?: boolean; initial?: string | number;
}
export interface Entity {
  title: string; singular: string; table: string; perCar?: boolean; onePerCar?: boolean; order: string;
  list: string[]; fields: Field[];
}
const sort: Field = { name: 'sort', label: 'Order', type: 'number', initial: 0 };
const zone: Field = { name: 'zone', label: 'Part of car', type: 'select', options: ['front', 'side', 'rear', 'roof', 'wheels', 'interior', 'engine'] };
const fileHint = 'Uploaded file key, or a full https:// link';

export const ENTITIES: Record<string, Entity> = {
  cars: {
    title: 'Cars', singular: 'car', table: 'cars', order: 'featured DESC, id', list: ['name', 'category', 'price', 'featured', 'published'],
    fields: [
      { name: 'name', label: 'Name', required: true, max: 80 },
      { name: 'brand_id', label: 'Brand', type: 'ref', ref: 'brands', required: true },
      { name: 'slug', label: 'Web address (slug)', type: 'slug', hint: 'Leave empty to create it from the name' },
      { name: 'year', label: 'Year', type: 'number' },
      { name: 'category', label: 'Category', suggest: ['SUV', 'Sedan', 'Hatchback', 'Pickup'] },
      { name: 'fuel', label: 'Fuel', suggest: ['Petrol', 'Diesel', 'Hybrid', 'Electric'] },
      { name: 'badge', label: 'Badge', suggest: ['Featured', 'New', 'Best Seller'] },
      { name: 'price', label: 'Price', type: 'number' },
      { name: 'tagline', label: 'Tagline', max: 120 },
      { name: 'engine', label: 'Engine' }, { name: 'power', label: 'Power' }, { name: 'torque', label: 'Torque' },
      { name: 'transmission', label: 'Transmission' }, { name: 'drivetrain', label: 'Drivetrain' }, { name: 'efficiency', label: 'Efficiency' },
      { name: 'intro_title', label: 'Intro title', max: 120 },
      { name: 'intro_text', label: 'Intro text', type: 'textarea', max: 1500, wide: true },
      { name: 'hero_key', label: 'Main photo', type: 'file', hint: fileHint },
      { name: 'card_key', label: 'List photo', type: 'file', hint: fileHint },
      { name: 'model_key', label: '3D model (.glb)', type: 'file', hint: fileHint },
      { name: 'brochure_key', label: 'Brochure (PDF)', type: 'file', hint: fileHint },
      { name: 'video_url', label: 'Video link', type: 'url' },
      { name: 'featured', label: 'Show on home page (more than one car allowed)', type: 'bool' },
      { name: 'published', label: 'Published (visible on website)', type: 'bool', initial: 1 },
    ],
  },
  brands: {
    title: 'Brands', singular: 'brand', table: 'brands', order: 'name', list: ['name', 'slug'],
    fields: [{ name: 'name', label: 'Name', required: true, max: 60 }, { name: 'slug', label: 'Web address (slug)', type: 'slug' }, { name: 'logo_key', label: 'Logo', type: 'file', hint: fileHint }],
  },
  highlights: {
    title: 'Highlights', singular: 'highlight', table: 'car_highlights', perCar: true, order: 'sort, id', list: ['text', 'sort'],
    fields: [{ name: 'text', label: 'Text', required: true, max: 200, wide: true }, sort],
  },
  variants: {
    title: 'Variants', singular: 'variant', table: 'car_variants', perCar: true, order: 'sort, id', list: ['name', 'engine', 'price'],
    fields: [{ name: 'name', label: 'Name', required: true }, { name: 'price', label: 'Price', type: 'number' }, { name: 'engine', label: 'Engine' }, { name: 'transmission', label: 'Transmission' }, { name: 'drivetrain', label: 'Drivetrain' }, sort, { name: 'differences', label: 'Differences', type: 'textarea', max: 800, wide: true }],
  },
  specs: {
    title: 'Specifications', singular: 'specification', table: 'car_specs', perCar: true, order: 'group_name, sort, id', list: ['group_name', 'label', 'value'],
    fields: [{ name: 'group_name', label: 'Group', required: true, suggest: ['engine', 'dimensions', 'exterior', 'interior'] }, { name: 'label', label: 'Label', required: true }, { name: 'value', label: 'Value' }, sort],
  },
  gallery: {
    title: 'Gallery', singular: 'photo', table: 'car_gallery', perCar: true, order: 'sort, id', list: ['category', 'title', 'image_key'],
    fields: [{ name: 'category', label: 'Category', type: 'select', options: ['Exterior', 'Interior', 'Details', 'Engine', 'Lifestyle'], required: true }, { name: 'title', label: 'Title', max: 100 }, { name: 'image_key', label: 'Photo', type: 'file', required: true, hint: fileHint }, sort],
  },
  safety: {
    title: 'Safety features', singular: 'safety feature', table: 'car_safety', perCar: true, order: 'section, sort, id', list: ['section', 'name', 'verified'],
    fields: [{ name: 'section', label: 'Section', type: 'select', options: ['passive', 'active', 'adas'], required: true }, { name: 'name', label: 'Name', required: true }, zone, sort,
      { name: 'description', label: 'Description', type: 'textarea', max: 500, wide: true }, { name: 'how_it_works', label: 'How it works', type: 'textarea', max: 500, wide: true }, { name: 'benefit', label: 'Benefit', max: 200, wide: true },
      { name: 'image_key', label: 'Photo', type: 'file', hint: fileHint }, { name: 'verified', label: 'Details verified', type: 'bool' }],
  },
  rating: {
    title: 'Safety rating', singular: 'rating', table: 'car_safety_rating', perCar: true, onePerCar: true, order: 'car_id', list: ['organization', 'test_year', 'stars'],
    fields: [{ name: 'organization', label: 'Organization', required: true, hint: 'Enter only ratings you can show a source for' }, { name: 'test_year', label: 'Test year', type: 'number' }, { name: 'stars', label: 'Stars (0–5)', type: 'number' }, { name: 'adult', label: 'Adult occupant' }, { name: 'child', label: 'Child occupant' }, { name: 'assist', label: 'Safety assist' }, { name: 'pedestrian', label: 'Pedestrian' }, { name: 'source_url', label: 'Source link', type: 'url' }],
  },
  team: {
    title: 'Team members', singular: 'team member', table: 'team', order: 'sort, id', list: ['name', 'role'],
    fields: [{ name: 'name', label: 'Name', required: true, max: 80 }, { name: 'role', label: 'Role', max: 80, hint: 'e.g. Sales Director' }, { name: 'photo_key', label: 'Photo', type: 'file', hint: fileHint }, sort],
  },
  offers: {
    title: 'Offers', singular: 'offer', table: 'offers', order: 'id DESC', list: ['title', 'tag', 'valid_until', 'active'],
    fields: [{ name: 'title', label: 'Title', required: true, max: 120, hint: 'Short headline, e.g. Free Service Package' }, { name: 'tag', label: 'Tag', max: 30, suggest: ['Limited Time', 'Special Offer', 'Exclusive Deal'] }, { name: 'highlight', label: 'Big highlight text', max: 40, hint: 'e.g. $5,000 OFF or 0% APR' }, { name: 'subtitle', label: 'Highlight sub-line', max: 80, hint: 'e.g. on Land Cruiser 300' }, { name: 'car_id', label: 'Car (optional)', type: 'ref', ref: 'cars' }, { name: 'valid_until', label: 'Valid until', type: 'date' }, { name: 'description', label: 'Description (shown in the popup)', type: 'textarea', max: 800, wide: true }, { name: 'points', label: 'Benefits (one per line)', type: 'textarea', max: 600, wide: true }, { name: 'terms', label: 'Terms and conditions', type: 'textarea', max: 800, wide: true }, { name: 'image_key', label: 'Photo (optional, the car photo is used if empty)', type: 'file', hint: fileHint }, { name: 'active', label: 'Active', type: 'bool', initial: 1 }],
  },
};

export const SAFE_FILE = /^(https:\/\/[^\s"'<>\\]+|[A-Za-z0-9_-][A-Za-z0-9._/-]*)$/;
export const SAFE_URL = /^https:\/\/[^\s"'<>\\]+$/;
export const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/** Turns the submitted form into column values, or an error message. */
export function readEntity(entity: Entity, form: FormData): { values: Record<string, string | number | null> } | { error: string } {
  const values: Record<string, string | number | null> = {};
  for (const f of entity.fields) {
    const type = f.type ?? 'text';
    let raw = String(form.get(f.name) ?? '').trim();
    if (type === 'bool') { values[f.name] = form.get(f.name) ? 1 : 0; continue; }
    if (type === 'slug') raw = slugify(raw || String(form.get('name') ?? ''));
    if (raw === '') {
      if (f.required || type === 'slug') return { error: `${f.label} is required${type === 'slug' ? ' (use English letters or numbers)' : ''}.` };
      values[f.name] = f.name === 'sort' ? 0 : null; continue;
    }
    if (raw.length > (f.max ?? (type === 'textarea' ? 1500 : 300))) return { error: `${f.label} is too long.` };
    if (type === 'number' || type === 'ref') {
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) return { error: `${f.label} must be a number.` };
      if (f.name === 'stars' && n > 5) return { error: 'Stars must be between 0 and 5.' };
      values[f.name] = n; continue;
    }
    if (type === 'select' && !f.options!.includes(raw)) return { error: `Choose a valid ${f.label.toLowerCase()}.` };
    if (type === 'file' && (!SAFE_FILE.test(raw) || raw.includes('..'))) return { error: `${f.label}: use an uploaded file key or an https:// link.` };
    if (type === 'url' && !SAFE_URL.test(raw)) return { error: `${f.label} must start with https://` };
    if (type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return { error: `${f.label} must be a date.` };
    values[f.name] = raw;
  }
  return { values };
}
