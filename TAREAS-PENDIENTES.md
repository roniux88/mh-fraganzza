# MH Fraganzza · Tareas pendientes

Lista de trabajo del sitio. Se avanza paso a paso y en orden; marcar con `[x]` lo terminado.

## Próximas versiones (v1.x)

### 1. Lista de precios en PDF: generación y descarga
- [ ] Integrar al proyecto la generación del PDF con la lista actual de perfumes (precios en colones, logo y contacto en el encabezado).
  - Ya existe un primer PDF aprobado: `documentos/lista-de-precios-mh-fraganzza.pdf` (diciembre 2026, 953 fragancias).
  - El borrador del generador está en `scripts/lista-precios.mjs`. Falta instalar `puppeteer-core` y crear un comando, por ejemplo `npm run lista-precios`, que lo regenere cada vez que cambie el Excel.
  - Decidir si el PDF se genera al publicar el catálogo (junto con `npm run catalogo`) o desde el navegador.
- [ ] Botón o enlace para descargar el PDF desde el sitio.
- [ ] Sección o enlace de descarga en el menú superior, junto al botón **"Consultar"** o usando ese mismo enlace (hoy "Consultar" abre WhatsApp, en `src/app/sections/header.ts`). Definir cuál de las dos opciones se prefiere.

### 2. Información de contacto
- [ ] Agregar un segundo número de teléfono o WhatsApp.
- [ ] Agregar el Instagram de la tienda (hoy está oculto porque `instagram: ''` está vacío).
- [ ] Agregar un segundo correo.
- Pendiente de que se creen las cuentas; por ahora todo queda como está. Los datos se cambian en `src/app/core/data/store.data.ts` y también deben actualizarse en el encabezado del PDF.

### 3. Carrusel "Top de la temporada"
- [ ] Volver a mostrar el carrusel con imágenes o banners de tendencias o de los perfumes más buscados de la temporada.
  - El componente ya existe (`src/app/sections/top-season.ts`) y está oculto con `showTopSeason: false` en `store.data.ts`.
  - El top se define en la columna `top` del Excel (1 a 5).
  - Falta crear los banners y decidir su tamaño y formato.

### 4. Imágenes de los perfumes
- [ ] Crear las imágenes personalizadas y ponerlas en `public/perfumes/`.
  - Formato recomendado: WebP, 800×800, de 40 a 80 KB.
  - [x] La columna `imagen` del Excel ya tiene la ruta de cada foto con el formato `perfumes/<marca>-<id>.webp`, por ejemplo `perfumes/abercrombie-fitch-00001.webp`. Cada archivo debe guardarse en `public/perfumes/` con ese mismo nombre.
  - El sitio solo usa la foto cuando el archivo existe; mientras tanto muestra el frasco ilustrado.

### 5. Datos del catálogo
- [ ] Revisar la hoja **Pendientes** de `datos/perfumes.xlsx` (75 puntos): categorías por confirmar, posibles duplicados y Adidas Variadas (00953, fuera del sitio).
- [x] Precios revisados (21/12/2026):
  - Regla: precio en el sitio = precio normal + entre ₡2 000 y ₡3 000, para competir.
  - La columna `precio` de **Activos** es igual a "precio actual en el sitio" de **Comparación**.
  - Se corrigieron 00381 Vulcan Baie (₡26 500) y 00148 Black Intense (₡13 000).
- Las hojas del Excel son Activos (lo que se publica), Pendientes y Comparación (con los costos de mayorista; nunca se publica).
- [ ] Opcional: escribir descripciones con notas olfativas específicas para los más vendidos o el top.

### 6. Detalles menores
- [ ] El logo original de Canva dice "FRANGANZZA" (tiene una N de más). En el sitio y en el PDF se usa el monograma MH con "FRAGANZZA" bien escrito.
- [ ] Evitar que "100 ml" se parta en dos líneas en las tarjetas del sitio.
- [ ] Si el repositorio se vuelve público, excluir `datos/` de git: contiene el Excel maestro y el respaldo con los costos de mayorista.

## Versión futura (v3 / v4)

### 7. Administración y sitio transaccional
- [ ] Panel de administración con usuarios y roles.
- [ ] Base de datos para el catálogo, en lugar del Excel y el JSON.
- [ ] Convertir el sitio en transaccional (pedidos, pagos, inventario).
- Antes hay que definir las tecnologías que se van a integrar; está en estudio.
