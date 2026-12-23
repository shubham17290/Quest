const mongoose = require("mongoose");

/**
 * Validate that required fields are present and not empty/whitespace-only strings.
 * source: req.body or req.query object
 * required: array of field names that must be present and non-empty
 * returns: (status, json) tuple or null if valid
 */
function validateRequiredFields(source, required) {
  if (!source || typeof source !== "object") {
    return [400, { success: false, message: "Invalid request body" }];
  }
  const missing = required.filter(
    (field) => source[field] === undefined || source[field] === null || (typeof source[field] === "string" && source[field].trim() === "")
  );
  if (missing.length > 0) {
    return [400, { success: false, message: `Missing required fields: ${missing.join(", ")}` }];
  }
  return null;
}

/**
 * Validate that string fields are not excessively long.
 * source: req.body or req.query object
 * maxLengths: object mapping fieldName -> max characters
 * returns: (status, json) tuple or null if valid
 */
function validateStringLengths(source, maxLengths) {
  if (!source || typeof source !== "object") {
    return [400, { success: false, message: "Invalid request body" }];
  }
  const errors = [];
  for (const [field, maxLen] of Object.entries(maxLengths)) {
    if (source[field] !== undefined && typeof source[field] === "string" && source[field].length > maxLen) {
      errors.push(`Field "${field}" exceeds maximum length of ${maxLen} characters`);
    }
  }
  if (errors.length > 0) {
    return [400, { success: false, message: errors.join("; " ) }];
  }
  return null;
}

/**
 * Validate that a field value is a valid MongoDB ObjectId string.
 * source: req.params or req.body field name
 * fieldName: name of the field to check
 * returns: (status, json) tuple or null if valid
 */
function validateObjectIdField(source, fieldName) {
  if (source && source[fieldName] && !mongoose.Types.ObjectId.isValid(String(source[fieldName]))) {
    return [400, { success: false, message: `Invalid ${fieldName}` }];
  }
  return null;
}

/**
 * Validate numeric fields are within specified bounds.
 * source: req.body or req.query object
 * bounds: object mapping fieldName -> { min?, max? }
 * returns: (status, json) tuple or null if valid
 */
function validateNumericBounds(source, bounds) {
  if (!source || typeof source !== "object") {
    return [400, { success: false, message: "Invalid request body" }];
  }
  const errors = [];
  for (const [field, { min, max }] of Object.entries(bounds)) {
    if (source[field] !== undefined && typeof source[field] === "number") {
      if (typeof min !== "undefined" && source[field] < min) {
        errors.push(`Field "${field}" must be at least ${min}`);
      }
      if (typeof max !== "undefined" && source[field] > max) {
        errors.push(`Field "${field}" must be at most ${max}`);
      }
    }
  }
  if (errors.length > 0) {
    return [400, { success: false, message: errors.join("; " ) }];
  }
  return null;
}

/**
 * Validate that enum fields have allowed values.
 * source: req.body or req.query object
 * allowed: object mapping fieldName -> array of allowed values
 * returns: (status, json) tuple or null if valid
 */
function validateEnumValues(source, allowed) {
  if (!source || typeof source !== "object") {
    return [400, { success: false, message: "Invalid request body" }];
  }
  const errors = [];
  for (const [field, validValues] of Object.entries(allowed)) {
    if (source[field] !== undefined && !validValues.includes(source[field])) {
      errors.push(`Field "${field}" has invalid value "${source[field]}"; must be one of: ${validValues.join(", ")}`);
    }
  }
  if (errors.length > 0) {
    return [400, { success: false, message: errors.join("; " ) }];
  }
  return null;
}

module.exports = {
  validateRequiredFields,
  validateStringLengths,
  validateObjectIdField,
  validateNumericBounds,
  validateEnumValues,
};