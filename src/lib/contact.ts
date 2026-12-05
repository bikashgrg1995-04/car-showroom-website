export const SUBJECTS = ['General inquiry', 'Test drive', 'Pricing and finance', 'Service and parts'];
export const MAX_FAQS = 6;
export type Faq = [question: string, answer: string];

/** Text shown on the Contact page until the showroom saves its own in /admin/contact. */
export const CONTACT_DEFAULTS = {
  contact_intro: 'We’re here to help! Reach out to us for inquiries, support, or to book a test drive.',
  phone_note: 'During business hours',
  email_note: 'Write to us any time',
  address_note: 'Visit the showroom',
};
const DEFAULT_FAQS: Faq[] = [
  ['Can I book a test drive online?', 'Yes. Send a request from the Book Test Drive page and the team will confirm the date and time with you.'],
  ['What documents are required for purchase?', 'It depends on the vehicle and how you pay. Send us a message and the team will confirm the list.'],
  ['Do you offer financing options?', 'Send us a message with the car you are interested in to ask about current finance options.'],
  ['Is after-sales service available?', 'Contact the showroom to ask about servicing, parts and warranty for your car.'],
];
/** Never saved: default questions. Saved (even as an empty list): exactly what the showroom entered. */
export function readFaqs(stored: string | undefined): Faq[] {
  if (stored === undefined) return DEFAULT_FAQS;
  try {
    const list = JSON.parse(stored);
    return Array.isArray(list) ? list.filter((f) => Array.isArray(f) && f[0] && f[1]).slice(0, MAX_FAQS) : [];
  } catch { return []; }
}
export const hourLines = (hours: string | undefined) => (hours ?? '').split(/[;\n]/).map((t) => t.trim()).filter(Boolean);
