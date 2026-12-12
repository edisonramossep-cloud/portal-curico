/* Página El tiempo: Open-Meteo para lugares de interés y para las nueve comunas */
{
  const alertas = d => {
    const a = [];
    if (d.lluvia >= 5 || d.prob >= 60) a.push(["lluvia", "Lluvia"]);
    if (d.min <= 2) a.push(["helada", "Helada"]);
    if (d.max >= 32) a.push(["calor", "Calor"]);
    if (d.viento >= 40) a.push(["viento", "Viento"]);
    return a;
  };
  const dia = (daily, i) => ({
    fecha: parseDate(daily.time[i]), codigo: daily.weather_code[i], max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i],
    lluvia: daily.precipitation_sum[i], prob: daily.precipitation_probability_max[i] ?? 0, viento: daily.wind_speed_10m_max[i]
  });
  const lista = d => Array.isArray(d) ? d : [d];
  const fDia = f => f.toLocaleDateString("es-CL", { weekday: "short", day: "numeric" });

  /* ---------- Lugares de interés (una consulta) ---------- */
  async function cargarLugares() {
    $("#pStatus").className = "status"; $("#pStatus").textContent = "Consultando temperaturas…";
    let res;
    try { res = await API.clima(LUGARES.map(l => l.lat), LUGARES.map(l => l.lng), 1); } catch (e) { res = e; }
    estadoAPI($("#pStatus"), res, "Open-Meteo", cargarLugares);
    if (res instanceof Error) { $("#places").innerHTML = ""; return; }
    $("#places").innerHTML = lista(res.data).map((r, i) => {
      const d = dia(r.daily, 0);
      return `<div class="place">
        <span class="pl-name">${esc(LUGARES[i].nombre)}</span><small>${esc(LUGARES[i].detalle)}</small>
        <b>${Math.round(r.current.temperature_2m)} °C</b>
        <span>${esc(WMO(r.current.weather_code))}</span>
        <small>Hoy ${Math.round(d.min)}° a ${Math.round(d.max)}° · viento ${Math.round(r.current.wind_speed_10m)} km/h</small>
      </div>`;
    }).join("");
  }

  /* ---------- Las nueve comunas, 7 días (una consulta) ---------- */
  let datosComunas = null;
  async function cargarComunas() {
    $("#cStatus").className = "status"; $("#cStatus").textContent = "Consultando el pronóstico de las nueve comunas…";
    let res;
    try { res = await API.clima(COMUNAS.map(c => c.lat), COMUNAS.map(c => c.lng), 7); } catch (e) { res = e; }
    estadoAPI($("#cStatus"), res, "Open-Meteo", cargarComunas);
    if (res instanceof Error) { $("#cMatrix").innerHTML = ""; $("#cTable").innerHTML = ""; $("#cNow").innerHTML = ""; datosComunas = null; return; }
    datosComunas = lista(res.data);
    const dias = datosComunas[0].daily.time.map(t => parseDate(t));
    $("#cMatrix").innerHTML = `<thead><tr><th>Comuna</th><th class="n">Ahora</th>${dias.map(f => `<th>${esc(fDia(f))}</th>`).join("")}</tr></thead><tbody>` +
      datosComunas.map((r, i) => `<tr data-c="${i}" tabindex="0"><td><b>${esc(COMUNAS[i].nombre)}</b></td>
        <td class="n">${Math.round(r.current.temperature_2m)}°</td>` +
        r.daily.time.map((_, j) => {
          const d = dia(r.daily, j), a = alertas(d);
          return `<td class="cell ${a.length ? a[0][0] : "apto"}" title="${esc(WMO(d.codigo))}${a.length ? " · " + a.map(x => x[1]).join(", ") : ""}">
            <b>${Math.round(d.min)}° / ${Math.round(d.max)}°</b><small>${d.lluvia >= 0.1 ? d.lluvia.toFixed(1) + " mm" : esc(WMO(d.codigo))}</small></td>`;
        }).join("") + "</tr>").join("") + "</tbody>";
    detalle();
  }

  /* ---------- Detalle de una comuna ---------- */
  const sel = $("#cComuna");
  sel.innerHTML = COMUNAS.map((c, i) => `<option value="${i}">${esc(c.nombre)}</option>`).join("");
  sel.value = String(Math.max(0, COMUNAS.findIndex(c => c.nombre === store.get("cur-comuna-clima", "Curicó"))));
  function detalle() {
    if (!datosComunas) return;
    const i = +sel.value, r = datosComunas[i], cur = r.current;
    store.set("cur-comuna-clima", COMUNAS[i].nombre);
    $("#detTitle").textContent = `Detalle de ${COMUNAS[i].nombre}`;
    $("#cNow").innerHTML = `
      <div class="now-main"><b>${Math.round(cur.temperature_2m)} °C</b><span>${esc(WMO(cur.weather_code))}</span></div>
      <dl>
        <div><dt>Humedad</dt><dd>${cur.relative_humidity_2m} %</dd></div>
        <div><dt>Viento</dt><dd>${Math.round(cur.wind_speed_10m)} km/h</dd></div>
        <div><dt>Precipitación</dt><dd>${cur.precipitation} mm</dd></div>
        <div><dt>Medición</dt><dd>${esc(cur.time.replace("T", " "))}</dd></div>
      </dl>`;
    $("#cTable").innerHTML = `<thead><tr><th>Día</th><th>Estado</th><th class="n">Mín</th><th class="n">Máx</th><th class="n">Lluvia</th><th class="n">Prob.</th><th class="n">Viento</th><th>Alerta</th></tr></thead><tbody>` +
      r.daily.time.map((_, j) => {
        const d = dia(r.daily, j), a = alertas(d);
        return `<tr><td>${esc(d.fecha.toLocaleDateString("es-CL", { weekday: "short", day: "numeric", month: "short" }))}</td><td>${esc(WMO(d.codigo))}</td>
          <td class="n">${Math.round(d.min)}°</td><td class="n">${Math.round(d.max)}°</td><td class="n">${d.lluvia.toFixed(1)} mm</td>
          <td class="n">${d.prob} %</td><td class="n">${Math.round(d.viento)} km/h</td>
          <td>${a.length ? a.map(([k, t]) => `<span class="al ${k}">${t}</span>`).join(" ") : '<span class="al apto">Sin alerta</span>'}</td></tr>`;
      }).join("") + "</tbody>";
  }
  sel.addEventListener("change", detalle);
  const elegir = e => {
    const tr = e.target.closest("tr[data-c]");
    if (!tr || (e.type === "keydown" && e.key !== "Enter")) return;
    sel.value = tr.dataset.c; detalle(); $("#detTitle").scrollIntoView({ block: "start" });
  };
  $("#cMatrix").addEventListener("click", elegir);
  $("#cMatrix").addEventListener("keydown", elegir);
  $("#cRefresh").addEventListener("click", () => { cargarLugares(); cargarComunas(); });

  cargarLugares();
  cargarComunas();
}
