/* Página Comercio local: negocios de OpenStreetMap agrupados por rubro */
{
  const POR_PAGINA = 12;
  const st = { rubro: "", q: "", comuna: "", tipo: "", limite: POR_PAGINA };
  try {
    const b = JSON.parse(sessionStorage.getItem("cur-comercio"));
    if (b) { st.rubro = b.rubro || ""; st.q = b.q || ""; sessionStorage.removeItem("cur-comercio"); }
  } catch { /* nada */ }

  $("#bComuna").insertAdjacentHTML("beforeend", comunaOptions());
  $("#fComuna").innerHTML = comunaOptions();
  $("#fRubro").innerHTML = Object.values(RUBROS).map(r => `<option>${esc(r.nombre)}</option>`).join("");
  $("#bq").value = st.q;
  const fecha = NEGOCIOS_FECHA.split("-").reverse().join("-");
  $("#bSource").innerHTML = `Fuente: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© colaboradores de OpenStreetMap</a> (licencia ODbL), datos del ${esc(fecha)}. Es información colaborativa: algunos negocios pueden haber cerrado o cambiado. La comuna se asigna según la ubicación.`;

  const conteo = k => NEGOCIOS.filter(n => n.rubro === k).length;
  const renderRubros = () => {
    $("#rubros").innerHTML = `<button type="button" class="rubro" data-r="" aria-pressed="${st.rubro === ""}"><b>Todo</b><span>${NEGOCIOS.length} negocios</span></button>` +
      Object.entries(RUBROS).map(([k, r]) => `<button type="button" class="rubro" data-r="${k}" aria-pressed="${st.rubro === k}" style="--c:${r.color}">
        <b>${esc(r.nombre)}</b><span>${conteo(k)} · ${esc(r.desc)}</span></button>`).join("");
  };
  const renderTipos = () => {
    const tipos = [...new Set(NEGOCIOS.filter(n => !st.rubro || n.rubro === st.rubro).map(n => n.tipo))].sort();
    if (!tipos.includes(st.tipo)) st.tipo = "";
    $("#bTipo").innerHTML = `<option value="">Todos los tipos</option>` + tipos.map(t => `<option${t === st.tipo ? " selected" : ""}>${esc(t)}</option>`).join("");
  };

  const filtrar = () => {
    const q = norm(st.q);
    return NEGOCIOS.filter(n => (!st.rubro || n.rubro === st.rubro) && (!st.comuna || n.comuna === st.comuna) && (!st.tipo || n.tipo === st.tipo) &&
      (!q || norm([n.nombre, n.tipo, n.direccion, n.comuna, RUBROS[n.rubro].nombre].join(" ")).includes(q)))
      // primero los que tienen más datos de contacto
      .sort((a, b) => (!!b.telefono + !!b.direccion + !!b.horario) - (!!a.telefono + !!a.direccion + !!a.horario));
  };

  const card = n => {
    const r = RUBROS[n.rubro];
    return `<article class="biz" style="--c:${r.color}">
      <span class="cat">${esc(n.tipo)} · ${esc(n.comuna)}</span>
      <h3>${esc(n.nombre)}</h3>
      ${n.direccion ? `<p class="meta">${esc(n.direccion)}</p>` : ""}
      ${n.telefono ? `<p class="meta">Tel: <a href="tel:${esc(n.telefono.replace(/[^\d+]/g, ""))}">${esc(n.telefono)}</a></p>` : ""}
      ${n.horario ? `<p class="meta">Horario: ${esc(n.horario)}</p>` : ""}
      <div class="acts">
        <button type="button" class="small" data-map="${esc(n.id)}">Ver en mapa</button>
        <a class="small ghost" href="${mapsLink(n.lat, n.lng)}" target="_blank" rel="noopener">Cómo llegar</a>
        ${n.web ? `<a class="small ghost" href="${esc(n.web)}" target="_blank" rel="noopener">Web</a>` : ""}
      </div>
    </article>`;
  };

  /* Espacio destacado: se vende a los negocios. Mientras no haya avisadores, invita a publicar. */
  const renderPromo = () => {
    const r = st.rubro ? RUBROS[st.rubro].nombre.toLowerCase() : "la provincia";
    $("#promo").innerHTML = `<div class="promo-card"><span class="kicker">Espacio destacado</span>
      <div><b>Tu negocio puede aparecer aquí</b><p>Destaca entre los negocios de ${esc(r)}${st.comuna ? " en " + esc(st.comuna) : ""}.</p></div>
      <a class="btn" href="#publica">Quiero destacar mi negocio</a></div>`;
  };

  /* Mapa */
  const map = crearMapa("map", [-35.0, -71.6], 9);
  const markers = {};
  let capa = map ? L.layerGroup().addTo(map) : null;
  if (!map) { $("#mapNote").hidden = false; $("#mapNote").textContent = "No se pudo cargar el mapa. Revisa tu conexión a internet."; }
  const dibujar = list => {
    if (!map) return;
    capa.clearLayers();
    list.forEach(n => {
      markers[n.id] = L.circleMarker([n.lat, n.lng], { radius: 6, color: "#fff", weight: 2, fillColor: RUBROS[n.rubro].color, fillOpacity: .95 })
        .bindPopup(`<b>${esc(n.nombre)}</b><br>${esc(n.tipo)} · ${esc(n.comuna)}${n.direccion ? "<br>" + esc(n.direccion) : ""}<br><a href="${mapsLink(n.lat, n.lng)}" target="_blank" rel="noopener">Cómo llegar</a>`)
        .addTo(capa);
    });
  };

  function render() {
    const list = filtrar();
    renderRubros(); renderPromo();
    $("#bCount").textContent = `${list.length} ${list.length === 1 ? "negocio" : "negocios"}`;
    $("#bResults").innerHTML = list.length ? list.slice(0, st.limite).map(card).join("")
      : `<div class="empty">No encontramos negocios con esos filtros. ¿Conoces uno? <a href="#publica">Publícalo aquí</a>.</div>`;
    $("#bMore").hidden = list.length <= st.limite;
    $("#bMore").textContent = `Ver más (${list.length - st.limite} restantes)`;
    dibujar(list);
  }
  const cambiar = fn => e => { fn(e); st.limite = POR_PAGINA; render(); };
  $("#rubros").addEventListener("click", cambiar(e => { const b = e.target.closest("[data-r]"); if (b) { st.rubro = b.dataset.r; renderTipos(); } }));
  $("#bq").addEventListener("input", cambiar(e => st.q = e.target.value));
  $("#bComuna").addEventListener("change", cambiar(e => st.comuna = e.target.value));
  $("#bTipo").addEventListener("change", cambiar(e => st.tipo = e.target.value));
  $("#bMore").addEventListener("click", () => { st.limite += POR_PAGINA; render(); });

  const setView = v => {
    $("#bDir").dataset.view = v;
    document.querySelectorAll(".view-toggle button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    if (map) setTimeout(() => map.invalidateSize(), 50);
  };
  document.querySelector(".view-toggle").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setView(b.dataset.view); });
  $("#bResults").addEventListener("click", e => {
    const m = e.target.closest("[data-map]");
    if (!m || !map) return;
    const n = NEGOCIOS.find(x => x.id === m.dataset.map);
    if (matchMedia("(max-width: 900px)").matches) setView("mapa");
    $("#map").scrollIntoView({ block: "center" });
    setTimeout(() => { map.invalidateSize(); map.setView([n.lat, n.lng], 16); markers[n.id]?.openPopup(); }, 300);
  });

  $("#bForm").addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    store.set("cur-solicitudes", [...store.get("cur-solicitudes", []), { ...data, fecha: new Date().toLocaleString("es-CL") }]);
    e.target.reset();
    $("#fMsg").textContent = `Solicitud de "${data.nombre}" guardada en este navegador. En la versión final llegará al equipo de Somos Curicó.`;
  });

  renderTipos();
  render();
}
