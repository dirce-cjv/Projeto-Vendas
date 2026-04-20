const crypto = require("crypto");

function newId(prefix) {
  const p = typeof prefix === "string" && prefix.trim() ? `${prefix.trim()}_` : "";
  if (typeof crypto.randomUUID === "function") {
    return `${p}${crypto.randomUUID()}`;
  }
  // Fallback simples (Node antigo)
  return `${p}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

module.exports = { newId };

