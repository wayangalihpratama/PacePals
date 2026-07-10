# Feature Spec: JWT Authentication & Cloud Sync (003)

[STATUS: DRAFT] | Owner: Winston (Architect) | Scope: Milestone 3 (T-010)

This specification outlines the technical design for introducing JWT authentication and bulk activity data synchronization between the SQLite database on the mobile client and the PostgreSQL database via Nginx reverse proxy.

---

## 1. Overview
Secure the PacePals application by adding user sign-up/sign-in flows, and allow runners to back up and sync their local-first runs to a centralized PostgreSQL cloud repository.

---

## 2. Requirements (5W1H)
* **Who**: Registered runners who want to protect their profiles and back up their workout histories.
* **What**: JWT token authentication (Register / Login) and bulk synchronization APIs (push unsynced records, pull cloud modifications).
* **Where**:
  * **Backend**: Express + Prisma routes under `/backend/src/routes/` and `/backend/prisma/schema.prisma`.
  * **Frontend**: Mobile SQLite update under `mobile/src/database/db.ts` and sync trigger in `mobile/App.tsx` / `HistoryScreen.tsx`.
* **When**: Triggered manually by clicking the "Sync Now" button inside the workout History tab, or automatically on startup if logged in.
* **Why**: Keep workout histories secure across devices and back up data in case local storage is deleted.
* **How**: Mobile pulls all records where `is_synced = 0`, sends them in a bulk payload to `/api/v1/sync` with a bearer token, and updates local records to `is_synced = 1` upon success.

---

## 3. Architecture & Data Flow

```mermaid
sequenceDiagram
    participant Mobile as Mobile App (SQLite)
    participant Nginx as Nginx Gateway (Port 3000)
    participant API as Node.js Express (Port 3001)
    participant DB as PostgreSQL

    Note over Mobile,DB: Authentication Flow
    Mobile->>Nginx: POST /api/v1/auth/login
    Nginx->>API: Forward /api/v1/auth/login
    API->>DB: Fetch user by email
    DB-->>API: User details (hashed password)
    API-->>Mobile: JWT Token

    Note over Mobile,DB: Sync Flow (Authorized)
    Mobile->>Mobile: Query SQLite (is_synced = 0)
    Mobile->>Nginx: POST /api/v1/sync (Headers: Bearer Token, Body: [Activities])
    Nginx->>API: Forward /api/v1/sync
    API->>API: Validate JWT token
    API->>DB: Upsert Activities in transaction
    DB-->>API: Success response
    API-->>Mobile: Synced ID List + confirmation
    Mobile->>Mobile: Update SQLite (set is_synced = 1 where id IN synced)
```

---

## 4. Backend Design & Database Changes

### Prisma Schema Update (`backend/prisma/schema.prisma`)
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id           String     @id @default(uuid())
  email        String     @unique
  passwordHash String
  createdAt    DateTime   @default(now())
  activities   Activity[]
}

model Activity {
  id        String   @id
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  type      String   // RUN or CYCLING
  distance  Float    // in meters
  duration  Int      // in seconds
  avgPace   Int      // in seconds/km
  calories  Int
  startedAt DateTime
  routeData Json     // JSON array of coordinate points
  syncedAt  DateTime @default(now())
}
```

### API Payloads & Contracts

#### `POST /api/v1/auth/register`
* **Payload**:
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully"
  }
  ```

#### `POST /api/v1/auth/login`
* **Payload**:
  ```json
  {
    "email": "user@example.com",
    "password": "securepassword"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

#### `POST /api/v1/sync`
* **Headers**: `Authorization: Bearer <token>`
* **Payload**:
  ```json
  {
    "activities": [
      {
        "id": "act-123",
        "type": "RUN",
        "distance": 4500,
        "duration": 1200,
        "avgPace": 266,
        "calories": 290,
        "startedAt": "2026-07-10T10:00:00.000Z",
        "route": [
          { "latitude": -6.2088, "longitude": 106.8456, "timestamp": 1000 }
        ]
      }
    ]
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "syncedIds": ["act-123"]
  }
  ```

---

## 5. Mobile Client Integration

1. **SQLite Database Update**:
   - Add `is_synced` integer field to `activities` table schema.
   - Default all new local saves to `is_synced = 0`.
2. **Synchronizer module**:
   - Fetch auth token from secure memory or AsyncStorage.
   - Collect unsynced SQLite records.
   - Dispatch POST request with bearer header.
   - On response success, update SQLite to `is_synced = 1`.

---

## 6. Estimation & Tasks

| Task Description | Min Est | Max Est | Confidence |
|------------------|---------|---------|------------|
| Backend package configuration, Prisma setup & DB migration | 2h | 3h | High |
| Implement Registration and Login endpoints with password hashing | 2h | 3h | High |
| Implement JWT auth middleware & `/api/v1/sync` bulk transaction handler | 3h | 4h | High |
| Update Mobile SQLite Repository and create Cloud Sync helper | 2h | 3h | High |
| Integrate login status check & manual trigger UI in mobile history screen | 2h | 3h | High |
| **Total Estimated Time** | **11h** | **16h** | **High** |

---

## 7. Verification Plan

### Automated Verification
```bash
# In backend directory
npm test

# In mobile directory
npm test
```

### Manual Verification
1. Run backend services via Docker: `docker-compose up --build`
2. Run curl command to test login/registration:
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/register -H "Content-Type: application/json" -d '{"email":"test@pals.com","password":"test"}'
   ```
3. Open mobile app, register/login, record a route, press the sync action button, and inspect the PostgreSQL container database to confirm values are stored.
