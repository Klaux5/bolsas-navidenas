# Bolsas navideñas — Landing de pedidos por WhatsApp

Landing page estática para un emprendimiento de temporada en Manizales. Muestra 5 diseños de bolsa y 12 tarjetas adhesivas. El visitante elige cantidades, ve el total y envía el pedido por WhatsApp con el mensaje ya armado.

Sin carrito persistente, sin pagos en línea, sin backend, sin cookies y sin servicios de terceros.

## Características

- Mobile first. Barra fija inferior con unidades, total en COP y botón de pedido.
- Selector de cantidad por diseño (botones − / + de 44 px y campo numérico editable).
- Mensaje de WhatsApp generado con el detalle por línea y el total.
- Canal de procedencia opcional por URL: `?ref=ig` agrega `[ref: ig]` al mensaje. No usa cookies ni almacenamiento.
- Carrusel continuo de tarjetas con desvanecimiento en los bordes, botón de pausa (WCAG 2.2.2) y pausa con hover y foco. Con `prefers-reduced-motion` se convierte en desplazamiento manual.
- Fuentes autoalojadas (Pacifico 400, Montserrat 400/600/700). No hay peticiones a Google Fonts.

## Tecnologías

HTML, CSS y JavaScript nativo con módulos ES. No hay framework ni proceso de build: para 5 secciones y un carrusel no se justifica el peso ni el mantenimiento extra.

Para optimizar imágenes se usa Python 3 con Pillow.

## Estructura

```
├── index.html
├── css/styles.css             Tokens del design system, componentes y breakpoints
├── js/
│   ├── config.js              Número de WhatsApp y parámetros (único archivo a editar)
│   ├── catalogo.js            Presentaciones, precios, diseños y tarjetas
│   └── main.js                Render, cantidades, mensaje de pedido y carrusel
├── assets/
│   ├── fonts/                 woff2 + licencias OFL
│   └── img/                   bolsas/, tarjetas/, og.jpg, favicon.png, apple-touch-icon.png
├── scripts/optimizar_imagenes.py
├── wrangler.jsonc              Configuración del Worker y static assets
├── .assetsignore               Archivos que no se publican
├── _headers                   Cabeceras de seguridad y caché (Cloudflare Workers)
└── originales/                Fotos sin procesar (ignorada por git)
```

## Configuración

1. **WhatsApp**: en `js/config.js`, `whatsapp: '57XXXXXXXXXX'`. Solo dígitos, con el indicativo 57.
2. **Precios y diseños**: en `js/catalogo.js`. Los nombres actuales (`Lunares con lazo`, `Corazón alado`, etc.) se pueden ajustar sin tocar la presentación.

## Imágenes

Las fotos se colocan en `originales/` con estos nombres:

| Carpeta | Archivos | Salida |
|---|---|---|
| `originales/bolsas/` | `g1`, `g2`, `g3` (grandes), `p1`, `p2` (pequeñas) | 480 y 960 px de ancho, WebP |
| `originales/tarjetas/` | `01` … `12` | 400 px de alto, WebP |
| `originales/` | `og` (opcional) | 1200 × 630 JPG, vista previa al compartir |

Se aceptan `.jpg`, `.png` y `.webp`. Para procesarlas:

```bash
pip install pillow
python scripts/optimizar_imagenes.py
```

El script:

- elimina todos los metadatos EXIF, incluida la ubicación GPS;
- redimensiona sin recortar;
- imprime la proporción detectada, que se copia en `--ratio-bolsa` y `--ratio-tarjeta` en `css/styles.css`.

Las 5 bolsas comparten la proporción 9:16 y las 12 tarjetas la 16:9.

El `favicon.png` y el `apple-touch-icon.png` se derivaron del logo del gato. El `og.jpg` usa ese mismo logo compuesto sobre el fondo crema para que la transparencia no se vea negra al compartir el enlace.

## Ejecutar localmente

Los módulos ES no cargan desde `file://`, así que se necesita un servidor local:

```bash
python -m http.server 8000
# http://localhost:8000
```

## Despliegue (Cloudflare Workers)

El sitio se publica como un Worker con static assets, conectado a GitHub mediante Workers Builds. Se descartó GitHub Pages porque sus condiciones de uso no permiten sitios orientados principalmente a transacciones comerciales. Cloudflare Workers se eligió por su plan gratuito, permitir uso comercial y leer el archivo `_headers`.

- URL de producción: `https://bolsas-navidenas.navidadmanizales.workers.dev`
- Build command: vacío.
- Deploy command: `npx wrangler deploy`.
- Assets directory: `.` (definido en `wrangler.jsonc`).
- Cada `git push` a `main` vuelve a desplegar el sitio.

El archivo `.assetsignore` excluye del sitio publicado los archivos internos (`README.md`, `scripts/`, `.gitignore`, `wrangler.jsonc`). `_headers` sí se publica y Cloudflare lo procesa para aplicar las cabeceras.

Para usar una URL propia, conecta un dominio en **Settings → Domains & Routes**. El dominio no está incluido en el plan gratuito.

## Privacidad

- El sitio no usa cookies, almacenamiento local, analítica ni recursos de terceros.
- Las cantidades viven solo en memoria y se pierden al recargar.
- Los datos personales llegan únicamente por la conversación de WhatsApp.
- `.gitignore` excluye las fotos originales y cualquier hoja de pedidos (`.xlsx`, `.csv`, `.pbix`).

## Mejoras futuras

- Registro de pedidos en Google Sheets y dashboard en Power BI.
- Política formal de tratamiento de datos (Ley 1581 de 2012).

## Licencias

Las fuentes Pacifico y Montserrat se distribuyen bajo la SIL Open Font License 1.1 (ver `assets/fonts/`). Las ilustraciones de las tarjetas son originales del autor. Las bolsas son productos adquiridos a proveedores; sus diseños pertenecen a sus respectivos titulares.
