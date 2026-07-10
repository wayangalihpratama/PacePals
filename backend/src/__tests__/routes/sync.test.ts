import request from "supertest";
import jwt from "jsonwebtoken";
import { createApp } from "../../app";
import { config } from "../../config";

// Mock Prisma to avoid hitting a real DB
jest.mock("../../db/prisma", () => ({
  __esModule: true,
  default: {
    $transaction: jest.fn(),
    activity: {
      upsert: jest.fn(),
    },
  },
}));

import prisma from "../../db/prisma";
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

const app = createApp();

/** Helper: generate a real JWT for a test userId */
function makeToken(userId = "user-abc") {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: "1h" });
}

const sampleActivity = {
  id: "act-001",
  type: "RUN",
  distance: 5000,
  duration: 1500,
  avgPace: 300,
  calories: 400,
  startedAt: new Date().toISOString(),
  route: [{ latitude: -6.2, longitude: 106.8, timestamp: 1000 }],
};

describe("POST /api/v1/sync", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 401 when no Authorization header is provided", async () => {
    const res = await request(app)
      .post("/api/v1/sync")
      .send({ activities: [] });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns 403 when token is invalid", async () => {
    const res = await request(app)
      .post("/api/v1/sync")
      .set("Authorization", "Bearer bad.token.here")
      .send({ activities: [] });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("returns 400 when activities field is missing", async () => {
    const token = makeToken();
    const res = await request(app)
      .post("/api/v1/sync")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 200 with syncedIds when sync succeeds", async () => {
    const token = makeToken("user-abc");

    // Simulate prisma.$transaction executing the callback with a mock tx
    mockPrisma.$transaction.mockImplementation(async (callback: any) => {
      const tx = { activity: { upsert: jest.fn() } };
      await callback(tx);
    });

    const res = await request(app)
      .post("/api/v1/sync")
      .set("Authorization", `Bearer ${token}`)
      .send({ activities: [sampleActivity] });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.syncedIds).toContain("act-001");
  });

  it("returns 500 when transaction throws", async () => {
    const token = makeToken();
    mockPrisma.$transaction.mockRejectedValueOnce(new Error("DB failure"));

    const res = await request(app)
      .post("/api/v1/sync")
      .set("Authorization", `Bearer ${token}`)
      .send({ activities: [sampleActivity] });

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe("SYNC_ERROR");
  });
});
