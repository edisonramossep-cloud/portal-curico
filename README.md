# Somos Curicó

Prototipo web (HTML, CSS y JavaScript, sin frameworks) que reúne en un solo lugar los servicios, el comercio local, el turismo, los eventos, los empleos y el clima de las nueve comunas de la Provincia de Curicó: Curicó, Molina, Teno, Romeral, Rauco, Sagrada Familia, Hualañé, Licantén y Vichuquén.

**Sitio publicado:** https://edisonramossep-cloud.github.io/portal-curico/

## Páginas

- `index.html`: portada con novedades, temperatura en vivo de Curicó, Molina e Iloca, buscador y accesos rápidos.
- `servicios.html`: directorio con búsqueda, filtros, lista y mapa. Los prestadores de salud vienen del scraping.
- `comercio.html`: 579 negocios reales (gastronomía, bohemia, vinos, almacenes, carnicerías, panaderías, ropa y calzado, farmacias, ferretería, vehículos y servicios varios) con filtros, mapa, espacio destacado y formulario para publicar.
- `clima.html`: temperatura en vivo en lugares de interés (Curicó, Molina, Iloca, lago Vichuquén, Radal Siete Tazas, Teno) y pronóstico de 7 días de las 9 comunas con alertas (Open-Meteo).
- `turismo.html`, `eventos.html`, `empleos.html`: una página por tema.

## Fuentes de datos

| Fuente | Tipo | Formato | Actualización | Uso en el portal |
|---|---|---|---|---|
| [Registro de Prestadores Acreditados](https://www.superdesalud.gob.cl/registro/region-del-maule-2/), Superintendencia de Salud | Web scraping | HTML | Cuando cambia una acreditación | 21 prestadores de salud de la provincia |
| [Open-Meteo](https://open-meteo.com) | API REST, sin clave | JSON | Cada 15 minutos (actual) y por hora (pronóstico) | Clima actual y pronóstico de 7 días |
| [OpenStreetMap](https://www.openstreetmap.org) vía [Overpass API](https://overpass-api.de) | Extracción por API pública (licencia ODbL) | JSON | Colaborativa, continua | 579 negocios del comercio local |

Open-Meteo se consulta en vivo desde el navegador, con tiempo límite de 10 segundos, mensaje de error con botón "Reintentar" y respaldo con la última consulta guardada (se indica su fecha).

## Web scraping

Ver [`scraping/README.md`](scraping/README.md): procedimiento, script, muestra comparada con la fuente y archivos resultantes en [`datos/`](datos/).

## Calidad de los datos

Cada registro del directorio indica su origen:

- **Verificado**: contrastado con la fuente enlazada.
- **Referencial**: confirmar antes de usar (direcciones o coordenadas aproximadas).
- **Simulado**: dato inventado para mostrar el diseño (ofertas de empleo y algunos eventos). No es real.

## Modelo de negocio

La ficha básica de cada negocio es gratuita. Los negocios pueden pagar un plan "Negocio destacado" para aparecer primero en su rubro y comuna, con descripción, fotos y WhatsApp. En el prototipo el espacio destacado está vacío e invita a publicar; los precios aún no están definidos.
