const { enrichIp } = require("../src/services/geo.service");
const {
  sendSubmissionWebhook,
} = require("../src/services/webhook.service");

describe("Geo Enrichment and Webhook", () => {
  const originalFetch = global.fetch;
  const originalWebhookUrl = process.env.WEBHOOK_URL;

  afterEach(() => {
    global.fetch = originalFetch;

    if (originalWebhookUrl === undefined) {
      delete process.env.WEBHOOK_URL;
    } else {
      process.env.WEBHOOK_URL = originalWebhookUrl;
    }

    jest.restoreAllMocks();
  });

  // =========================================================
  // 1. GEO FALLBACK
  // Provider A fails -> Provider B succeeds
  // =========================================================

  test("Geo: Provider B should be used when Provider A fails", async () => {
    global.fetch = jest
      .fn()
      // Provider A
      .mockRejectedValueOnce(
        new Error("Provider A failed")
      )
      // Provider B
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          country_name: "Egypt",
          city: "Cairo",
        }),
      });

    const result = await enrichIp("8.8.8.8");

    expect(global.fetch).toHaveBeenCalledTimes(2);

    expect(result).toEqual({
      country: "Egypt",
      city: "Cairo",
    });
  });

  // =========================================================
  // 2. GEO TOTAL FAILURE
  // Provider A fails -> Provider B fails
  // Submission should continue without geo
  // =========================================================

  test("Geo: when both providers fail, enrichment should return null values", async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(
        new Error("Provider A failed")
      )
      .mockRejectedValueOnce(
        new Error("Provider B failed")
      );

    const result = await enrichIp("8.8.8.8");

    expect(global.fetch).toHaveBeenCalledTimes(2);

    expect(result).toEqual({
      country: null,
      city: null,
    });
  });

  // =========================================================
  // 3. WEBHOOK SUCCESS
  // =========================================================

  test("Webhook: successful webhook should complete normally", async () => {
    process.env.WEBHOOK_URL =
      "https://example.com/webhook";

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
    });

    await expect(
      sendSubmissionWebhook({
        id: 1,
        tenant_id: 1,
        widget_id: 1,
        data: {
          name: "Ahmed",
        },
      })
    ).resolves.not.toThrow();

    expect(global.fetch).toHaveBeenCalledTimes(1);

    expect(global.fetch).toHaveBeenCalledWith(
      "https://example.com/webhook",
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })
    );
  });

  // =========================================================
  // 4. WEBHOOK FAILURE
  // Webhook failure MUST NOT throw
  // =========================================================

  test("Webhook: failure should not throw an error", async () => {
    process.env.WEBHOOK_URL =
      "https://example.com/webhook";

    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(
        new Error("Webhook server is down")
      );

    await expect(
      sendSubmissionWebhook({
        id: 1,
        tenant_id: 1,
        widget_id: 1,
        data: {
          name: "Ahmed",
        },
      })
    ).resolves.not.toThrow();

    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  // =========================================================
  // 5. WEBHOOK HTTP FAILURE
  // =========================================================

  test("Webhook: non-2xx response should not throw", async () => {
    process.env.WEBHOOK_URL =
      "https://example.com/webhook";

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    await expect(
      sendSubmissionWebhook({
        id: 1,
        tenant_id: 1,
        widget_id: 1,
        data: {
          name: "Ahmed",
        },
      })
    ).resolves.not.toThrow();
  });
});