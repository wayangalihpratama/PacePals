# Project PRD — PacePals

> **Stage 2 of 3 — Documentation Hierarchy**
> Owner: PM + Design Lead | Target Location: `docs/prd/project_prd.md` | References: `docs/briefs/001_pacepals_brief.md`
> Status: `Approved`
> Sign-off: Engineering Lead: Antigravity, 2026-07-10 | Design Lead: Antigravity, 2026-07-10

---

## 1. Overview

**One-liner**:
A local-first sports tracking mobile application for casual runners and cyclists that enables instant generation of aesthetic route infographics and animations for social media.

**Brief / Problem Reference**:
`docs/briefs/001_pacepals_brief.md`

**What we are building**:
We are building a cross-platform mobile application (`/mobile`) using React Native Expo and a lightweight companion backend (`/backend`) using Node.js, PostgreSQL, and Nginx. The app allows users to track their activities offline, cache map tiles locally, design custom visual canvases from their workouts, and export 5-second animated videos of their route progression for social sharing.

**Why now**:
Casual running and cycling among young generations (Gen Z / Millennials) are booming. Existing trackers lock social features and visual sharing behind high-tier paywalls or force users into closed internal social networks. PacePals fills this gap by being a 100% free social enabler.

---

## 2. Goals & Success Metrics

| Goal | Success Metric | Baseline | Target | Owner |
|------|---------------|----------|--------|-------|
| Local GPS Tracking Reliability | GPS coordinate drop-rate | N/A | <2% of session time | Eng |
| Battery Conservation | Battery drain rate during GPS recording | N/A | <8% per hour | Eng |
| Quick Social Sharing | Time to generate and export static infographic | N/A | <2 seconds | UX |
| Engaging Animations | Time to render 5s local video trace | N/A | <5 seconds | Eng |

**Anti-Goals**:
- We are NOT building an internal social feed, follow systems, direct messaging, or comment threads.
- We are NOT optimizing for pro-athlete sensor integrations (such as power meters, ANT+ devices, or Garmin integration in v1).

---

## 3. Target Users & Personas

| Persona | Job-to-be-Done | Key Frustration | v1 Priority |
|---------|---------------|-----------------|-------------|
| Rian (19, Mahasiswa) | Mencatat rute lari mingguan dan memposting infografis estetiknya ke Instagram Stories dalam sekali klik | Harus bayar langganan premium Strava atau repot mengedit screenshot peta secara manual menggunakan Canva/CapCut | Primary |

---

## 4. User Stories

| ID | User Story | Priority (MoSCoW) | FR Reference |
|----|-----------|-------------------|--------------|
| US-001 | As a **casual runner/cyclist**, I want to track my routes, speed, and calories without an internet connection so that I can exercise anywhere without battery drain or data usage. | Must Have | FR-001 |
| US-002 | As a **user**, I want to see my live route on a clean, minimal map layout that caches locally so that I can see where I am even offline. | Must Have | FR-002 |
| US-003 | As an **active Instagram user**, I want to overlay my workout stats, route map, and PacePals watermark onto a custom gallery photo/selfie so that I can instantly share it to Instagram Stories. | Must Have | FR-003 |
| US-004 | As a **TikTok/Reels content creator**, I want to export a 5-second animation of my route drawing itself from start to finish so that I can use it as a background for my short videos. | Must Have | FR-004 |
| US-005 | As a **user**, I want to optionally backup my historical activities to a secure server so that I do not lose my data when I switch mobile devices. | Should Have | FR-005, FR-006 |

---

## 5. Functional Requirements

| ID | Requirement | User Story | Priority |
|----|-------------|------------|----------|
| FR-001 | **Offline Tracking**: Mobile app must utilize the device's native GPS to record latitude, longitude, elevation, timestamp, and calculate total distance, average pace, duration, and estimated calories burned offline. | US-001 | Must Have |
| FR-002 | **Local Map Caching**: Mobile app must render maps minimalistically (pastel/monochrome) and cache map tiles locally inside device storage to support offline usage. | US-002 | Must Have |
| FR-003 | **Static Story Canvas**: Mobile app must let users select a photo from the gallery, overlay it with a customizable translucent card containing their GPS route line, stats (distance, pace, time), and a minimal PacePals watermark, and export it directly to the system share sheet. | US-003 | Must Have |
| FR-004 | **Animated Video Generator**: Mobile app must render locally (using React Native Skia) a 5-second video trace animation of the GPS route drawing itself from start to finish on top of an aesthetic background. | US-004 | Must Have |
| FR-005 | **Optional Cloud Sync**: Backend must expose API endpoints allowing users to register/login and sync their local SQLite activities database to the remote PostgreSQL database. | US-005 | Should Have |
| FR-006 | **Nginx API Gateway**: Dockerized Nginx reverse proxy must route requests to `/api/v1/` to the backend server and handle rate-limiting. | US-005 | Should Have |

---

## 6. Non-Functional Requirements

| Category | Requirement | Metric |
|----------|-------------|--------|
| **Performance** | Local activity save time | < 500ms |
| **Performance** | Render static infographic | < 2 seconds (p90) |
| **Performance** | Render 5s MP4 animation locally | < 5 seconds on mid-range devices |
| **Availability** | Sync API availability (Backend) | 99.5% uptime |
| **Security** | Secure local storage | GPS coordinates encrypted in local SQLite |
| **A11y** | WCAG 2.1 AA compliant UI | Font sizes adjustable, high contrast pastel colors, interactive elements > 44x44 dp |

---

## 7. User Flows & Wireframes

### Primary Flow (Happy Path: Track, Export & Share)

```mermaid
flowchart TD
    A([Buka Aplikasi PacePals]) --> B[Halaman Utama: Peta & Mulai]
    B --> C[Tekan 'Mulai Aktivitas']
    C --> D[Merekam Rute GPS secara Lokal]
    D --> E[Tekan 'Selesai Aktivitas']
    E --> F[Halaman Detail Rute & Statistik]
    F --> G{Pilih Mode Ekspor}
    G -- Static Canvas --> H[Pilih Foto Galeri & Edit Overlay]
    G -- Video Trace --> I[Render Video Animasi 5 Detik]
    H --> J[Simpan ke Galeri / Bagikan ke Instagram Stories]
    I --> K[Simpan ke Galeri / Bagikan ke TikTok]
    J --> L([Selesai 🎉])
    K --> L
```

### Sync Flow (Optional Backup)

```mermaid
flowchart TD
    A[Buka Pengaturan] --> B[Tekan 'Hubungkan Akun']
    B --> C[Masukkan Email & Password]
    C --> D[Kirim ke Backend via Nginx Proxy]
    D --> E{Verifikasi Sukses?}
    E -- Ya --> F[Unggah SQLite Data Baru ke PostgreSQL]
    E -- Tidak --> G[Tampilkan Pesan Error]
    F --> H([Akun Sinkron Terhubung])
```

---

## 8. Scope

**v1 — In Scope**:
- Offline-first tracking (GPS, pace, distance, calories).
- Local SQLite database storage in mobile.
- Custom aesthetic styling options (pastel/monochrome overlays).
- Static canvas export with gallery background.
- Local 5-second video trace animation rendering (Expo/React Native Skia).
- Backend (Node.js/TypeScript + Prisma ORM + PostgreSQL).
- Docker deployment (Compose file with backend, postgres, and nginx services).

**v1 — Explicitly Out of Scope**:
- Live tracking/sharing with friends in real-time.
- Audio cues (speech coach reading speed).
- Web version of the tracker app (mobile-only).

---

## 9. Assumptions & Constraints

**Assumptions**:
- Users have basic GPS hardware enabled on their smartphones.
- Mobile OS permission policies permit background location tracking (critical for background recording).

**Open Questions**:
- Are there native OS limitations on video compilation inside React Native without calling external native packages?
  * *Resolution: React Native Skia can render frame sequences to canvas which can be compiled to MP4 locally using lightweight packages or offloaded to backend as a fallback.*

---

## 10. Epic & Ballpark Estimation

### Milestone 1: Mobile App Core Tracker & Local Database (Est. 30-48h)
- Confidence Level: High
- Dependencies: None

| Task ID | Component & Description | Est. Hours | Priority |
|---------|-------------------------|------------|----------|
| T-001   | Setup Expo project & absolute styling structure (Pastel/Monochrome) | 6h - 8h | Must Have |
| T-002   | Integrate native GPS tracking (Expo Location) and background tracking task | 10h - 16h | Must Have |
| T-003   | Setup local SQLite database schema & repository layer for activities | 6h - 10h | Must Have |
| T-004   | Halaman Utama & Detail Rute UI | 8h - 14h | Must Have |

### Milestone 2: Dynamic Map Caching & Export Canvas (Est. 26-44h)
- Confidence Level: Medium
- Dependencies: Milestone 1

| Task ID | Component & Description | Est. Hours | Priority |
|---------|-------------------------|------------|----------|
| T-005   | Setup Mapbox GL / Google Maps React Native with offline region cache | 8h - 12h | Must Have |
| T-006   | Static Story Canvas Overlay rendering generator (Selfie + Route + Watermark) | 8h - 14h | Must Have |
| T-007   | Animated Video Trace Renderer (React Native Skia drawing 5-sec animation) | 10h - 18h | Must Have |

### Milestone 3: Dockerized Backend & Cloud Sync (Est. 24-40h)
- Confidence Level: High
- Dependencies: Database & API structure

| Task ID | Component & Description | Est. Hours | Priority |
|---------|-------------------------|------------|----------|
| T-008   | Setup Node.js backend container & PostgreSQL database schema | 8h - 12h | Should Have |
| T-009   | Setup Nginx proxy configuration & Docker-compose topology | 6h - 10h | Should Have |
| T-010   | API endpoints for user auth & activity sync | 10h - 18h | Should Have |

---

## 11. Change Log

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-07-10 | PM | Initial PRD baseline with React Native, Node.js backend, PostgreSQL, and Nginx reverse proxy. |

---

## Exit Criterion

**Sign-off Checklist**:
- [x] All functional requirements are testable and unambiguous
- [x] Feasibility checked (React Native Skia capability for local render, GPS background task)
- [x] Monorepo architecture and container topology defined
