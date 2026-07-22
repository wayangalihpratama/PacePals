# Audio Coach Split Alerts - Feature Specification

## Overview
This specification covers the implementation details for **Audio Coach split alerts**:
1. **T-011**: Installing and configuring `expo-speech` for audio text-to-speech feedback.
2. **T-012**: Voice alert triggers monitoring km milestones, elapsed duration, and split paces.
3. **T-013**: Customize settings panel (enable/disable coach, configure notification interval).

---

## Architecture Overview

```
[GPS Distance / Chrono Time] ───────> [Alert Monitor Service]
                                              │
                                              ▼ (Trigger split)
[Audio Preferences Settings] ───────> [Speech Compiler] ───────> [Expo Speech Engine]
```

### Flow Sequence
1. **Runner Starts Workout**: The background GPS tracking service updates cumulative running statistics (distance, elapsed time).
2. **Milestone Triggers**: When cumulative distance crosses a whole integer kilometer boundary (1.0km, 2.0km, etc.), the tracking service fires a `splitMilestone` event.
3. **Speech Construction**: A compiler compiles a user-friendly readout sentence (e.g. *"Kilometer 1 completed. Duration: 5 minutes 12 seconds. Average pace: 5 minutes 12 seconds per kilometer."*).
4. **Play TTS**: `expo-speech` speaks the compiled text through the system audio device (supporting background audio mixing with music).

---

## 1. Implementation details

### 1.1 Expo Speech Integration
Install `expo-speech` and import it into the workout tracking service.
```typescript
import * as Speech from 'expo-speech';

// Trigger voice synthesis
Speech.speak('Kilestone one complete.', {
  language: 'en',
  pitch: 1.0,
  rate: 1.0,
});
```

### 1.2 Split Alerts Trigger
In the GPS tracking loop, monitor cumulative distance:
```typescript
const lastKm = Math.floor(previousDistance / 1000);
const currentKm = Math.floor(currentDistance / 1000);
if (currentKm > lastKm) {
  triggerAudioCoachSplitAlert(currentKm, currentDuration, currentDistance);
}
```

---

## 2. Verification & Testing

### 2.1 Automated Tests
* Create unit tests under `mobile/src/__tests__/AudioCoach.test.ts` verifying:
  * Milestone threshold detection logic triggers split functions exactly on crossing km boundaries.
  * Sentence compiler translates split distance and duration into correct string text readouts.

### 2.2 Manual Verification
1. Turn on phone volume.
2. Start a workout.
3. Simulate GPS walking and cross the 1km mark.
4. Verify that audio split readout plays clearly.

---

## 3. Epic & Ballpark Estimation

- **Confidence Level**: High (Expo Speech uses native iOS/Android TTS engines, which are extremely reliable)
- **Dependencies**: T-005 (GPS tracking active)

| Task ID | Component & Description | Est. Hours (Min - Max) | Priority |
|---------|-------------------------|------------------------|----------|
| T-011   | **Speech Integration**: Configure `expo-speech` packages and audio ducking properties (so it fades music background on speak). | 3h - 4h | Must Have |
| T-012   | **Split Trigger Logic**: Write background milestone tracking logic, split statistics accumulator, and text reader compiler. | 4h - 6h | Must Have |
| T-013   | **Audio Controls Settings**: Build toggle switch panel inside settings screen (mute coach, configure split intervals: 0.5km, 1km, 2km). | 2h - 3h | Nice to Have |
