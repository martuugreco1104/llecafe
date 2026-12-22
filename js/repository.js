/**
 * ============================================================================
 * LLECAFÉ — CAPA DE REPOSITORIO DE MENÚ (CMS / API READY)
 * ============================================================================
 * Desacopla la interfaz de la fuente de datos.
 * Hoy lee `window.LLECAFE_DATA` (local y editable sin build).
 * Mañana podés apuntar `API_ENDPOINT` a tu backend, Strapi, Sanity o JSON remoto
 * sin cambiar ningún componente de UI.
 */

window.LlecaRepository = (() => {
  const CONFIG = {
    // Cambiar por una URL real cuando exista un CMS o backend (ej. "/api/menu")
    API_ENDPOINT: null,
    REQUEST_TIMEOUT_MS: 6000,
  };

  function validateCatalog(data) {
    if (!data || !data.store || !Array.isArray(data.categories) || !Array.isArray(data.products)) {
      throw new Error("Estructura de menú inválida. Verificá data/menu-data.js.");
    }
    return data;
  }

  async function loadMenu() {
    if (CONFIG.API_ENDPOINT) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(CONFIG.API_ENDPOINT, {
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Error al consultar el menú (HTTP ${res.status}).`);
        }
        const remote = await res.json();
        return validateCatalog(remote);
      } finally {
        clearTimeout(timer);
      }
    }

    // Lectura local inmediata (sin latencia artificial bloqueante)
    return new Promise((resolve, reject) => {
      try {
        const local = validateCatalog(window.LLECAFE_DATA);
        resolve(local);
      } catch (err) {
        reject(err);
      }
    });
  }

  return {
    loadMenu,
  };
})();
