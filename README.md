# Portal Provincia de Curicó

Sitio web estático (HTML, CSS y JavaScript, sin frameworks) que reúne en un solo lugar los servicios públicos y privados, el turismo, los eventos y los empleos de las nueve comunas de la Provincia de Curicó: Curicó, Molina, Teno, Romeral, Rauco, Sagrada Familia, Hualañé, Licantén y Vichuquén.

## Funciones

- Directorio de servicios con búsqueda (sin importar tildes) y filtros por categoría, comuna y tipo (público o privado), además de favoritos.
- Mapa interactivo con [Leaflet](https://leafletjs.com) y mapa base de CARTO/OpenStreetMap (Esri como respaldo).
- Secciones de turismo, eventos, empleos y números de emergencia.
- Formulario para sugerir servicios (se guarda en el navegador).

## Uso

Abre `index.html` en el navegador, o visita la versión publicada en GitHub Pages.

## Datos

Todos los datos están en `js/data.js`. Cada registro indica su calidad:

- **Verificado**: contrastado con la fuente enlazada (Superintendencia de Salud, SII, chile.travel).
- **Referencial**: confirmar antes de usar (direcciones o coordenadas aproximadas).
- **Ejemplo**: registro de muestra, no es real.

Para agregar o corregir un servicio, edita `js/data.js`.
