const db = require("../config/database");

function findSubmissionsByTenant(tenantId) {
  return db
    .prepare(`
      SELECT
        s.id,
        s.widget_id,
        w.public_id,
        w.title AS widget_title,
        s.data,
        s.ip_address,
        s.country,
        s.city,
        s.created_at
      FROM submissions s
      JOIN widgets w
        ON w.id = s.widget_id
      WHERE s.tenant_id = ?
      ORDER BY s.created_at DESC
    `)
    .all(tenantId);
}

function getTotalSubmissions(tenantId) {
  return db
    .prepare(`
      SELECT COUNT(*) AS total
      FROM submissions
      WHERE tenant_id = ?
    `)
    .get(tenantId);
}

function getSubmissionsPerWidget(tenantId) {
  return db
    .prepare(`
      SELECT
        w.id AS widget_id,
        w.public_id,
        w.title,
        COUNT(s.id) AS submissions
      FROM widgets w
      LEFT JOIN submissions s
        ON s.widget_id = w.id
        AND s.tenant_id = ?
      WHERE w.tenant_id = ?
      GROUP BY w.id
      ORDER BY submissions DESC
    `)
    .all(tenantId, tenantId);
}

function getSubmissionsOverTime(tenantId) {
  return db
    .prepare(`
      SELECT
        DATE(created_at) AS date,
        COUNT(*) AS submissions
      FROM submissions
      WHERE tenant_id = ?
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `)
    .all(tenantId);
}

function getCountryBreakdown(tenantId) {
  return db
    .prepare(`
      SELECT
        COALESCE(country, 'Unknown') AS country,
        COUNT(*) AS submissions
      FROM submissions
      WHERE tenant_id = ?
      GROUP BY country
      ORDER BY submissions DESC
    `)
    .all(tenantId);
}

function getCityBreakdown(tenantId) {
  return db
    .prepare(`
      SELECT
        COALESCE(city, 'Unknown') AS city,
        COUNT(*) AS submissions
      FROM submissions
      WHERE tenant_id = ?
      GROUP BY city
      ORDER BY submissions DESC
    `)
    .all(tenantId);
}

module.exports = {
  findSubmissionsByTenant,
  getTotalSubmissions,
  getSubmissionsPerWidget,
  getSubmissionsOverTime,
  getCountryBreakdown,
  getCityBreakdown,
};