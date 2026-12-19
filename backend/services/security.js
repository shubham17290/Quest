const mongoose = require("mongoose");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function pickAllowedFields(source, allowedFields) {
  const out = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source || {}, field)) {
      out[field] = source[field];
    }
  }
  return out;
}

function hasMongoOperator(value) {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(hasMongoOperator);
  return Object.keys(value).some((key) => key.startsWith("$") || hasMongoOperator(value[key]));
}

module.exports = { isValidObjectId, pickAllowedFields, hasMongoOperator };
