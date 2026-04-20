const { db } = require("../models/db");
const { createSale, createSaleItem } = require("../models/saleModel");
const { sanitizeString, toInt } = require("../models/productModel");
const { newId } = require("./idService");
const { HttpError } = require("./httpError");
const { getProductById, decrementStockOrThrow } = require("./productService");

function listSales() {
  return db.sales
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function createNewSale({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, "A venda deve conter ao menos 1 item");
  }

  const normalized = items.map((it, index) => {
    const productId = sanitizeString(it?.productId);
    const quantity = toInt(it?.quantity);
    if (!productId) throw new HttpError(400, `Item #${index + 1}: productId é obrigatório`);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new HttpError(400, `Item #${index + 1}: quantity deve ser inteiro > 0`);
    }
    return { productId, quantity };
  });

  // Valida estoque de todos antes de debitar (efeito "atômico" em memória)
  for (const it of normalized) {
    const product = getProductById(it.productId);
    if (product.stock < it.quantity) {
      throw new HttpError(400, "Estoque insuficiente", {
        productId: product.id,
        requested: it.quantity,
        stock: product.stock
      });
    }
  }

  const saleItems = normalized.map((it) => {
    const product = getProductById(it.productId);
    const unitPrice = product.price;
    const total = Number((unitPrice * it.quantity).toFixed(2));
    return createSaleItem({
      productId: product.id,
      name: product.name,
      unitPrice,
      quantity: it.quantity,
      total
    });
  });

  // Debita estoque
  for (const it of normalized) {
    decrementStockOrThrow(it.productId, it.quantity);
  }

  const saleTotal = Number(saleItems.reduce((acc, it) => acc + it.total, 0).toFixed(2));
  const sale = createSale({
    id: newId("sale"),
    items: saleItems,
    total: saleTotal,
    createdAt: new Date().toISOString()
  });

  db.sales.push(sale);
  return sale;
}

module.exports = { listSales, createNewSale };

