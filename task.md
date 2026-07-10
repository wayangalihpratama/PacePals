# Sprint Backlog — PacePals MVP

Track implementation progress for the PacePals local-first application.

## Milestone 1: Mobile App Core Tracker & Local Database
- `[ ]` **T-001**: Setup Expo React Native project under `/mobile` directory with TypeScript, ESLint, and basic styling (Pastel/Monochrome theme).
- `[ ]` **T-002**: Integrate location services (`expo-location`) for GPS coordinate tracking and create a background task runner for tracking when screen is locked.
- `[ ]` **T-003**: Setup local SQLite database schema (Expo SQLite) and repository layer for offline activities.
- `[ ]` **T-004**: Create the main home screen (Start/Stop tracking UI) and activity details summary page.

## Milestone 2: Dynamic Map Caching & Export Canvas
- `[ ]` **T-005**: Integrate Mapbox GL / Google Maps with offline tile region caching for maps functionality.
- `[ ]` **T-006**: Build the *Static Story Canvas* Overlay generator (combining gallery photo backgrounds, GPS route shape drawing, and statistics with PacePals watermark).
- `[ ]` **T-007**: Build the *Animated Video Trace* generator using `@shopify/react-native-skia` to render the drawing animation of route traces.

## Milestone 3: Dockerized Backend & Cloud Sync
- `[ ]` **T-008**: Setup Node.js API server under `/backend` directory using Fastify/Express, TypeScript, PostgreSQL database configuration, and Prisma ORM.
- `[ ]` **T-009**: Configure Nginx reverse proxy routing and orchestrate all backend services using a root `docker-compose.yml` file.
- `[ ]` **T-010**: Implement JWT Authentication API endpoints and bulk activity synchronization API on the backend and mobile client sync handler.
