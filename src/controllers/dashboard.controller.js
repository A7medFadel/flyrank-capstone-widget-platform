const dashboardService = require("../services/dashboard.service");

async function getSubmissions(req, res) {
  try {
    const submissions =
      await dashboardService.getSubmissions(
        req.user.tenantId
      );

    return res.json({
      data: submissions,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to get submissions",
    });
  }
}
async function getStats(req, res) {
  try {
    const stats =
      await dashboardService.getStats(
        req.user.tenantId
      );

    return res.json({
      data: stats,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to get dashboard stats",
    });
  }
}
module.exports = {
  getSubmissions,
  getStats
};