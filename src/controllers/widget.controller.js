const { createWidgetSchema } = require("../validators/widget.validator");

const widgetService = require("../services/widget.service");

async function createWidget(req, res) {
  try {
    const data = createWidgetSchema.parse(req.body);

    const widget = await widgetService.createWidget(
      req.user.tenantId,
      data
    );

    res.status(201).json({
      message: "Widget created successfully",
      data: widget,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        error: "Invalid widget data",
        details: error.issues,
      });
    }

    res.status(500).json({
      error: "Failed to create widget",
    });
  }
}
async function getWidgets(req, res) {
  try {
    const widgets = await widgetService.getWidgets(
      req.user.tenantId
    );

    res.json({
      data: widgets,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to get widgets",
    });
  }
}
async function getWidgetById(req, res) {
  try {
    const widget = await widgetService.getWidgetById(
      req.user.tenantId,
      req.params.id
    );

    if (!widget) {
      return res.status(404).json({
        error: "Widget not found",
      });
    }

    res.json({
      data: widget,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to get widget",
    });
  }
}
async function updateWidget(req, res) {
  try {
    const data = createWidgetSchema.parse(req.body);

    const widget = await widgetService.updateWidget(
      req.user.tenantId,
      req.params.id,
      data
    );

    if (!widget) {
      return res.status(404).json({
        error: "Widget not found",
      });
    }

    res.json({
      message: "Widget updated successfully",
      data: widget,
    });
  } catch (error) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        error: "Invalid widget data",
        details: error.issues,
      });
    }

    res.status(500).json({
      error: "Failed to update widget",
    });
  }
}
async function deleteWidget(req, res) {
  try {
    const deleted = await widgetService.deleteWidget(
      req.user.tenantId,
      req.params.id
    );

    if (!deleted) {
      return res.status(404).json({
        error: "Widget not found",
      });
    }

    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({
      error: "Failed to delete widget",
    });
  }
}
async function getWidgetConfig(req, res) {
  try {
    const widget = await widgetService.getWidgetConfig(
      req.params.publicId
    );

    if (!widget) {
      return res.status(404).json({
        error: "Widget not found",
      });
    }

    res.setHeader(
      "Cache-Control",
      "public, max-age=60"
    );

    res.setHeader(
      "Access-Control-Allow-Origin",
      "*"
    );

    res.json({
      data: widget,
    });
  } catch (error) {
    res.status(500).json({
      error: "Failed to get widget config",
    });
  }
}
module.exports = {
  createWidget,
  getWidgets,
  getWidgetById,
  updateWidget,
  deleteWidget,
  getWidgetConfig,
};