const db = require("../config/database");

function createWidget({
  tenantId,
  publicId,
  type,
  title,
  description,
  formFields,
  buttonText,
  displayOptions,
}) {
  const result = db
    .prepare(`
      INSERT INTO widgets (
        tenant_id,
        public_id,
        type,
        title,
        description,
        form_fields,
        button_text,
        display_options
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      tenantId,
      publicId,
      type,
      title,
      description || null,
      JSON.stringify(formFields),
      buttonText,
      displayOptions
        ? JSON.stringify(displayOptions)
        : null
    );

  return db
    .prepare(`
      SELECT *
      FROM widgets
      WHERE id = ?
    `)
    .get(result.lastInsertRowid);
}
function findWidgetsByTenant(tenantId) {
  return db
    .prepare(`
      SELECT *
      FROM widgets
      WHERE tenant_id = ?
      ORDER BY created_at DESC
    `)
    .all(tenantId);
}
function findWidgetById(tenantId, id) {
  return db
    .prepare(`
      SELECT *
      FROM widgets
      WHERE id = ? AND tenant_id = ?
    `)
    .get(id, tenantId);
}
function updateWidget(tenantId, id, data) {
  const result = db
    .prepare(`
      UPDATE widgets
      SET
        type = ?,
        title = ?,
        description = ?,
        form_fields = ?,
        button_text = ?,
        display_options = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND tenant_id = ?
    `)
    .run(
      data.type,
      data.title,
      data.description || null,
      JSON.stringify(data.formFields),
      data.buttonText,
      data.displayOptions
        ? JSON.stringify(data.displayOptions)
        : null,
      id,
      tenantId
    );

  return result.changes;
}
function deleteWidget(tenantId, id) {
  return db
    .prepare(`
      DELETE FROM widgets
      WHERE id = ? AND tenant_id = ?
    `)
    .run(id, tenantId).changes;
}
function findWidgetConfigByPublicId(publicId) {
  return db
    .prepare(`
      SELECT
        public_id,
        type,
        title,
        description,
        form_fields,
        button_text,
        display_options
      FROM widgets
      WHERE public_id = ?
    `)
    .get(publicId);
}
module.exports = {
  createWidget,
  findWidgetsByTenant,
  findWidgetById,
  updateWidget,
  deleteWidget,
  findWidgetConfigByPublicId,
};