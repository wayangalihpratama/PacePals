import { getDatabase } from "../database/db";
import { Activity, GPSPoint } from "../types";

const API_BASE =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000/api/v1";

export interface SyncResult {
  success: boolean;
  syncedCount: number;
  error?: string;
  status?: number;
}

/**
 * Registers a new user account and returns an auth token on success.
 */
export async function registerUser(
  email: string,
  password: string,
): Promise<string> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error?.message || "Registration failed");
  return data.message;
}

/**
 * Logs in an existing user and returns a JWT token.
 */
export async function loginUser(
  email: string,
  password: string,
): Promise<string> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "Login failed");
  return data.token as string;
}

/**
 * Queries unsynced SQLite activities and pushes them to the cloud sync endpoint.
 * On success, marks each synced activity as is_synced = 1 locally.
 */
export async function syncActivities(token: string): Promise<SyncResult> {
  const db = await getDatabase();

  // 1. Fetch all unsynced activities
  const rows = await db.getAllAsync<{
    id: string;
    type: string;
    distance: number;
    duration: number;
    avg_pace: number;
    calories: number;
    started_at: string;
    route_json: string;
  }>("SELECT * FROM activities WHERE is_synced = 0;");

  if (rows.length === 0) {
    return { success: true, syncedCount: 0 };
  }

  const activities = rows.map((row) => ({
    id: row.id,
    type: row.type,
    distance: row.distance,
    duration: row.duration,
    avgPace: row.avg_pace,
    calories: row.calories,
    startedAt: row.started_at,
    route: JSON.parse(row.route_json) as GPSPoint[],
  }));

  // 2. POST to backend sync endpoint
  const response = await fetch(`${API_BASE}/sync`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ activities }),
  });

  const data = await response.json();

  if (!response.ok) {
    return {
      success: false,
      syncedCount: 0,
      error: data.error?.message || "Sync failed",
      status: response.status,
    };
  }

  const syncedIds: string[] = data.syncedIds || [];

  // 3. Mark synced locally
  if (syncedIds.length > 0) {
    const placeholders = syncedIds.map(() => "?").join(",");
    await db.runAsync(
      `UPDATE activities SET is_synced = 1 WHERE id IN (${placeholders});`,
      syncedIds,
    );
  }

  return { success: true, syncedCount: syncedIds.length };
}
