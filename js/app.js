/**
 * ============================================================================
 * LLECAFÉ — ORQUESTADOR PRINCIPAL DE LA INTERFAZ DEL MENÚ
 * ============================================================================
 */

window.LlecaApp = (() => {
  let toastTimer = null;
  let sectionObserver = null;
  let isProgrammaticScroll = false;

  const CATEGORY_ICONS = {
    cafe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/></svg>`,
    frios: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
    especiales: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20"/><path d="m4.93 4.93 14.14 14.14"/><path d="M2 12h20"/><path d="m19.07 4.93-14.14 14.14"/></svg>`,
    comer: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.6 13.11 5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11Z"/><path d="m10.5 9.5-1-2.29C9.2 6.48 8.8 6 8 6H4.5C2.79 6 2 6.5 2 8.5a7.71 7.71 0 0 0 2 4.83"/><path d="M8 6c0-1.55.24-4-2-4-2 0-2.5 2.17-2.5 4"/><path d="m14.5 13.5 2.29 1c.73.3 1.21.7 1.21 1.5v3.5c0 1.71-.5 2.5-2.5 2.5a7.71 7.71 0 0 1-4.83-2"/><path d="M18 16c1.55 0 4-.24 4 2 0 2-2.17 2.5-4 2.5"/></svg>`,
    extras: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`,
  };

  function showToast(message) {
    const toast = document.getElementById("streetToast");
    const textEl = document.getElementById("streetToastText");
    if (!toast || !textEl) return;

    const drawerOpen = !document.getElementById("cartDrawerRoot")?.classList.contains("hidden");
    const modalOpen = !document.getElementById("customModal")?.classList.contains("hidden");
    toast.classList.toggle("is-top", drawerOpen || modalOpen);

    textEl.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2100);
  }

  function toTitleStatus(label) {
    if (!label) return "";
    return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  }

  function renderStoreChrome() {
    const { state, getStoreStatus } = window.LlecaStore;
    const store = state.catalog.store;
    const status = getStoreStatus(store);
    const prettyStatus = toTitleStatus(status.label);

    const statusBadge = document.getElementById("storeStatusBadge");
    const statusDot = document.getElementById("storeStatusDot");
    const statusText = document.getElementById("storeStatusText");
    const heroSchedule = document.getElementById("heroScheduleText");
    const kioskSchedule = document.getElementById("kioskScheduleText");
    const locationHeader = document.getElementById("headerLocationLabel");
    const locationMobile = document.getElementById("headerLocationMobile");
    const subLocation = document.getElementById("headerSubLocation");

    if (locationHeader) locationHeader.textContent = store.locationLabel;
    if (locationMobile) {
      locationMobile.textContent = store.locationLabel.replace("BUENOS AIRES", "BS. AS.");
    }
    if (subLocation && store.neighborhood) {
      subLocation.textContent = store.neighborhood;
    }
    if (heroSchedule) heroSchedule.textContent = `${prettyStatus} · ${status.detail}`;
    if (kioskSchedule) kioskSchedule.textContent = store.scheduleLabel;

    if (statusBadge && statusDot && statusText) {
      statusText.textContent = status.label;
      statusBadge.title = status.detail;
      if (status.isOpen) {
        statusBadge.className =
          "inline-flex items-center gap-1.5 mt-0.5 text-green font-mono-tech text-[10px] sm:text-[11px] font-semibold tracking-wider";
        statusDot.className = "w-2 h-2 rounded-full bg-green";
      } else {
        statusBadge.className =
          "inline-flex items-center gap-1.5 mt-0.5 text-terracotta-dark font-mono-tech text-[10px] sm:text-[11px] font-semibold tracking-wider";
        statusDot.className = "w-2 h-2 rounded-full bg-terracotta";
      }
    }
  }

  function renderCategoryTabs() {
    const container = document.getElementById("categoryTabs");
    if (!container) return;
    const { state, escapeHTML } = window.LlecaStore;

    container.innerHTML = state.catalog.categories
      .map((cat) => {
        const isActive = state.activeCategoryId === cat.id;
        const icon = CATEGORY_ICONS[cat.id] || "";
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isActive ? "true" : "false"}"
            data-cat-tab="${escapeHTML(cat.id)}"
            class="cat-tab shrink-0 min-h-[42px] px-4 py-1.5 font-display text-sm sm:text-base uppercase tracking-wider inline-flex items-center gap-2 ${
              isActive ? "is-active" : ""
            }"
          >
            ${icon}
            <span>${escapeHTML(cat.name)}</span>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll("[data-cat-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.dataset.catTab;
        if (window.LlecaStore.state.searchQuery.trim() !== "") {
          const searchInput = document.getElementById("menuSearchInput");
          if (searchInput) searchInput.value = "";
          document.getElementById("clearSearchBtn")?.classList.add("hidden");
          window.LlecaStore.setSearchQuery("");
        }

        window.LlecaStore.setActiveCategory(catId);
        updateActiveTabVisual(catId);

        const targetSection = document.getElementById(`cat-${catId}`);
        if (targetSection) {
          isProgrammaticScroll = true;
          clearTimeout(window.__llecaScrollGuard);
          targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
          window.__llecaScrollGuard = setTimeout(() => {
            isProgrammaticScroll = false;
          }, 950);
        }
      });
    });
  }

  function updateActiveTabVisual(catId) {
    const container = document.getElementById("categoryTabs");
    if (!container) return;
    container.querySelectorAll("[data-cat-tab]").forEach((btn) => {
      const active = btn.dataset.catTab === catId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      if (active) {
        const targetLeft = btn.offsetLeft - container.clientWidth / 2 + btn.clientWidth / 2;
        container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    });
  }

  function formatBadgeLabel(raw) {
    if (!raw) return "";
    const lower = raw.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }

  function formatCategoryKicker(raw) {
    if (!raw) return "";
    const parts = raw.split("//");
    if (parts.length === 2) {
      const num = parts[0].trim();
      const label = parts[1].trim().toLowerCase();
      return `${num} / ${label.charAt(0).toUpperCase() + label.slice(1)}`;
    }
    return raw;
  }

  function buildProductCardHtml(product) {
    const { formatARS, escapeHTML, getProductCartCount } = window.LlecaStore;
    const inCartQty = getProductCartCount(product.id);
    const soldOut = !product.available;

    const badgeStyle =
      product.badge === "MÁS PEDIDO" || product.badge === "ESPECIAL" || product.badge === "HIT DE VEREDA"
        ? "bg-terracotta text-cream"
        : soldOut
        ? "bg-asphalt/85 text-cream"
        : "bg-green text-cream";

    const stockCopy = soldOut
      ? formatBadgeLabel(product.stockLabel || "Sin stock")
      : "Disponible";

    return `
      <article
        data-product-card="${escapeHTML(product.id)}"
        class="street-card p-3 sm:p-4 flex flex-col ${soldOut ? "is-soldout opacity-65" : "cursor-pointer"}"
      >
        <!-- Fotografía editorial enmarcada y redondeada (Ref 2 + geometría circular) -->
        <div class="relative aspect-square sm:aspect-[4/3] w-full rounded-[18px] overflow-hidden bg-cream-kraft">
          <img
            src="${escapeHTML(product.image)}"
            alt="${escapeHTML(product.imageAlt || product.name)}"
            width="800"
            height="600"
            loading="lazy"
            decoding="async"
            class="card-photo w-full h-full object-cover ${soldOut ? "grayscale" : ""}"
          />

          <div class="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            ${
              product.badge
                ? `<span class="px-2.5 py-0.5 rounded-full font-mono-tech text-[9.5px] sm:text-[10px] font-medium tracking-wide ${badgeStyle}">${escapeHTML(
                    formatBadgeLabel(product.badge)
                  )}</span>`
                : ""
            }
          </div>

          ${
            inCartQty > 0
              ? `<span class="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-terracotta text-cream font-mono-tech text-[10px] sm:text-[11px] font-semibold">
                  ×${inCartQty}
                </span>`
              : ""
          }
        </div>

        <!-- Contenido con aire interno -->
        <div class="pt-3.5 px-1 pb-1 flex-1 flex flex-col justify-between gap-4">
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] sm:text-[11px] ${
              soldOut ? "text-terracotta-dark font-medium" : "text-green font-medium"
            }">
              <span class="w-1.5 h-1.5 rounded-full ${soldOut ? "bg-terracotta" : "bg-green"}"></span>
              ${escapeHTML(stockCopy)}
            </span>

            <h3 class="font-display text-[22px] sm:text-[26px] leading-[1.04] text-asphalt">
              ${escapeHTML(product.name)}
            </h3>
            <p class="text-[13px] sm:text-[14.5px] text-asphalt/68 leading-snug sm:leading-relaxed line-clamp-3">
              ${escapeHTML(product.description)}
            </p>
          </div>

          <div class="pt-3 border-t border-asphalt/[0.08] flex items-center justify-between gap-2">
            <span class="font-mono-tech text-[15px] sm:text-lg font-semibold text-asphalt tabular-price">${formatARS(product.price)}</span>

            ${
              soldOut
                ? `<span class="min-h-[40px] px-3 rounded-full inline-flex items-center justify-center border border-asphalt/[0.14] bg-cream-kraft/70 text-asphalt/55 font-mono-tech text-[11px] font-medium">
                    Agotado
                  </span>`
                : `<button
                    type="button"
                    data-quick-add="${escapeHTML(product.id)}"
                    aria-label="Agregar ${escapeHTML(product.name)} al pedido"
                    class="quick-add-btn w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-asphalt/[0.16] bg-cream hover:bg-green hover:border-green hover:text-cream text-green font-mono-tech text-lg font-medium flex items-center justify-center transition-colors duration-200 shrink-0"
                    title="Sumar rápido al pedido"
                  >
                    +
                  </button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function renderMenuSections() {
    const container = document.getElementById("menuSectionsContainer");
    const emptyEl = document.getElementById("menuEmptyState");
    const searchHintEl = document.getElementById("searchResultsMeta");
    if (!container) return;

    const { state, escapeHTML } = window.LlecaStore;
    const rawQ = state.searchQuery.trim();
    const q = normalizeText(rawQ);

    let totalMatches = 0;

    const htmlParts = state.catalog.categories
      .map((cat) => {
        const items = state.catalog.products.filter((p) => {
          if (p.categoryId !== cat.id) return false;
          if (!q) return true;
          return (
            normalizeText(p.name).includes(q) ||
            normalizeText(p.description).includes(q) ||
            (p.badge && normalizeText(p.badge).includes(q)) ||
            normalizeText(cat.name).includes(q)
          );
        });

        if (items.length === 0) return "";
        totalMatches += items.length;
        const countFormatted = String(items.length).padStart(2, "0");

        return `
          <section id="cat-${escapeHTML(cat.id)}" data-section-cat="${escapeHTML(cat.id)}" class="menu-section pt-10 sm:pt-14">
            <!-- Encabezado editorial inspirado en Ref 2: índice mono + título verde con punto terracota + contador 05 -->
            <div class="pb-4 mb-5 border-b border-asphalt/[0.12] space-y-1.5">
              <p class="font-mono-tech text-[11px] tracking-[0.08em] text-asphalt/60">${escapeHTML(
                formatCategoryKicker(cat.kicker)
              )}</p>
              <h2 class="font-display text-4xl sm:text-5xl uppercase leading-none text-green">
                ${escapeHTML(cat.name)}<span class="text-terracotta">.</span>
              </h2>
              <div class="flex items-baseline justify-between gap-4 pt-0.5">
                <p class="text-sm sm:text-[15px] text-asphalt/68 max-w-md leading-snug">${escapeHTML(cat.description)}</p>
                <span class="shrink-0 font-mono-tech text-xs text-asphalt/55 tabular-price">${countFormatted}</span>
              </div>
            </div>

            <!-- Grid de 2 columnas en mobile (como Ref 2) y 3 en desktop -->
            <div class="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
              ${items.map(buildProductCardHtml).join("")}
            </div>
          </section>
        `;
      })
      .filter(Boolean);

    if (searchHintEl) {
      if (q) {
        searchHintEl.textContent = `${totalMatches} ${totalMatches === 1 ? "resultado" : "resultados"} para "${state.searchQuery.trim()}"`;
        searchHintEl.classList.remove("hidden");
      } else {
        searchHintEl.classList.add("hidden");
      }
    }

    if (totalMatches === 0) {
      container.innerHTML = "";
      emptyEl.classList.remove("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    container.innerHTML = htmlParts.join("");

    container.querySelectorAll("[data-product-card]").forEach((card) => {
      card.addEventListener("click", () => {
        const pid = card.dataset.productCard;
        const p = window.LlecaStore.getProductById(pid);
        if (!p || !p.available) return;
        window.LlecaCustomization.openForProduct(pid);
      });
    });

    container.querySelectorAll("[data-quick-add]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pid = btn.dataset.quickAdd;
        const p = window.LlecaStore.getProductById(pid);
        if (!p || !p.available) return;

        btn.classList.remove("animate-bump");
        void btn.offsetWidth;
        btn.classList.add("animate-bump");

        window.LlecaStore.addToCart({
          productId: p.id,
          selections: window.LlecaStore.buildDefaultSelections(p),
          qty: 1,
          note: "",
        });
        showToast(`+1 ${p.name} sumado al pedido`);
      });
    });

    setupSectionScrollSpy();
  }

  function setupSectionScrollSpy() {
    if (sectionObserver) sectionObserver.disconnect();
    const sections = document.querySelectorAll("[data-section-cat]");
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    sectionObserver = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScroll) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const catId = visible[0].target.dataset.sectionCat;
          window.LlecaStore.setActiveCategory(catId);
          updateActiveTabVisual(catId);
        }
      },
      {
        rootMargin: "-145px 0px -60% 0px",
        threshold: 0.01,
      }
    );

    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  function renderCartIndicators(animate = false) {
    const { getCartTotals, formatARS } = window.LlecaStore;
    const { units, total } = getCartTotals();

    const headerCount = document.getElementById("headerCartCount");
    const headerBtn = document.getElementById("headerCartBtn");
    const bar = document.getElementById("mobileCartBar");
    const barUnits = document.getElementById("barCartUnits");
    const barTotal = document.getElementById("barCartTotal");

    if (headerCount) {
      headerCount.textContent = String(units);
    }

    if (bar && barUnits && barTotal) {
      barUnits.textContent = String(units);
      barTotal.textContent = formatARS(total);
      bar.classList.toggle("is-visible", units > 0);
    }

    if (animate && units > 0 && headerBtn) {
      headerBtn.classList.remove("animate-bump");
      void headerBtn.offsetWidth;
      headerBtn.classList.add("animate-bump");
    }
  }

  async function bootstrapCatalog() {
    const loadingEl = document.getElementById("menuLoadingState");
    const errorEl = document.getElementById("menuErrorState");
    const errorMsgEl = document.getElementById("menuErrorMessage");

    loadingEl?.classList.remove("hidden");
    errorEl?.classList.add("hidden");

    try {
      const catalog = await window.LlecaRepository.loadMenu();
      window.LlecaStore.setCatalog(catalog);
      loadingEl?.classList.add("hidden");
      renderStoreChrome();
      renderCategoryTabs();
      renderMenuSections();
      renderCartIndicators(false);
    } catch (err) {
      loadingEl?.classList.add("hidden");
      errorEl?.classList.remove("hidden");
      if (errorMsgEl) {
        errorMsgEl.textContent = err?.message || "No pudimos cargar el menú en este momento.";
      }
    }
  }

  function bindGlobalEvents() {
    document.getElementById("heroMenuCta")?.addEventListener("click", () => {
      document.getElementById("menuStart")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("headerCartBtn")?.addEventListener("click", () => {
      window.LlecaCartDrawer.open("cart");
    });
    document.getElementById("openCartBarBtn")?.addEventListener("click", () => {
      window.LlecaCartDrawer.open("cart");
    });

    document.getElementById("replayShutterBtn")?.addEventListener("click", () => {
      window.LlecaShutter.replay();
    });
    document.getElementById("footerShutterBtn")?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => window.LlecaShutter.replay(), 280);
    });

    const searchInput = document.getElementById("menuSearchInput");
    const clearSearchBtn = document.getElementById("clearSearchBtn");
    const resetEmptyBtn = document.getElementById("resetSearchBtn");

    searchInput?.addEventListener("input", (e) => {
      const val = e.target.value;
      clearSearchBtn?.classList.toggle("hidden", !val);
      window.LlecaStore.setSearchQuery(val);

      // Si el usuario buscó estando scrolleado hacia abajo, volver al inicio de resultados
      if (val.trim()) {
        const navEl = document.getElementById("menuStart");
        const resultsEl = document.getElementById("menuSectionsContainer");
        if (navEl && resultsEl) {
          const resultsTop = resultsEl.getBoundingClientRect().top;
          const navBottom = navEl.getBoundingClientRect().bottom;
          if (resultsTop < navBottom - 16) {
            window.scrollTo({
              top: Math.max(0, window.scrollY + resultsTop - navBottom - 12),
              behavior: "smooth",
            });
          }
        }
      }
    });

    const resetSearch = () => {
      if (searchInput) searchInput.value = "";
      clearSearchBtn?.classList.add("hidden");
      window.LlecaStore.setSearchQuery("");
    };

    clearSearchBtn?.addEventListener("click", resetSearch);
    resetEmptyBtn?.addEventListener("click", resetSearch);

    document.getElementById("retryLoadBtn")?.addEventListener("click", bootstrapCatalog);

    window.LlecaStore.subscribe((_, event) => {
      if (event === "search") {
        renderMenuSections();
      } else if (event.startsWith("cart:")) {
        renderCartIndicators(event === "cart:add");
        renderMenuSections();
      }
    });
  }

  function init() {
    window.LlecaShutter.init();
    window.LlecaCustomization.init({ toastCallback: showToast });
    window.LlecaCartDrawer.init({ toastCallback: showToast });
    bindGlobalEvents();
    bootstrapCatalog();
  }

  document.addEventListener("DOMContentLoaded", init);

  return { showToast };
})();
