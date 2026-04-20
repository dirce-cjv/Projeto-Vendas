const { db } = require("../models/db");
const { createProduct, sanitizeString, toMoneyNumber, toInt } = require("../models/productModel");
const { newId } = require("./idService");
const { HttpError } = require("./httpError");

function listProducts() {
  return db.products.slice().sort((a, b) => a.name.localeCompare(b.name));
}

function getProductById(id) {
  const pid = sanitizeString(id);
  const product = db.products.find((p) => p.id === pid);
  if (!product) throw new HttpError(404, "Produto não encontrado");
  return product;
}

function createNewProduct({ name, price, stock }) {
  const n = sanitizeString(name);
  const p = toMoneyNumber(price);
  const s = toInt(stock);

  if (!n) throw new HttpError(400, "Nome do produto é obrigatório");
  if (!Number.isFinite(p) || p < 0) throw new HttpError(400, "Preço inválido (use número >= 0)");
  if (!Number.isInteger(s) || s < 0) throw new HttpError(400, "Estoque inválido (use inteiro >= 0)");

  const now = new Date().toISOString();
  const product = createProduct({
    id: newId("prod"),
    name: n,
    price: p,
    stock: s,
    createdAt: now,
    updatedAt: now
  });

  db.products.push(product);
  return product;
}

function updateProduct(id, { name, price, stock }) {
  const product = getProductById(id);

  const patch = {};
  if (name !== undefined) {
    const n = sanitizeString(name);
    if (!n) throw new HttpError(400, "Nome inválido");
    patch.name = n;
  }
  if (price !== undefined) {
    const p = toMoneyNumber(price);
    if (!Number.isFinite(p) || p < 0) throw new HttpError(400, "Preço inválido (use número >= 0)");
    patch.price = p;
  }
  if (stock !== undefined) {
    const s = toInt(stock);
    if (!Number.isInteger(s) || s < 0) throw new HttpError(400, "Estoque inválido (use inteiro >= 0)");
    patch.stock = s;
  }

  const updated = { ...product, ...patch, updatedAt: new Date().toISOString() };
  const idx = db.products.findIndex((p) => p.id === product.id);
  db.products[idx] = updated;
  return updated;
}

function deleteProduct(id) {
  const pid = sanitizeString(id);
  const idx = db.products.findIndex((p) => p.id === pid);
  if (idx === -1) throw new HttpError(404, "Produto não encontrado");
  const [removed] = db.products.splice(idx, 1);
  return removed;
}

function decrementStockOrThrow(productId, qty) {
  const product = getProductById(productId);
  const q = toInt(qty);
  if (!Number.isInteger(q) || q <= 0) throw new HttpError(400, "Quantidade inválida (use inteiro > 0)");
  if (product.stock < q) throw new HttpError(400, "Estoque insuficiente", { productId: product.id, stock: product.stock });

  const updated = { ...product, stock: product.stock - q, updatedAt: new Date().toISOString() };
  const idx = db.products.findIndex((p) => p.id === product.id);
  db.products[idx] = updated;
  return updated;
}

module.exports = {
  listProducts,
  getProductById,
  createNewProduct,
  updateProduct,
  deleteProduct,
  decrementStockOrThrow
};

