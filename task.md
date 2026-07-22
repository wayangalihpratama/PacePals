# Sprint Backlog — PacePals MVP

Track implementation progress for the PacePals local-first application.

## Milestone 1: Mobile App Core Tracker & Local Database
- `[x]` **T-001**: Setup Expo React Native project under `/mobile` directory with TypeScript, ESLint, and basic styling (Pastel/Monochrome theme).
- `[x]` **T-002**: Integrate location services (`expo-location`) for GPS coordinate tracking and create a background task runner for tracking when screen is locked.
- `[x]` **T-003**: Setup local SQLite database schema (Expo SQLite) and repository layer for offline activities.
- `[x]` **T-004**: Create the main home screen (Start/Stop tracking UI) and activity details summary page.

## Milestone 2: Dynamic Map Caching & Export Canvas
- `[x]` **T-005**: Integrate Mapbox GL / Google Maps with offline tile region caching for maps functionality.
  - [x] Install `react-native-maps` compatible with SDK 54.
  - [x] Implement live path drawing overlay in `HomeScreen.tsx` using coordinates from tracking.
- `[x]` **T-006**: Build the *Static Story Canvas* Overlay generator (combining gallery photo backgrounds, GPS route shape drawing, and statistics with PacePals watermark).
  - [x] Install `react-native-view-shot` and `expo-image-picker`.
  - [x] Implement background photo loading and watermark layout in `ShareScreen.tsx`.
  - [x] Integrate view-shot capture handler to save stories directly to photo library.
- `[x]` **T-007**: Build the *Animated Video Trace* generator using `@shopify/react-native-skia` to render the drawing animation of route traces.
  - [x] Install `@shopify/react-native-skia` and `react-native-reanimated`.
  - [x] Create `AnimatedTrace.tsx` path-drawing canvas component.
  - [x] Implement progress animation and overlay on the canvas.

## Milestone 3: Dockerized Backend & Cloud Sync
- `[x]` **T-008**: Setup Node.js API server under `/backend` directory using Fastify/Express, TypeScript, PostgreSQL database configuration, and Prisma ORM.
- `[x]` **T-009**: Configure Nginx reverse proxy routing and orchestrate all backend services using a root `docker-compose.yml` file.
- `[x]` **T-010**: Implement JWT Authentication API endpoints and bulk activity synchronization API on the backend and mobile client sync handler.
  - [x] Initialize Prisma ORM on backend and create PostgreSQL database migration.
  - [x] Implement registration and login API endpoints with password bcrypt hashing and JWT.
  - [x] Implement JWT check middleware and `/api/v1/sync` bulk activity insertion endpoint.
  - [x] Update mobile SQLite table creation to include `is_synced` field.
  - [x] Implement mobile service handler to post unsynced activities to cloud sync endpoint.
  - [x] Add Sync Trigger UI (Button & Status indicator) inside HistoryScreen.

## Milestone 4: Ghost Runner & Pacer Partner
- `[ ]` **T-017**: Add target pacer settings panel to HomeScreen (select Constant Pace or Ghost Activity).
- `[ ]` **T-018**: Build pacer calculation/interpolation engine inside GPS update loop.
- `[ ]` **T-019**: Integrate HUD indicators (relative meters/seconds status, pacer distance readout) into active tracking layout.

