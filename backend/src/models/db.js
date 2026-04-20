/**
 * "Banco" em memória (substituível por DB real).
 * Mantido isolado para facilitar migração para Mongo/Postgres/etc.
 */

const db = {
  products: [],
  sales: []
};

module.exports = { db };

