export type Stage = 'none' | 'queued' | 'verifying' | 'review' | 'human' | 'approved' | 'paid' | 'rejected';
export type Lang = 'bn' | 'en';
export type Workspace = 'officer' | 'farmer' | 'insurer' | 'mfi';
/** Where a language setting applies: one of the four workspaces, or the landing/about/summary pages. */
export type LangScope = Workspace | 'site';
export type BadgeKind = 'b-green' | 'b-amber' | 'b-red' | 'b-sky' | 'b-gray' | 'b-forest' | 'b-violet';

export const STAGES: Stage[] = ['none', 'queued', 'verifying', 'review', 'human', 'approved', 'paid', 'rejected'];
export const WORKSPACES: Workspace[] = ['officer', 'farmer', 'insurer', 'mfi'];
