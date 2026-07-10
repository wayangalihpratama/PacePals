# Project LLD — PacePals

> **Stage 3 of 3 — Documentation Hierarchy**
> Owner: Tech Lead / Winston (Architect) | Target Location: `docs/lld/project_lld.md` | References: `docs/prd/project_prd.md`
> Status: `Approved`
> Design Review: Winston, 2026-07-10 | Open Questions Remaining: `0`

---

## 1. Overview & Scope

**Component / Module**:
This Low-Level Design (LLD) covers the entire architecture of the **PacePals** application, including:
- Mobile client (`/mobile`) using React Native Expo.
- Backend service (`/backend`) using Node.js (Express/Fastify) with Prisma ORM.
- Database layer (SQLite for `/mobile`, PostgreSQL for `/backend`).
- Reverse proxy layer (`nginx` running locally/production).

**PRD References**:
- FR-001: Standalone Offline GPS Tracking
- FR-002: Dynamic Map Caching
- FR-003: Static Story Canvas
- FR-004: Animated Video Trace Generator
- FR-005: Optional Cloud Sync
- FR-006: Nginx Reverse Proxy / API Gateway

**SOLID Compliance Commitment**:
This architecture adheres to SOLID principles. The application isolates database layers through repositories (Dependency Inversion), splits features into independent modules (Single Responsibility), and relies on interfaces for cross-platform compatibility.

---

## 2. Component & Class Design

The system is organized into a client-side mobile app and a server-side backend.

### Mobile Client Component Diagram (`/mobile`)

```mermaid
classDiagram
    class LocationTracker {
        +startTracking() void
        +stopTracking() Activity
        -onLocationUpdate(location: LocationData) void
    }

    class SQLiteRepository {
        +saveActivity(activity: Activity) void
        +getUnsyncedActivities() List~Activity~
        +markSynced(activityId: string) void
    }

    class RouteCanvasPainter {
        +drawStaticOverlay(imageUri: string, route: List~GPSPoint~, stats: Stats) Promise~string~
    }

    class VideoGenerator {
        +generate5SecTrace(route: List~GPSPoint~) Promise~string~
    }

    LocationTracker --> SQLiteRepository : saves to
    RouteCanvasPainter --> VideoGenerator : uses
```

### Backend Server Component Diagram (`/backend`)

```mermaid
classDiagram
    class SyncController {
        +syncActivities(req: Request, res: Response) void
    }

    class SyncService {
        +processBatchSync(userId: string, activities: List~ActivityDTO~) SyncResult
    }

    class PrismaActivityRepository {
        +saveBulk(userId: string, activities: List~Activity~) void
        +findActivitiesByUser(userId: string) List~Activity~
    }

    SyncController --> SyncService : calls
    SyncService --> PrismaActivityRepository : uses
```

---

## 3. Sequence Diagrams

### 3.1 Record and Save Activity Offline (FR-001, FR-002)

```mermaid
sequenceDiagram
    actor User
    participant App as Mobile App UI
    participant Tracker as LocationTracker
    participant DB as SQLite Local

    User->>App: Tap "Start Activity"
    App->>Tracker: startTracking()
    loop Every 5 seconds / 10 meters
        Tracker->>Tracker: onLocationUpdate(coord)
        Tracker-->>App: Render route line on Map Cache
    end
    User->>App: Tap "Finish Activity"
    App->>Tracker: stopTracking()
    Tracker-->>App: Return Completed Activity Details
    App->>DB: saveActivity(activity)
    DB-->>App: Save Confirmed
    App-->>User: Display route details UI
```

### 3.2 Sync Local Activities Database to Backend (FR-005, FR-006)

```mermaid
sequenceDiagram
    actor User
    participant Client as Mobile App
    participant Proxy as Nginx Gateway
    participant Server as Node.js Backend
    participant DB as PostgreSQL

    User->>Client: Tap "Sync Database"
    Client->>Client: getUnsyncedActivities()
    Client->>Proxy: POST /api/v1/sync/activities (with JWT token)
    Proxy->>Server: Forward request
    Server->>Server: Validate token & payload
    Server->>DB: Bulk insert/update activities
    DB-->>Server: OK
    Server-->>Proxy: Return JSON SyncResult
    Proxy-->>Client: Return JSON SyncResult
    Client->>Client: markSynced(ids)
    Client-->>User: Show Success Notification
```

---

## 4. API Contracts

### `POST /api/v1/sync/activities`

**Purpose**: Upload and synchronize offline-tracked activities to the cloud database.

**Request Headers**:
| Header | Required | Value |
|--------|----------|-------|
| `Authorization` | Yes | `Bearer <jwt_token>` |
| `Content-Type` | Yes | `application/json` |

**Request Body**:
```json
{
  "activities": [
    {
      "id": "act-local-uuid-111",
      "type": "RUN",
      "distance": 5240.5,
      "duration": 1845,
      "avgPace": 352.0,
      "calories": 420,
      "startedAt": "2026-07-10T07:00:00.000Z",
      "route": [
        {"lat": -6.2088, "lng": 106.8456, "timestamp": 1783666800},
        {"lat": -6.2090, "lng": 106.8460, "timestamp": 1783666805}
      ]
    }
  ]
}
```

**Success Response** `200 OK`:
```json
{
  "success": true,
  "syncedIds": ["act-local-uuid-111"]
}
```

---

## 5. Database Schema

### 5.1 Local Storage Schema (SQLite on Mobile)

```mermaid
erDiagram
    local_activities {
        text id PK
        text type
        real distance
        integer duration
        real avg_pace
        integer calories
        text started_at
        text route_json
        integer is_synced
    }
```

### 5.2 Server Database Schema (PostgreSQL on Backend)

```mermaid
erDiagram
    users {
        uuid id PK
        string email UK
        string password_hash
        timestamp created_at
    }

    activities {
        uuid id PK
        uuid user_id FK
        string type
        real distance
        integer duration
        real avg_pace
        integer calories
        timestamp started_at
        jsonb route_data
        timestamp synced_at
    }

    users ||--o{ activities : "has"
```

---

## 6. Logic & Algorithms

### 6.1 Distance Calculation (Haversine Formula)
To calculate distance incrementally during activity tracking:

```typescript
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}
```

### 6.2 5-Second Video Trace Rendering logic (React Native Skia)
To animate route trace dynamically over a fixed 5-second interval:
- Interpolate route points over time.
- Draw line segments progressively using an animated progress value (`0.0` to `1.0`).
- Convert Skia canvas frames to video locally.

---

## 7. Non-Functional Design Decisions

### 7.1 Docker Topology Configuration
```yaml
# Root docker-compose.yml configuration outline
version: '3.8'
services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: pacepals_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: securepassword
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: "postgresql://user:securepassword@postgres:5432/pacepals_db"
      JWT_SECRET: "jwt_secret_placeholder"
    ports:
      - "3000:3000"
    depends_on:
      - postgres

  nginx:
    image: nginx:alpine
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend

volumes:
  pgdata:
```

### 7.2 Nginx Reverse Proxy Config Snippet (`nginx.conf`)
```nginx
events { worker_connections 1024; }

http {
    upstream backend_servers {
        server backend:3000;
    }

    server {
        listen 80;
        server_name localhost;

        location /api/v1/ {
            proxy_pass http://backend_servers;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_read_timeout 90;
        }
    }
}
```

---

## Exit Criterion

**Design Review Checklist**:
- [x] All FR-xxx references from the PRD are addressed
- [x] Class diagrams and sequence diagrams verify technical flow
- [x] Local (SQLite) and backend (PostgreSQL) schemas match data-flow constraints
- [x] Docker-compose topology and Nginx proxy configs are outlined
- [x] No open questions remain
