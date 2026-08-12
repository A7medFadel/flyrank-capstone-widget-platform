function validateSubmission(data, formFields) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "data must be an object";
  }
if (data._hp) {
  return "Spam detected";
}
  if (!Array.isArray(formFields)) {
    return "Invalid widget form configuration";
  }

  // Don't allow fields that aren't defined by the widget
  const allowedFields = new Set(
  formFields.map((field) => field.name)
);

allowedFields.add("_hp");

  for (const key of Object.keys(data)) {
    if (!allowedFields.has(key)) {
      return `Unknown field: ${key}`;
    }
  }

  for (const field of formFields) {
    const value = data[field.name];

    // Required field
    if (
      field.required &&
      (value === undefined ||
        value === null ||
        String(value).trim() === "")
    ) {
      return `${field.name} is required`;
    }

    // Skip optional empty fields
    if (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    ) {
      continue;
    }

    // Email validation
    if (field.type === "email") {
      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(String(value))) {
        return `${field.name} must be a valid email`;
      }
    }

    // Basic length protection
    if (String(value).length > 1000) {
      return `${field.name} is too long`;
    }
  }

  return null;
}

module.exports = {
  validateSubmission,
};