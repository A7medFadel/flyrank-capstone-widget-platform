const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");
const fs = require("fs");
const express = require("express");
const widgetRoutes = require("./routes/widget.routes");
const authRoutes = require("./routes/auth.routes");
const submissionRoutes = require("./routes/submission.routes");
const dashboardRoutes =
  require("./routes/dashboard.routes");
const app = express();
const path = require("path");
const swaggerDocument = YAML.parse(
  fs.readFileSync(
    path.join(__dirname, "../swagger.yaml"),
    "utf8"
  )
);
app.use(
  "/widget",
  express.static(
    path.join(__dirname, "../public")
  )
);
app.use(express.json({ limit: "10kb" }));
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
  });
});
app.use(
  "/submissions",
  submissionRoutes
);
app.use(
  "/dashboard",
  dashboardRoutes
);
app.use("/auth", authRoutes);
app.use("/widgets", widgetRoutes);
app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: "Payload too large",
    });
  }

  if (err instanceof SyntaxError) {
    return res.status(400).json({
      error: "Invalid JSON",
    });
  }

  console.error(err);

  res.status(500).json({
    error: "Internal server error",
  });
});
module.exports = app;