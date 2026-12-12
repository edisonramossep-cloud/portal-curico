# Somos Curicó

Prototipo web (HTML, CSS y JavaScript, sin frameworks) que reúne en un solo lugar los servicios, el comercio local, el turismo, los eventos, los empleos y el clima de las nueve comunas de la Provincia de Curicó: Curicó, Molina, Teno, Romeral, Rauco, Sagrada Familia, Hualañé, Licantén y Vichuquén.

**Sitio publicado:** https://edisonramossep-cloud.github.io/portal-curico/

## Páginas

- `index.html`: portada con novedades, temperatura en vivo de Curicó, Molina e Iloca, buscador y accesos rápidos.
- `servicios.html`: directorio con búsqueda, filtros, lista y mapa. Los prestadores de salud vienen del scraping.
- `comercio.html`: 667 negocios reales (alojamiento, gastronomía, bohemia, vinos, almacenes, carnicerías, panaderías, ropa y calzado, farmacias, ferretería, vehículos y servicios varios) con filtros, mapa, aviso destacado de ejemplo, botón "¿Es tu negocio?" y formulario para publicar negocios, eventos y ofertas de empleo.
- `clima.html`: temperatura en vivo en lugares de interés (Curicó, Molina, Iloca, lago Vichuquén, Radal Siete Tazas, Teno) y pronóstico de 7 días de las 9 comunas con alertas (Open-Meteo).
- `eventos.html`: eventos reales de la provincia, cada uno con su fuente (municipios, Chile es Tuyo, chile.travel, prensa local) y una foto libre de Wikimedia Commons del lugar o de una edición anterior, con autor y licencia. Las fiestas anuales sin fecha 2027 publicada se marcan "Fecha 2027 por confirmar".
- `empleos.html`: concursos publicados por la Municipalidad de Curicó, con enlace a sus bases, y portales para buscar más ofertas.
- `turismo.html`: atractivos de cordillera, valle y costa.

## Fuentes de datos

| Fuente | Tipo | Formato | Actualización | Uso en el portal |
|---|---|---|---|---|
| [Registro de Prestadores Acreditados](https://www.superdesalud.gob.cl/registro/region-del-maule-2/), Superintendencia de Salud | Web scraping | HTML | Cuando cambia una acreditación | 21 prestadores de salud de la provincia |
| [Open-Meteo](https://open-meteo.com) | API REST, sin clave | JSON | Cada 15 minutos (actual) y por hora (pronóstico) | Clima actual y pronóstico de 7 días |
| [OpenStreetMap](https://www.openstreetmap.org) vía [Overpass API](https://overpass-api.de) | Extracción por API pública (licencia ODbL) | JSON | Colaborativa, continua | 667 negocios del comercio local, incluidos 88 alojamientos |

Open-Meteo se consulta en vivo desde el navegador, con tiempo límite de 10 segundos, mensaje de error con botón "Reintentar" y respaldo con la última consulta guardada (se indica su fecha).

## Web scraping

Ver [`scraping/README.md`](scraping/README.md): procedimiento, script, muestra comparada con la fuente y archivos resultantes en [`datos/`](datos/).

## Calidad de los datos

Cada registro del directorio indica su origen:

- **Verificado**: contrastado con la fuente enlazada.
- **Referencial**: confirmar antes de usar (direcciones o coordenadas aproximadas).
- **Ejemplo**: el aviso destacado de la página Comercio muestra el formato que compraría un negocio; no corresponde a un negocio real.

Ya no hay datos simulados en eventos, empleos ni servicios.

## Modelo de negocio

La ficha básica de cada negocio es gratuita. Los negocios pueden pagar un plan "Negocio destacado" para aparecer primero en su rubro y comuna, con descripción, fotos y WhatsApp. También se pueden promocionar eventos y publicar ofertas de empleo. Las solicitudes se envían al WhatsApp o correo definido en `CONTACTO` (`js/data.js`); hoy apuntan al correo del administrador. Los precios aún no están definidos.
