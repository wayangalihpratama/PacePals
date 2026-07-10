import * as SQLite from "expo-sqlite";
import { Activity, GPSPoint } from "../types";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync("pacepals.db");
  }
  return dbInstance;
}

export async function initDb(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL,
      distance REAL NOT NULL,
      duration INTEGER NOT NULL,
      avg_pace REAL NOT NULL,
      calories INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      route_json TEXT NOT NULL,
      is_synced INTEGER DEFAULT 0
    );
  `);
}

export async function saveActivity(
  activity: Omit<Activity, "isSynced">,
): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO activities (id, type, distance, duration, avg_pace, calories, started_at, route_json, is_synced)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0);`,
    [
      activity.id,
      activity.type,
      activity.distance,
      activity.duration,
      activity.avgPace,
      activity.calories,
      activity.startedAt,
      JSON.stringify(activity.route),
    ],
  );
}

export async function getActivities(): Promise<Activity[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{
    id: string;
    type: string;
    distance: number;
    duration: number;
    avg_pace: number;
    calories: number;
    started_at: string;
    route_json: string;
    is_synced: number;
  }>("SELECT * FROM activities ORDER BY started_at DESC;");

  return rows.map((row) => ({
    id: row.id,
    type: row.type as any,
    distance: row.distance,
    duration: row.duration,
    avgPace: row.avg_pace,
    calories: row.calories,
    startedAt: row.started_at,
    route: JSON.parse(row.route_json) as GPSPoint[],
    isSynced: row.is_synced === 1,
  }));
}
