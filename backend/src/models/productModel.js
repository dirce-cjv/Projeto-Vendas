function sanitizeString(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function toMoneyNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function toInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return NaN;
  return Math.trunc(n);
}

/**
 * Model/DTO de Produto.
 * Mantém o formato consistente para API e para persistência futura.
 */
function createProduct({ id, name, price, stock, createdAt, updatedAt }) {
  return {
    id: sanitizeString(id),
    name: sanitizeString(name),
    price: toMoneyNumber(price),
    stock: toInt(stock),
    createdAt: createdAt || new Date().toISOString(),
    updatedAt: updatedAt || new Date().toISOString()
  };
}

module.exports = { createProduct, sanitizeString, toMoneyNumber, toInt };

