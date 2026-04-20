const express = require("express");
const cors = require("cors");

const productRoutes = require("./src/routes/productRoutes");
const salesRoutes = require("./src/routes/salesRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "projeto-vendas-backend" });
});

app.use("/api/products", productRoutes);
app.use("/api/sales", salesRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Rota não encontrada", path: req.path });
});

// handler de erro básico
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Erro interno do servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});

