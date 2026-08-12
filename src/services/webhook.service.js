async function sendSubmissionWebhook(submission) {
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    console.log("WEBHOOK_URL is not configured");
    return;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        event: "submission.created",
        submission,
      }),
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      throw new Error(
        `Webhook failed with status ${response.status}`
      );
    }

    console.log("Webhook sent successfully");
  } catch (error) {
    // IMPORTANT:
    // Webhook failure must NOT break submission.
    console.error(
      "Webhook failed:",
      error.message
    );
  }
}

module.exports = {
  sendSubmissionWebhook,
};