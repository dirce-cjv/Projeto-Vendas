const { sanitizeString, toMoneyNumber, toInt } = require("./productModel");

function createSaleItem({ productId, name, unitPrice, quantity, total }) {
  return {
    productId: sanitizeString(productId),
    name: sanitizeString(name),
    unitPrice: toMoneyNumber(unitPrice),
    quantity: toInt(quantity),
    total: toMoneyNumber(total)
  };
}

function createSale({ id, items, total, createdAt }) {
  return {
    id: sanitizeString(id),
    items: Array.isArray(items) ? items : [],
    total: toMoneyNumber(total),
    createdAt: createdAt || new Date().toISOString()
  };
}

module.exports = { createSale, createSaleItem };

