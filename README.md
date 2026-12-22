# LLECAFÉ — Menú Digital Interactivo

> **"TOMÁ CAFÉ EN LA LLECA. Buen café. Cero vueltas."**  
> Caso de estudio de diseño UX/UI mobile-first y desarrollo frontend para una marca independiente de café de especialidad al paso en **Villa Luro, Buenos Aires**.

---

## Concepto & Dirección de Arte

LLECAFÉ cruza la cultura del kiosco de diarios porteño con el café de especialidad y el arte urbano. En lugar de una plantilla genérica de restaurante, la interfaz traduce la identidad física del puesto a una experiencia digital **street editorial** rápida, legible y con personalidad propia:

- **Paleta institucional estricta:**
  - English Green `#1B4332` (identidad principal)
  - Warm Cream `#FAF3E6` (fondo con grano sutil de papel impreso)
  - Urban Terracotta `#C65B36` (acentos y acciones clave)
  - Asphalt Black `#1A1A1A` (tinta, contraste y filetes)
- **Sistema tipográfico:**
  - `Barlow Condensed ExtraBold` — titulares y categorías
  - `Barlow Semi Condensed` — descripciones y lectura cómoda en mobile
  - `IBM Plex Mono` (`tabular-nums`) — precios en ARS, comanda impresa, horarios y metadatos

---

## Funcionalidades clave

1. **Open the Shutter (Persiana metálica animada):** Bienvenida inmersiva con la persiana verde graffiteada, opción **Omitir**, soporte táctil/teclado (`Escape`), `prefers-reduced-motion` y memoria por sesión (`sessionStorage`).
2. **Menú mobile-first sin fricción:**
   - Estado **Abierto / Cerrado** calculado dinámicamente según los horarios de Buenos Aires (`America/Argentina/Buenos_Aires`), con override manual desde configuración.
   - Navegación sticky por categorías (`CAFÉ`, `FRÍOS`, `ESPECIALES`, `ALGO PARA COMER`, `EXTRAS`) con scroll suave y scroll-spy.
   - Buscador instantáneo **insensible a tildes** (`"chipa"` encuentra *Tostado de Chipá*, `"frio"` encuentra *FRÍOS*) con auto-scroll a resultados.
3. **Personalización dinámica por producto:** Cada producto define solo las opciones que le aplican (tamaño, extracción, temperatura, tipo de leche, extras y observaciones contextuales) con recálculo de precio en tiempo real y control de stock (`Agotado`).
4. **Carrito persistente + Upsell inteligente:**
   - Persistencia automática en `localStorage`, edición de personalizaciones desde la comanda y soporte de ítems idénticos con configuraciones distintas en líneas separadas.
   - Sugerencia discreta de acompañamiento (*"¿Lo acompañás con algo del horno?"*) cuando el pedido contiene bebidas y aún no incluye pastelería, orientada a elevar el ticket promedio.
5. **Checkout en 2 pasos, Ticket de Comanda y WhatsApp:**
   - Elección de modalidad (**Retiro por ventanilla** o **Tomar en el local**), método de pago configurable, validación de nombre y ticket impreso con fecha/hora actual, alineación tabular (`CANT / DETALLE / IMPORTE`) y demora habitual orientativa.
   - Generación automática de mensaje limpio y codificado para `https://wa.me/...` + botón **Copiar texto**, aclarando honestamente que la confirmación final depende del puesto.

---

## Arquitectura & Performance

Proyecto 100% estático (HTML5 + Tailwind CSS + JavaScript modular sin bundler), preparado para desplegar en **Netlify** o **GitHub Pages** en segundos y desacoplado de la fuente de datos para conectar un CMS o API sin rehacer la interfaz:

```text
llecafe/
├── index.html               # Estructura semántica, SEO, Open Graph y PWA manifest
├── manifest.webmanifest     # Metadatos instalables mobile
├── css/styles.css           # Sistema street editorial, textura papel, persiana y motion
├── data/menu-data.js        # Fuente única administrable (productos, precios, horarios, upsell, WhatsApp)
├── js/
│   ├── repository.js        # Capa de acceso a datos preparada para CMS/API REST
│   ├── store.js             # Estado reactivo, persistencia localStorage y horario Bs. As.
│   ├── shutter.js           # Secuencia Open the Shutter + memoria de sesión
│   ├── customization.js     # Modal / bottom sheet de personalización (agregar y editar)
│   ├── cart-checkout.js     # Comanda, upsell, checkout en 2 pasos, ticket y WhatsApp
│   └── app.js               # Render del menú, scroll-spy, búsqueda normalizada y feedback
└── assets/
    ├── favicon.svg          # Favicon vectorial de marca
    ├── README.md            # Guía para sustituir fotografías
    └── products/*.webp      # Fotografía editorial optimizada en WebP (~30–68 KB c/u)
```

### Optimización & Pruebas de Usuario
- **Reducción de peso de assets de >88%** convirtiendo logos con transparencia y fotografía editorial a **WebP** (`~30–80 KB` por archivo), con `fetchpriority="high"` en Hero y `loading="lazy"` + `decoding="async"` en catálogo.
- **Pruebas de usuario con 5 perfiles reales** (`375px`, `390px`, `430px` y `1280px`): se detectaron y resolvieron búsquedas sin tildes, duplicación de ícono `×` nativo, auto-scroll a resultados, regreso automático al carrito al editar un ítem, touch targets `>= 40px` y safe-areas de iOS Safari.

---

## Personalización y Deploy rápido

1. Editá productos, precios, horarios, upsell y el número real de WhatsApp (`store.whatsapp.phone`) en [`data/menu-data.js`](data/menu-data.js).
2. Subí el repositorio a **Netlify** o **GitHub Pages** apuntando a la raíz (sin paso de build).
3. Actualizá `<meta property="og:image">` en [`index.html`](index.html) con la URL absoluta de tu deploy para habilitar la miniatura al compartir por WhatsApp y redes.
