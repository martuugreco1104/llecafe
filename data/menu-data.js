/**
 * ============================================================================
 * LLECAFÉ — CONFIGURACIÓN Y CATÁLOGO ADMINISTRABLE
 * ============================================================================
 * Este archivo centraliza todo el contenido del menú digital para que puedas
 * editar productos, precios, fotos, disponibilidad, opciones, horarios y
 * WhatsApp sin tocar el código de la interfaz.
 *
 * Preparado para migrarse a un panel administrativo o CMS headless:
 * ver `js/repository.js` para conectar una API externa manteniendo el mismo
 * esquema de datos.
 */

window.LLECAFE_DATA = {
  schemaVersion: "1.0.0",

  store: {
    name: "LLECAFÉ",
    tagline: "TOMÁ CAFÉ EN LA LLECA.",
    subtitle: "Buen café. Cero vueltas.",
    locationLabel: "VILLA LURO · BUENOS AIRES",
    neighborhood: "Villa Luro, CABA",
    kioskNote: "Puesto de café de especialidad al paso",
    currency: "ARS",
    locale: "es-AR",
    timezone: "America/Argentina/Buenos_Aires",

    /**
     * CONFIGURACIÓN DE WHATSAPP
     * Reemplazá `phone` por el número real del local en formato internacional
     * SIN signos ni espacios (ej: "54911XXXXXXXX").
     * Mientras quede vacío (""), la app generará el mensaje listo para copiar
     * o abrir WhatsApp eligiendo el contacto manualmente, sin inventar números.
     */
    whatsapp: {
      phone: "",
      displayLabel: "WhatsApp del puesto (configurar en data/menu-data.js)",
    },

    /**
     * ESTADO DEL LOCAL
     * - forceStatus: null -> calcula automáticamente según `schedule` (hora Bs. As.)
     * - forceStatus: "open" -> fuerza estado ABIERTO
     * - forceStatus: "closed" -> fuerza estado CERRADO
     */
    forceStatus: null,
    scheduleLabel: "LUN A SÁB · 08:00 A 20:00 · DOM · 09:30 A 19:00",
    schedule: {
      // 0 = Domingo, 1 = Lunes ... 6 = Sábado
      0: [{ open: "09:30", close: "19:00" }],
      1: [{ open: "08:00", close: "20:00" }],
      2: [{ open: "08:00", close: "20:00" }],
      3: [{ open: "08:00", close: "20:00" }],
      4: [{ open: "08:00", close: "20:00" }],
      5: [{ open: "08:00", close: "20:00" }],
      6: [{ open: "08:00", close: "20:00" }],
    },

    /**
     * TIEMPO HABITUAL DE PREPARACIÓN (informativo, sin tracking simulado)
     */
    prepTimeLabel: "Preparación habitual: 5 a 8 min",

    /**
     * SUGERENCIA DE ACOMPAÑAMIENTO (UPSELL) EN EL CARRITO
     * Se muestra automáticamente si el pedido tiene bebidas pero todavía no incluye comida.
     */
    upsell: {
      enabled: true,
      title: "¿Lo acompañás con algo del horno?",
      triggerCategories: ["cafe", "frios", "especiales"],
      excludeCategory: "comer",
      productIds: ["medialunas-manteca", "tostado-chipa", "alfajor-ddl"],
      maxItems: 2,
    },

    pickupModes: [
      {
        id: "ventanilla",
        label: "Retiro por ventanilla",
        description: "Pasás por la esquina en Villa Luro y lo retirás al paso.",
        enabled: true,
      },
      {
        id: "local",
        label: "Tomar en el local",
        description: "Lo disfrutás en nuestras mesitas de la vereda en Villa Luro.",
        enabled: true,
      },
    ],

    paymentMethods: [
      {
        id: "efectivo",
        label: "Efectivo",
        hint: "Pagás en el puesto",
        enabled: true,
      },
      {
        id: "transferencia",
        label: "Transferencia",
        hint: "Alias / CBU al confirmar por WhatsApp",
        enabled: true,
      },
      {
        id: "qr",
        label: "QR / Billetera virtual",
        hint: "Escaneás directamente en el puesto",
        enabled: true,
      },
    ],
  },

  /**
   * GRUPOS DE PERSONALIZACIÓN REUTILIZABLES
   * Cada producto elige exactamente qué grupos le aplican en `optionGroupIds`.
   */
  optionGroups: {
    espresso_size: {
      id: "espresso_size",
      title: "Extracción",
      type: "single",
      required: true,
      options: [
        { id: "simple", label: "Simple", detail: "30 ml · 1 shot", priceDelta: 0 },
        { id: "doble", label: "Doble", detail: "60 ml · 2 shots", priceDelta: 700 },
      ],
    },
    hot_size: {
      id: "hot_size",
      title: "Tamaño",
      type: "single",
      required: true,
      options: [
        { id: "chico", label: "Chico", detail: "180 ml · 6 oz", priceDelta: 0 },
        { id: "mediano", label: "Mediano", detail: "240 ml · 8 oz", priceDelta: 500 },
        { id: "grande", label: "Grande", detail: "360 ml · 12 oz", priceDelta: 1000 },
      ],
    },
    cold_size: {
      id: "cold_size",
      title: "Tamaño",
      type: "single",
      required: true,
      options: [
        { id: "mediano", label: "Mediano", detail: "300 ml con hielo", priceDelta: 0 },
        { id: "grande", label: "Grande", detail: "450 ml con hielo", priceDelta: 900 },
      ],
    },
    milk_type: {
      id: "milk_type",
      title: "Tipo de leche",
      type: "single",
      required: true,
      options: [
        { id: "entera", label: "Entera", detail: "Clásica bien cremosa", priceDelta: 0 },
        { id: "descremada", label: "Descremada", detail: "Más liviana", priceDelta: 0 },
        { id: "vegetal_avena", label: "Vegetal · Avena", detail: "Barista edition", priceDelta: 700 },
        { id: "vegetal_almendras", label: "Vegetal · Almendras", detail: "Sin azúcar agregada", priceDelta: 700 },
      ],
    },
    coffee_extras: {
      id: "coffee_extras",
      title: "Extras",
      type: "multiple",
      required: false,
      options: [
        { id: "shot_extra", label: "Shot adicional de espresso", detail: "Doble intensidad", priceDelta: 900 },
        { id: "syrup_vainilla", label: "Syrup de vainilla", detail: "Almíbar artesanal", priceDelta: 600 },
        { id: "syrup_caramelo", label: "Syrup de caramelo salado", detail: "Hecho en casa", priceDelta: 600 },
        { id: "cacao_canela", label: "Cacao amargo / Canela", detail: "Espolvoreado arriba", priceDelta: 250 },
      ],
    },
    espresso_extras: {
      id: "espresso_extras",
      title: "Extras",
      type: "multiple",
      required: false,
      options: [
        { id: "shot_extra", label: "Shot adicional de espresso", detail: "Extra carga", priceDelta: 900 },
        { id: "soda_chica", label: "Vasito de soda fría", detail: "Para limpiar el paladar", priceDelta: 0 },
      ],
    },
    cold_extras: {
      id: "cold_extras",
      title: "Extras",
      type: "multiple",
      required: false,
      options: [
        { id: "shot_extra", label: "Shot adicional de espresso", detail: "Más power", priceDelta: 900 },
        { id: "syrup_vainilla", label: "Syrup de vainilla", detail: "Almíbar artesanal", priceDelta: 600 },
        { id: "syrup_avellana", label: "Syrup de avellanas", detail: "Tostado suave", priceDelta: 600 },
        { id: "leche_vegetal_dash", label: "Toque de leche vegetal", detail: "Avena o almendras", priceDelta: 500 },
      ],
    },
    tonic_extras: {
      id: "tonic_extras",
      title: "Extras",
      type: "multiple",
      required: false,
      options: [
        { id: "shot_extra", label: "Shot adicional de espresso", detail: "Doble carga", priceDelta: 900 },
        { id: "citrico_extra", label: "Rodaja extra de naranja / pomelo", detail: "Fresco del día", priceDelta: 300 },
      ],
    },
    special_temp: {
      id: "special_temp",
      title: "Cómo lo querés",
      type: "single",
      required: true,
      options: [
        { id: "caliente", label: "Caliente", detail: "Vaso térmico kraft", priceDelta: 0 },
        { id: "frio", label: "Con hielo", detail: "Vaso frío transparente", priceDelta: 200 },
      ],
    },
    food_temp: {
      id: "food_temp",
      title: "Servicio",
      type: "single",
      required: true,
      options: [
        { id: "calentito", label: "Calentito", detail: "Golpe de horno antes de salir", priceDelta: 0 },
        { id: "ambiente", label: "A temperatura ambiente", detail: "Listo al instante", priceDelta: 0 },
      ],
    },
    food_extras: {
      id: "food_extras",
      title: "Para acompañar",
      type: "multiple",
      required: false,
      options: [
        { id: "dip_ddl", label: "Dip de dulce de leche", detail: "Repostero artesanal", priceDelta: 650 },
        { id: "dip_queso", label: "Queso crema + ciboulette", detail: "Fresco", priceDelta: 650 },
      ],
    },
  },

  /**
   * CATEGORÍAS PRINCIPALES DEL MENÚ
   */
  categories: [
    {
      id: "cafe",
      name: "CAFÉ",
      kicker: "01 // BARRA DE ESPRESSO",
      description: "Granos de especialidad tueste medio, calibrados cada mañana en la esquina.",
    },
    {
      id: "frios",
      name: "FRÍOS",
      kicker: "02 // CON HIELO Y VEREDA",
      description: "Extracciones frías, leche helada y burbujas para caminar Villa Luro.",
    },
    {
      id: "especiales",
      name: "ESPECIALES",
      kicker: "03 // RECETAS DE LA LLECA",
      description: "Creaciones propias del kiosco con insumos artesanales.",
    },
    {
      id: "comer",
      name: "ALGO PARA COMER",
      kicker: "04 // HORNO DEL DÍA",
      description: "Pastelería porteña y salados frescos en bolsa kraft para llevar.",
    },
    {
      id: "extras",
      name: "EXTRAS",
      kicker: "05 // ADICIONALES Y GRANOS",
      description: "Sumá shots, syrups aparte o llevate café en granos para casa.",
    },
  ],

  /**
   * CATÁLOGO DE PRODUCTOS
   */
  products: [
    // --- 01. CAFÉ ---
    {
      id: "espresso",
      code: "01",
      categoryId: "cafe",
      name: "Espresso",
      description: "Extracción intensa con crema avellanada, notas de chocolate amargo y nuez tostada.",
      dietaryNote: "100% origen vegetal",
      price: 2600,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "CLÁSICO",
      image: "assets/products/espresso.webp",
      imageAlt: "Espresso recién extraído en vaso kraft sobre barra verde de kiosco",
      optionGroupIds: ["espresso_size", "espresso_extras"],
      defaultOptions: { espresso_size: "simple", espresso_extras: [] },
      allowNotes: true,
    },
    {
      id: "americano",
      code: "02",
      categoryId: "cafe",
      name: "Americano",
      description: "Doble espresso alargado con agua filtrada a 92°C. Limpio, aromático y directo.",
      dietaryNote: "100% origen vegetal",
      price: 3100,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "",
      image: "assets/products/americano.webp",
      imageAlt: "Café americano caliente humeante en vaso kraft sobre mesa de vereda",
      optionGroupIds: ["hot_size", "coffee_extras"],
      defaultOptions: { hot_size: "mediano", coffee_extras: [] },
      allowNotes: true,
    },
    {
      id: "flat-white",
      code: "03",
      categoryId: "cafe",
      name: "Flat White",
      description: "Doble ristretto y leche texturizada con microespuma sedosa. El favorito de la esquina.",
      dietaryNote: "Opción con leche vegetal",
      price: 3800,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "MÁS PEDIDO",
      image: "assets/products/flat-white.webp",
      imageAlt: "Flat White con arte latte en vaso kraft con faja verde inglés",
      optionGroupIds: ["hot_size", "milk_type", "coffee_extras"],
      defaultOptions: { hot_size: "chico", milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },
    {
      id: "cappuccino",
      code: "04",
      categoryId: "cafe",
      name: "Cappuccino",
      description: "Espresso de especialidad, espuma cremosa densa y toque opcional de cacao amargo.",
      dietaryNote: "Opción con leche vegetal",
      price: 3900,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "",
      image: "assets/products/cappuccino.webp",
      imageAlt: "Cappuccino espumoso con cacao sobre barra de madera del kiosco",
      optionGroupIds: ["hot_size", "milk_type", "coffee_extras"],
      defaultOptions: { hot_size: "mediano", milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },
    {
      id: "latte",
      code: "05",
      categoryId: "cafe",
      name: "Latte",
      description: "Espresso balanceado con abundante leche vaporizada suave. Ideal para arrancar tranquilo.",
      dietaryNote: "Opción con leche vegetal",
      price: 4000,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "",
      image: "assets/products/latte.webp",
      imageAlt: "Latte cremoso take away con faja verde en la barra del puesto",
      optionGroupIds: ["hot_size", "milk_type", "coffee_extras"],
      defaultOptions: { hot_size: "mediano", milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },

    // --- 02. FRÍOS ---
    {
      id: "iced-latte",
      code: "06",
      categoryId: "frios",
      name: "Iced Latte",
      description: "Doble espresso volcado sobre leche bien fría y hielo cristalino. Refrescante y cremoso.",
      dietaryNote: "Opción con leche vegetal",
      price: 4300,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "HIT DE VEREDA",
      image: "assets/products/iced-latte.webp",
      imageAlt: "Iced Latte con remolino de espresso y leche fría en vaso transparente",
      optionGroupIds: ["cold_size", "milk_type", "cold_extras"],
      defaultOptions: { cold_size: "mediano", milk_type: "entera", cold_extras: [] },
      allowNotes: true,
    },
    {
      id: "cold-brew",
      code: "07",
      categoryId: "frios",
      name: "Cold Brew 16hs",
      description: "Macerado en frío durante 16 horas. Baja acidez, cuerpo redondo y dulzor natural a cacao.",
      dietaryNote: "100% origen vegetal",
      price: 4200,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "LOTE DIARIO",
      image: "assets/products/cold-brew.webp",
      imageAlt: "Cold Brew oscuro sobre cubos de hielo cristalino en vaso take away",
      optionGroupIds: ["cold_size", "cold_extras"],
      defaultOptions: { cold_size: "mediano", cold_extras: [] },
      allowNotes: true,
    },
    {
      id: "espresso-tonic",
      code: "08",
      categoryId: "frios",
      name: "Espresso Tonic",
      description: "Agua tónica bien helada, rodaja de naranja fresca y doble espresso flotante.",
      dietaryNote: "100% origen vegetal",
      price: 4600,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "REFRESCANTE",
      image: "assets/products/espresso-tonic.webp",
      imageAlt: "Espresso Tonic con burbujas, hielo y rodaja de naranja fresca",
      optionGroupIds: ["cold_size", "tonic_extras"],
      defaultOptions: { cold_size: "mediano", tonic_extras: [] },
      allowNotes: true,
    },

    // --- 03. ESPECIALES ---
    {
      id: "pistacho-lleca",
      code: "09",
      categoryId: "especiales",
      name: "Pistacho de la Lleca",
      description: "Pasta artesanal de pistacho tostado, espresso doble, leche texturizada y lluvia de pistacho.",
      dietaryNote: "Opción con leche vegetal",
      price: 5100,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "ESPECIAL",
      image: "assets/products/pistacho-latte.webp",
      imageAlt: "Latte de pistacho con crema verde natural y pistachos picados",
      optionGroupIds: ["special_temp", "milk_type", "coffee_extras"],
      defaultOptions: { special_temp: "frio", milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },
    {
      id: "dirty-chai",
      code: "10",
      categoryId: "especiales",
      name: "Dirty Chai Villa Luro",
      description: "Infusión casera de té negro, cardamomo, jengibre y canela con un shot de espresso.",
      dietaryNote: "Opción con leche vegetal",
      price: 4800,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "DE LA CASA",
      image: "assets/products/dirty-chai.webp",
      imageAlt: "Dirty Chai especiado con espuma cremosa y canela en vaso kraft",
      optionGroupIds: ["special_temp", "milk_type", "coffee_extras"],
      defaultOptions: { special_temp: "caliente", milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },
    {
      id: "cortado-kiosco",
      code: "11",
      categoryId: "especiales",
      name: "Cortado de Kiosco",
      description: "Homenaje porteño en clave especialidad: espresso doble intenso cortado con un toque justo de leche.",
      dietaryNote: "Opción con leche vegetal",
      price: 3300,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "PORTEÑO",
      image: "assets/products/cortado.webp",
      imageAlt: "Cortado porteño de especialidad servido en vaso corto sobre barra verde",
      optionGroupIds: ["milk_type", "coffee_extras"],
      defaultOptions: { milk_type: "entera", coffee_extras: [] },
      allowNotes: true,
    },

    // --- 04. ALGO PARA COMER ---
    {
      id: "medialunas-manteca",
      code: "12",
      categoryId: "comer",
      name: "Medialunas de Manteca (x2)",
      description: "Hojaldradas con manteca de primera y almíbar liviano. Horneadas cada mañana.",
      dietaryNote: "Horneado del día",
      price: 2900,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "HORNEADO HOY",
      image: "assets/products/medialunas.webp",
      imageAlt: "Medialunas de manteca doradas sobre papel kraft en mesa de vereda",
      optionGroupIds: ["food_temp", "food_extras"],
      defaultOptions: { food_temp: "calentito", food_extras: [] },
      allowNotes: true,
    },
    {
      id: "tostado-chipa",
      code: "13",
      categoryId: "comer",
      name: "Tostado de Chipá",
      description: "Pan de queso crocante por fuera, relleno de queso fundido y jamón cocido natural.",
      dietaryNote: "Sale calentito del horno",
      price: 4500,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "SALE CALIENTE",
      image: "assets/products/tostado-chipa.webp",
      imageAlt: "Tostado de chipá abierto mostrando queso fundido sobre papel kraft",
      optionGroupIds: ["food_temp", "food_extras"],
      defaultOptions: { food_temp: "calentito", food_extras: [] },
      allowNotes: true,
    },
    {
      id: "alfajor-ddl",
      code: "14",
      categoryId: "comer",
      name: "Alfajor de Chocolate y DDL",
      description: "Tapas húmedas de cacao amargo, corazón generoso de dulce de leche repostero y baño semiamargo.",
      dietaryNote: "Elaboración artesanal",
      price: 3400,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "ARTESANAL",
      image: "assets/products/alfajor.webp",
      imageAlt: "Alfajor artesanal de chocolate con dulce de leche sobre papel kraft",
      optionGroupIds: [],
      defaultOptions: {},
      allowNotes: false,
    },
    {
      id: "croissant-manteca",
      code: "15",
      categoryId: "comer",
      name: "Croissant de Fermentación Lenta",
      description: "48 horas de fermentación, capas crujientes y miga aireada. Sin vueltas.",
      dietaryNote: "Lote limitado por la mañana",
      price: 3600,
      available: false,
      stockLabel: "AGOTADO HOY",
      badge: "SIN STOCK",
      image: "assets/products/croissant.webp",
      imageAlt: "Croissant artesanal de manteca hojaldrado sobre papel kraft",
      optionGroupIds: ["food_temp"],
      defaultOptions: { food_temp: "calentito" },
      allowNotes: false,
    },

    // --- 05. EXTRAS ---
    {
      id: "shot-adicional",
      code: "16",
      categoryId: "extras",
      name: "Shot de Espresso Aparte",
      description: "Un shot extra (30 ml) servido aparte para reforzar cualquier bebida.",
      dietaryNote: "100% origen vegetal",
      price: 900,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "EXTRA",
      image: "assets/products/shot-extra.webp",
      imageAlt: "Shot adicional de espresso extrayéndose desde portafiltro",
      optionGroupIds: [],
      defaultOptions: {},
      allowNotes: false,
    },
    {
      id: "bolsa-granos-250",
      code: "17",
      categoryId: "extras",
      name: "Café en Granos · 250 g",
      description: "Nuestro blend de especialidad de la esquina (Brasil / Colombia). Te lo molemos al momento si querés.",
      dietaryNote: "Tueste medio · Molido a pedido",
      price: 15500,
      available: true,
      stockLabel: "DISPONIBLE",
      badge: "PARA CASA",
      image: "assets/products/bolsa-granos.webp",
      imageAlt: "Bolsa kraft de 250g de café de especialidad en granos con sello verde",
      optionGroupIds: [],
      defaultOptions: {},
      allowNotes: true,
    },
  ],
};
