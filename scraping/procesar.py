"""Limpia la salida del scraping y genera los archivos que usa el portal.

Uso:  python scraping/procesar.py
Entrada: scraping/salida_bruta.json (resultado de scraper_consola.js)
Salida:  datos/prestadores_salud_curico.json, datos/prestadores_salud_curico.csv, js/prestadores.js
"""
import csv, json, re, pathlib

BASE = pathlib.Path(__file__).resolve().parent.parent
raw = json.loads((BASE / "scraping" / "salida_bruta.json").read_text(encoding="utf-8"))

# Coordenadas conocidas (verificadas en el mapa) y centro de cada comuna para el resto
COORD = {
    "206": (-34.9790, -71.2368), "765": (-34.9838, -71.2296), "568": (-35.1105, -71.2760),
    "583": (-34.8715, -71.1640), "489": (-34.9760, -71.8030), "318": (-34.9858, -72.0080),
}
CENTRO = {"Curicó": (-34.9853, -71.2394), "Molina": (-35.1144, -71.2825), "Teno": (-34.8706, -71.1625),
          "Romeral": (-34.9617, -71.1247), "Rauco": (-34.9306, -71.3172), "Sagrada Familia": (-35.0006, -71.3794),
          "Hualañé": (-34.9767, -71.8047), "Licantén": (-34.9864, -72.0103), "Vichuquén": (-34.8597, -72.0072)}

limpio = []
for i, r in enumerate(raw["registros"]):
    txt = lambda k: re.sub(r"\s+", " ", (r.get(k) or "")).strip()
    web = txt("web")
    web = "" if web.lower() in ("", "no disponible") else ("https://" + web.lower().removeprefix("https://").removeprefix("http://"))
    reg = txt("registro")
    lat, lng = COORD.get(reg, CENTRO[r["comuna"]])
    aprox = reg not in COORD
    if aprox:  # separa levemente los puntos que comparten el centro de la comuna
        lat += ((i % 5) - 2) * 0.0025
        lng += ((i // 5) % 5 - 2) * 0.0025
    limpio.append({
        "registro": reg, "nombre": txt("nombre").replace("Familiar Familiar", "Familiar"),
        "direccion": txt("direccion").replace(" ,", ",").replace(",Región", ", Región"),
        "comuna": r["comuna"], "telefono": txt("telefono"), "tipo": txt("tipo"),
        "complejidad": txt("complejidad"), "propietario": txt("propietario"), "web": web,
        "lat": round(lat, 5), "lng": round(lng, 5), "ubicacion_aproximada": aprox,
        "fuente": r["fuente"], "fecha_extraccion": raw["fecha_extraccion"],
    })

(BASE / "datos").mkdir(exist_ok=True)
(BASE / "datos" / "prestadores_salud_curico.json").write_text(json.dumps(limpio, ensure_ascii=False, indent=1), encoding="utf-8")
with open(BASE / "datos" / "prestadores_salud_curico.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=list(limpio[0].keys()))
    w.writeheader(); w.writerows(limpio)
(BASE / "js" / "prestadores.js").write_text(
    "/* Generado por scraping/procesar.py a partir del Registro de Prestadores Acreditados\n"
    "   (Superintendencia de Salud). No editar a mano. */\n"
    f"const PRESTADORES_FECHA = {json.dumps(raw['fecha_extraccion'])};\n"
    f"const PRESTADORES = {json.dumps(limpio, ensure_ascii=False, indent=1)};\n", encoding="utf-8")
print(len(limpio), "registros procesados")
