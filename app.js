const STORAGE_KEYS = {
  PRODUCTS: "winter_inv_products_v1",
  TRANSACTIONS: "winter_inv_transactions_v1"
};

const DEFAULT_PRODUCTS = [
  {
    id: "p-1",
    name: "Fleece Zip Hoodie",
    sku: "WNT-HD-01",
    category: "Winter Wear",
    variant: "Charcoal - L",
    costPrice: 850,
    sellingPrice: 1350,
    stock: 9,
    minStock: 3
  },
  {
    id: "p-2",
    name: "Thermal Inner Set",
    sku: "WNT-TH-02",
    category: "Winter Wear",
    variant: "Black - M",
    costPrice: 550,
    sellingPrice: 950,
    stock: 2,
    minStock: 3
  },
  {
    id: "p-3",
    name: "Heavy Mink Blanket",
    sku: "WNT-BL-03",
    category: "Home Warmers",
    variant: "Double Bed - Wine",
    costPrice: 1600,
    sellingPrice: 2400,
    stock: 6,
    minStock: 2
  },
  {
    id: "p-4",
    name: "Sheer Lip Balm & Cold Cream",
    sku: "WNT-SK-04",
    category: "Skin Care",
    variant: "Pack of 2",
    costPrice: 180,
    sellingPrice: 320,
    stock: 15,
    minStock: 5
  },
  {
    id: "p-5",
    name: "Electric Kettle 1.5L",
    sku: "WNT-KT-05",
    category: "Warm Drinks",
    variant: "Steel / Black",
    costPrice: 950,
    sellingPrice: 1450,
    stock: 4,
    minStock: 2
  }
];

function createSeedTransactions(products) {
  const now = Date.now();
  return [
    {
      id: "t-seed-1",
      productId: products[0].id,
      productName: products[0].name,
      type: "SALE",
      qty: 2,
      unitPrice: products[0].sellingPrice,
      amount: products[0].sellingPrice * 2,
      profit: (products[0].sellingPrice - products[0].costPrice) * 2,
      timestamp: new Date(now - 3600 * 1000 * 5).toISOString()
    },
    {
      id: "t-seed-2",
      productId: products[3].id,
      productName: products[3].name,
      type: "SALE",
      qty: 3,
      unitPrice: products[3].sellingPrice,
      amount: products[3].sellingPrice * 3,
      profit: (products[3].sellingPrice - products[3].costPrice) * 3,
      timestamp: new Date(now - 3600 * 1000 * 2).toISOString()
    }
  ];
}

let state = {
  products: [],
  transactions: []
};

const els = {
  totalRevenue: document.getElementById("totalRevenue"),
  netProfit: document.getElementById("netProfit"),
  topSelling: document.getElementById("topSelling"),
  lowStockCount: document.getElementById("lowStockCount"),
  form: document.getElementById("productForm"),
  formTitle: document.getElementById("formTitle"),
  cancelEditBtn: document.getElementById("cancelEditBtn"),
  editId: document.getElementById("editId"),
  name: document.getElementById("name"),
  sku: document.getElementById("sku"),
  category: document.getElementById("category"),
  variant: document.getElementById("variant"),
  costPrice: document.getElementById("costPrice"),
  sellingPrice: document.getElementById("sellingPrice"),
  stock: document.getElementById("stock"),
  minStock: document.getElementById("minStock"),
  searchInput: document.getElementById("searchInput"),
  categoryFilter: document.getElementById("categoryFilter"),
  lowStockOnly: document.getElementById("lowStockOnly"),
  inventoryList: document.getElementById("inventoryList"),
  historyTypeFilter: document.getElementById("historyTypeFilter"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  historyBody: document.getElementById("historyBody"),
  exportBtn: document.getElementById("exportBtn"),
  resetDemoBtn: document.getElementById("resetDemoBtn")
};

function formatCurrency(num) {
  return "Rs. " + Number(num || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(state.products));
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(state.transactions));
  } catch (err) {
    console.warn("Storage save failed:", err);
  }
}

function loadDemoData() {
  state.products = JSON.parse(JSON.stringify(DEFAULT_PRODUCTS));
  state.transactions = createSeedTransactions(state.products);
  saveState();
}

function clearAllData() {
  state.products = [];
  state.transactions = [];
  saveState();
}

function initState() {
  try {
    const rawProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    const rawTx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);

    if (rawProducts !== null) {
      state.products = JSON.parse(rawProducts) || [];
      state.transactions = rawTx ? JSON.parse(rawTx) || [] : [];
    } else {
      loadDemoData();
    }
  } catch (err) {
    loadDemoData();
  }
}

function resetForm() {
  els.form.reset();
  els.editId.value = "";
  els.minStock.value = "3";
  els.formTitle.textContent = "Add Winter Item";
  els.cancelEditBtn.classList.add("hidden");
}

function startEdit(id) {
  const item = state.products.find((p) => p.id === id);
  if (!item) return;

  els.editId.value = item.id;
  els.name.value = item.name;
  els.sku.value = item.sku;
  els.category.value = item.category;
  els.variant.value = item.variant || "";
  els.costPrice.value = item.costPrice;
  els.sellingPrice.value = item.sellingPrice;
  els.stock.value = item.stock;
  els.minStock.value = item.minStock;
  els.formTitle.textContent = "Edit Winter Item";
  els.cancelEditBtn.classList.remove("hidden");
  els.form.scrollIntoView({ behavior: "smooth" });
}

function deleteProduct(id) {
  state.products = state.products.filter((p) => p.id !== id);
  if (els.editId.value === id) resetForm();
  saveState();
  renderAll();
}

function quickSell(id) {
  const item = state.products.find((p) => p.id === id);
  if (!item || Number(item.stock) <= 0) return;

  item.stock = Number(item.stock) - 1;
  const unitProfit = Number(item.sellingPrice) - Number(item.costPrice);

  state.transactions.unshift({
    id: "t-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    productId: item.id,
    productName: item.name,
    type: "SALE",
    qty: 1,
    unitPrice: Number(item.sellingPrice),
    amount: Number(item.sellingPrice),
    profit: unitProfit,
    timestamp: new Date().toISOString()
  });

  saveState();
  renderAll();
}

function restockItem(id, addQty = 1) {
  const item = state.products.find((p) => p.id === id);
  if (!item) return;

  item.stock = Number(item.stock) + addQty;

  state.transactions.unshift({
    id: "t-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    productId: item.id,
    productName: item.name,
    type: "RESTOCK",
    qty: addQty,
    unitPrice: Number(item.costPrice),
    amount: Number(item.costPrice) * addQty,
    profit: 0,
    timestamp: new Date().toISOString()
  });

  saveState();
  renderAll();
}

function renderDashboard() {
  const sales = state.transactions.filter((t) => t.type === "SALE");
  const totalRevenue = sales.reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const netProfit = sales.reduce((sum, t) => sum + Number(t.profit || 0), 0);

  const soldByProduct = {};
  for (const s of sales) {
    soldByProduct[s.productName] = (soldByProduct[s.productName] || 0) + Number(s.qty || 0);
  }

  let topName = "-";
  let topQty = 0;
  for (const [name, qty] of Object.entries(soldByProduct)) {
    if (qty > topQty) {
      topQty = qty;
      topName = name;
    }
  }

  const lowStockItems = state.products.filter((p) => Number(p.stock) <= Number(p.minStock));

  els.totalRevenue.textContent = formatCurrency(totalRevenue);
  els.netProfit.textContent = formatCurrency(netProfit);
  els.topSelling.textContent = topQty > 0 ? `${topName} (${topQty})` : "-";
  els.lowStockCount.textContent = String(lowStockItems.length);
}

function getStockBadge(item) {
  if (Number(item.stock) <= 0) {
    return `<span class="badge badge-out">Out of Stock</span>`;
  }
  if (Number(item.stock) <= Number(item.minStock)) {
    return `<span class="badge badge-low">Low Stock (${item.stock})</span>`;
  }
  return `<span class="badge badge-ok">In Stock (${item.stock})</span>`;
}

function renderInventory() {
  const query = els.searchInput.value.trim().toLowerCase();
  const cat = els.categoryFilter.value;
  const onlyLow = els.lowStockOnly.checked;

  const filtered = state.products.filter((item) => {
    const matchesCat = cat === "ALL" || item.category === cat;
    const matchesLow = !onlyLow || Number(item.stock) <= Number(item.minStock);
    const haystack = `${item.name} ${item.sku} ${item.variant || ""} ${item.category}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesCat && matchesLow && matchesQuery;
  });

  if (filtered.length === 0) {
    els.inventoryList.innerHTML = `<p class="empty-msg">No matching winter items found.</p>`;
    return;
  }

  els.inventoryList.innerHTML = filtered
    .map((item) => {
      const margin = Number(item.sellingPrice) - Number(item.costPrice);
      return `
        <article class="item-card">
          <div class="item-top">
            <div>
              <div class="item-title">${escapeHtml(item.name)}</div>
              <div class="item-meta">SKU: ${escapeHtml(item.sku)} • ${escapeHtml(item.category)}${item.variant ? " • " + escapeHtml(item.variant) : ""}</div>
            </div>
            ${getStockBadge(item)}
          </div>
          <div class="item-prices">
            <span>Cost: <strong>${formatCurrency(item.costPrice)}</strong></span>
            <span>Sell: <strong>${formatCurrency(item.sellingPrice)}</strong></span>
            <span>Profit/pc: <strong class="type-sale">${formatCurrency(margin)}</strong></span>
          </div>
          <div class="item-actions">
            <button class="btn btn-sell" type="button" onclick="quickSell('${item.id}')" ${Number(item.stock) <= 0 ? "disabled" : ""}>Sell -1</button>
            <button class="btn btn-restock" type="button" onclick="restockItem('${item.id}', 1)">Restock +1</button>
            <button class="btn btn-ghost" type="button" onclick="startEdit('${item.id}')">Edit</button>
            <button class="btn btn-danger-outline" type="button" onclick="deleteProduct('${item.id}')">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderHistory() {
  const typeFilter = els.historyTypeFilter.value;
  const rows = state.transactions.filter((t) => typeFilter === "ALL" || t.type === typeFilter);

  if (rows.length === 0) {
    els.historyBody.innerHTML = `<tr><td colspan="6" class="empty-msg">No history records yet.</td></tr>`;
    return;
  }

  els.historyBody.innerHTML = rows
    .map((t) => {
      const typeClass = t.type === "SALE" ? "type-sale" : "type-restock";
      const qtySign = t.type === "SALE" ? `-${t.qty}` : `+${t.qty}`;
      return `
        <tr>
          <td>${escapeHtml(formatDate(t.timestamp))}</td>
          <td>${escapeHtml(t.productName)}</td>
          <td class="${typeClass}">${escapeHtml(t.type)}</td>
          <td>${qtySign}</td>
          <td>${formatCurrency(t.amount)}</td>
          <td>${t.type === "SALE" ? formatCurrency(t.profit) : "-"}</td>
        </tr>
      `;
    })
    .join("");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderAll() {
  renderDashboard();
  renderInventory();
  renderHistory();
}

els.form.addEventListener("submit", (e) => {
  e.preventDefault();

  const payload = {
    name: els.name.value.trim(),
    sku: els.sku.value.trim(),
    category: els.category.value,
    variant: els.variant.value.trim(),
    costPrice: Number(els.costPrice.value),
    sellingPrice: Number(els.sellingPrice.value),
    stock: Math.max(0, parseInt(els.stock.value, 10) || 0),
    minStock: Math.max(0, parseInt(els.minStock.value, 10) || 0)
  };

  if (!payload.name || !payload.sku) return;

  const existingId = els.editId.value;
  if (existingId) {
    const idx = state.products.findIndex((p) => p.id === existingId);
    if (idx !== -1) {
      state.products[idx] = { ...state.products[idx], ...payload };
    }
  } else {
    state.products.unshift({
      id: "p-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      ...payload
    });
  }

  saveState();
  resetForm();
  renderAll();
});

els.cancelEditBtn.addEventListener("click", resetForm);
els.searchInput.addEventListener("input", renderInventory);
els.categoryFilter.addEventListener("change", renderInventory);
els.lowStockOnly.addEventListener("change", renderInventory);
els.historyTypeFilter.addEventListener("change", renderHistory);

els.clearHistoryBtn.addEventListener("click", () => {
  state.transactions = [];
  saveState();
  renderAll();
});

els.exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "winter-inventory-backup.json";
  a.click();
  URL.revokeObjectURL(url);
});

if (els.resetDemoBtn) {
  els.resetDemoBtn.addEventListener("click", () => {
    clearAllData();
    resetForm();
    renderAll();
  });
}

window.quickSell = quickSell;
window.restockItem = restockItem;
window.startEdit = startEdit;
window.deleteProduct = deleteProduct;

initState();
renderAll();
