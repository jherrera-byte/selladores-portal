// Manufacturer brand colors for roof-zone badges.
// Sika, Soprema, IKO are real brand colors — never recolor without checking
// their trademark guidance. Unknown/missing manufacturers fall back to neutral.
//
// We pair the color with the manufacturer text so it's never color-only —
// this also covers the contrast requirement for color-blind users.

export type ManufacturerStyle = {
  bg: string;
  text: string;
};

const STYLES: Record<string, ManufacturerStyle> = {
  sika: { bg: '#FFC709', text: '#1A1300' },
  soprema: { bg: '#E30613', text: '#FFFFFF' },
  iko: { bg: '#7A1F2B', text: '#FFFFFF' },
};

const NEUTRAL: ManufacturerStyle = { bg: '#E2E8F0', text: '#0F172A' };

export function getManufacturerStyle(manufacturer: string | null | undefined): ManufacturerStyle {
  if (!manufacturer) return NEUTRAL;
  const key = manufacturer.trim().toLowerCase();
  for (const known of Object.keys(STYLES)) {
    if (key.includes(known)) return STYLES[known];
  }
  return NEUTRAL;
}
