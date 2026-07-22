# Map Caching & Story Canvas - Feature Specification

## Overview
This specification covers the implementation details for **Milestone 2** of the PacePals application:
1. **T-005**: Integrating React Native Maps with local cache configuration for offline tracking display.
2. **T-006**: Building the *Static Story Canvas* Overlay generator which merges photo backgrounds, GPS route shape overlays, and metrics with a premium watermark, captured via `react-native-view-shot`.
3. **T-007**: Developing an *Animated Video Trace* generator using `@shopify/react-native-skia` to render the dynamic drawing sequence of the workout route.

---

## Architecture Overview

The rendering pipeline is completely client-side:

```
[GPSPoint Array] ────────> [Skia Canvas / Route SVG]
                                 │
[User Image Gallery] ────────────┼───> [translucent overlay + metrics]
                                 │
                             [ViewShot]
                                 │
                        [Exported JPEG/MP4]
```

### Flow Sequence
1. **Select Workout & Photo**: User selects a historical workout from SQLite and loads a background image from the device's photo gallery.
2. **Compile Canvas**: The app overlay renders the background photo, applies a translucent card, overlays the route line path scaled to the viewport, and prints metrics (Distance, Pace, Time).
3. **Export Canvas**: `react-native-view-shot` captures the UI element to produce a high-fidelity image saved directly to the device photo library.
4. **Animate Route**: `@shopify/react-native-skia` reads the coordinate path, interpolates points over a 5-second timeline, and draws a glowing path in real-time.

---

## 1. Mobile Implementation

### 1.1 Installed Packages (Milestone 2)
To build these features on Expo SDK 54, we will need to install:
* `react-native-maps` (for map rendering)
* `react-native-view-shot` (for capturing the story canvas)
* `@shopify/react-native-skia` (for high-performance 2D route animation)

### 1.2 Screens & Components

#### HomeScreen Map Integration (`mobile/src/screens/HomeScreen.tsx`)
* Replace the visual mock map placeholder with a live `<MapView>` component.
* If offline, show cached map tiles or render fallback grid displaying only the active GPS breadcrumb trail.

#### Story Canvas Screen (`mobile/src/screens/ShareScreen.tsx`)
* Build `<StoryCanvas>` preview containing:
  * Fullscreen background `<Image>` component.
  * Translucent overlay card (`rgba(255,255,255,0.75)`) containing activity type badge, stats (distance, pace, duration), and a custom vector path of the GPS route.
* **Layout Presets**: Support Horizontal Row, Vertical Sidebar, and Header Bar presets for statistical overlays.
* **Sticker Caption**: Support user-inputted custom text stickers overlaying the canvas card.
* **Overlay Themes**: Classic (translucent white), Dark (translucent charcoal), Mint (emerald), and Sunset (orange) styles.
* **Route Color Customization**: Allow users to select emerald, cobalt, coral, or gold colors.
* **Card Placement**: Support Top, Center, and Bottom overlay positions.
* **Card Opacity & Transparency**: Support opacity selections (`100%`, `85%`, `50%`, `25%`, and fully `Transparent` - 0% opacity) for the glass card overlay to place text and route vectors directly over the background image.
* **Text & Number Color Customization**: Support manual overrides for text and statistical label colors (Charcoal, White, Emerald, Cobalt), which automatically coordinates with divider line and border opacity levels.
* Capture button executing `captureRef` on the canvas wrapper to save to camera roll.

#### Skia Animated Trace Component (`mobile/src/components/AnimatedTrace.tsx`)
* Create a Skia canvas using Canvas from `@shopify/react-native-skia`.
* Fit GPS coordinate path inside bounds of Skia viewport using **true spatial projection (cosine latitude scaling)** to maintain absolute route shape proportions and prevent geometric distortion.
* Support configurable animation durations (e.g. Normal 2.5s, Slow 6s) and a `isStatic` bypass mode to render routes instantly.

#### Workout History Screen integration (`mobile/src/screens/HistoryScreen.tsx`)
* Render miniature static route traces (`width={80}`, `height={80}`) directly on the right side of past workout cards using the `isStatic` configuration, allowing instant route recognition.

---

## 2. Verification & Testing

### 2.1 Automated Tests
* Create unit tests under `mobile/src/__tests__/ShareScreen.test.tsx` verifying:
  * Selecting a workout from the scrollable list updates the canvas details correctly.
  * Pressing "Select Photo" triggers the photo picker mockup event.

### 2.2 Manual Verification
1. Launch simulator/device.
2. Go to **Canvas** tab.
3. Verify that changing selected workout updates stats dynamically.
4. Tap **Share to Instagram** and check if success dialog confirms local canvas rendering.

---

## 3. Epic & Ballpark Estimation

- **Confidence Level**: High (tested APIs are stable on Expo SDK 54)
- **Dependencies**: None

| Task ID | Component & Description | Est. Hours (Min - Max) | Priority |
|---------|-------------------------|------------------------|----------|
| T-005   | **Offline Maps Setup**: Install and configure `react-native-maps` on Expo SDK 54, replace mocked placeholder on HomeScreen. | 4h - 6h | Must Have |
| T-006   | **Static Story Canvas**: Implement `react-native-view-shot` container, gallery picker integration, and high-fidelity watermark card layout. | 6h - 10h | Must Have |
| T-007   | **Skia Animated Video Trace**: Build animated route path drawing overlay using `@shopify/react-native-skia` and `react-native-reanimated`. | 8h - 12h | Nice to Have |
