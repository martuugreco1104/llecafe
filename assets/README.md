# Assets de LLECAFÉ — Guía de Sustitución

Los assets gráficos están organizados para poder reemplazar cualquier fotografía provisional por fotos reales del local sin modificar el código de la interfaz.

## 1. Identidad de Marca (raíz del proyecto)

- `logo png.webp`: Lettering graffiti blanco (fondo transparente). Se usa sobre la persiana metálica verde (`#1B4332`) y el footer.
- `logo verde.webp`: Lettering graffiti verde inglés (`#1B4332`, fondo transparente). Se usa en el header sobre fondo crema (`#FAF3E6`).
- `llecafe.webp`: Fotografía del kiosco callejero en Villa Luro. Se usa en el Hero y en la sección del puesto.
- `brand identity system.webp`: Manual de referencia de marca.

## 2. Fotografía de Productos (`assets/products/`)

Todas las fotos de productos se configuran en `data/menu-data.js` en la propiedad `image` de cada producto.

| Archivo | Uso actual | Formato recomendado |
|---|---|---|
| `espresso.webp` | Espresso, Americano, Cortado de Kiosco, Shot aparte | 4:3, WebP o JPG (< 200 KB) |
| `flat-white.webp` | Flat White, Latte y foto protagonista del Hero | 4:3, WebP o JPG (< 200 KB) |
| `cappuccino.webp` | Cappuccino, Dirty Chai Villa Luro | 4:3, WebP o JPG (< 200 KB) |
| `iced-latte.webp` | Iced Latte | 4:3, WebP o JPG (< 200 KB) |
| `cold-brew.webp` | Cold Brew 16hs, Café en Granos 250 g | 4:3, WebP o JPG (< 200 KB) |
| `espresso-tonic.webp` | Espresso Tonic | 4:3, WebP o JPG (< 200 KB) |
| `pistacho-latte.webp` | Pistacho de la Lleca | 4:3, WebP o JPG (< 200 KB) |
| `medialunas.webp` | Medialunas de Manteca, Croissant | 4:3, WebP o JPG (< 200 KB) |
| `tostado-chipa.webp` | Tostado de Chipá | 4:3, WebP o JPG (< 200 KB) |
| `alfajor.webp` | Alfajor de Chocolate y DDL | 4:3, WebP o JPG (< 200 KB) |

### Cómo reemplazar una foto

1. Reemplazá el archivo en `assets/products/` manteniendo el mismo nombre, **o**
2. Guardá la nueva foto (ej. `assets/products/mi-latte.webp`) y actualizá el campo `image` del producto en `data/menu-data.js`.
