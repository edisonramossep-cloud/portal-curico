/* Consultas a APIs externas, con tiempo límite, manejo de errores y copia de respaldo.
   - Open-Meteo (https://open-meteo.com): pronóstico del tiempo, sin clave.
   - mindicador.cl (https://mindicador.cl/api): UF, dólar, euro, UTM e IPC, sin clave. */
const API = {
  async json(url, clave, ms = 10000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error(`el servicio respondió con error ${r.status}`);
      const data = await r.json();
      store.set("cache-" + clave, { data, guardado: new Date().toISOString() });
      return { data, enVivo: true, consultado: new Date() };
    } catch (e) {
      const motivo = e.name === "AbortError" ? "el servicio tardó demasiado en responder" : navigator.onLine === false ? "no hay conexión a internet"
        : e instanceof TypeError ? "no se pudo conectar con el servicio" : (e.message || "error de conexión");
      const copia = store.get("cache-" + clave, null);
      if (copia) return { data: copia.data, enVivo: false, consultado: new Date(copia.guardado), motivo };
      throw new Error(motivo);
    } finally { clearTimeout(t); }
  },

  clima(lats, lngs, dias = 7) {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lats.join(",") + "&longitude=" + lngs.join(",") +
      "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max" +
      `&timezone=America%2FSantiago&forecast_days=${dias}`;
    return API.json(url, "clima-" + lats.join(",") + "-" + dias);
  },

  indicadores() { return API.json("https://mindicador.cl/api", "mindicador"); }
};

/* Códigos meteorológicos WMO que entrega Open-Meteo */
const WMO = c => c === 0 ? "Despejado" : c <= 2 ? "Parcialmente nublado" : c === 3 ? "Nublado" : c <= 48 ? "Niebla"
  : c <= 57 ? "Llovizna" : c <= 67 ? "Lluvia" : c <= 77 ? "Nieve" : c <= 82 ? "Chubascos" : c <= 86 ? "Chubascos de nieve" : "Tormenta";

const fmtHora = d => d.toLocaleString("es-CL", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const fmtCLP = v => "$" + v.toLocaleString("es-CL", { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 });

/* Mensaje de estado: en vivo, copia guardada o error con botón para reintentar */
function estadoAPI(el, res, fuente, reintentar) {
  if (res instanceof Error) {
    el.className = "status err";
    el.innerHTML = `No se pudo consultar ${esc(fuente)}: ${esc(res.message)}. <button type="button" class="small">Reintentar</button>`;
    el.querySelector("button").onclick = reintentar;
  } else if (!res.enVivo) {
    el.className = "status warn";
    el.innerHTML = `Sin conexión con ${esc(fuente)} (${esc(res.motivo)}). Se muestran los últimos datos guardados, del ${esc(fmtHora(res.consultado))}. <button type="button" class="small">Reintentar</button>`;
    el.querySelector("button").onclick = reintentar;
  } else {
    el.className = "status ok";
    el.textContent = `Datos en vivo de ${fuente}, consultados el ${fmtHora(res.consultado)}`;
  }
}
