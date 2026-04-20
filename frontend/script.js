const API_BASE = "http://localhost:3000";

const els = {
  apiStatus: document.getElementById("apiStatus"),
  btnRefresh: document.getElementById("btnRefresh"),

  productForm: document.getElementById("productForm"),
  btnClearProductForm: document.getElementById("btnClearProductForm"),
  productName: document.getElementById("productName"),
  productPrice: document.getElementById("productPrice"),
  productStock: document.getElementById("productStock"),
  productSearch: document.getElementById("productSearch"),
  productsTbody: document.getElementById("productsTbody"),

  saleItemForm: document.getElementById("saleItemForm"),
  saleProduct: document.getElementById("saleProduct"),
  saleQty: document.getElementById("saleQty"),
  saleProductHint: document.getElementById("saleProductHint"),
  btnClearCart: document.getElementById("btnClearCart"),
  btnCheckout: document.getElementById("btnCheckout"),
  cartTbody: document.getElementById("cartTbody"),
  cartTotal: document.getElementById("cartTotal"),

  salesTbody: document.getElementById("salesTbody"),
  toast: document.getElementById("toast")
};

let products = [];
let sales = [];
let cart = []; // { productId, quantity }

function formatBRL(value) {
  const n = Number(value);
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString("pt-BR");
  } catch {
    return iso;
  }
}

function toast(title, desc) {
  const item = document.createElement("div");
  item.className = "toast__item";
  item.innerHTML = `
    <p class="toast__title">${escapeHtml(title)}</p>
    <p class="toast__desc">${escapeHtml(desc || "")}</p>
  `.trim();
  els.toast.appendChild(item);
  setTimeout(() => item.remove(), 4200);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function apiFetch(path, options) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const message = isJson ? body?.error || "Erro na API" : "Erro na API";
    const details = isJson ? body?.details : undefined;
    const err = new Error(message);
    err.status = res.status;
    err.details = details;
    throw err;
  }

  return body;
}

async function checkHealth() {
  try {
    await apiFetch("/health");
    els.apiStatus.textContent = "API: online";
    els.apiStatus.style.borderColor = "rgba(55, 214, 122, 0.55)";
    els.apiStatus.style.color = "rgba(255,255,255,0.88)";
  } catch {
    els.apiStatus.textContent = "API: offline";
    els.apiStatus.style.borderColor = "rgba(255, 92, 122, 0.55)";
    els.apiStatus.style.color = "rgba(255,255,255,0.88)";
  }
}

function getProductMap() {
  return new Map(products.map((p) => [p.id, p]));
}

function computeCartTotal() {
  const map = getProductMap();
  const total = cart.reduce((acc, it) => {
    const p = map.get(it.productId);
    const unit = p ? Number(p.price) : 0;
    return acc + unit * it.quantity;
  }, 0);
  return Number(total.toFixed(2));
}

function renderProducts() {
  const q = (els.productSearch.value || "").trim().toLowerCase();
  const filtered = q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;

  els.productsTbody.innerHTML = filtered
    .map((p) => {
      return `
        <tr>
          <td>
            <div><strong>${escapeHtml(p.name)}</strong></div>
            <div class="muted" style="font-size:12px">id: ${escapeHtml(p.id)}</div>
          </td>
          <td class="right">${formatBRL(p.price)}</td>
          <td class="right">${escapeHtml(p.stock)}</td>
          <td class="right">
            <div class="rowActions">
              <button class="btn btn--ghost" data-action="edit" data-id="${escapeHtml(p.id)}">Editar</button>
              <button class="btn btn--danger" data-action="delete" data-id="${escapeHtml(p.id)}">Excluir</button>
            </div>
          </td>
        </tr>
      `.trim();
    })
    .join("");

  // select de produtos para venda
  const options = products
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => {
      const disabled = p.stock <= 0 ? "disabled" : "";
      const label = `${p.name} — ${formatBRL(p.price)} (estoque: ${p.stock})`;
      return `<option value="${escapeHtml(p.id)}" ${disabled}>${escapeHtml(label)}</option>`;
    })
    .join("");

  els.saleProduct.innerHTML = `<option value="">Selecione…</option>${options}`;
  updateSelectedProductHint();
}

function renderCart() {
  const map = getProductMap();
  const rows = cart.map((it) => {
    const p = map.get(it.productId);
    const name = p ? p.name : "Produto removido";
    const unit = p ? Number(p.price) : 0;
    const subtotal = Number((unit * it.quantity).toFixed(2));
    return `
      <tr>
        <td>${escapeHtml(name)}</td>
        <td class="right">${formatBRL(unit)}</td>
        <td class="right">${escapeHtml(it.quantity)}</td>
        <td class="right"><strong>${formatBRL(subtotal)}</strong></td>
        <td class="right">
          <div class="rowActions">
            <button class="btn btn--ghost" data-action="dec" data-id="${escapeHtml(it.productId)}">-</button>
            <button class="btn btn--ghost" data-action="inc" data-id="${escapeHtml(it.productId)}">+</button>
            <button class="btn btn--danger" data-action="remove" data-id="${escapeHtml(it.productId)}">Remover</button>
          </div>
        </td>
      </tr>
    `.trim();
  });

  els.cartTbody.innerHTML = rows.join("");
  const total = computeCartTotal();
  els.cartTotal.textContent = formatBRL(total);
  els.btnCheckout.disabled = cart.length === 0;
}

function renderSales() {
  els.salesTbody.innerHTML = sales
    .map((s) => {
      const itemsText = s.items
        .map((it) => `${it.quantity}× ${it.name} (${formatBRL(it.unitPrice)})`)
        .join(", ");
      return `
        <tr>
          <td>${escapeHtml(formatDateTime(s.createdAt))}</td>
          <td>${escapeHtml(itemsText)}</td>
          <td class="right"><strong>${formatBRL(s.total)}</strong></td>
        </tr>
      `.trim();
    })
    .join("");
}

function updateSelectedProductHint() {
  const id = els.saleProduct.value;
  if (!id) {
    els.saleProductHint.textContent = "";
    return;
  }
  const p = products.find((x) => x.id === id);
  if (!p) {
    els.saleProductHint.textContent = "";
    return;
  }
  els.saleProductHint.textContent = `Preço: ${formatBRL(p.price)} • Estoque: ${p.stock}`;
}

async function loadAll() {
  await checkHealth();
  products = await apiFetch("/api/products");
  sales = await apiFetch("/api/sales");
  renderProducts();
  renderCart();
  renderSales();
}

function clearProductForm() {
  els.productName.value = "";
  els.productPrice.value = "";
  els.productStock.value = "";
  els.productName.focus();
}

function clearCart() {
  cart = [];
  renderCart();
}

async function onCreateProduct(e) {
  e.preventDefault();
  try {
    const payload = {
      name: els.productName.value,
      price: Number(els.productPrice.value),
      stock: Number(els.productStock.value)
    };
    const created = await apiFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    toast("Produto cadastrado", created.name);
    clearProductForm();
    await loadAll();
  } catch (err) {
    toast("Erro ao cadastrar produto", err.message);
  }
}

async function onProductsTableClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");
  if (!id || !action) return;

  if (action === "delete") {
    const p = products.find((x) => x.id === id);
    const ok = confirm(`Excluir o produto "${p?.name || id}"?`);
    if (!ok) return;
    try {
      await apiFetch(`/api/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Produto excluído", p?.name || id);
      // Remove do carrinho se estiver lá
      cart = cart.filter((it) => it.productId !== id);
      await loadAll();
    } catch (err) {
      toast("Erro ao excluir", err.message);
    }
  }

  if (action === "edit") {
    const p = products.find((x) => x.id === id);
    if (!p) return;

    const name = prompt("Nome do produto:", p.name);
    if (name === null) return;

    const priceStr = prompt("Preço (R$):", String(p.price));
    if (priceStr === null) return;

    const stockStr = prompt("Estoque:", String(p.stock));
    if (stockStr === null) return;

    try {
      const updated = await apiFetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: JSON.stringify({
          name,
          price: Number(priceStr),
          stock: Number(stockStr)
        })
      });
      toast("Produto atualizado", updated.name);
      await loadAll();
    } catch (err) {
      toast("Erro ao editar", err.message);
    }
  }
}

function addToCart(productId, quantity) {
  const q = Number(quantity);
  if (!Number.isInteger(q) || q <= 0) throw new Error("Quantidade inválida");
  const p = products.find((x) => x.id === productId);
  if (!p) throw new Error("Produto não encontrado");

  const existing = cart.find((it) => it.productId === productId);
  const currentQty = existing ? existing.quantity : 0;
  const nextQty = currentQty + q;

  if (nextQty > p.stock) {
    throw new Error(`Estoque insuficiente. Estoque atual: ${p.stock}`);
  }

  if (existing) existing.quantity = nextQty;
  else cart.push({ productId, quantity: q });
}

function updateCartQty(productId, delta) {
  const it = cart.find((x) => x.productId === productId);
  if (!it) return;
  const p = products.find((x) => x.id === productId);
  const stock = p ? p.stock : 0;
  const next = it.quantity + delta;
  if (next <= 0) {
    cart = cart.filter((x) => x.productId !== productId);
    return;
  }
  if (next > stock) {
    toast("Estoque insuficiente", `Estoque atual: ${stock}`);
    return;
  }
  it.quantity = next;
}

async function onAddSaleItem(e) {
  e.preventDefault();
  try {
    const productId = els.saleProduct.value;
    const qty = Number(els.saleQty.value);
    if (!productId) throw new Error("Selecione um produto");
    addToCart(productId, qty);
    renderCart();
    toast("Item adicionado", "Carrinho atualizado");
  } catch (err) {
    toast("Não foi possível adicionar", err.message);
  }
}

async function onCartTableClick(e) {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");
  if (!id || !action) return;

  if (action === "remove") cart = cart.filter((it) => it.productId !== id);
  if (action === "inc") updateCartQty(id, +1);
  if (action === "dec") updateCartQty(id, -1);

  renderCart();
}

async function checkout() {
  if (cart.length === 0) return;
  const ok = confirm(`Finalizar venda no valor de ${formatBRL(computeCartTotal())}?`);
  if (!ok) return;

  try {
    const payload = {
      items: cart.map((it) => ({ productId: it.productId, quantity: it.quantity }))
    };
    const sale = await apiFetch("/api/sales", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    toast("Venda registrada", `Total: ${formatBRL(sale.total)}`);
    clearCart();
    await loadAll();
  } catch (err) {
    const extra = err.details ? ` (${JSON.stringify(err.details)})` : "";
    toast("Erro ao finalizar venda", `${err.message}${extra}`);
    await loadAll();
  }
}

function bindEvents() {
  els.btnRefresh.addEventListener("click", loadAll);
  els.productForm.addEventListener("submit", onCreateProduct);
  els.btnClearProductForm.addEventListener("click", clearProductForm);
  els.productSearch.addEventListener("input", renderProducts);
  els.productsTbody.addEventListener("click", onProductsTableClick);

  els.saleProduct.addEventListener("change", updateSelectedProductHint);
  els.saleItemForm.addEventListener("submit", onAddSaleItem);
  els.btnClearCart.addEventListener("click", clearCart);
  els.cartTbody.addEventListener("click", onCartTableClick);
  els.btnCheckout.addEventListener("click", checkout);
}

bindEvents();
loadAll().catch((err) => {
  toast("Falha ao inicializar", err.message);
});

