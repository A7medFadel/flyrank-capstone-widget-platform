const request = require("supertest");

const BASE_URL = "http://localhost:3000";

describe("API Health Check", () => {
  test("GET /health should return 200", async () => {
    const response = await request(BASE_URL).get("/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty("status", "ok");
  });
});