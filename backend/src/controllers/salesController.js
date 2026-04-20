const salesService = require("../services/salesService");
const { HttpError } = require("../services/httpError");

function sendError(res, err, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, details: err.details });
  }
  return next(err);
}

async function list(req, res, next) {
  try {
    const sales = salesService.listSales();
    res.json(sales);
  } catch (err) {
    sendError(res, err, next);
  }
}

async function create(req, res, next) {
  try {
    const sale = salesService.createNewSale(req.body || {});
    res.status(201).json(sale);
  } catch (err) {
    sendError(res, err, next);
  }
}

module.exports = { list, create };

