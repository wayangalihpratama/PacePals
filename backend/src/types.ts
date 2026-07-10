import { Request } from "express";

// Shared type: standard Request augmented with userId from JWT middleware
export type AuthRequest = Request & { userId?: string };

// Shape of an activity payload received in the sync endpoint
export interface SyncActivity {
  id: string;
  type: string;
  distance: number | null;
  duration: number | null;
  avgPace: number | null;
  calories: number | null;
  startedAt: string | null;
  route: object[] | null;
}
