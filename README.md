# Projeto Vendas (Frontend + Backend)

Sistema de vendas web com:

- Cadastro de produtos
- Registro de vendas
- Cálculo automático do total
- Atualização automática de estoque
- Listagem de vendas

Tecnologias:

- **Frontend**: HTML, CSS, JavaScript (fetch)
- **Backend**: Node.js + Express (API REST JSON)

---

## Estrutura do projeto

```
/backend
  /src
    /routes
    /controllers
    /services
    /models
  package.json
  server.js

/frontend
  index.html
  style.css
  script.js
```

---

## Requisitos

- Node.js (recomendado: versão LTS)
- NPM (vem junto com Node.js)

---

## Como executar (Windows / PowerShell)

### 1) Subir o backend

Abra um terminal e execute:

```bash
cd d:\.00000000000000000000000000_Vendas\Projeto_Vendas\backend
npm install
npm start
```

A API ficará disponível em:

- `http://localhost:3000`
- Health check: `http://localhost:3000/health`

Para parar o backend: **Ctrl + C** no terminal.

### 2) Abrir o frontend

Com o backend rodando, abra o arquivo abaixo no navegador:

- `d:\.00000000000000000000000000_Vendas\Projeto_Vendas\frontend\index.html`

Alternativa recomendada: usar a extensão **Live Server** no VS Code/Cursor para servir o `frontend/`.

> Observação: o frontend está configurado para consumir a API em `http://localhost:3000`.

---

## API (REST + JSON)

Base URL: `http://localhost:3000`

### Health

- `GET /health`

Resposta:

```json
{ "ok": true, "service": "projeto-vendas-backend" }
```

### Produtos

- `GET /api/products` — lista produtos
- `GET /api/products/:id` — busca por id
- `POST /api/products` — cria produto
- `PUT /api/products/:id` — atualiza produto
- `DELETE /api/products/:id` — remove produto

#### Criar produto

`POST /api/products`

Body:

```json
{ "name": "Camiseta", "price": 39.9, "stock": 10 }
```

#### Atualizar produto

`PUT /api/products/:id`

Body (pode ser parcial):

```json
{ "name": "Camiseta Premium", "price": 49.9, "stock": 8 }
```

### Vendas

- `GET /api/sales` — lista vendas
- `POST /api/sales` — registra uma venda

#### Registrar venda

`POST /api/sales`

Body:

```json
{
  "items": [
    { "productId": "prod_xxx", "quantity": 2 },
    { "productId": "prod_yyy", "quantity": 1 }
  ]
}
```

Regras:

- **Total calculado automaticamente**
- **Estoque debitado automaticamente**
- Se não houver estoque suficiente, a API retorna erro **400** com detalhes

---

## Observações técnicas (arquitetura pronta para DB)

- A persistência atual é em memória (arrays), isolada em `backend/src/models/db.js`
- Regras de negócio ficam em `backend/src/services/`
- Rotas HTTP ficam em `backend/src/routes/` e chamam `controllers/`

Isso facilita trocar o “db em memória” por um banco real (SQLite/Postgres/Mongo) sem mudar o frontend.

