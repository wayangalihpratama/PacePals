# Offline GPS Tracking & Local SQLite Database — Feature Specification

> **Stage 4 of 4 — Documentation Hierarchy**
> Owner: Winston (Architect) / Amelia (Developer) | Target Location: `docs/features/001_gps_tracking_and_local_db_spec.md`
> Status: `Approved`
> Approved by: User, 2026-07-10

---

## Overview
This feature establishes standalone background location tracking (GPS) and offline data persistence using SQLite on the mobile application (`/mobile`). Users can record their runs or rides offline, monitor live statistics, and save activities to their local history.

---

## Architecture Overview

1. **Foreground Location Tracking**: Using `expo-location` to query device coordinates in real-time.
2. **Background Task Execution**: Using `expo-task-manager` to ensure coordinates continue recording when the device is locked or screen is off.
3. **Database Repository**: Writing activities (including coordinates as JSON strings) to a local SQLite table (`activities`) via the new modern async `expo-sqlite` library.

```mermaid
sequenceDiagram
    actor User
    participant UI as HomeScreen UI
    participant Tracker as LocationTracker (Background Task)
    participant Repo as SQLiteRepository
    participant DB as SQLite DB

    User->>UI: Tap "START RUN"
    UI->>Tracker: startLocationUpdatesAsync()
    loop Every 5s / 10m
        Tracker->>Tracker: Record GPS Point
        Tracker-->>UI: Update Active Path & Live Stats
    end
    User->>UI: Tap "STOP"
    UI->>Tracker: stopLocationUpdatesAsync()
    UI->>Repo: saveActivity(ActivityObject)
    Repo->>DB: INSERT INTO activities
    DB-->>Repo: Success
    Repo-->>UI: Save Confirmed
    UI-->>User: Redirect to Activity Summary
```

---

## 1. Backend Implementation

*Not applicable for this feature. This feature runs entirely offline-first on the client device.*

---

## 2. Frontend Implementation (React Native Mobile)

### 2.1 State Management & Hooks
**File**: `/mobile/src/hooks/useLocationTracker.ts`
* Manages background location subscription.
* Exposes:
  * `isTracking`: boolean state.
  * `currentLocation`: active coordinates.
  * `routePoints`: Array of `{ latitude: number, longitude: number, timestamp: number }`.
  * `distance`: accumulated distance in meters (using Haversine calculation).
  * `startTracking()` & `stopTracking()` triggers.

### 2.2 Local Database Layer
**File**: `/mobile/src/database/db.ts`
* Initializes `pacepals.db` database.
* Creates `activities` table:
```sql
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
```

### 2.3 Components & UI
**File**: `/mobile/App.tsx` (or `/mobile/src/screens/HomeScreen.tsx`)
* Implements the pastel-themed layout with:
  * Map rendering active path.
  * Stats overlay displaying Distance, Pace, and Duration.
  * Pastel mint START/STOP action button.

---

## 3. Verification & Testing

### 3.1 Automated Tests
* Run TypeScript compiler checks:
```bash
cd mobile
npx tsc --noEmit
```

### 3.2 Manual Verification Steps
1. Open Expo app on iOS Simulator or Android Emulator.
2. Trigger "Start Run" and simulate route path coordinates using Xcode Location simulation (e.g. "Freeway Ride" or "City Run") or Android Emulator location controls.
3. Lock the emulator/simulator screen and verify background tracking writes coordinates.
4. Stop run and check if the activity is saved in SQLite and readable on the details summary page.

---

## 4. Epic & Ballpark Estimation

- **Confidence Level**: High
- **Dependencies**: None

| Task ID | Component & Description | Est. Hours | Priority |
|---------|-------------------------|------------|----------|
| T-002   | Integrate native GPS tracking (`expo-location` + background task) | 10h - 16h | Must Have |
| T-003   | Setup local SQLite database schema & repository layer | 6h - 10h | Must Have |
| T-004   | Halaman Utama & Detail Rute UI | 8h - 14h | Must Have |
