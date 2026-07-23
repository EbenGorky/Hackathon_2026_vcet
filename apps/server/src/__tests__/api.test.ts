import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Health", () => {
  it("GET /health returns ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("Auth", () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "Test1234!";
  let accessToken: string;
  let refreshToken: string;

  it("POST /api/auth/register creates a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: testEmail, password: testPassword, role: "STUDENT" });

    expect(res.status).toBe(201);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.user.role).toBe("STUDENT");
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });

  it("POST /api/auth/register rejects duplicate email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User 2", email: testEmail, password: testPassword, role: "STUDENT" });

    expect(res.status).toBe(409);
  });

  it("POST /api/auth/login succeeds with valid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testEmail, password: testPassword });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();

    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
  });

  it("POST /api/auth/login fails with wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testEmail, password: "wrongpassword" });

    expect(res.status).toBe(401);
  });

  it("POST /api/auth/refresh returns new tokens", async () => {
    const res = await request(app)
      .post("/api/auth/refresh")
      .send({ refreshToken });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
  });
});

describe("Files (authenticated)", () => {
  let studentToken: string;

  beforeAll(async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "student1@usap.com", password: "student123" });

    studentToken = res.body.accessToken;
  });

  it("GET /api/files returns array when authenticated", async () => {
    const res = await request(app)
      .get("/api/files")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("GET /api/files returns 401 without token", async () => {
    const res = await request(app).get("/api/files");
    expect(res.status).toBe(401);
  });
});

describe("Classes (authenticated)", () => {
  let teacherToken: string;

  beforeAll(async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "teacher@usap.com", password: "teacher123" });

    teacherToken = res.body.accessToken;
  });

  it("GET /api/classes returns array", async () => {
    const res = await request(app)
      .get("/api/classes")
      .set("Authorization", `Bearer ${teacherToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("POST /api/classes creates a class (teacher)", async () => {
    const res = await request(app)
      .post("/api/classes")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({ name: "Test Class", subject: "Testing" });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Test Class");
    expect(res.body.joinCode).toBeDefined();
    expect(res.body.joinCode.length).toBe(6);
  });
});
