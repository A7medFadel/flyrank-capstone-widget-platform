const submissionService = require("../services/submission.service");

async function createSubmission(req, res) {
  res.setHeader(
    "Access-Control-Allow-Origin",
    "*"
  );

  try {
    const { publicId, data } = req.body;

    if (!publicId) {
      return res.status(400).json({
        error: "publicId is required",
      });
    }

    const result =
      await submissionService.createSubmission({
        publicId,
        data,
        ipAddress: req.ip,
      });

    if (result.error) {
      return res.status(result.status).json({
        error: result.error,
      });
    }

    return res.status(201).json({
      message: "Submission created successfully",
      data: {
        id: result.submission.id,
        createdAt: result.submission.created_at,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to create submission",
    });
  }
}

module.exports = {
  createSubmission,
};