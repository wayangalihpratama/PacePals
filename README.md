# PacePals 🏃‍♂️🚴‍♀️

PacePals is a hybrid local-first sports tracking application (for running and cycling) designed specifically for casual young athletes. It aims to provide 100% free, privacy-preserving, and battery-efficient GPS routing with built-in social media enablers—allowing users to export beautiful custom workout infographics and 5-second animated route traces directly to Instagram Stories and TikTok without forcing them into a new internal social network.

---

## 🌟 Key Features

* **Standalone Core Tracker (Offline-First)**: Records GPS route coordinates, speed, average pace, distance, and calories 100% offline using device hardware.
* **Dynamic Map Caching**: Renders minimal aesthetic routes on cached maps, ensuring map visual functionality works without an active internet connection.
* **The "Story Canvas" Generator**: Overlays workout route shapes and statistics on top of custom selfie/gallery photos, ready to share with one click.
* **5-Second Animated Video Trace**: Generates local MP4 video overlays displaying the route drawing itself from start to finish, perfect for TikTok and Reels backgrounds.
* **Optional Cloud Backup**: Lightweight sync backend to back up activities using secure REST endpoints.

---

## 📁 Repository Structure

This project is set up as a monorepo:

```
├── mobile/             # React Native Expo Mobile App (Client)
├── backend/            # Node.js TypeScript API (Express)
├── docs/               # Architecture, PRD, and LLD specifications
├── nginx.conf          # Nginx API gateway configuration
└── docker-compose.yml  # Docker Compose orchestration configurations
```

---

## 🛠️ Tech Stack

* **Mobile App**: React Native (Expo SDK 54), TypeScript, Expo SQLite (local storage), `@shopify/react-native-skia` (canvas & video rendering).
* **Backend API**: Node.js (Express), TypeScript, Prisma ORM.
* **Database**: PostgreSQL (Cloud/Sync) and SQLite (Local).
* **API Gateway**: Nginx acting as a reverse proxy.
* **DevOps**: Docker & Docker Compose.

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed on your machine:
* [Node.js (v20+)](https://nodejs.org/)
* [Docker Desktop](https://www.docker.com/products/docker-desktop/)

---

### 2. Running the Backend Services (Dockerized)

To start Nginx, the Express API, and the PostgreSQL database:

```bash
docker compose up -d --build
```

#### API Endpoints
* **API Entrypoint / Gateway**: `http://localhost:3000`
* **Health Check**: [http://localhost:3000/api/v1/health](http://localhost:3000/api/v1/health)
* **PostgreSQL Port**: `5432`

---

### 3. Running the Mobile Application

1. **Configure API URL**: Create a `mobile/.env` file with your machine's local IP address so physical devices or emulators can reach the backend server:
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:3000/api/v1
   ```
   *(Note: Using `localhost` will not resolve correctly on physical phones or simulators)*

2. Start the Expo project:
   ```bash
   cd mobile
   npm install
   npm run ios     # to start on iOS Simulator
   # OR
   npm run android # to start on Android Emulator
   # OR
   npx expo start --clear  # to run metro bundler QR code for Expo Go
   ```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
