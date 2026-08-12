const crypto = require("crypto");

const widgetRepository = require("../repositories/widget.repository");

async function createWidget(tenantId, data) {
  const publicId = crypto.randomUUID();

  const widget = widgetRepository.createWidget({
    tenantId,
    publicId,
    type: data.type,
    title: data.title,
    description: data.description,
    formFields: data.formFields,
    buttonText: data.buttonText,
    displayOptions: data.displayOptions,
  });

  return {
    id: widget.id,
    publicId: widget.public_id,
    type: widget.type,
    title: widget.title,
    description: widget.description,
    formFields: JSON.parse(widget.form_fields),
    buttonText: widget.button_text,
    displayOptions: widget.display_options
      ? JSON.parse(widget.display_options)
      : null,
    createdAt: widget.created_at,
  };
}
async function getWidgets(tenantId) {
  const widgets = widgetRepository.findWidgetsByTenant(tenantId);

  return widgets.map((widget) => ({
    id: widget.id,
    publicId: widget.public_id,
    type: widget.type,
    title: widget.title,
    description: widget.description,
    formFields: JSON.parse(widget.form_fields),
    buttonText: widget.button_text,
    displayOptions: widget.display_options
      ? JSON.parse(widget.display_options)
      : null,
    createdAt: widget.created_at,
    updatedAt: widget.updated_at,
  }));
}
async function getWidgetById(tenantId, id) {
  const widget = widgetRepository.findWidgetById(
    tenantId,
    id
  );

  if (!widget) {
    return null;
  }

  return {
    id: widget.id,
    publicId: widget.public_id,
    type: widget.type,
    title: widget.title,
    description: widget.description,
    formFields: JSON.parse(widget.form_fields),
    buttonText: widget.button_text,
    displayOptions: widget.display_options
      ? JSON.parse(widget.display_options)
      : null,
    createdAt: widget.created_at,
    updatedAt: widget.updated_at,
  };
}
async function updateWidget(tenantId, id, data) {
  const changes = widgetRepository.updateWidget(
    tenantId,
    id,
    data
  );

  if (changes === 0) {
    return null;
  }

  return getWidgetById(tenantId, id);
}
async function deleteWidget(tenantId, id) {
  const changes = widgetRepository.deleteWidget(
    tenantId,
    id
  );

  return changes > 0;
}
async function getWidgetConfig(publicId) {
  const widget =
    widgetRepository.findWidgetConfigByPublicId(publicId);

  if (!widget) {
    return null;
  }

  return {
    publicId: widget.public_id,
    type: widget.type,
    title: widget.title,
    description: widget.description,
    formFields: JSON.parse(widget.form_fields),
    buttonText: widget.button_text,
    displayOptions: widget.display_options
      ? JSON.parse(widget.display_options)
      : null,
  };
}
module.exports = {
  createWidget,
  getWidgets,
  getWidgetById,
  updateWidget,
  deleteWidget,
  getWidgetConfig,
};