"""Convierte los negocios (scraping/osm_negocios_bruto.json) y el alojamiento (scraping/osm_alojamiento_bruto.json)
de OpenStreetMap en datos para el portal.

Uso:  python scraping/procesar_negocios.py
Salida: datos/negocios_curico.csv, datos/negocios_curico.json y js/datos-negocios.js
"""
import csv, json, math, pathlib, re, unicodedata

BASE = pathlib.Path(__file__).resolve().parent.parent
raw = json.loads((BASE / "scraping" / "osm_negocios_bruto.json").read_text(encoding="utf-8"))

# Rubro del portal y etiqueta en español para cada tipo de OpenStreetMap
TIPOS = {
 "a:restaurant": ("gastronomia", "Restaurante"), "a:fast_food": ("gastronomia", "Comida rápida"), "a:cafe": ("gastronomia", "Café"),
 "a:ice_cream": ("gastronomia", "Heladería"),
 "a:bar": ("bohemia", "Bar"), "a:pub": ("bohemia", "Pub"), "a:nightclub": ("bohemia", "Discoteca"),
 "s:wine": ("vinos", "Vinos"), "c:winery": ("vinos", "Viña"), "s:alcohol": ("vinos", "Botillería"), "s:beverages": ("vinos", "Botillería"),
 "s:supermarket": ("almacenes", "Supermercado"), "s:convenience": ("almacenes", "Almacén / minimarket"), "s:kiosk": ("almacenes", "Kiosco"),
 "s:greengrocer": ("almacenes", "Verdulería"), "s:frozen_food": ("almacenes", "Congelados"), "s:deli": ("almacenes", "Rotisería"),
 "s:cheese": ("almacenes", "Quesería"), "s:seafood": ("almacenes", "Pescadería"), "s:wholesale": ("almacenes", "Mayorista"),
 "s:agrarian": ("almacenes", "Productos del campo"), "s:farm": ("almacenes", "Productos agrícolas"),
 "s:butcher": ("carnicerias", "Carnicería"),
 "s:bakery": ("panaderias", "Panadería"), "s:pastry": ("panaderias", "Pastelería"), "s:confectionery": ("panaderias", "Dulcería"),
 "s:clothes": ("ropa", "Ropa"), "s:shoes": ("ropa", "Calzado"), "s:shoe_repair": ("ropa", "Reparación de calzado"),
 "s:fabric": ("ropa", "Telas"), "s:jewelry": ("ropa", "Joyería"), "s:department_store": ("ropa", "Tienda por departamentos"),
 "s:mall": ("ropa", "Centro comercial"), "s:shopping_centre": ("ropa", "Centro comercial"), "s:variety_store": ("ropa", "Bazar"),
 "s:gift": ("ropa", "Regalos"), "s:sports": ("ropa", "Deportes"), "s:outdoor": ("servicios", "Servicios"),
 "a:pharmacy": ("farmacias", "Farmacia"), "s:chemist": ("farmacias", "Perfumería y aseo"), "s:optician": ("farmacias", "Óptica"),
 "s:massage": ("farmacias", "Masajes y bienestar"),
 "s:hardware": ("hogar", "Ferretería"), "s:doityourself": ("hogar", "Construcción y hogar"), "s:paint": ("hogar", "Pinturas"),
 "s:glaziery": ("hogar", "Vidriería"), "c:sawmill": ("hogar", "Aserradero"), "c:window_construction": ("hogar", "Ventanas"),
 "s:garden_centre": ("hogar", "Vivero"), "s:furniture": ("hogar", "Muebles"), "s:gas": ("hogar", "Gas"),
 "s:car": ("vehiculos", "Automotora"), "s:car_parts": ("vehiculos", "Repuestos"), "s:car_repair": ("vehiculos", "Taller mecánico"),
 "s:tyres": ("vehiculos", "Neumáticos"), "s:bicycle": ("vehiculos", "Bicicletería"), "s:motorcycle": ("vehiculos", "Motos"),
 "s:hairdresser": ("servicios", "Peluquería"), "s:laundry": ("servicios", "Lavandería"), "s:photo": ("servicios", "Fotocopias e impresión"),
 "s:Agencia_publicitaria": ("servicios", "Publicidad e imprenta"), "s:travel_agency": ("servicios", "Radio taxi / viajes"),
 "s:mobile_phone": ("servicios", "Telefonía"), "s:computer": ("servicios", "Computación"), "s:electronics": ("servicios", "Servicio técnico"),
 "s:hifi": ("servicios", "Electrónica"), "s:pet": ("servicios", "Mascotas"), "s:florist": ("servicios", "Florería"),
 "s:music": ("servicios", "Música"), "s:yes": ("almacenes", "Comercio"),
}
GENERICOS = {"almacen", "botilleria", "bottilleria", "kiosko", "kiosco", "carniceria", "comida rapida", "minimarket", "mini market",
             "verduleria", "farmacia", "farmacias", "panaderia", "ferreteria", "lubricentro", "vulcanizacion", "peluqueria", "garage",
             "musica", "flores", "fruteria", "amasanderia", "taller autos", "pintura de autos", "electronica", "casino", "desarmaduria",
             "venta de verduras", "venta huevos", "tubos de escape", "compra venta autos", "barbershop"}
# Localidades de referencia para asignar comuna por cercanía
REF = [("Curicó", -34.9853, -71.2394), ("Curicó", -35.06, -71.17), ("Curicó", -34.965, -71.03), ("Curicó", -35.15, -71.05),
       ("Molina", -35.1144, -71.2825), ("Molina", -35.0556, -71.2715), ("Molina", -35.15, -71.37), ("Molina", -35.46, -71.0),
       ("Teno", -34.8706, -71.1625), ("Teno", -34.82, -71.02), ("Romeral", -34.9617, -71.1247), ("Romeral", -35.0, -70.81),
       ("Rauco", -34.9306, -71.3172), ("Sagrada Familia", -35.0006, -71.3794), ("Sagrada Familia", -35.09, -71.61),
       ("Sagrada Familia", -35.035, -71.45), ("Hualañé", -34.9767, -71.8047), ("Hualañé", -35.09, -71.655),
       ("Licantén", -34.9864, -72.0103), ("Licantén", -34.935, -72.183), ("Licantén", -34.887, -72.168),
       ("Vichuquén", -34.8597, -72.0072), ("Vichuquén", -34.755, -72.085), ("Vichuquén", -34.688, -72.058),
       ("Vichuquén", -34.82, -72.074), ("Vichuquén", -34.845, -72.05)]
CIUDAD = {"Curicó": "Curicó", "Teno": "Teno", "Romeral": "Romeral", "Molina": "Molina", "Lontué": "Molina", "Licantén": "Licantén",
          "Hualañe": "Hualañé", "Llico": "Vichuquén", "Villa Prat": "Sagrada Familia", "Santa Claudia": "Curicó"}
DIAS = {"Mo": "Lu", "Tu": "Ma", "We": "Mi", "Th": "Ju", "Fr": "Vi", "Sa": "Sá", "Su": "Do", "PH": "Festivos", "24/7": "Abierto 24 horas"}

norm = lambda s: unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower().strip()
def comuna(lat, lng, ciudad):
    if ciudad in CIUDAD: return CIUDAD[ciudad]
    return min(REF, key=lambda r: math.hypot(r[1] - lat, (r[2] - lng) * 0.82))[0]
def horario(h):
    for k, v in DIAS.items(): h = re.sub(rf"\b{re.escape(k)}\b", v, h) if k != "24/7" else h.replace(k, v)
    return h.replace("off", "cerrado")
def tel(t):
    return t.split(";")[0].strip()

vistos, salida = set(), []
for oid, nombre, tipo, lat, lng, dire, ciudad, fono, web, hor, cocina in raw["registros"]:
    if tipo not in TIPOS: continue
    nombre = re.sub(r"\s+", " ", nombre).strip().strip('"')
    if norm(nombre) in GENERICOS or len(nombre) < 3: continue
    clave = (norm(nombre), round(lat, 3), round(lng, 3))
    if clave in vistos: continue          # mismo negocio repetido como punto y área
    vistos.add(clave)
    rubro, etiqueta = TIPOS[tipo]
    salida.append({
        "id": oid, "nombre": nombre, "rubro": rubro, "tipo": etiqueta, "comuna": comuna(lat, lng, ciudad),
        "direccion": dire, "telefono": tel(fono), "web": web if web.startswith("http") else (("https://" + web) if web else ""),
        "horario": horario(hor) if hor else "", "lat": lat, "lng": lng,
        "fuente": f"https://www.openstreetmap.org/{ {'n':'node','w':'way','r':'relation'}[oid[0]] }/{oid[1:]}".replace(" ", ""),
    })
# Alojamiento (consulta aparte a Overpass, tourism=*)
ALOJ = {"hotel": "Hotel / hostería", "motel": "Motel / cabañas", "hostel": "Hostal", "guest_house": "Residencial / hospedaje",
        "apartment": "Departamento", "chalet": "Cabañas", "camp_site": "Camping", "caravan_site": "Camping", "alpine_hut": "Refugio"}
aloj = json.loads((BASE / "scraping" / "osm_alojamiento_bruto.json").read_text(encoding="utf-8"))
for e in aloj["elements"]:
    t = e.get("tags", {})
    nombre = re.sub(r"\s+", " ", t.get("name") or t.get("name:es") or "").strip().strip('"')
    if len(nombre) < 3 or t.get("tourism") not in ALOJ: continue
    lat, lng = e["lat"], e["lon"]
    clave = (norm(nombre), round(lat, 2), round(lng, 2))
    if clave in vistos: continue
    vistos.add(clave)
    dire = " ".join(x for x in [t.get("addr:street", ""), t.get("addr:housenumber", "")] if x)
    web = t.get("website", "")
    salida.append({
        "id": e["type"][0] + str(e["id"]), "nombre": nombre, "rubro": "alojamiento", "tipo": ALOJ[t["tourism"]],
        "comuna": comuna(lat, lng, t.get("addr:city", "")), "direccion": dire, "telefono": tel(t.get("phone", "")),
        "web": web if web.startswith("http") else (("https://" + web) if web else ""),
        "horario": horario(t["opening_hours"]) if t.get("opening_hours") else "", "lat": round(lat, 5), "lng": round(lng, 5),
        "fuente": f"https://www.openstreetmap.org/{e['type']}/{e['id']}",
    })

salida.sort(key=lambda x: (x["rubro"], x["comuna"], norm(x["nombre"])))

(BASE / "datos" / "negocios_curico.json").write_text(json.dumps(salida, ensure_ascii=False, indent=0), encoding="utf-8")
with open(BASE / "datos" / "negocios_curico.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=list(salida[0].keys())); w.writeheader(); w.writerows(salida)
(BASE / "js" / "datos-negocios.js").write_text(
    "/* Generado por scraping/procesar_negocios.py desde OpenStreetMap (ODbL). No editar a mano. */\n"
    f"const NEGOCIOS_FECHA = {json.dumps(raw['fecha_datos_osm'][:10])};\n"
    f"const NEGOCIOS = {json.dumps(salida, ensure_ascii=False, separators=(',', ':'))};\n", encoding="utf-8")
from collections import Counter
print(len(salida), "negocios")
print(Counter(x["rubro"] for x in salida))
print(Counter(x["comuna"] for x in salida))
