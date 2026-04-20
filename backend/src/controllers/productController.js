const productService = require("../services/productService");
const { HttpError } = require("../services/httpError");

function sendError(res, err, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  return next(err);
}

async function list(req, res, next) {
  try {
    const products = productService.listProducts();
    res.json(products);
  } catch (err) {
    sendError(res, err, next);
  }
}

async function getById(req, res, next) {
  try {
    const product = productService.getProductById(req.params.id);
    res.json(product);
  } catch (err) {
    sendError(res, err, next);
  }
}

async function create(req, res, next) {
  try {
    const product = productService.createNewProduct(req.body || {});
    res.status(201).json(product);
  } catch (err) {
    sendError(res, err, next);
  }
}

async function update(req, res, next) {
  try {
    const product = productService.updateProduct(req.params.id, req.body || {});
    res.json(product);
  } catch (err) {
    sendError(res, err, next);
  }
}

async function remove(req, res, next) {
  try {
    const removed = productService.deleteProduct(req.params.id);
    res.json({ ok: true, removed });
  } catch (err) {
    sendError(res, err, next);
  }
}

module.exports = { list, getById, create, update, remove };

