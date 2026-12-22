/**
 * ============================================================================
 * LLECAFÉ — ESTADO DE LA APLICACIÓN, CARRITO PERSISTENTE Y HORARIO
 * ============================================================================
 */

window.LlecaStore = (() => {
  const CART_STORAGE_KEY = "llecafe_cart_v1";
  const CHECKOUT_DRAFT_KEY = "llecafe_checkout_draft_v1";

  const listeners = new Set();

  const state = {
    catalog: null,
    activeCategoryId: "cafe",
    searchQuery: "",
    cart: [],
    checkoutDraft: {
      customerName: "",
      pickupMode: "ventanilla",
      paymentMethod: "efectivo",
      notes: "",
    },
  };

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify(event = "change") {
    listeners.forEach((fn) => {
      try {
        fn(state, event);
      } catch (err) {
        console.error("[LlecaStore] Error en listener:", err);
      }
    });
  }

  function formatARS(amount) {
    const n = Math.round(Number(amount) || 0);
    return "$" + n.toLocaleString("es-AR");
  }

  function escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Calcula si el local está ABIERTO o CERRADO según `store.schedule`
   * en zona horaria de Buenos Aires, o respeta `store.forceStatus`.
   */
  function getStoreStatus(store) {
    if (!store) return { isOpen: false, label: "CERRADO", detail: "" };

    if (store.forceStatus === "open") {
      return { isOpen: true, label: "ABIERTO", detail: store.scheduleLabel };
    }
    if (store.forceStatus === "closed") {
      return { isOpen: false, label: "CERRADO", detail: store.scheduleLabel };
    }

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: store.timezone || "America/Argentina/Buenos_Aires",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(now);

      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const dayLookup = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const dayIdx = dayLookup[map.weekday] ?? now.getDay();
      const hour = Number(map.hour) % 24;
      const minute = Number(map.minute);
      const currentMinutes = hour * 60 + minute;

      const ranges = (store.schedule && store.schedule[dayIdx]) || [];
      for (const range of ranges) {
        const [oh, om] = range.open.split(":").map(Number);
        const [ch, cm] = range.close.split(":").map(Number);
        const openMin = oh * 60 + om;
        const closeMin = ch * 60 + cm;
        if (currentMinutes >= openMin && currentMinutes < closeMin) {
          return {
            isOpen: true,
            label: "ABIERTO",
            detail: `Hasta las ${range.close} hs`,
          };
        }
      }

      const nextRange = ranges[0];
      return {
        isOpen: false,
        label: "CERRADO",
        detail: nextRange ? `Hoy ${nextRange.open} a ${nextRange.close} hs` : store.scheduleLabel,
      };
    } catch {
      return { isOpen: true, label: "ABIERTO", detail: store.scheduleLabel };
    }
  }

  function getProductById(productId) {
    if (!state.catalog) return null;
    return state.catalog.products.find((p) => p.id === productId) || null;
  }

  function getOptionGroupsForProduct(product) {
    if (!state.catalog || !product || !Array.isArray(product.optionGroupIds)) return [];
    return product.optionGroupIds
      .map((id) => state.catalog.optionGroups[id])
      .filter(Boolean);
  }

  function buildDefaultSelections(product) {
    const groups = getOptionGroupsForProduct(product);
    const selections = {};
    groups.forEach((group) => {
      const configured = product.defaultOptions ? product.defaultOptions[group.id] : undefined;
      if (group.type === "single") {
        const exists = group.options.some((o) => o.id === configured);
        selections[group.id] = exists ? configured : group.options[0]?.id || null;
      } else {
        selections[group.id] = Array.isArray(configured) ? [...configured] : [];
      }
    });
    return selections;
  }

  function computeSelectionSummary(product, selections) {
    const groups = getOptionGroupsForProduct(product);
    let extrasTotal = 0;
    const labels = [];

    groups.forEach((group) => {
      const sel = selections[group.id];
      if (group.type === "single" && sel) {
        const opt = group.options.find((o) => o.id === sel);
        if (opt) {
          extrasTotal += Number(opt.priceDelta) || 0;
          labels.push(opt.label);
        }
      } else if (group.type === "multiple" && Array.isArray(sel) && sel.length > 0) {
        sel.forEach((optId) => {
          const opt = group.options.find((o) => o.id === optId);
          if (opt) {
            extrasTotal += Number(opt.priceDelta) || 0;
            labels.push(`+ ${opt.label}`);
          }
        });
      }
    });

    return {
      unitPrice: Number(product.price) + extrasTotal,
      extrasTotal,
      summaryLabels: labels,
    };
  }

  function generateCartKey(productId, selections, note) {
    const normalized = {};
    Object.keys(selections || {})
      .sort()
      .forEach((k) => {
        const v = selections[k];
        normalized[k] = Array.isArray(v) ? [...v].sort() : v;
      });
    return `${productId}::${JSON.stringify(normalized)}::${(note || "").trim().toLowerCase()}`;
  }

  function persistCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch (err) {
      console.warn("[LlecaStore] No se pudo persistir el carrito:", err);
    }
  }

  function persistCheckoutDraft() {
    try {
      localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(state.checkoutDraft));
    } catch {
      // Silencioso en modos restringidos de storage
    }
  }

  function restorePersistedState() {
    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart && state.catalog) {
        const parsed = JSON.parse(rawCart);
        if (Array.isArray(parsed)) {
          // Revalidar ítems contra el catálogo actual (precios y disponibilidad)
          state.cart = parsed
            .map((saved) => {
              const product = getProductById(saved.productId);
              if (!product || !product.available) return null;
              const selections = saved.selections || buildDefaultSelections(product);
              const { unitPrice, summaryLabels } = computeSelectionSummary(product, selections);
              const qty = Math.max(1, Math.min(99, parseInt(saved.qty, 10) || 1));
              const note = typeof saved.note === "string" ? saved.note.slice(0, 140) : "";
              return {
                uid: saved.uid || `ci_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                key: generateCartKey(product.id, selections, note),
                productId: product.id,
                name: product.name,
                code: product.code,
                image: product.image,
                selections,
                summaryLabels,
                unitPrice,
                qty,
                note,
              };
            })
            .filter(Boolean);
        }
      }
    } catch {
      state.cart = [];
    }

    try {
      const rawDraft = localStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        if (parsed && typeof parsed === "object") {
          state.checkoutDraft = {
            ...state.checkoutDraft,
            customerName: typeof parsed.customerName === "string" ? parsed.customerName : "",
            pickupMode: typeof parsed.pickupMode === "string" ? parsed.pickupMode : "ventanilla",
            paymentMethod: typeof parsed.paymentMethod === "string" ? parsed.paymentMethod : "efectivo",
            notes: typeof parsed.notes === "string" ? parsed.notes : "",
          };
        }
      }
    } catch {
      // Usar defaults
    }
  }

  function setCatalog(catalog) {
    state.catalog = catalog;
    if (catalog.categories && catalog.categories.length > 0) {
      state.activeCategoryId = catalog.categories[0].id;
    }
    restorePersistedState();
    notify("catalog");
  }

  function setActiveCategory(categoryId) {
    if (state.activeCategoryId === categoryId) return;
    state.activeCategoryId = categoryId;
    notify("category");
  }

  function setSearchQuery(q) {
    state.searchQuery = q || "";
    notify("search");
  }

  function addToCart({ productId, selections, qty = 1, note = "" }) {
    const product = getProductById(productId);
    if (!product || !product.available) return null;

    const cleanNote = (note || "").trim().slice(0, 140);
    const finalSelections = selections || buildDefaultSelections(product);
    const { unitPrice, summaryLabels } = computeSelectionSummary(product, finalSelections);
    const key = generateCartKey(product.id, finalSelections, cleanNote);

    const existing = state.cart.find((item) => item.key === key);
    if (existing) {
      existing.qty = Math.min(99, existing.qty + qty);
    } else {
      state.cart.push({
        uid: `ci_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        key,
        productId: product.id,
        name: product.name,
        code: product.code,
        image: product.image,
        selections: JSON.parse(JSON.stringify(finalSelections)),
        summaryLabels,
        unitPrice,
        qty: Math.max(1, Math.min(99, qty)),
        note: cleanNote,
      });
    }

    persistCart();
    notify("cart:add");
    return product;
  }

  function updateCartItem(uid, { selections, qty, note }) {
    const idx = state.cart.findIndex((item) => item.uid === uid);
    if (idx === -1) return;
    const current = state.cart[idx];
    const product = getProductById(current.productId);
    if (!product) return;

    const cleanNote = (note || "").trim().slice(0, 140);
    const finalSelections = selections || current.selections;
    const { unitPrice, summaryLabels } = computeSelectionSummary(product, finalSelections);
    const newKey = generateCartKey(product.id, finalSelections, cleanNote);

    // Si la edición coincide con otro ítem existente, los fusionamos
    const duplicateIdx = state.cart.findIndex((item, i) => i !== idx && item.key === newKey);
    if (duplicateIdx !== -1) {
      state.cart[duplicateIdx].qty = Math.min(99, state.cart[duplicateIdx].qty + qty);
      state.cart.splice(idx, 1);
    } else {
      state.cart[idx] = {
        ...current,
        key: newKey,
        selections: JSON.parse(JSON.stringify(finalSelections)),
        summaryLabels,
        unitPrice,
        qty: Math.max(1, Math.min(99, qty)),
        note: cleanNote,
      };
    }

    persistCart();
    notify("cart:update");
  }

  function changeCartQty(uid, delta) {
    const idx = state.cart.findIndex((item) => item.uid === uid);
    if (idx === -1) return;
    const nextQty = state.cart[idx].qty + delta;
    if (nextQty <= 0) {
      state.cart.splice(idx, 1);
    } else {
      state.cart[idx].qty = Math.min(99, nextQty);
    }
    persistCart();
    notify("cart:update");
  }

  function removeCartItem(uid) {
    state.cart = state.cart.filter((item) => item.uid !== uid);
    persistCart();
    notify("cart:update");
  }

  function clearCart() {
    state.cart = [];
    persistCart();
    notify("cart:clear");
  }

  function updateCheckoutDraft(partial) {
    state.checkoutDraft = { ...state.checkoutDraft, ...partial };
    persistCheckoutDraft();
  }

  function getCartTotals() {
    return state.cart.reduce(
      (acc, item) => {
        acc.units += item.qty;
        acc.total += item.unitPrice * item.qty;
        return acc;
      },
      { units: 0, total: 0 }
    );
  }

  function getProductCartCount(productId) {
    return state.cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.qty, 0);
  }

  return {
    state,
    subscribe,
    setCatalog,
    setActiveCategory,
    setSearchQuery,
    getStoreStatus,
    getProductById,
    getOptionGroupsForProduct,
    buildDefaultSelections,
    computeSelectionSummary,
    addToCart,
    updateCartItem,
    changeCartQty,
    removeCartItem,
    clearCart,
    updateCheckoutDraft,
    getCartTotals,
    getProductCartCount,
    formatARS,
    escapeHTML,
  };
})();
