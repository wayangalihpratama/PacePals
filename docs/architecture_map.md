# System Architecture Map — PacePals

> **Global Index & Shared Component Registry**
> Owner: Winston (Architect) | References: `docs/lld/`
> Status: `Living Document` | Last Sync: 2026-07-10

---

## 1. System Summary

**Global Tech Stack**:
- **Frontend/Mobile**: React Native (Expo)
- **Backend API**: Node.js (Express or Fastify with TypeScript) + Prisma ORM
- **Database(s)**: SQLite (Local-first on mobile) and PostgreSQL (Cloud backup / sync)
- **Reverse Proxy**: Nginx
- **Deployment & Hosting**: Docker, Docker Compose

---

## 2. Component & Module Registry

| Component Name | Directory Location | Responsibility | Primary LLD |
|----------------|--------------------|----------------|-------------|
| Mobile Client | `mobile/` | React Native mobile app containing tracking UI, canvas rendering (Skia), local SQLite storage. | `docs/lld/project_lld.md` |
| Web API Service | `backend/` | REST API endpoint handling authentication, storage synchronization, and backup routines. | `docs/lld/project_lld.md` |
| Proxy Gateway | `nginx/` (configuration) | Router for mapping `/api/v1/` to the Node.js backend. | `docs/lld/project_lld.md` |

---

## 3. Global Database Schema (Shared Entities)

This ERD maps the relationship between the mobile offline storage and the backend database.

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string password_hash
        timestamp created_at
    }

    ACTIVITIES {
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

    USERS ||--o{ ACTIVITIES : "syncs"
```

---

## 4. Shared API Standards & Prefixes

**API Base URL**: `/api/v1`

**Global Headers**:
- `Authorization: Bearer <JWT>`
- `Content-Type: application/json`

**Standard Error Payload**:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE_NAME",
    "message": "Human readable reason for failure",
    "details": {}
  }
}
```

---

## 5. Granular LLD & UI/UX Registry

- [Project LLD](lld/project_lld.md) — Covers all requirements (FR-001 through FR-006).
- [UI/UX Specification](ui_design.md) — Screen-by-screen application flow design.
- [Offline GPS Tracking Spec](features/001_gps_tracking_and_local_db_spec.md) — Covers T-002, T-003, and T-004.
- [Map Caching & Story Canvas Spec](features/002_map_caching_and_story_canvas_spec.md) — Covers T-005, T-006, and T-007.
- [JWT Auth & Cloud Sync Spec](features/003_auth_and_sync_spec.md) — Covers T-010.

---

## Retrospective Spike Log (Spike Retrofits)

*No retrospective spikes have been executed yet.*
