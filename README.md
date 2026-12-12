# Portal Provincia de Curicó

Prototipo web (HTML, CSS y JavaScript, sin frameworks) que reúne en un solo lugar los servicios, el turismo, los eventos, los empleos, el clima y los indicadores económicos de las nueve comunas de la Provincia de Curicó: Curicó, Molina, Teno, Romeral, Rauco, Sagrada Familia, Hualañé, Licantén y Vichuquén.

**Sitio publicado:** https://edisonramossep-cloud.github.io/portal-curico/

## Páginas

- `index.html`: portada con novedades, clima e indicadores del día, buscador y accesos rápidos.
- `servicios.html`: directorio con búsqueda, filtros, lista y mapa. Los prestadores de salud vienen del scraping.
- `clima.html`: pronóstico de 7 días por comuna (Open-Meteo), alertas para faenas, indicadores (mindicador.cl) y conversor UF/dólar/euro/UTM.
- `turismo.html`, `eventos.html`, `empleos.html`: una página por tema.

## Fuentes de datos

| Fuente | Tipo | Formato | Actualización | Uso en el portal |
|---|---|---|---|---|
| [Registro de Prestadores Acreditados](https://www.superdesalud.gob.cl/registro/region-del-maule-2/), Superintendencia de Salud | Web scraping | HTML | Cuando cambia una acreditación | 21 prestadores de salud de la provincia |
| [Open-Meteo](https://open-meteo.com) | API REST, sin clave | JSON | Cada 15 minutos (actual) y por hora (pronóstico) | Clima actual y pronóstico de 7 días |
| [mindicador.cl](https://mindicador.cl/api) | API REST, sin clave | JSON | Diaria (UF, dólar, euro), mensual (UTM, IPC) | Indicadores económicos y conversor |

Las APIs se consultan en vivo desde el navegador, con tiempo límite de 10 segundos, mensaje de error con botón "Reintentar" y respaldo con la última consulta guardada (se indica su fecha).

## Web scraping

Ver [`scraping/README.md`](scraping/README.md): procedimiento, script, muestra comparada con la fuente y archivos resultantes en [`datos/`](datos/).

## Calidad de los datos

Cada registro del directorio indica su origen:

- **Verificado**: contrastado con la fuente enlazada.
- **Referencial**: confirmar antes de usar (direcciones o coordenadas aproximadas).
- **Simulado**: dato inventado para mostrar el diseño (ofertas de empleo, algunos comercios y eventos). No es real.
