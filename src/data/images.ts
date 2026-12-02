/** Image coordinate spaces the overlays depend on: aerial 900x1600, satellite 800x560, district 1200x900, field photos 960x720. */
export interface Img {
  src: string;
  alt: string;
  /** All field, map and satellite imagery is AI-generated (competition rule: label it). */
  generated: boolean;
}

const gen = (file: string, alt: string): Img => ({ src: `/images/${file}`, alt, generated: true });

export const IMG = {
  t1: gen('field-transplanting.jpg', 'Transplanting-stage paddy seen from the marker-stick position (demo image)'),
  t2: gen('field-tillering.jpg', 'Tillering-stage paddy seen from the marker-stick position (demo image)'),
  t3: gen('field-flowering.jpg', 'Flowering-stage paddy seen from the marker-stick position (demo image)'),
  t4: gen('field-preharvest.jpg', 'Pre-harvest paddy seen from the marker-stick position (demo image)'),
  flood: gen('field-flood.jpg', 'Flash-flood damage: the paddy field submerged under muddy water (demo image)'),
  aerial: gen('aerial-plot.jpg', 'Aerial imagery of paddy plots near Shibpur village, Jamalganj (demo imagery)'),
  mapv: gen('map-plot.png', 'Map view of the same paddy plots, river channel and village (demo imagery)'),
  s2b: gen('sat-s2-before.jpg', 'Sentinel-2 true colour image before the flood (simulated)'),
  s2a: gen('sat-s2-after.jpg', 'Sentinel-2 true colour image after the flood (simulated)'),
  s1b: gen('sat-s1-before.jpg', 'Sentinel-1 radar backscatter before the flood (simulated)'),
  s1a: gen('sat-s1-after.jpg', 'Sentinel-1 radar after the flood with detected flood layer (simulated)'),
  mask: gen('sat-flood-mask.png', 'Detected flood mask overlay (simulated)'),
  nb: gen('sat-ndvi-before.jpg', 'NDVI crop health map before the flood (simulated)'),
  na: gen('sat-ndvi-after.jpg', 'NDVI crop health map after the flood (simulated)'),
  district: gen('district-base.jpg', 'Schematic base map of Sunamganj district: haors, rivers and the Meghalaya hills (demo imagery)'),
} as const;

export const STAGE_IMGS: Img[] = [IMG.t1, IMG.t2, IMG.t3, IMG.t4];
export const LOGO = '/images/kvb-logo.svg';
export const AI_LABEL = 'AI-generated illustration';
