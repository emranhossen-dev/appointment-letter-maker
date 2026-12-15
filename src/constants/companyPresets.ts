import type { AppointmentLetterData } from '../types/appointment';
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
  signatoryName: 'Ali Neoaz',
  signatoryTitle: 'Founder',
};
ardhimart.style = { ...ardhimart.style, templateId: 'ardhimart', primaryColor: '#1b3a6b' };

const withTemplate = (base: AppointmentLetterData, templateId: AppointmentLetterData['style']['templateId'], color: string) => {
  const d = clone(base);
  d.style = { ...d.style, templateId, primaryColor: color };
  return d;
};

/** Company Hub IDs usable as the first CSV column in bulk create. */
export const COMPANY_PRESETS: Record<string, AppointmentLetterData> = {
  yazmart: YAZMART_SAMPLE_DATA,
  'creative-decore': CREATIVE_DECORE_SAMPLE_DATA,
  'food-for-health': FOOD_FOR_HEALTH_SAMPLE_DATA,
  ardhimart,
  'modern-minimal': withTemplate(YAZMART_SAMPLE_DATA, 'modern_minimal_nosig', '#0f172a'),
  'elegant-frame': withTemplate(YAZMART_SAMPLE_DATA, 'elegant_frame_nosig', '#92400e'),
  'tech-enterprise': withTemplate(ENGLISH_SAMPLE_DATA, 'tech_enterprise_nosig', '#0369a1'),
  corporate: ENGLISH_SAMPLE_DATA,
};

export const COMPANY_IDS = Object.keys(COMPANY_PRESETS);

export const normalizeCompanyId = (value: string) =>
  value.trim().toLowerCase().replace(/[\s_]+/g, '-');

export const getCompanyPreset = (companyId?: string): AppointmentLetterData | undefined =>
  companyId ? COMPANY_PRESETS[normalizeCompanyId(companyId)] : undefined;
