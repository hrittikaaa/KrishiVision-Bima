import type { IconName } from '@/components/ui/Icon';
import type { BadgeKind } from '@/lib/types';
import { IMG, type Img } from './images';

export interface AiCheck { label: string; val: string; bar?: number; warn?: boolean }
export interface AiStage {
  title: string;
  sub: string;
  icon: IconName;
  result: { label: string; badge: BadgeKind };
  checks: AiCheck[];
  bangla?: boolean;
}

export const AI_STAGES: AiStage[] = [
  { title: 'Photo Quality Gate', sub: 'Blur · brightness · marker visibility', icon: 'focus', result: { label: 'Passed', badge: 'b-green' }, checks: [
    { label: 'Sharpness (blur detection)', val: '0.86', bar: 86 }, { label: 'Brightness', val: '0.62 · in range', bar: 62 }, { label: 'Marker stick visibility', val: '98%', bar: 98 }] },
  { title: 'Same-Plot Verification', sub: 'GPS · similarity · duplicates · time', icon: 'pin', result: { label: 'Passed', badge: 'b-green' }, checks: [
    { label: 'GPS inside insured boundary', val: 'Yes · ±2.8 m' }, { label: 'Similarity to baseline view', val: '0.88', bar: 88 },
    { label: 'Duplicate-photo check', val: 'No match · 41,802 images' }, { label: 'Timestamp verification', val: 'Synced clock · +21 h' }] },
  { title: 'Growth Stage & Damage', sub: 'Stage · damage type · severity band', icon: 'sprout', result: { label: 'Severe', badge: 'b-red' }, checks: [
    { label: 'Growth stage: pre-harvest (ripening)', val: '0.93', bar: 93 }, { label: 'Damage: flash-flood submergence + lodging', val: '0.89', bar: 89 },
    { label: 'Severity band: severe, 70–80% loss', val: '0.84', bar: 84 }] },
  { title: 'Satellite Cross-Check', sub: 'Sentinel-1 flood · Sentinel-2 NDVI', icon: 'satellite', result: { label: 'Consistent', badge: 'b-green' }, checks: [
    { label: 'Sentinel-1 flood evidence', val: 'Water on 12 Apr · −19.4 dB' },
    { label: 'Sentinel-2 NDVI change (secondary signal, cloud-limited)', val: '0.74 → 0.11' },
    { label: 'Before/after comparison', val: 'Clear over plot' }, { label: 'Scope', val: 'Area-level support only', warn: true }] },
  { title: 'Claim Decision Engine', sub: 'Confidence · recommendation · flags', icon: 'cpu', result: { label: '0.91 · Approve', badge: 'b-sky' }, checks: [
    { label: 'Overall confidence', val: '0.91', bar: 91 }, { label: 'Automated recommendation', val: 'Approve · factor 75%' }, { label: 'Suspicious-pattern flags', val: '0 of 7 triggered' }] },
  { title: 'Bangla Explanation', sub: 'Plain-language outcome for the farmer', icon: 'msg', result: { label: 'Ready', badge: 'b-gray' }, bangla: true, checks: [] },
];

export const AI_BANGLA = {
  bn: 'আপনার জমির ছবি ও স্যাটেলাইট তথ্য অনুযায়ী ১১ এপ্রিলের আকস্মিক বন্যায় আপনার বোরো ধানের প্রায় ৭০–৮০% ক্ষতি হয়েছে। দাবি অনুমোদনের সুপারিশ করা হয়েছে; চূড়ান্ত সিদ্ধান্ত বীমা কর্মকর্তা নেবেন।',
  en: 'Translation: Your field photos and satellite data show about 70–80% loss to your Boro rice from the 11 April flash flood. Approval is recommended; an insurance officer makes the final decision.',
};

export type SatLayer = 'sat' | 'flood' | 'ndvi';
export const SAT_LAYER_LABELS: Record<SatLayer, string> = { sat: 'True colour (S-2)', flood: 'Flood detection (S-1)', ndvi: 'Crop health (NDVI)' };

export interface SatPane { img: Img; tag: string; caption: string; mask?: boolean }
export const SAT_PANES: Record<SatLayer, [SatPane, SatPane]> = {
  sat: [
    { img: IMG.s2b, tag: 'BEFORE · 28 Mar 2027 · Sentinel-2', caption: 'Healthy pre-harvest paddy around the plot.' },
    { img: IMG.s2a, tag: 'AFTER · 13 Apr 2027 · Sentinel-2', caption: 'Muddy floodwater covers the plot; cloud in the north-east corner.' },
  ],
  flood: [
    { img: IMG.s1b, tag: 'BEFORE · 27 Mar · Sentinel-1 VV', caption: 'Dark areas = open water (permanent haor only).' },
    { img: IMG.s1a, mask: true, tag: 'AFTER · 12 Apr · S-1 VV + flood layer', caption: 'Newly flooded area (light blue) includes the insured plot. Flooded fields read about −15 to −20 dB in VV.' },
  ],
  ndvi: [
    { img: IMG.nb, tag: 'NDVI · 28 Mar 2027', caption: 'Plot mean NDVI 0.74 — dense green crop.' },
    { img: IMG.na, tag: 'NDVI · 13 Apr 2027', caption: 'Plot mean NDVI 0.11 — vegetation signal lost. Secondary signal (cloud-limited).' },
  ],
};

export interface LegendItem { style: string; label: string }
const PLOT_LEG: LegendItem = { style: 'border: 2px solid #E0B800; background: transparent', label: 'Insured plot' };
export const SAT_LEGEND: Record<SatLayer, LegendItem[]> = {
  sat: [{ style: 'background: #6A8F3E', label: 'Paddy' }, { style: 'background: #5E5B4D', label: 'Flood water' }, PLOT_LEG],
  flood: [{ style: 'background: #40AADC', label: 'New flood water' }, { style: 'background: #185496', label: 'Permanent water' }, PLOT_LEG],
  ndvi: [{ style: 'background: linear-gradient(90deg,#7A4A36,#E6D370,#2E7A33); width: 44px', label: 'NDVI −0.1 → 0.8' }, PLOT_LEG],
};
