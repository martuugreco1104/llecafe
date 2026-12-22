/**
 * ============================================================================
 * LLECAFÉ — MODAL / BOTTOM SHEET DE PERSONALIZACIÓN DE PRODUCTO
 * ============================================================================
 */

window.LlecaCustomization = (() => {
  let rootEl = null;
  let backdropEl = null;
  let panelEl = null;
  let imgEl = null;
  let codeEl = null;
  let badgeEl = null;
  let nameEl = null;
  let descEl = null;
  let dietaryNoteEl = null;
  let basePriceEl = null;
  let groupsContainer = null;
  let noteWrapEl = null;
  let noteInputEl = null;
  let qtyValueEl = null;
  let decQtyBtn = null;
  let incQtyBtn = null;
  let submitBtn = null;
  let submitLabelEl = null;
  let submitPriceEl = null;
  let closeBtn = null;

  let activeProduct = null;
  let editingCartUid = null;
  let selections = {};
  let qty = 1;
  let onToast = () => {};
  let lastFocusedEl = null;

  function formatBadgeLabel(raw) {
    if (!raw) return "";
    const lower = raw.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }

  function renderGroups() {
    const groups = window.LlecaStore.getOptionGroupsForProduct(activeProduct);
    const { formatARS, escapeHTML } = window.LlecaStore;

    if (groups.length === 0) {
      groupsContainer.innerHTML = `
        <div class="px-4 py-3.5 rounded-2xl bg-cream-kraft/55 border border-asphalt/[0.12] text-xs font-mono-tech text-asphalt/70 leading-relaxed">
          Preparación única de la casa. Elegí la cantidad debajo para sumarlo a tu pedido.
        </div>
      `;
      return;
    }

    groupsContainer.innerHTML = groups
      .map((group) => {
        const isSingle = group.type === "single";
        const currentVal = selections[group.id];
        const reqTag = group.required
          ? `<span class="font-mono-tech text-[10px] tracking-wide px-2.5 py-0.5 rounded-full bg-green/[0.1] text-green font-medium">Obligatorio</span>`
          : `<span class="font-mono-tech text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-asphalt/[0.14] text-asphalt/60">Opcional</span>`;

        const optionsHtml = group.options
          .map((opt) => {
            const selected = isSingle
              ? currentVal === opt.id
              : Array.isArray(currentVal) && currentVal.includes(opt.id);

            const priceTag =
              opt.priceDelta > 0
                ? `<span class="font-mono-tech text-xs font-medium tabular-price ${
                    selected ? "text-terracotta-dark" : "text-asphalt/75"
                  }">+${formatARS(opt.priceDelta)}</span>`
                : `<span class="font-mono-tech text-[11px] text-asphalt/45">Incluido</span>`;

            const indicator = isSingle
              ? `<span class="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                  selected ? "border-green" : "border-asphalt/30"
                }">${selected ? `<span class="w-2 h-2 rounded-full bg-green"></span>` : ""}</span>`
              : `<span class="w-4 h-4 rounded-full border shrink-0 flex items-center justify-center text-[10px] font-bold transition-colors ${
                  selected ? "border-terracotta bg-terracotta text-cream" : "border-asphalt/30 bg-transparent"
                }">${selected ? "✓" : ""}</span>`;

            return `
              <button
                type="button"
                role="${isSingle ? "radio" : "checkbox"}"
                aria-checked="${selected ? "true" : "false"}"
                data-group-id="${escapeHTML(group.id)}"
                data-option-id="${escapeHTML(opt.id)}"
                data-group-type="${escapeHTML(group.type)}"
                class="option-choice w-full min-h-[50px] px-4 py-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition-colors duration-200 ${
                  selected
                    ? isSingle
                      ? "border-green bg-green/[0.06]"
                      : "border-terracotta bg-terracotta/[0.07]"
                    : "border-asphalt/[0.12] bg-cream-paper hover:border-asphalt/30"
                }"
              >
                <span class="flex items-center gap-3 min-w-0">
                  ${indicator}
                  <span class="min-w-0">
                    <span class="block text-sm font-semibold text-asphalt leading-tight">${escapeHTML(opt.label)}</span>
                    ${
                      opt.detail
                        ? `<span class="block text-xs text-asphalt/58 leading-snug mt-0.5">${escapeHTML(opt.detail)}</span>`
                        : ""
                    }
                  </span>
                </span>
                <span class="shrink-0">${priceTag}</span>
              </button>
            `;
          })
          .join("");

        return `
          <fieldset class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <legend class="font-display text-xl tracking-tight text-asphalt">${escapeHTML(group.title)}</legend>
              ${reqTag}
            </div>
            <div class="space-y-2" role="${isSingle ? "radiogroup" : "group"}" aria-label="${escapeHTML(group.title)}">
              ${optionsHtml}
            </div>
          </fieldset>
        `;
      })
      .join("");

    groupsContainer.querySelectorAll(".option-choice").forEach((btn) => {
      btn.addEventListener("click", () => {
        const groupId = btn.dataset.groupId;
        const optId = btn.dataset.optionId;
        const type = btn.dataset.groupType;

        if (type === "single") {
          selections[groupId] = optId;
        } else {
          const arr = Array.isArray(selections[groupId]) ? [...selections[groupId]] : [];
          const idx = arr.indexOf(optId);
          if (idx === -1) {
            arr.push(optId);
          } else {
            arr.splice(idx, 1);
          }
          selections[groupId] = arr;
        }

        renderGroups();
        updateTotals();
      });
    });
  }

  function updateTotals() {
    if (!activeProduct) return;
    const { unitPrice } = window.LlecaStore.computeSelectionSummary(activeProduct, selections);
    const lineTotal = unitPrice * qty;
    qtyValueEl.textContent = String(qty);
    submitPriceEl.textContent = window.LlecaStore.formatARS(lineTotal);
    decQtyBtn.disabled = qty <= 1;
    decQtyBtn.classList.toggle("opacity-40", qty <= 1);
  }

  function openForProduct(productId, cartItemToEdit = null) {
    const product = window.LlecaStore.getProductById(productId);
    if (!product) return;
    if (!product.available && !cartItemToEdit) return;

    lastFocusedEl = document.activeElement;
    activeProduct = product;
    editingCartUid = cartItemToEdit ? cartItemToEdit.uid : null;

    if (cartItemToEdit) {
      selections = JSON.parse(JSON.stringify(cartItemToEdit.selections || window.LlecaStore.buildDefaultSelections(product)));
      qty = cartItemToEdit.qty || 1;
      noteInputEl.value = cartItemToEdit.note || "";
      submitLabelEl.textContent = "GUARDAR CAMBIOS";
    } else {
      selections = window.LlecaStore.buildDefaultSelections(product);
      qty = 1;
      noteInputEl.value = "";
      submitLabelEl.textContent = "AGREGAR AL PEDIDO";
    }

    imgEl.src = product.image;
    imgEl.alt = product.imageAlt || product.name;
    codeEl.textContent = `#${product.code}`;
    nameEl.textContent = product.name;
    descEl.textContent = product.description;
    if (dietaryNoteEl) {
      if (product.dietaryNote) {
        dietaryNoteEl.textContent = `● ${product.dietaryNote}`;
        dietaryNoteEl.classList.remove("hidden");
      } else {
        dietaryNoteEl.classList.add("hidden");
      }
    }
    basePriceEl.textContent = `Base ${window.LlecaStore.formatARS(product.price)}`;

    if (product.badge) {
      badgeEl.textContent = formatBadgeLabel(product.badge);
      badgeEl.classList.remove("hidden");
    } else {
      badgeEl.classList.add("hidden");
    }

    noteWrapEl.classList.toggle("hidden", !product.allowNotes);
    if (product.allowNotes) {
      if (product.id === "bolsa-granos-250") {
        noteInputEl.placeholder = "Ej: en grano entero, molido para espresso o filtro...";
      } else if (product.categoryId === "comer") {
        noteInputEl.placeholder = "Ej: bien doradito, servilletas extra, bolsa aparte...";
      } else {
        noteInputEl.placeholder = "Ej: extra caliente, poco hielo, sin azúcar...";
      }
    }

    renderGroups();
    updateTotals();

    const scrollBody = panelEl.querySelector(".overflow-y-auto");
    if (scrollBody) scrollBody.scrollTop = 0;

    rootEl.classList.remove("hidden");
    rootEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("overflow-hidden");

    requestAnimationFrame(() => {
      backdropEl.classList.add("is-open");
      panelEl.classList.add("is-open");
      closeBtn.focus();
    });
  }

  function close() {
    if (!rootEl || rootEl.classList.contains("hidden")) return;
    backdropEl.classList.remove("is-open");
    panelEl.classList.remove("is-open");
    rootEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overflow-hidden");

    setTimeout(() => {
      rootEl.classList.add("hidden");
      activeProduct = null;
      editingCartUid = null;
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }, 300);
  }

  function handleSubmit() {
    if (!activeProduct) return;
    const note = activeProduct.allowNotes ? noteInputEl.value.trim() : "";
    const wasEditing = Boolean(editingCartUid);

    if (editingCartUid) {
      window.LlecaStore.updateCartItem(editingCartUid, {
        selections,
        qty,
        note,
      });
      onToast(`Actualizaste ${activeProduct.name}`);
    } else {
      window.LlecaStore.addToCart({
        productId: activeProduct.id,
        selections,
        qty,
        note,
      });
      onToast(`+${qty} ${activeProduct.name} sumado`);
    }

    close();

    // Si estaba editando un ítem del carrito, volver automáticamente a la comanda
    if (wasEditing && window.LlecaCartDrawer) {
      setTimeout(() => {
        window.LlecaCartDrawer.open("cart");
      }, 280);
    }
  }

  function init({ toastCallback } = {}) {
    if (toastCallback) onToast = toastCallback;

    rootEl = document.getElementById("customModal");
    backdropEl = document.getElementById("customBackdrop");
    panelEl = document.getElementById("customPanel");
    imgEl = document.getElementById("customImg");
    codeEl = document.getElementById("customCode");
    badgeEl = document.getElementById("customBadge");
    nameEl = document.getElementById("customName");
    descEl = document.getElementById("customDesc");
    dietaryNoteEl = document.getElementById("customDietaryNote");
    basePriceEl = document.getElementById("customBasePrice");
    groupsContainer = document.getElementById("customGroupsContainer");
    noteWrapEl = document.getElementById("customNoteWrap");
    noteInputEl = document.getElementById("customNoteInput");
    qtyValueEl = document.getElementById("customQtyValue");
    decQtyBtn = document.getElementById("customDecQty");
    incQtyBtn = document.getElementById("customIncQty");
    submitBtn = document.getElementById("customSubmitBtn");
    submitLabelEl = document.getElementById("customSubmitLabel");
    submitPriceEl = document.getElementById("customSubmitPrice");
    closeBtn = document.getElementById("closeCustomBtn");

    if (!rootEl) return;

    closeBtn.addEventListener("click", close);
    backdropEl.addEventListener("click", close);

    decQtyBtn.addEventListener("click", () => {
      if (qty > 1) {
        qty -= 1;
        updateTotals();
      }
    });

    incQtyBtn.addEventListener("click", () => {
      if (qty < 99) {
        qty += 1;
        updateTotals();
      }
    });

    submitBtn.addEventListener("click", handleSubmit);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !rootEl.classList.contains("hidden")) {
        close();
      }
    });
  }

  return {
    init,
    openForProduct,
    close,
  };
})();
