# Ghost Runner & Pacer Partner - Feature Specification

## Overview
This specification covers the implementation details for **Ghost Runner (Virtual Pace Partner)**:
1. **T-008**: Dual-mode setup supporting either **Constant Pace** (Pacer Mode, e.g. target `5:30/km`) or **Historical Activity** (Ghost Activity Mode).
2. **T-009**: Real-time progress comparison engine that interpolates the runner's current distance/pace against the target pacer.
3. **T-010**: Live Running Screen UI updates to display a relative distance progress bar (meters/seconds ahead or behind).

---

## Architecture Overview

```
[Active GPS Track] ───────────┐
                              ▼
                      [Comparison Engine] ───────> [Live Progress HUD]
                              ▲
[Target Option Selector] ─────┘
  ├── Constant Pace Mode (math calculation)
  └── Ghost Run Activity Log (JSON coordinate array)
```

### Flow Sequence
1. **Configure Target**: When starting a run, the user can choose:
   * **Constant Pacer**: Set a constant target pace (e.g. `5:00 /km`).
   * **Ghost Activity**: Select any historical activity from SQLite to replicate.
2. **Real-time Interpolation**: As the runner tracks their active workout:
   * *Constant Pacer*: Expected distance is calculated as $\text{distance} = \text{elapsedSeconds} / \text{paceSecondsPerMeter}$.
   * *Ghost Activity*: Expected distance is interpolated from the activity's timestamped coordinate logs.
3. **Display relative HUD**: Displays a clean status bar indicator on the Active Running screen (e.g. `+12.4m` in green if ahead, or `-5.2m` in red if lagging behind).

---

## 1. Implementation details

### 1.1 Mode Selections & Input
We support selection states:
```typescript
type PacerMode = 'CONSTANT' | 'GHOST_ACTIVITY';
```
If 'CONSTANT', user enters target minutes and seconds per km (converted to seconds per meter).

### 1.2 Comparison Engine
We compare positions by calculating the distance traveled at the current elapsed duration:
1. **Active Runner Distance**: Sum of Haversine distances between current recorded path coordinates.
2. **Pacer Distance**:
   * *Constant Mode*: $\text{expectedDistance} = \frac{\text{elapsedSeconds}}{\text{targetPaceSecondsPerKm}} \times 1000$ meters.
   * *Ghost Activity Mode*: Interpolated distance along the ghost's path at `elapsedSeconds`. Let $P_1$ and $P_2$ be the closest coordinate points where $t(P_1) \le \text{elapsedSeconds} < t(P_2)$. The ghost's position is linearly interpolated between them.

---

## 2. Verification & Testing

### 2.1 Automated Tests
* Create unit tests under `mobile/src/__tests__/GhostRunner.test.ts` verifying:
  * Interpolation returns correct coordinates given elapsed seconds.
  * Relative distance calculation returns positive meters when active runner is ahead, and negative when behind.

### 2.2 Manual Verification
1. Open the running screen.
2. Select a past activity from the Ghost Runner picker.
3. Simulate GPS coordinates (or walk) and verify that the progress bar updates showing positive or negative meter differences.

---

## 3. Epic & Ballpark Estimation

- **Confidence Level**: High (pure mathematical comparison, no external APIs needed)
- **Dependencies**: T-005 (GPS tracking active)

| Task ID | Component & Description | Est. Hours (Min - Max) | Priority |
|---------|-------------------------|------------------------|----------|
| T-008   | **Database & Picker**: Implement ghost selector UI and SQL query to retrieve historical coordinates and timestamps. | 2h - 4h | Must Have |
| T-009   | **Comparison Logic**: Build coordinate timeline interpolation and Haversine relative distance comparison engine. | 4h - 6h | Must Have |
| T-010   | **Live UI HUD**: Implement running screen metrics HUD (glowing progress indicator card showing ahead/behind status). | 3h - 5h | Must Have |
