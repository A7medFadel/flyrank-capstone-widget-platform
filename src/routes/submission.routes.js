const express = require("express");

const {
  createSubmission,
} = require("../controllers/submission.controller");
const {
  submissionIpRateLimit,
  submissionWidgetRateLimit,
} = require("../middleware/rateLimit.middleware");
const router = express.Router();

// CORS preflight
router.options("/", (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  res.sendStatus(204);
});

router.post(
  "/",
  submissionIpRateLimit,
  submissionWidgetRateLimit,
  createSubmission
);

module.exports = router;