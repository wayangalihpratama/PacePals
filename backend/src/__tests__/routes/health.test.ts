import request from "supertest";
import { createApp } from "../../app";

const app = createApp();

describe("GET /api/v1/health", () => {
  it("returns status ok with service name and timestamp", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("pacepals-backend");
    expect(res.body.timestamp).toBeDefined();
  });
});

describe("GET /", () => {
  it("returns API gateway welcome message", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/PacePals/);
    expect(res.body.version).toBeDefined();
  });
});
