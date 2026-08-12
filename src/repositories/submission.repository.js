const db = require("../config/database");

function findWidgetByPublicId(publicId) {
  return db
    .prepare(`
      SELECT
        id,
        tenant_id,
        form_fields
      FROM widgets
      WHERE public_id = ?
    `)
    .get(publicId);
}

function createSubmission({
  tenantId,
  widgetId,
  data,
  ipAddress,
  country,
  city,
}) {
  const result = db
    .prepare(`
    INSERT INTO submissions (
      tenant_id,
      widget_id,
      data,
      ip_address,
      country,
      city
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  .run(
    tenantId,
    widgetId,
    JSON.stringify(data),
    ipAddress,
    country,
    city
  );

  return db
    .prepare(`
      SELECT *
      FROM submissions
      WHERE id = ?
    `)
    .get(result.lastInsertRowid);
}

module.exports = {
  findWidgetByPublicId,
  createSubmission,
};