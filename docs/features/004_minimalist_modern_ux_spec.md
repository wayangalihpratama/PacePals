# Minimalist & Modern UX Overhaul — Feature Specification

> **Stage 4 of 4 — Documentation Hierarchy**
> Owner: Winston (Architect) / Sally (UX Designer) / Amelia (Developer) | Target Location: `docs/features/004_minimalist_modern_ux_spec.md`
> Status: `Approved`
> Approved by: User, 2026-07-22

---

## Overview
This feature upgrades the overall design language and user experience (UX) of the PacePals mobile application to feel clean, minimal, responsive, and premium. The core styling updates will replace standard unicode indicators and basic boxes with a modern design system using vector icons, custom cards, glassmorphic floating sheets, and high-fidelity states.

---

## 1. Design System & Theme

* **Background Colors**:
  - Primary Background: `#F9FAFB` (Premium off-white/light gray)
  - Card/Overlay Background: `#FFFFFF` with thin border `rgba(0, 0, 0, 0.04)` and `shadowOpacity: 0.03`.
* **Accent Colors**:
  - Primary (Run/Active): `#10B981` (Emerald Green)
  - Secondary (Bike/Details): `#3B82F6` (Cobalt Blue)
  - Dark Charcoal: `#111827` (Text & Primary buttons)
  - Medium Gray: `#6B7280` (Muted details/labels)
  - Light Gray: `#F3F4F6` (Pill borders/containers)
* **Iconography**:
  - Expo `@expo/vector-icons` using the `Feather` set.
  - Active tabs show bold primary accents, while inactive tabs use light/medium gray.

---

## 2. Component Design Details

### 2.1 Tab Navigation (`BottomTabBar.tsx`)
* Replace unicode indicators (`⊕`, `▤`, `⧇`) with modern vector icons:
  - Tracker: `Feather.map` (or `map-pin`)
  - History: `Feather.clock` (or `list`)
  - Canvas: `Feather.image`
* Styled as an elevated bottom panel with dynamic opacity matching the active tab.

### 2.2 Tracker Screen (`HomeScreen.tsx`)
* **Bottom Sheet Panel**: Overlaid above the map as a floating card with a top drag-indicator design, modern pill segmented control for selecting Run/Bike.
* **Recording Workout Status**: A beautiful top-floating status bar containing a pulsing recording indicator and dynamic time layout.
* **Metrics**: Large bold metric numbers (`fontSize: 24`, `fontWeight: '800'`) with modern gray labels.

### 2.3 Workout History Screen (`HistoryScreen.tsx`)
* **Activity List Cards**: Upgraded to have matching activity icons (e.g., `Feather.run` or shoe footprints for runs, `Feather.activity` or bicycle for bikes) and clear sync status checkmarks.
* **Cloud Sync Chip**: Compact, gorgeous notification pill explaining unsynced workouts.
* **Authentication Modal**: Custom styled modal sheet with focused text fields, smooth borders, and premium buttons.

### 2.4 Share/Canvas Screen (`ShareScreen.tsx`)
* **Activity Selector**: Horizontal scrolling row of clean activity chips.
* **Enhanced Image Placeholder**: A beautiful, modern placeholder area with a dashed outline, Feather image/camera icon, and soft description texts.
* **Export Canvas Preview**: A gorgeous, rounded view-shot layout with a floating glass overlay.

---

## 3. Verification & Testing

### 3.1 Automated Tests
* Run compilation check:
```bash
cd mobile && npx tsc --noEmit
```
* Run test suite:
```bash
cd mobile && npm test
```
