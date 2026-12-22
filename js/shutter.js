/**
 * ============================================================================
 * LLECAFÉ — OPEN THE SHUTTER (PERSIANA METÁLICA INTRO)
 * ============================================================================
 * Secuencia:
 *   1. Aparece el logo graffiti LLECAFÉ sobre la persiana verde inglés.
 *   2. Se muestra el lema "TOMÁ CAFÉ EN LA LLECA."
 *   3. La persiana se levanta con una animación fluida revelando el menú.
 *
 * Incluye:
 *   - Opción explícita "OMITIR" o toque/tecla para levantar al instante.
 *   - Memoria de sesión en `sessionStorage` para no repetirla en la misma visita.
 *   - Soporte para `prefers-reduced-motion`.
 *   - Replay manual desde el botón del header o footer.
 */

window.LlecaShutter = (() => {
  const SESSION_KEY = "llecafe_shutter_seen_v1";

  let screenEl = null;
  let liftBtn = null;
  let skipBtn = null;
  let timers = [];
  let isLifted = false;
  let touchStartY = null;

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function hasSeenInSession() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markSeenInSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Silencioso si sessionStorage no está disponible
    }
  }

  function hideImmediately() {
    clearTimers();
    isLifted = true;
    if (!screenEl) return;
    screenEl.classList.add("is-lifted", "is-gone");
    screenEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overflow-hidden");
  }

  function lift(instant = false) {
    if (!screenEl || isLifted) return;
    clearTimers();
    isLifted = true;
    markSeenInSession();

    if (instant || prefersReducedMotion()) {
      hideImmediately();
      return;
    }

    screenEl.classList.add("is-lifted");
    screenEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("overflow-hidden");

    const hideTimer = setTimeout(() => {
      if (isLifted && screenEl) {
        screenEl.classList.add("is-gone");
      }
    }, 1080);
    timers.push(hideTimer);
  }

  function playSequence({ autoLift = true } = {}) {
    if (!screenEl) return;
    clearTimers();
    isLifted = false;

    screenEl.classList.remove("is-gone", "is-lifted", "stage-logo", "stage-tagline");
    screenEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("overflow-hidden");

    // Forzar reflow para que la transición arranque desde cerrado
    void screenEl.offsetWidth;

    if (prefersReducedMotion()) {
      screenEl.classList.add("stage-logo", "stage-tagline");
      if (autoLift) {
        timers.push(setTimeout(() => lift(true), 800));
      }
      return;
    }

    // 1. Aparece el logo graffiti
    timers.push(
      setTimeout(() => {
        screenEl.classList.add("stage-logo");
      }, 90)
    );

    // 2. Aparece "TOMÁ CAFÉ EN LA LLECA."
    timers.push(
      setTimeout(() => {
        screenEl.classList.add("stage-tagline");
      }, 480)
    );

    // 3. Comienza a levantarse la persiana automáticamente (breve y ágil)
    if (autoLift) {
      timers.push(
        setTimeout(() => {
          lift(false);
        }, 1950)
      );
    }
  }

  function replay() {
    playSequence({ autoLift: true });
  }

  function init() {
    screenEl = document.getElementById("shutterScreen");
    liftBtn = document.getElementById("shutterLiftBtn");
    skipBtn = document.getElementById("shutterSkipBtn");

    if (!screenEl) return;

    if (skipBtn) {
      skipBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        lift(true);
      });
    }

    if (liftBtn) {
      liftBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        lift(false);
      });
    }

    // Tocar sobre la persiana la levanta al momento
    screenEl.addEventListener("click", () => {
      lift(false);
    });

    // Deslizar hacia arriba en mobile levanta la persiana
    screenEl.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches && e.touches[0]) {
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );

    screenEl.addEventListener(
      "touchmove",
      (e) => {
        if (touchStartY === null || !e.touches || !e.touches[0]) return;
        const deltaY = touchStartY - e.touches[0].clientY;
        if (deltaY > 40) {
          touchStartY = null;
          lift(false);
        }
      },
      { passive: true }
    );

    // Accesibilidad teclado: ESC o Enter/Espacio
    document.addEventListener("keydown", (e) => {
      if (isLifted) return;
      if (e.key === "Escape") {
        lift(true);
      } else if (e.key === "Enter" || e.key === " ") {
        if (document.activeElement === skipBtn) return;
        e.preventDefault();
        lift(false);
      }
    });

    if (hasSeenInSession()) {
      hideImmediately();
    } else {
      playSequence({ autoLift: true });
    }
  }

  return {
    init,
    replay,
    lift,
  };
})();
