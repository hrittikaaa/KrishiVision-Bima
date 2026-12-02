export type Stage = 'none' | 'queued' | 'verifying' | 'review' | 'human' | 'approved' | 'paid' | 'rejected';
export type Lang = 'bn' | 'en';
export type Workspace = 'officer' | 'farmer' | 'insurer' | 'mfi';
export type BadgeKind = 'b-green' | 'b-amber' | 'b-red' | 'b-sky' | 'b-gray' | 'b-forest' | 'b-violet';

export const STAGES: Stage[] = ['none', 'queued', 'verifying', 'review', 'human', 'approved', 'paid', 'rejected'];
export const WORKSPACES: Workspace[] = ['officer', 'farmer', 'insurer', 'mfi'];
