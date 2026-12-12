# Evidencia de web scraping

**Fuente:** Registro de Prestadores Institucionales de Salud Acreditados, Superintendencia de Salud.
Página: <https://www.superdesalud.gob.cl/registro/region-del-maule-2/>

**Fecha de extracción:** 12 de diciembre de 2026.

## Por qué es una fuente autorizada

- Es un registro público de un organismo del Estado, publicado para consulta ciudadana.
- El archivo `robots.txt` del sitio solo bloquea rutas de impresión y del observatorio; `/registro/` está permitido.
- Se hicieron unas 60 peticiones, una cada 0,7 segundos, sin evadir ningún control de acceso.
- No se guardaron datos personales: se excluyó la sección "Representante Legal" (nombre, RUT, correo) y se omitió el nombre de un propietario persona natural.

## Procedimiento

1. Se exploró la página regional: lista los prestadores acreditados del Maule agrupados por tipo (atención abierta, cerrada, diálisis, laboratorios, imagenología) y enlaza a una ficha por prestador.
2. Cada ficha tiene una tabla "Datos del Prestador" con: N° de registro, nombre, RUT, dirección, teléfono, tipo, complejidad, propietario y página web.
3. El script `scraper_consola.js` (ejecutado en la consola del navegador) recorre las 62 fichas, lee esa tabla y se queda con las de las comunas de la Provincia de Curicó: **21 prestadores**.
4. `procesar.py` limpia los datos (espacios dobles, "No Disponible", nombres duplicados), agrega coordenadas y genera:
   - `datos/prestadores_salud_curico.csv` y `.json` (tabla final)
   - `js/prestadores.js` (lo que usa el portal en la página Servicios)

## Muestra comparada con la página original

| N° registro | Nombre (extraído) | Dirección (extraída) | Teléfono (extraído) | ¿Coincide con la ficha? |
|---|---|---|---|---|
| 765 | Centro de Salud Familiar Curicó Centro | Avenida Freire 0189, Curicó | 752320460 | Sí |
| 206 | Hospital San Juan de Dios de Curicó | Chacabuco N° 121, Curicó | 075-2286059 | Sí |
| 568 | Hospital Santa Rosa de Molina | Luis Cruz Martinez N° 2780, Molina | 979648987 | Sí |
| 489 | Hospital de Hualañe | Avenida Libertad N° 402, Hualañe | 752565451 | Sí |
| 318 | Hospital de Licantén | Avenida Lautaro N° 685, Licantén | 752565755 | Sí |

Observaciones de la revisión:
- La ficha del Consultorio General Rural Rauco no muestra N° de registro; el campo queda vacío.
- El registro escribe "Hualañe" sin tilde; se normalizó a "Hualañé" para filtrar por comuna.
- El nombre "Centro de Salud Familiar Familiar Sagrada Familia" viene con la palabra repetida en el origen; se corrigió en la limpieza.
- Las coordenadas de 15 prestadores son aproximadas (centro de la comuna), porque el registro no entrega ubicación. El portal lo indica en cada ficha.

## Comercio local (OpenStreetMap)

1. Consulta única a la Overpass API (12-12-2026) por los negocios con nombre dentro de la Provincia de Curicó: restaurantes, cafés, comida rápida, bares, pubs, discotecas, heladerías, farmacias, todas las tiendas (`shop`) y oficios (`craft`). La consulta exacta está en `osm_negocios_bruto.json`.
2. Resultado bruto: 658 registros (`osm_negocios_bruto.json`), con licencia ODbL y atribución "© colaboradores de OpenStreetMap".
3. `procesar_negocios.py` clasifica cada tipo en un rubro, descarta nombres genéricos y duplicados, asigna la comuna (por `addr:city` o la localidad más cercana) y traduce los horarios. Resultado: 579 negocios en `datos/negocios_curico.csv`, `datos/negocios_curico.json` y `js/datos-negocios.js`.
4. No se guardan datos personales: solo nombre comercial, dirección, teléfono, web y horario publicados por el propio negocio en OpenStreetMap. Cada registro enlaza a su ficha en openstreetmap.org.
5. Limitación: es información colaborativa; algunos negocios pueden haber cerrado o faltar. El portal lo indica bajo el listado.

## Alojamiento (OpenStreetMap)

Segunda consulta a Overpass (12-12-2026) por `tourism` = hotel, motel, hostal, residencial, cabañas, camping y refugio dentro de la provincia (`osm_alojamiento_bruto.json`, 103 registros). `procesar_negocios.py` descarta los que no tienen nombre y los agrega al rubro "Dónde dormir": 88 alojamientos.

## Eventos y empleos

No se hizo scraping: se revisaron a mano las páginas públicas enlazadas en cada registro de `js/data.js` (municipios, Chile es Tuyo, chile.travel, Enoturismo Chile y prensa local). El portal Empleos Públicos restringe en su robots.txt el acceso automático a su buscador, por eso no se extrajeron sus ofertas: el portal enlaza a su búsqueda.
