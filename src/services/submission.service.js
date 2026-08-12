const submissionRepository = require("../repositories/submission.repository");
const { enrichIp } = require("./geo.service");
const {
  validateSubmission,
} = require("../validators/submission.validator");
const {
  sendSubmissionWebhook,
} = require("./webhook.service");
async function createSubmission({
  publicId,
  data,
  ipAddress,
}) {
  const widget =
    submissionRepository.findWidgetByPublicId(publicId);

  if (!widget) {
    return {
      error: "Widget not found",
      status: 404,
    };
  }

  let formFields;

  try {
    formFields = JSON.parse(widget.form_fields);
  } catch (error) {
    return {
      error: "Invalid widget form configuration",
      status: 500,
    };
  }

  const validationError =
    validateSubmission(data, formFields);

  if (validationError) {
    return {
      error: validationError,
      status: 400,
    };
  }
const cleanData = { ...data };

delete cleanData._hp;
const geo = await enrichIp(ipAddress);
const submission =
  submissionRepository.createSubmission({
    tenantId: widget.tenant_id,
    widgetId: widget.id,
    data: cleanData,
    ipAddress,
    country: geo.country,
    city: geo.city,
  });
await sendSubmissionWebhook(submission);
  return {
    submission,
  };
}

module.exports = {
  createSubmission,
};