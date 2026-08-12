const dashboardRepository = require("../repositories/dashboard.repository");

async function getSubmissions(tenantId) {
  const submissions =
    dashboardRepository.findSubmissionsByTenant(
      tenantId
    );

  return submissions.map((submission) => ({
    id: submission.id,
    widgetId: submission.widget_id,
    publicId: submission.public_id,
    widgetTitle: submission.widget_title,
    data: JSON.parse(submission.data),
    ipAddress: submission.ip_address,
    country: submission.country,
    city: submission.city,
    createdAt: submission.created_at,
  }));
}
async function getStats(tenantId) {
  const total =
    dashboardRepository.getTotalSubmissions(
      tenantId
    );

  const perWidget =
    dashboardRepository.getSubmissionsPerWidget(
      tenantId
    );

  const overTime =
    dashboardRepository.getSubmissionsOverTime(
      tenantId
    );

  const countries =
    dashboardRepository.getCountryBreakdown(
      tenantId
    );

  const cities =
    dashboardRepository.getCityBreakdown(
      tenantId
    );

  return {
    totalSubmissions: total.total,
    perWidget,
    overTime,
    countries,
    cities,
  };
}
module.exports = {
  getSubmissions,
  getStats,
};