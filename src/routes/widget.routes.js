const express = require("express");

const authMiddleware = require("../middleware/auth.middleware");

const {
  createWidget,
  getWidgets,
  getWidgetById,
  updateWidget,
  deleteWidget,
  getWidgetConfig,
} = require("../controllers/widget.controller");

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  createWidget
);

router.get(
  "/",
  authMiddleware,
  getWidgets
);
router.get(
  "/:id",
  authMiddleware,
  getWidgetById
);
router.put(
  "/:id",
  authMiddleware,
  updateWidget
);
router.delete(
  "/:id",
  authMiddleware,
  deleteWidget
);
router.get(
  "/:publicId/config",
  getWidgetConfig
);
module.exports = router;