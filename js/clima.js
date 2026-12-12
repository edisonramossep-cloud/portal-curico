/* Página Clima y economía: Open-Meteo y mindicador.cl */
{
  const sel = $("#cComuna");
  sel.innerHTML = comunaOptions();
  sel.value = store.get("cur-comuna-clima", "Curicó");

  const alertas = d => {
    const a = [];
    if (d.min <= 2) a.push(["helada", "Helada"]);
    if (d.lluvia >= 5 || d.prob >= 60) a.push(["lluvia", "Lluvia"]);
    if (d.max >= 32) a.push(["calor", "Calor"]);
    if (d.viento >= 40) a.push(["viento", "Viento"]);
    return a;
  };
  const dia = (daily, i) => ({
    fecha: parseDate(daily.time[i]), codigo: daily.weather_code[i], max: daily.temperature_2m_max[i], min: daily.temperature_2m_min[i],
    lluvia: daily.precipitation_sum[i], prob: daily.precipitation_probability_max[i] ?? 0, viento: daily.wind_speed_10m_max[i]
  });

  /* ---------- Pronóstico de la comuna elegida ---------- */
  async function cargarComuna() {
    const c = COMUNAS.find(x => x.nombre === sel.value);
    store.set("cur-comuna-clima", c.nombre);
    $("#cStatus").className = "status"; $("#cStatus").textContent = `Consultando el pronóstico de ${c.nombre}…`;
    let res;
    try { res = await API.clima([c.lat], [c.lng]); } catch (e) { res = e; }
    estadoAPI($("#cStatus"), res, "Open-Meteo", cargarComuna);
    if (res instanceof Error) { $("#cNow").innerHTML = ""; $("#cTable").innerHTML = ""; return; }

    const { current: cur, daily } = res.data;
    $("#cNow").innerHTML = `
      <div class="now-main"><b>${Math.round(cur.temperature_2m)} °C</b><span>${esc(WMO(cur.weather_code))} en ${esc(c.nombre)}</span></div>
      <dl>
        <div><dt>Humedad</dt><dd>${cur.relative_humidity_2m} %</dd></div>
        <div><dt>Viento</dt><dd>${Math.round(cur.wind_speed_10m)} km/h</dd></div>
        <div><dt>Precipitación</dt><dd>${cur.precipitation} mm</dd></div>
        <div><dt>Medición</dt><dd>${esc(cur.time.replace("T", " "))}</dd></div>
      </dl>`;
    const dias = daily.time.map((_, i) => dia(daily, i));
    $("#cTable").innerHTML = `<thead><tr><th>Día</th><th>Estado</th><th class="n">Mín</th><th class="n">Máx</th><th class="n">Lluvia</th><th class="n">Prob.</th><th class="n">Viento</th><th>Para faenas</th></tr></thead><tbody>` +
      dias.map(d => {
        const a = alertas(d);
        return `<tr>
          <td>${esc(d.fecha.toLocaleDateString("es-CL", { weekday: "short", day: "numeric", month: "short" }))}</td>
          <td>${esc(WMO(d.codigo))}</td>
          <td class="n">${Math.round(d.min)}°</td><td class="n">${Math.round(d.max)}°</td>
          <td class="n">${d.lluvia.toFixed(1)} mm</td><td class="n">${d.prob} %</td><td class="n">${Math.round(d.viento)} km/h</td>
          <td>${a.length ? a.map(([k, t]) => `<span class="al ${k}">${t}</span>`).join(" ") : '<span class="al apto">Apto</span>'}</td>
        </tr>`;
      }).join("") + "</tbody>";
  }

  /* ---------- Las nueve comunas en una sola consulta ---------- */
  async function cargarTodas() {
    let res;
    try { res = await API.clima(COMUNAS.map(c => c.lat), COMUNAS.map(c => c.lng), 1); } catch (e) { res = e; }
    if (res instanceof Error) { $("#cAll").innerHTML = `<tbody><tr><td>No se pudo consultar Open-Meteo: ${esc(res.message)}</td></tr></tbody>`; return; }
    const lista = Array.isArray(res.data) ? res.data : [res.data];
    $("#cAll").innerHTML = `<thead><tr><th>Comuna</th><th class="n">Ahora</th><th>Estado</th><th class="n">Mín / Máx hoy</th><th class="n">Lluvia hoy</th><th>Alerta</th></tr></thead><tbody>` +
      lista.map((r, i) => {
        const d = dia(r.daily, 0), a = alertas(d);
        return `<tr data-c="${esc(COMUNAS[i].nombre)}" tabindex="0">
          <td><b>${esc(COMUNAS[i].nombre)}</b></td><td class="n">${Math.round(r.current.temperature_2m)} °C</td><td>${esc(WMO(r.current.weather_code))}</td>
          <td class="n">${Math.round(d.min)}° / ${Math.round(d.max)}°</td><td class="n">${d.lluvia.toFixed(1)} mm</td>
          <td>${a.length ? a.map(([k, t]) => `<span class="al ${k}">${t}</span>`).join(" ") : '<span class="al apto">Ninguna</span>'}</td></tr>`;
      }).join("") + "</tbody>";
  }
  const elegir = e => {
    const tr = e.target.closest("tr[data-c]");
    if (!tr || (e.type === "keydown" && e.key !== "Enter")) return;
    sel.value = tr.dataset.c; cargarComuna(); $("#cComuna").scrollIntoView({ block: "center" });
  };
  $("#cAll").addEventListener("click", elegir);
  $("#cAll").addEventListener("keydown", elegir);
  sel.addEventListener("change", cargarComuna);
  $("#cRefresh").addEventListener("click", () => { cargarComuna(); cargarTodas(); });

  /* ---------- Indicadores económicos ---------- */
  let ind = null;
  async function cargarIndicadores() {
    $("#iStatus").className = "status"; $("#iStatus").textContent = "Consultando indicadores…";
    let res;
    try { res = await API.indicadores(); } catch (e) { res = e; }
    estadoAPI($("#iStatus"), res, "mindicador.cl", cargarIndicadores);
    if (res instanceof Error) { $("#iKpis").innerHTML = ""; ind = null; convertir(); return; }
    ind = res.data;
    const items = [["uf", "UF"], ["dolar", "Dólar observado"], ["euro", "Euro"], ["utm", "UTM"], ["ipc", "IPC mensual"]];
    $("#iKpis").innerHTML = items.filter(([k]) => ind[k]).map(([k, n]) => {
      const x = ind[k], fecha = new Date(x.fecha);
      const valor = x.unidad_medida === "Porcentaje" ? `${x.valor.toLocaleString("es-CL")} %` : fmtCLP(x.valor);
      const f = k === "ipc" ? fecha.toLocaleDateString("es-CL", { month: "long", year: "numeric", timeZone: "UTC" })
        : fecha.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
      return `<div class="kpi"><span>${esc(n)}</span><b>${esc(valor)}</b><small>Valor ${k === "ipc" ? "de" : "del"} ${esc(f)}</small></div>`;
    }).join("");
    convertir();
  }
  function convertir() {
    const m = parseFloat($("#cvMonto").value), k = $("#cvDe").value;
    $("#cvOut").textContent = !ind ? "Sin datos para convertir." : isNaN(m) ? "Ingresa un monto." :
      `= ${fmtCLP(Math.round(m * ind[k].valor))} pesos`;
  }
  $("#conv").addEventListener("input", convertir);
  $("#conv").addEventListener("submit", e => e.preventDefault());

  cargarComuna();
  cargarTodas();
  cargarIndicadores();
}
