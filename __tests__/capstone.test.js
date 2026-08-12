const request = require("supertest");

const BASE_URL = "http://localhost:3000";

describe("FlyRank Capstone Acceptance Tests", () => {
  let token;
  let publicId;

  const email = `test_${Date.now()}@example.com`;
  const password = "Test123456!";

  beforeAll(async () => {
    // =========================================================
    // REGISTER TEST USER
    // =========================================================

    const registerResponse = await request(BASE_URL)
      .post("/auth/register")
      .send({
        name: "Automated Test User",
        email,
        password,
      });

    if (
      registerResponse.statusCode !== 201 &&
      registerResponse.statusCode !== 409
    ) {
      throw new Error(
        `Registration failed: ${registerResponse.statusCode} ${JSON.stringify(
          registerResponse.body
        )}`
      );
    }

    // =========================================================
    // LOGIN
    // =========================================================

    const loginResponse = await request(BASE_URL)
      .post("/auth/login")
      .send({
        email,
        password,
      });

    if (loginResponse.statusCode !== 200) {
      throw new Error(
        `Login failed during tests: ${loginResponse.statusCode} ${JSON.stringify(
          loginResponse.body
        )}`
      );
    }

    // Your controller returns:
    // {
    //   message: "Login successful",
    //   data: {
    //      token: "..."
    //   }
    // }

    token =
      loginResponse.body?.data?.token ||
      loginResponse.body?.token;

    if (!token) {
      throw new Error(
        `JWT token was not found in login response: ${JSON.stringify(
          loginResponse.body
        )}`
      );
    }

    // =========================================================
    // CREATE TEST WIDGET
    // =========================================================

    const widgetResponse = await request(BASE_URL)
      .post("/widgets")
      .set("Authorization", `Bearer ${token}`)
      .send({
        type: "contact",
        title: "Automated Test Widget",
        description: "Widget created by Jest",

        formFields: [
          {
            name: "name",
            type: "text",
            required: true,
          },
          {
            name: "email",
            type: "email",
            required: true,
          },
        ],

        buttonText: "Submit",
      });

    if (
      widgetResponse.statusCode !== 200 &&
      widgetResponse.statusCode !== 201
    ) {
      throw new Error(
        `Widget creation failed: ${widgetResponse.statusCode} ${JSON.stringify(
          widgetResponse.body
        )}`
      );
    }

    publicId =
      widgetResponse.body?.data?.publicId ||
      widgetResponse.body?.publicId;

    if (!publicId) {
      throw new Error(
        `Could not find publicId in widget creation response: ${JSON.stringify(
          widgetResponse.body
        )}`
      );
    }
  });

  // =========================================================
  // 1. CORS PREFLIGHT
  // =========================================================

  test("CORS: OPTIONS /submissions should work", async () => {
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
  });

  // =========================================================
  // 2. INVALID PAYLOAD
  // =========================================================

  test("Validation: invalid submission should return 4xx", async () => {
    const response = await request(BASE_URL)
      .post("/submissions")
      .set("Origin", "http://localhost:5500")
      .send({
        publicId,
        data: {},
      });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.statusCode).toBeLessThan(500);
  });

  // =========================================================
  // 3. OVERSIZED PAYLOAD
  // =========================================================

  test("Validation: oversized payload should return 4xx", async () => {
    const hugeString = "A".repeat(2 * 1024 * 1024);

    const response = await request(BASE_URL)
      .post("/submissions")
      .set("Origin", "http://localhost:5500")
      .send({
        publicId,
        data: {
          name: hugeString,
          email: "test@example.com",
        },
      });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.statusCode).toBeLessThan(500);
  });

  // =========================================================
  // 4. HONEYPOT
  // =========================================================

  test("Spam protection: honeypot should reject spam", async () => {
    const response = await request(BASE_URL)
      .post("/submissions")
      .set("Origin", "http://localhost:5500")
      .send({
        publicId,
        data: {
          name: "Bot",
          email: "bot@example.com",
          _hp: "spam-bot-value",
        },
      });

    expect(response.statusCode).toBeGreaterThanOrEqual(400);
    expect(response.statusCode).toBeLessThan(500);
  });

  // =========================================================
  // 5. VALID SUBMISSION
  // =========================================================

  test("Submission: valid submission should succeed", async () => {
    const response = await request(BASE_URL)
      .post("/submissions")
      .set("Origin", "http://localhost:5500")
      .send({
        publicId,
        data: {
          name: "Automated Test",
          email: `test_${Date.now()}@example.com`,
        },
      });

    expect([200, 201]).toContain(response.statusCode);
  });

  // =========================================================
  // 6. PUBLIC WIDGET CONFIG
  // =========================================================

  test("Widget delivery: public config should work without JWT", async () => {
    const response = await request(BASE_URL)
      .get(`/widgets/${publicId}/config`)
      .set("Origin", "http://localhost:5500");

    expect(response.statusCode).toBe(200);

    expect(response.body).toHaveProperty("data");

    expect(
      response.body.data.title
    ).toBe("Automated Test Widget");
  });

  // =========================================================
  // 7. CACHE HEADERS
  // =========================================================

  test("Widget delivery: config should provide cache headers", async () => {
    const response = await request(BASE_URL)
      .get(`/widgets/${publicId}/config`);

    expect(response.statusCode).toBe(200);

    expect(
      response.headers["cache-control"]
    ).toBeDefined();
  });

  // =========================================================
  // 8. VERSIONED WIDGET SCRIPT
  // =========================================================

  test("Widget delivery: widget script should be available", async () => {
    const response = await request(BASE_URL)
      .get("/widget/widget.v1.js");

    expect(response.statusCode).toBe(200);

    expect(
      response.headers["content-type"]
    ).toContain("javascript");

    expect(response.text).toContain(
      "currentScript"
    );
  });

  // =========================================================
  // 9. PROTECTED DASHBOARD
  // =========================================================

  test("Authentication: dashboard should require JWT", async () => {
    const response = await request(BASE_URL)
      .get("/dashboard/submissions");

    expect(response.statusCode).toBe(401);
  });

  // =========================================================
  // 10. AUTHENTICATED DASHBOARD
  // =========================================================

  test("Dashboard: authenticated user should access submissions", async () => {
    const response = await request(BASE_URL)
      .get("/dashboard/submissions")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
  });

  // =========================================================
  // 11. ANALYTICS
  // =========================================================

  test("Dashboard: analytics endpoint should work", async () => {
    const response = await request(BASE_URL)
      .get("/dashboard/stats")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
  });

  // =========================================================
  // 12. RATE LIMITING
  // =========================================================

  test(
    "Abuse protection: repeated submissions should eventually hit rate limit",
    async () => {
      let received429 = false;

      for (let i = 0; i < 30; i++) {
        const response = await request(BASE_URL)
          .post("/submissions")
          .set("Origin", "http://localhost:5500")
          .send({
            publicId,
            data: {
              name: `Rate Test ${i}`,
              email: `rate${i}@example.com`,
            },
          });

        if (response.statusCode === 429) {
          received429 = true;
          break;
        }
      }

      expect(received429).toBe(true);
    }
  );
});