import request from "supertest";
import bcrypt from "bcryptjs";
import { createApp } from "../../app";

// Mock the Prisma singleton so tests never hit a real database
jest.mock("../../db/prisma", () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import prisma from "../../db/prisma";
const mockUser = prisma.user as jest.Mocked<typeof prisma.user>;

const app = createApp();

describe("POST /api/v1/auth/register", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 400 when email or password is missing", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ email: "only@email.com" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 409 when email is already registered", async () => {
    mockUser.findUnique.mockResolvedValueOnce({
      id: "u1",
      email: "exists@test.com",
      passwordHash: "h",
      createdAt: new Date(),
    });

    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ email: "exists@test.com", password: "pass" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("EMAIL_TAKEN");
  });

  it("returns 201 and success message with token on valid registration", async () => {
    mockUser.findUnique.mockResolvedValueOnce(null);
    mockUser.create.mockResolvedValueOnce({
      id: "u2",
      email: "new@test.com",
      passwordHash: "h",
      createdAt: new Date(),
    });

    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ email: "new@test.com", password: "securepass" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe("string");
  });
});

describe("POST /api/v1/auth/login", () => {
  beforeEach(() => jest.clearAllMocks());

  it("returns 400 when body is incomplete", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "x@x.com" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 401 when user does not exist", async () => {
    mockUser.findUnique.mockResolvedValueOnce(null);

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "unknown@test.com", password: "pw" });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_CREDENTIALS");
  });

  it("returns 401 when password is wrong", async () => {
    const hash = await bcrypt.hash("correct", 1);
    mockUser.findUnique.mockResolvedValueOnce({
      id: "u1",
      email: "user@test.com",
      passwordHash: hash,
      createdAt: new Date(),
    });

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "user@test.com", password: "wrong" });

    expect(res.status).toBe(401);
  });

  it("returns 200 and a JWT token on valid credentials", async () => {
    const hash = await bcrypt.hash("correctpass", 1);
    mockUser.findUnique.mockResolvedValueOnce({
      id: "u1",
      email: "user@test.com",
      passwordHash: hash,
      createdAt: new Date(),
    });

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "user@test.com", password: "correctpass" });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe("string");
  });
});
