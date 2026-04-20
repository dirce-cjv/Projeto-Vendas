const express = require("express");
const salesController = require("../controllers/salesController");

const router = express.Router();

// REST: /api/sales
router.get("/", salesController.list);
router.post("/", salesController.create);

module.exports = router;

