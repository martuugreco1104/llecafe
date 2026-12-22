# Assets de LLECAFÉ — Guía de Sustitución

Todos los assets gráficos están optimizados en **WebP** y organizados para reemplazar cualquier foto provisional por fotografía real del local sin tocar el código de la interfaz.

## 1. Identidad de Marca (raíz y `assets/`)

- `logo png.webp`: Lettering graffiti blanco con canal alfa transparente (persiana metálica y footer).
- `logo verde.webp`: Lettering graffiti verde inglés con canal alfa transparente (header).
- `llecafe.webp`: Fotografía protagonista del kiosco callejero en Villa Luro (Hero y `og:image`).
- `assets/favicon.svg`: Favicon vectorial de marca (verde inglés, monograma crema y punto terracota).
- `brand identity system.webp`: Manual visual de referencia.

## 2. Fotografía de Productos (`assets/products/`)

Todas las fotos se configuran desde `data/menu-data.js` (campo `image` de cada producto):

| Archivo | Uso actual | Formato recomendado |
|---|---|---|
| `espresso.webp` | Espresso | 4:3, WebP (< 80 KB) |
| `americano.webp` | Americano | 4:3, WebP (< 80 KB) |
| `flat-white.webp` | Flat White | 4:3, WebP (< 80 KB) |
| `cappuccino.webp` | Cappuccino | 4:3, WebP (< 80 KB) |
| `latte.webp` | Latte | 4:3, WebP (< 80 KB) |
| `iced-latte.webp` | Iced Latte | 4:3, WebP (< 80 KB) |
| `cold-brew.webp` | Cold Brew 16hs | 4:3, WebP (< 80 KB) |
| `espresso-tonic.webp` | Espresso Tonic | 4:3, WebP (< 80 KB) |
| `pistacho-latte.webp` | Pistacho de la Lleca | 4:3, WebP (< 80 KB) |
| `dirty-chai.webp` | Dirty Chai Villa Luro | 4:3, WebP (< 80 KB) |
| `cortado.webp` | Cortado de Kiosco | 4:3, WebP (< 80 KB) |
| `medialunas.webp` | Medialunas de Manteca (x2) | 4:3, WebP (< 80 KB) |
| `tostado-chipa.webp` | Tostado de Chipá | 4:3, WebP (< 80 KB) |
| `alfajor.webp` | Alfajor de Chocolate y DDL | 4:3, WebP (< 80 KB) |
| `croissant.webp` | Croissant de Fermentación Lenta | 4:3, WebP (< 80 KB) |
| `shot-extra.webp` | Shot de Espresso Aparte | 4:3, WebP (< 80 KB) |
| `bolsa-granos.webp` | Café en Granos · 250 g | 4:3, WebP (< 80 KB) |
| `kiosk-barra.webp` | Bloque editorial *La esquina · Villa Luro* | 4:3, WebP (< 80 KB) |

### Cómo reemplazar una foto
1. Reemplazá el archivo dentro de `assets/products/` manteniendo el mismo nombre, **o**
2. Guardá la nueva foto y actualizá el campo `image` del producto en `data/menu-data.js`.
