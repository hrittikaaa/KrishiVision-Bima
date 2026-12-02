/** Schematic Sunamganj geometry (viewBox 1200x900). Upazila boundaries are NOT survey-accurate. */
export interface Upazila {
  name: string;
  /** SVG path in the 1200x900 district space. */
  d: string;
  /** Label anchor. */
  cx: number;
  cy: number;
  /** Insured loan exposure, Tk lakh. */
  exp: number;
  farmers: number;
  claims: number;
}

const U = (name: string, d: string, cx: number, cy: number, exp: number, farmers: number, claims: number): Upazila => ({ name, d, cx, cy, exp, farmers, claims });

export const UPA: Upazila[] = [
  U('Madhyanagar', 'M120,205 L300,182 L312,183 L312,306 L121,361 L110,332 L100,252 Z', 197, 260, 9.8, 86, 3),
  U('Dharmapasha', 'M261,605 L220,522 L150,442 L121,361 L312,306 L365,372 L310,579 Z', 248, 455, 22.4, 196, 19),
  U('Tahirpur', 'M312,183 L480,202 L501,200 L505,346 L365,372 L312,306 Z', 413, 268, 24.1, 212, 22),
  U('Bishwambharpur', 'M501,200 L620,190 L697,202 L686,280 L540,370 L505,346 Z', 591, 265, 6.2, 54, 1),
  U('Dowarabazar', 'M697,202 L760,212 L900,232 L934,241 L822,423 L784,413 L686,280 Z', 798, 286, 0.4, 4, 0),
  U('Chhatak', 'M934,241 L1010,262 L1090,302 L1112,382 L1080,470 L1018,536 L855,476 L822,423 Z', 990, 387, 0.6, 6, 0),
  U('Sunamganj Sadar', 'M588,502 L540,370 L686,280 L784,413 L592,503 Z', 638, 414, 18.2, 158, 8),
  U('Jamalganj', 'M310,579 L365,372 L505,346 L540,370 L588,502 L426,594 Z', 456, 460, 28.6, 248, 30),
  U('Shantiganj', 'M592,503 L784,413 L822,423 L855,476 L728,714 Z', 756, 506, 4.1, 36, 1),
  U('Jagannathpur', 'M1018,536 L1012,542 L982,640 L900,702 L800,732 L729,717 L728,714 L855,476 Z', 878, 632, 1.6, 14, 0),
  U('Derai', 'M729,717 L660,702 L600,782 L566,799 L426,594 L588,502 L592,503 L728,714 Z', 611, 664, 14.7, 128, 6),
  U('Shalla', 'M566,799 L500,832 L380,822 L330,762 L280,642 L261,605 L310,579 L426,594 Z', 382, 704, 11.3, 98, 5),
];

export const UPA_SHORT: Record<string, string> = { 'Sunamganj Sadar': 'Sadar' };

export type RiskLevel = 'high' | 'medium' | 'low';
export interface Union {
  name: string;
  upazila: string;
  x: number;
  y: number;
  /** Seeded claim count (Fenarbak gains +1 once Rahim's claim reaches the insurer). */
  claims: number;
  farmers: number;
  /** Tk lakh. */
  loan: number;
  risk: RiskLevel;
}

const N = (name: string, upazila: string, x: number, y: number, claims: number, farmers: number, loan: number, risk: RiskLevel): Union => ({ name, upazila, x, y, claims, farmers, loan, risk });

export const UNI: Union[] = [
  N('Fenarbak', 'Jamalganj', 430, 470, 11, 64, 7.4, 'high'), N('Beheli', 'Jamalganj', 390, 525, 7, 52, 5.9, 'high'),
  N('Sachna Bazar', 'Jamalganj', 480, 405, 5, 48, 5.6, 'medium'), N('Bhimkhali', 'Jamalganj', 525, 470, 4, 44, 5.1, 'medium'),
  N('Jamalganj Sadar', 'Jamalganj', 465, 545, 3, 40, 4.6, 'medium'), N('Tahirpur Sadar', 'Tahirpur', 430, 300, 9, 70, 8.0, 'high'),
  N('Balijuri', 'Tahirpur', 380, 235, 8, 66, 7.5, 'high'), N('Badaghat', 'Tahirpur', 470, 235, 5, 76, 8.6, 'medium'),
  N('Joysree', 'Dharmapasha', 250, 420, 9, 62, 7.1, 'high'), N('Selbarash', 'Dharmapasha', 225, 500, 6, 70, 8.0, 'medium'),
  N('Chamardani', 'Dharmapasha', 300, 350, 4, 64, 7.3, 'medium'), N('Gourarang', 'Sunamganj Sadar', 625, 405, 5, 82, 9.4, 'medium'),
  N('Mollapara', 'Sunamganj Sadar', 690, 350, 3, 76, 8.8, 'low'), N('Derai Sadar', 'Derai', 600, 630, 6, 128, 14.7, 'medium'),
  N('Shalla Sadar', 'Shalla', 390, 700, 5, 98, 11.3, 'medium'),
];

export const expFill = (e: number): string =>
  e >= 22 ? '#2C6E4A' : e >= 15 ? '#5FA06E' : e >= 8 ? '#9CC79B' : e >= 2 ? '#CFE3C4' : '#EEF3E6';

/** Claim hotspot dots on the insurer district map (Rahim's dot appears once his claim is synced). */
export const CLAIM_DOTS = [
  { x: 430, y: 470, r: 20, fill: '#D9614C', rahim: true }, { x: 395, y: 260, r: 16, fill: '#D9614C' }, { x: 250, y: 420, r: 15, fill: '#D9614C' },
  { x: 300, y: 350, r: 10, fill: '#D9614C' }, { x: 465, y: 545, r: 12, fill: '#D9614C' }, { x: 600, y: 640, r: 11, fill: '#D69A22' },
  { x: 390, y: 705, r: 10, fill: '#D69A22' }, { x: 625, y: 405, r: 10, fill: '#D9614C' },
] as const;

/** Insured plot boundary in aerial image space (900x1600) and marker stick position. */
export const PLOT_POLY: [number, number][] = [[396.8, 754.9], [450.8, 742.4], [497.3, 943.9], [443.3, 956.3]];
export const PLOT_STICK = { x: 447.8, y: 930, y2: 862 } as const;
