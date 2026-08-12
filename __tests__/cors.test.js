const request = require("supertest");

const BASE_URL = "http://localhost:3000";

describe("CORS", () => {
  test("OPTIONS /submissions should handle CORS preflight", async () => {
    const response = await request(BASE_URL)
      .options("/submissions")
      .set("Origin", "http://localhost:5500")
      .set("Access-Control-Request-Method", "POST")
      .set(
        "Access-Control-Request-Headers",
        "Content-Type"
      );

    expect([200, 204]).toContain(response.statusCode);

    expect(
      response.headers["access-control-allow-origin"]
    ).toBeDefined();

    expect(
      response.headers["access-control-allow-methods"]
    ).toBeDefined();
  });
});