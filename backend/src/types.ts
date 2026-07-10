import { Request } from "express";

// Shared type: standard Request augmented with userId from JWT middleware
export type AuthRequest = Request & { userId?: string };

// Shape of an activity payload received in the sync endpoint
export interface SyncActivity {
  id: string;
  type: string;
  distance: number;
  duration: number;
  avgPace: number;
  calories: number;
  startedAt: string;
  route: object[];
}
