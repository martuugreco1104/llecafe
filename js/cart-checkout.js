/**
 * ============================================================================
 * LLECAFÉ — CARRITO, CHECKOUT, TICKET DE COMANDA IMPRESO Y WHATSAPP
 * ============================================================================
 */

window.LlecaCartDrawer = (() => {
  let rootEl = null;
  let backdropEl = null;
  let panelEl = null;
  let closeBtn = null;

  let cartViewEl = null;
  let checkoutViewEl = null;
  let confirmationViewEl = null;

  // Carrito
  let headerTitleEl = null;
  let headerStepEl = null;
  let cartEmptyEl = null;
  let cartFilledEl = null;
  let cartItemsEl = null;
  let cartUpsellEl = null;
  let cartFooterEl = null;
  let cartUnitsEl = null;
  let cartTotalEl = null;
  let clearCartBtn = null;
  let goToCheckoutBtn = null;
  let exploreMenuBtn = null;

  // Checkout
  let backToCartBtn = null;
  let closedNoticeEl = null;
  let nameInputEl = null;
  let nameErrorEl = null;
  let pickupOptionsEl = null;
  let paymentOptionsEl = null;
  let notesInputEl = null;
  let summaryTicketEl = null;

  // Confirmación / WhatsApp
  let waConfigWarningEl = null;
  let confirmationReceiptEl = null;
  let waPreviewEl = null;
  let waOpenLinkEl = null;
  let waCopyBtn = null;
  let editOrderBackBtn = null;
  let startNewOrderBtn = null;

  let currentView = "cart"; // 'cart' | 'checkout' | 'confirmation'
  let lastGeneratedMessage = "";
  let onToast = () => {};
  let lastFocusedEl = null;

  function formatBuenosAiresTimestamp(timezone) {
    const now = new Date();
    try {
      const dateStr = new Intl.DateTimeFormat("es-AR", {
        timeZone: timezone || "America/Argentina/Buenos_Aires",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(now);
      const timeStr = new Intl.DateTimeFormat("es-AR", {
        timeZone: timezone || "America/Argentina/Buenos_Aires",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now);
      return `${dateStr} · ${timeStr} hs`;
    } catch {
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} · ${pad(now.getHours())}:${pad(now.getMinutes())} hs`;
    }
  }

  function buildPrintedReceiptHtml({ title = "COMANDA DE MOSTRADOR" } = {}) {
    const { state, formatARS, escapeHTML, getCartTotals } = window.LlecaStore;
    const { units, total } = getCartTotals();
    const store = state.catalog.store;
    const pickupObj = store.pickupModes.find((m) => m.id === state.checkoutDraft.pickupMode);
    const paymentObj = store.paymentMethods.find((m) => m.id === state.checkoutDraft.paymentMethod);
    const customerName = (state.checkoutDraft.customerName || "").trim();
    const generalNotes = (state.checkoutDraft.notes || "").trim();
    const timestamp = formatBuenosAiresTimestamp(store.timezone);

    const rowsHtml = state.cart
      .map((item) => {
        const opts = item.summaryLabels.length > 0 ? item.summaryLabels.join(" · ") : "";
        return `
          <li class="py-2.5 grid grid-cols-[2.2rem_1fr_auto] gap-x-2 items-start border-b border-dashed border-asphalt/[0.12] last:border-b-0">
            <span class="font-mono-tech text-xs font-semibold text-asphalt tabular-price">${String(item.qty).padStart(2, "0")}x</span>
            <div class="min-w-0 pr-1">
              <p class="text-[13.5px] font-semibold text-asphalt leading-snug">${escapeHTML(item.name)}</p>
              ${opts ? `<p class="text-[11.5px] text-asphalt/60 leading-snug mt-0.5">${escapeHTML(opts)}</p>` : ""}
              ${
                item.note
                  ? `<p class="font-mono-tech text-[10.5px] text-terracotta-dark mt-0.5 break-words">Nota: ${escapeHTML(item.note)}</p>`
                  : ""
              }
            </div>
            <span class="font-mono-tech text-xs font-semibold text-asphalt text-right tabular-price">${formatARS(item.unitPrice * item.qty)}</span>
          </li>
        `;
      })
      .join("");

    return `
      <!-- Encabezado de ticket -->
      <div class="flex items-start justify-between gap-3 pb-3 receipt-rule-solid border-t-0 border-b border-asphalt/[0.12]">
        <div>
          <p class="font-display text-xl uppercase tracking-wide leading-none text-asphalt">${escapeHTML(store.name)}</p>
          <p class="font-mono-tech text-[10px] text-asphalt/55 mt-1">${escapeHTML(store.neighborhood)}</p>
        </div>
        <div class="text-right">
          <p class="font-mono-tech text-[10px] uppercase tracking-wider text-green font-semibold">${escapeHTML(title)}</p>
          <p class="font-mono-tech text-[10.5px] text-asphalt/65 mt-1 tabular-price">${escapeHTML(timestamp)}</p>
        </div>
      </div>

      <!-- Cabecera tabular -->
      <div class="pt-3 pb-1.5 grid grid-cols-[2.2rem_1fr_auto] gap-x-2 font-mono-tech text-[10px] text-asphalt/45 tracking-wider">
        <span>CANT</span>
        <span>DETALLE</span>
        <span class="text-right">IMPORTE</span>
      </div>

      <!-- Líneas de productos -->
      <ul class="border-t border-asphalt/[0.12]">
        ${rowsHtml}
      </ul>

      <!-- Metadatos del pedido -->
      <div class="mt-2 pt-3 receipt-rule space-y-1.5 text-xs">
        ${
          customerName
            ? `<div class="flex items-center justify-between gap-3">
                 <span class="font-mono-tech text-[11px] text-asphalt/55">Cliente</span>
                 <span class="font-semibold text-asphalt text-right">${escapeHTML(customerName)}</span>
               </div>`
            : ""
        }
        <div class="flex items-center justify-between gap-3">
          <span class="font-mono-tech text-[11px] text-asphalt/55">Modalidad</span>
          <span class="font-medium text-asphalt text-right">${escapeHTML(pickupObj ? pickupObj.label : "Retiro por ventanilla")}</span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="font-mono-tech text-[11px] text-asphalt/55">Pago</span>
          <span class="font-medium text-asphalt text-right">${escapeHTML(paymentObj ? paymentObj.label : "Efectivo")}</span>
        </div>
        <div class="flex items-center justify-between gap-3">
          <span class="font-mono-tech text-[11px] text-asphalt/55">Unidades</span>
          <span class="font-mono-tech text-xs font-medium text-asphalt tabular-price">${units}</span>
        </div>
        ${
          generalNotes
            ? `<div class="pt-1.5 text-[11.5px] text-asphalt/75">
                 <span class="font-mono-tech text-[10.5px] text-asphalt/55 block">Observaciones</span>
                 <p class="mt-0.5 leading-snug">${escapeHTML(generalNotes)}</p>
               </div>`
            : ""
        }
      </div>

      <!-- Total destacado -->
      <div class="mt-3.5 pt-3.5 border-t border-asphalt/[0.16] flex items-baseline justify-between gap-3">
        <div>
          <span class="font-display text-xl uppercase tracking-wide text-asphalt block leading-none">TOTAL</span>
          <span class="font-mono-tech text-[10px] text-asphalt/50">Pesos argentinos (ARS)</span>
        </div>
        <span class="font-mono-tech text-2xl font-bold text-green tabular-price">${formatARS(total)}</span>
      </div>
      ${
        store.prepTimeLabel
          ? `<p class="mt-3 pt-2.5 receipt-rule font-mono-tech text-[10.5px] text-asphalt/60 text-center">${escapeHTML(
              store.prepTimeLabel
            )}</p>`
          : ""
      }
    `;
  }

  function setView(view) {
    currentView = view;
    cartViewEl.classList.toggle("hidden", view !== "cart");
    checkoutViewEl.classList.toggle("hidden", view !== "checkout");
    confirmationViewEl.classList.toggle("hidden", view !== "confirmation");

    if (view === "cart") {
      headerTitleEl.textContent = "TU PEDIDO";
      headerStepEl.textContent = "Paso 1 de 2 · Comanda";
      renderCartItems();
    } else if (view === "checkout") {
      headerTitleEl.textContent = "CONFIRMAR PEDIDO";
      headerStepEl.textContent = "Paso 2 de 2 · Datos y resumen";
      renderCheckoutForm();
    } else {
      headerTitleEl.textContent = "TICKET DE COMANDA";
      headerStepEl.textContent = "Listo para enviar por WhatsApp";
    }
  }

  function renderCartItems() {
    const { state, formatARS, escapeHTML, getCartTotals } = window.LlecaStore;
    const { units, total } = getCartTotals();

    if (state.cart.length === 0) {
      cartEmptyEl.classList.remove("hidden");
      cartFilledEl.classList.add("hidden");
      cartFooterEl.classList.add("hidden");
      return;
    }

    cartEmptyEl.classList.add("hidden");
    cartFilledEl.classList.remove("hidden");
    cartFooterEl.classList.remove("hidden");

    cartUnitsEl.textContent = `${units} ${units === 1 ? "unidad" : "unidades"}`;
    cartTotalEl.textContent = formatARS(total);

    cartItemsEl.innerHTML = state.cart
      .map((item) => {
        const lineSubtotal = item.unitPrice * item.qty;
        const customText = item.summaryLabels && item.summaryLabels.length > 0
          ? item.summaryLabels.join(" · ")
          : "Preparación estándar";

        return `
          <article class="rounded-2xl bg-cream-paper border border-asphalt/[0.12] p-3.5 flex gap-3.5">
            <img
              src="${escapeHTML(item.image)}"
              alt="${escapeHTML(item.name)}"
              width="800"
              height="600"
              class="w-16 h-16 rounded-xl object-cover shrink-0 bg-cream-kraft"
              loading="lazy"
              decoding="async"
            />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-display text-xl leading-tight text-asphalt">
                  ${escapeHTML(item.name)}
                </h3>
                <button
                  type="button"
                  data-remove-uid="${escapeHTML(item.uid)}"
                  aria-label="Eliminar ${escapeHTML(item.name)}"
                  class="cart-remove-btn w-10 h-10 -mr-2 -mt-2 rounded-full flex items-center justify-center text-asphalt/45 hover:text-terracotta transition-colors shrink-0"
                  title="Eliminar"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                  </svg>
                </button>
              </div>

              <p class="text-xs text-asphalt/65 mt-0.5 leading-snug">${escapeHTML(customText)}</p>
              ${
                item.note
                  ? `<p class="font-mono-tech text-[11px] text-terracotta-dark mt-1 break-words">Nota: ${escapeHTML(item.note)}</p>`
                  : ""
              }

              <div class="mt-2 flex items-baseline gap-1.5 flex-wrap">
                <span class="font-mono-tech text-sm font-semibold text-asphalt tabular-price">${formatARS(lineSubtotal)}</span>
                ${
                  item.qty > 1
                    ? `<span class="font-mono-tech text-[10.5px] text-asphalt/50 tabular-price">(${formatARS(item.unitPrice)} c/u)</span>`
                    : ""
                }
              </div>

              <div class="flex items-center justify-between pt-2.5 mt-2.5 border-t border-asphalt/[0.08]">
                <button
                  type="button"
                  data-edit-uid="${escapeHTML(item.uid)}"
                  class="cart-edit-btn min-h-[40px] px-3.5 inline-flex items-center justify-center font-mono-tech text-[11px] rounded-full border border-asphalt/[0.16] bg-cream text-asphalt/80 hover:border-green hover:text-green transition-colors"
                >
                  Editar
                </button>

                <div class="inline-flex items-center p-0.5 rounded-full border border-asphalt/[0.16] bg-cream gap-0.5">
                  <button
                    type="button"
                    data-dec-uid="${escapeHTML(item.uid)}"
                    aria-label="Restar uno a ${escapeHTML(item.name)}"
                    class="cart-dec-btn w-10 h-10 rounded-full flex items-center justify-center font-mono-tech text-sm text-asphalt hover:bg-cream-kraft transition-colors"
                  >−</button>
                  <span class="min-w-[24px] text-center font-mono-tech text-xs font-semibold text-asphalt tabular-price">${item.qty}</span>
                  <button
                    type="button"
                    data-inc-uid="${escapeHTML(item.uid)}"
                    aria-label="Sumar uno a ${escapeHTML(item.name)}"
                    class="cart-inc-btn w-10 h-10 rounded-full flex items-center justify-center font-mono-tech text-sm bg-green text-cream hover:bg-green-deep transition-colors"
                  >+</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    cartItemsEl.querySelectorAll(".cart-inc-btn").forEach((btn) => {
      btn.addEventListener("click", () => window.LlecaStore.changeCartQty(btn.dataset.incUid, 1));
    });
    cartItemsEl.querySelectorAll(".cart-dec-btn").forEach((btn) => {
      btn.addEventListener("click", () => window.LlecaStore.changeCartQty(btn.dataset.decUid, -1));
    });
    cartItemsEl.querySelectorAll(".cart-remove-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.LlecaStore.removeCartItem(btn.dataset.removeUid);
        onToast("Producto quitado del pedido");
      });
    });
    cartItemsEl.querySelectorAll(".cart-edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.editUid;
        const item = window.LlecaStore.state.cart.find((i) => i.uid === uid);
        if (!item) return;
        close(false);
        setTimeout(() => {
          window.LlecaCustomization.openForProduct(item.productId, item);
        }, 220);
      });
    });

    renderCartUpsell();
  }

  function renderCartUpsell() {
    if (!cartUpsellEl) return;
    const { state, getProductById, formatARS, escapeHTML } = window.LlecaStore;
    const cfg = state.catalog?.store?.upsell;
    if (!cfg || !cfg.enabled || state.cart.length === 0) {
      cartUpsellEl.classList.add("hidden");
      cartUpsellEl.innerHTML = "";
      return;
    }

    const cartProducts = state.cart.map((i) => getProductById(i.productId)).filter(Boolean);
    const hasTrigger = cartProducts.some((p) => cfg.triggerCategories.includes(p.categoryId));
    const alreadyHasExcluded = cartProducts.some((p) => p.categoryId === cfg.excludeCategory);

    if (!hasTrigger || alreadyHasExcluded) {
      cartUpsellEl.classList.add("hidden");
      cartUpsellEl.innerHTML = "";
      return;
    }

    const suggestions = (cfg.productIds || [])
      .map((id) => getProductById(id))
      .filter((p) => p && p.available)
      .slice(0, cfg.maxItems || 2);

    if (suggestions.length === 0) {
      cartUpsellEl.classList.add("hidden");
      return;
    }

    cartUpsellEl.classList.remove("hidden");
    cartUpsellEl.innerHTML = `
      <p class="font-mono-tech text-[11px] font-medium text-green">${escapeHTML(cfg.title)}</p>
      <div class="space-y-2">
        ${suggestions
          .map(
            (p) => `
          <div class="rounded-2xl bg-cream-paper/90 border border-asphalt/[0.1] p-2.5 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" width="800" height="600" loading="lazy" decoding="async" class="w-12 h-12 rounded-xl object-cover shrink-0 bg-cream-kraft" />
              <div class="min-w-0">
                <p class="font-display text-lg leading-tight text-asphalt truncate">${escapeHTML(p.name)}</p>
                <p class="font-mono-tech text-xs font-semibold text-asphalt/75 tabular-price">${formatARS(p.price)}</p>
              </div>
            </div>
            <button
              type="button"
              data-upsell-add="${escapeHTML(p.id)}"
              aria-label="Sumar ${escapeHTML(p.name)} al pedido"
              class="upsell-add-btn w-10 h-10 rounded-full border border-asphalt/[0.16] bg-cream hover:bg-green hover:border-green hover:text-cream text-green font-mono-tech text-lg flex items-center justify-center shrink-0 transition-colors"
            >+</button>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    cartUpsellEl.querySelectorAll("[data-upsell-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = window.LlecaStore.getProductById(btn.dataset.upsellAdd);
        if (!p || !p.available) return;
        window.LlecaStore.addToCart({
          productId: p.id,
          selections: window.LlecaStore.buildDefaultSelections(p),
          qty: 1,
          note: "",
        });
        onToast(`+1 ${p.name} sumado al pedido`);
      });
    });
  }

  function renderCheckoutForm() {
    const { state, getStoreStatus, escapeHTML } = window.LlecaStore;
    const store = state.catalog.store;
    const status = getStoreStatus(store);

    closedNoticeEl.classList.toggle("hidden", status.isOpen);

    nameInputEl.value = state.checkoutDraft.customerName || "";
    notesInputEl.value = state.checkoutDraft.notes || "";
    nameErrorEl.classList.add("hidden");

    const enabledPickups = (store.pickupModes || []).filter((m) => m.enabled);
    if (!enabledPickups.some((m) => m.id === state.checkoutDraft.pickupMode) && enabledPickups[0]) {
      window.LlecaStore.updateCheckoutDraft({ pickupMode: enabledPickups[0].id });
    }

    pickupOptionsEl.innerHTML = enabledPickups
      .map((mode) => {
        const active = state.checkoutDraft.pickupMode === mode.id;
        return `
          <button
            type="button"
            data-pickup-id="${escapeHTML(mode.id)}"
            aria-pressed="${active ? "true" : "false"}"
            class="pickup-choice w-full p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-colors duration-200 ${
              active ? "border-green bg-green/[0.06]" : "border-asphalt/[0.12] bg-cream-paper hover:border-asphalt/30"
            }"
          >
            <span class="mt-0.5 w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
              active ? "border-green" : "border-asphalt/30"
            }">
              ${active ? `<span class="w-2 h-2 rounded-full bg-green"></span>` : ""}
            </span>
            <span>
              <span class="block text-sm font-semibold text-asphalt">${escapeHTML(mode.label)}</span>
              <span class="block text-xs text-asphalt/60 mt-0.5">${escapeHTML(mode.description)}</span>
            </span>
          </button>
        `;
      })
      .join("");

    pickupOptionsEl.querySelectorAll(".pickup-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.LlecaStore.updateCheckoutDraft({ pickupMode: btn.dataset.pickupId });
        renderCheckoutForm();
      });
    });

    const enabledPayments = (store.paymentMethods || []).filter((m) => m.enabled);
    if (!enabledPayments.some((m) => m.id === state.checkoutDraft.paymentMethod) && enabledPayments[0]) {
      window.LlecaStore.updateCheckoutDraft({ paymentMethod: enabledPayments[0].id });
    }

    paymentOptionsEl.innerHTML = enabledPayments
      .map((method) => {
        const active = state.checkoutDraft.paymentMethod === method.id;
        return `
          <button
            type="button"
            data-payment-id="${escapeHTML(method.id)}"
            aria-pressed="${active ? "true" : "false"}"
            class="payment-choice w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors duration-200 ${
              active ? "border-green bg-green/[0.06]" : "border-asphalt/[0.12] bg-cream-paper hover:border-asphalt/30"
            }"
          >
            <span class="flex items-center gap-3">
              <span class="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center ${
                active ? "border-green" : "border-asphalt/30"
              }">
                ${active ? `<span class="w-2 h-2 rounded-full bg-green"></span>` : ""}
              </span>
              <span>
                <span class="block text-sm font-semibold text-asphalt">${escapeHTML(method.label)}</span>
                <span class="block text-xs text-asphalt/58">${escapeHTML(method.hint)}</span>
              </span>
            </span>
          </button>
        `;
      })
      .join("");

    paymentOptionsEl.querySelectorAll(".payment-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.LlecaStore.updateCheckoutDraft({ paymentMethod: btn.dataset.paymentId });
        renderCheckoutForm();
      });
    });

    renderOrderSummaryTicket();
  }

  function renderOrderSummaryTicket() {
    if (!summaryTicketEl) return;
    summaryTicketEl.innerHTML = buildPrintedReceiptHtml({ title: "RESUMEN PREVIO" });
  }

  function buildWhatsAppMessage() {
    const { state, formatARS, getCartTotals } = window.LlecaStore;
    const store = state.catalog.store;
    const { total, units } = getCartTotals();

    const pickupObj = store.pickupModes.find((m) => m.id === state.checkoutDraft.pickupMode);
    const paymentObj = store.paymentMethods.find((m) => m.id === state.checkoutDraft.paymentMethod);

    const customerName = state.checkoutDraft.customerName.trim();
    const generalNotes = state.checkoutDraft.notes.trim();

    const itemLines = state.cart.map((item) => {
      const opts = item.summaryLabels.length > 0 ? ` (${item.summaryLabels.join(" / ")})` : "";
      const note = item.note ? ` — Obs: ${item.note}` : "";
      return `• ${item.qty}x ${item.name}${opts}${note} — ${formatARS(item.unitPrice * item.qty)}`;
    });

    const lines = [
      `Hola *${store.name}*! Quiero hacer un pedido:`,
      ``,
      `*Nombre:* ${customerName}`,
      `*Modalidad:* ${pickupObj ? pickupObj.label : "Retiro por ventanilla"}`,
      `*Pago:* ${paymentObj ? paymentObj.label : "Efectivo"}`,
      ``,
      `*Pedido (${units} ${units === 1 ? "unidad" : "unidades"}):*`,
      ...itemLines,
      ``,
      `*Total estimado:* ${formatARS(total)}`,
    ];

    if (generalNotes) {
      lines.push(`*Observaciones:* ${generalNotes}`);
    }

    lines.push(``, `Quedo atento/a a la confirmación del puesto. ¡Gracias!`);
    return lines.join("\n");
  }

  function sanitizePhone(raw) {
    return String(raw || "").replace(/[^\d]/g, "");
  }

  function handleConfirmOrder(e) {
    e.preventDefault();
    const { state } = window.LlecaStore;
    if (state.cart.length === 0) {
      setView("cart");
      return;
    }

    const name = nameInputEl.value.trim();
    const notes = notesInputEl.value.trim();
    window.LlecaStore.updateCheckoutDraft({ customerName: name, notes });

    if (name.length < 2) {
      nameErrorEl.textContent = "Ingresá tu nombre para que sepamos a quién llamar en ventanilla.";
      nameErrorEl.classList.remove("hidden");
      nameInputEl.focus();
      return;
    }

    nameErrorEl.classList.add("hidden");

    const message = buildWhatsAppMessage();
    lastGeneratedMessage = message;
    waPreviewEl.textContent = message;

    if (confirmationReceiptEl) {
      confirmationReceiptEl.innerHTML = buildPrintedReceiptHtml({ title: "COMANDA DE MOSTRADOR" });
    }

    const cleanPhone = sanitizePhone(state.catalog.store.whatsapp?.phone);
    const encoded = encodeURIComponent(message);

    if (cleanPhone.length >= 8) {
      waConfigWarningEl.classList.add("hidden");
      waOpenLinkEl.href = `https://wa.me/${cleanPhone}?text=${encoded}`;
      waOpenLinkEl.querySelector("span").textContent = "ENVIAR PEDIDO POR WHATSAPP";
    } else {
      waConfigWarningEl.classList.remove("hidden");
      waOpenLinkEl.href = `https://wa.me/?text=${encoded}`;
      waOpenLinkEl.querySelector("span").textContent = "ABRIR WHATSAPP CON ESTE MENSAJE";
    }

    setView("confirmation");
  }

  async function handleCopyMessage() {
    if (!lastGeneratedMessage) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(lastGeneratedMessage);
      } else {
        const ta = document.createElement("textarea");
        ta.value = lastGeneratedMessage;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      onToast("Mensaje copiado al portapapeles");
    } catch {
      onToast("No se pudo copiar automáticamente; seleccionalo arriba.");
    }
  }

  function open(initialView = "cart") {
    if (!rootEl) return;
    document.getElementById("streetToast")?.classList.remove("is-visible");
    lastFocusedEl = document.activeElement;
    setView(initialView);

    rootEl.classList.remove("hidden");
    rootEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("overflow-hidden");

    requestAnimationFrame(() => {
      backdropEl.classList.add("is-open");
      panelEl.classList.add("is-open");
      closeBtn.focus();
    });
  }

  function close(restoreFocus = true) {
    if (!rootEl || rootEl.classList.contains("hidden")) return;
    backdropEl.classList.remove("is-open");
    panelEl.classList.remove("is-open");
    rootEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overflow-hidden");

    setTimeout(() => {
      rootEl.classList.add("hidden");
      if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, 300);
  }

  function init({ toastCallback } = {}) {
    if (toastCallback) onToast = toastCallback;

    rootEl = document.getElementById("cartDrawerRoot");
    backdropEl = document.getElementById("cartBackdrop");
    panelEl = document.getElementById("cartPanel");
    closeBtn = document.getElementById("closeCartBtn");

    headerTitleEl = document.getElementById("drawerHeaderTitle");
    headerStepEl = document.getElementById("drawerHeaderStep");

    cartViewEl = document.getElementById("cartView");
    checkoutViewEl = document.getElementById("checkoutView");
    confirmationViewEl = document.getElementById("confirmationView");

    cartEmptyEl = document.getElementById("cartEmptyView");
    cartFilledEl = document.getElementById("cartFilledView");
    cartItemsEl = document.getElementById("cartItemsContainer");
    cartUpsellEl = document.getElementById("cartUpsellBox");
    cartFooterEl = document.getElementById("cartFooter");
    cartUnitsEl = document.getElementById("cartUnitsLabel");
    cartTotalEl = document.getElementById("cartTotalAmount");
    clearCartBtn = document.getElementById("clearCartBtn");
    goToCheckoutBtn = document.getElementById("goToCheckoutBtn");
    exploreMenuBtn = document.getElementById("exploreMenuBtn");

    backToCartBtn = document.getElementById("backToCartBtn");
    closedNoticeEl = document.getElementById("checkoutClosedNotice");
    nameInputEl = document.getElementById("checkoutName");
    nameErrorEl = document.getElementById("checkoutNameError");
    pickupOptionsEl = document.getElementById("checkoutPickupOptions");
    paymentOptionsEl = document.getElementById("checkoutPaymentOptions");
    notesInputEl = document.getElementById("checkoutNotes");
    summaryTicketEl = document.getElementById("checkoutSummaryTicket");

    waConfigWarningEl = document.getElementById("waConfigWarning");
    confirmationReceiptEl = document.getElementById("confirmationReceiptTicket");
    waPreviewEl = document.getElementById("generatedWaPreview");
    waOpenLinkEl = document.getElementById("waOpenLink");
    waCopyBtn = document.getElementById("waCopyBtn");
    editOrderBackBtn = document.getElementById("editOrderBackBtn");
    startNewOrderBtn = document.getElementById("startNewOrderBtn");

    if (!rootEl) return;

    closeBtn.addEventListener("click", () => close(true));
    backdropEl.addEventListener("click", () => close(true));
    exploreMenuBtn.addEventListener("click", () => close(true));

    clearCartBtn.addEventListener("click", () => {
      window.LlecaStore.clearCart();
      onToast("Pedido vaciado");
    });

    goToCheckoutBtn.addEventListener("click", () => {
      if (window.LlecaStore.state.cart.length === 0) return;
      setView("checkout");
    });

    backToCartBtn.addEventListener("click", () => setView("cart"));

    nameInputEl.addEventListener("input", () => {
      window.LlecaStore.updateCheckoutDraft({ customerName: nameInputEl.value });
      if (nameInputEl.value.trim().length >= 2) {
        nameErrorEl.classList.add("hidden");
      }
      renderOrderSummaryTicket();
    });

    notesInputEl.addEventListener("input", () => {
      window.LlecaStore.updateCheckoutDraft({ notes: notesInputEl.value });
      renderOrderSummaryTicket();
    });

    checkoutViewEl.addEventListener("submit", handleConfirmOrder);
    waCopyBtn.addEventListener("click", handleCopyMessage);
    editOrderBackBtn.addEventListener("click", () => setView("checkout"));
    startNewOrderBtn.addEventListener("click", () => {
      window.LlecaStore.clearCart();
      setView("cart");
      close(true);
      onToast("Listo para armar un nuevo pedido");
    });

    window.LlecaStore.subscribe((_, event) => {
      if (event.startsWith("cart:") && !rootEl.classList.contains("hidden")) {
        if (currentView === "cart") {
          renderCartItems();
        } else if (currentView === "checkout") {
          if (window.LlecaStore.state.cart.length === 0) {
            setView("cart");
          } else {
            renderOrderSummaryTicket();
          }
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !rootEl.classList.contains("hidden")) {
        close(true);
      }
    });
  }

  return {
    init,
    open,
    close,
  };
})();
