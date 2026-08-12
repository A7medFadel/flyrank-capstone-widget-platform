const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");

const {
  getSubmissions,
  getStats,
} = require("../controllers/dashboard.controller");

const router = express.Router();

router.get(
  "/submissions",
  authMiddleware,
  getSubmissions
);
router.get(
  "/stats",
  authMiddleware,
  getStats
);
module.exports = router;