# Mapbox Tile Caching (Offline Map) - Feature Specification

## Overview
This specification covers the implementation details for **Mapbox Tile Caching (Offline Map)**:
1. **T-014**: Integrating local sqlite/filesystem cache directories using `expo-file-system`.
2. **T-015**: Intercepting react-native-maps tile requests and loading/caching files locally.
3. **T-016**: Offline fallback system rendering a vector path trace when no tile is cached.

---

## Architecture Overview

```
                        [Tile Request]
                              │
                      [Cache Interceptor]
                        /           \
                 (Hit) /             \ (Miss)
                      ▼               ▼
           [Expo FileSystem]    [Fetch Tile Online]
                                      │
                                      ▼
                                [Write to File]
```

### Flow Sequence
1. **Request Tile Image**: The map component requests a tile image for coordinate zoom/position.
2. **Intercept Request**: The tile cache service intercepts the request and checks `expo-file-system` for matching file paths (e.g. `tiles/{z}/{x}/{y}.png`).
3. **Fetch/Cache Tile**:
   * If cached, serve the local file URI directly.
   * If not cached, fetch from OpenStreetMap/Mapbox tile servers, save to local disk, and serve the image.

---

## 1. Implementation details

### 1.1 Local Storage Tile Cache
We will use a Custom Tile overlay (`<LocalTile>` or custom url template) pointing to local paths:
```typescript
import * as FileSystem from 'expo-file-system';

const tileDir = `${FileSystem.documentDirectory}mapTiles/`;
// Check if folder exists, if not, create it
await FileSystem.makeDirectoryAsync(tileDir, { intermediates: true });
```

### 1.2 Intercept & Sync
When coordinates change, fetch and cache tiles in the background so that they are offline-accessible:
```typescript
const tileUrl = `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
const localPath = `${tileDir}${zoom}_${x}_${y}.png`;
await FileSystem.downloadAsync(tileUrl, localPath);
```

---

## 2. Verification & Testing

### 2.1 Automated Tests
* Create unit tests under `mobile/src/__tests__/MapTileCache.test.ts` verifying:
  * File system tile resolver matches coordinates to correct directories.
  * Download interceptor returns cached assets when internet connection is disabled.

### 2.2 Manual Verification
1. Open active map screen.
2. Pan and zoom around to cache map tiles.
3. Put simulator/device in Airplane mode (Offline).
4. Pan around cached area and verify tiles load perfectly.
5. Pan to uncached area and verify fallback vector trail displays elegantly.

---

## 3. Epic & Ballpark Estimation

- **Confidence Level**: Medium (requires filesystem IO operations which can be performance intensive)
- **Dependencies**: T-005 (React Native Maps installed)

| Task ID | Component & Description | Est. Hours (Min - Max) | Priority |
|---------|-------------------------|------------------------|----------|
| T-014   | **Tile Downloader**: Build local filesystem folder structures and download interceptor for OpenStreetMap tiles. | 4h - 6h | Must Have |
| T-015   | **Local Tile Component**: Configure `<UrlTile>` inside React Native Maps to read from local file URIs. | 4h - 7h | Must Have |
| T-016   | **Offline Fallback HUD**: Build offline status warning indicators and vector trail canvas when map tiles fail to load. | 3h - 5h | Nice to Have |
