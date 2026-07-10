export interface GPSPoint {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  timestamp: number;
}

export type ActivityType = "RUN" | "CYCLING";

export interface Activity {
  id: string;
  type: ActivityType;
  distance: number; // in meters
  duration: number; // in seconds
  avgPace: number; // in seconds per kilometer
  calories: number;
  startedAt: string; // ISO timestamp
  route: GPSPoint[];
  isSynced: boolean;
}
