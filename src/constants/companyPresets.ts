import type { AppointmentLetterData } from '../types/appointment';
import { YAZMART_LOGO, SH_TECH_ZONE_LOGO, ARDHIMART_SIGNATURE } from './companyLogos';
import {
  CREATIVE_DECORE_SAMPLE_DATA,
  ENGLISH_SAMPLE_DATA,
  FOOD_FOR_HEALTH_SAMPLE_DATA,
  YAZMART_SAMPLE_DATA,
} from './initialData';

const clone = (d: AppointmentLetterData): AppointmentLetterData => JSON.parse(JSON.stringify(d));

const ardhimart = clone(YAZMART_SAMPLE_DATA);
ardhimart.company = {
  ...ardhimart.company,
  name: 'ArdhiMart',
  tagline: 'Ultimate Gifts Solution',
  logoUrl: '',
  address: '19B/4, Block-F, Tikkapara, Mohammadpur',
  city: 'Dhaka',
  phone: '01895-627138',
  email: 'martardhi@gmail.com',
  website: 'www.ardhimart.com',
  signatureUrl: ARDHIMART_SIGNATURE,
  signatoryName: 'Ali Neoaz',
  signatoryTitle: 'Founder',
};
ardhimart.style = { ...ardhimart.style, templateId: 'ardhimart', primaryColor: '#1b3a6b' };

// YazMart now uses the Modern Minimal (No-Sign) pad.
const yazmart = clone(YAZMART_SAMPLE_DATA);
yazmart.company = { ...yazmart.company, logoUrl: YAZMART_LOGO, tagline: '' };
yazmart.style = { ...yazmart.style, templateId: 'modern_minimal_nosig', primaryColor: '#0f172a' };

// The former YazMart pad is now SH Tech Zone.
const shTechZone = clone(YAZMART_SAMPLE_DATA);
shTechZone.company = {
  ...shTechZone.company,
  name: 'SH Tech Zone',
  tagline: '',
  logoUrl: SH_TECH_ZONE_LOGO,
  address: 'Mohammadia Housing Limited, Mohammadpur, Dhaka-1207',
  city: '',
  country: 'Bangladesh',
  phone: '01609-450034',
  email: '',
  website: 'shamshedhaider.com',
  signatoryName: 'Shamshed Haider',
  signatoryTitle: 'Founder',
};
shTechZone.clauses = shTechZone.clauses.map((c) => ({
  ...c,
  content: c.content.replaceAll('YazMart', 'SH Tech Zone'),
}));
shTechZone.customClosing = 'We welcome you to SH Tech Zone and wish you a rewarding and successful journey with our team.';

const withTemplate = (base: AppointmentLetterData, templateId: AppointmentLetterData['style']['templateId'], color: string) => {
  const d = clone(base);
  d.style = { ...d.style, templateId, primaryColor: color };
  return d;
};

/** Company Hub IDs usable as the first CSV column in bulk create. */
export const COMPANY_PRESETS: Record<string, AppointmentLetterData> = {
  yazmart,
  'sh-tech-zone': shTechZone,
  'creative-decore': CREATIVE_DECORE_SAMPLE_DATA,
  'food-for-health': FOOD_FOR_HEALTH_SAMPLE_DATA,
  ardhimart,
  'elegant-frame': withTemplate(YAZMART_SAMPLE_DATA, 'elegant_frame_nosig', '#92400e'),
  'tech-enterprise': withTemplate(ENGLISH_SAMPLE_DATA, 'tech_enterprise_nosig', '#0369a1'),
  corporate: ENGLISH_SAMPLE_DATA,
};

export const COMPANY_IDS = Object.keys(COMPANY_PRESETS);

export const normalizeCompanyId = (value: string) =>
  value.trim().toLowerCase().replace(/[\s_]+/g, '-');

export const getCompanyPreset = (companyId?: string): AppointmentLetterData | undefined =>
  companyId ? COMPANY_PRESETS[normalizeCompanyId(companyId)] : undefined;
