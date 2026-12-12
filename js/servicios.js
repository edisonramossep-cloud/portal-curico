/* Página de servicios: directorio con filtros, lista paginada y mapa */
{
  const POR_PAGINA = 8;

  /* Prestadores de salud obtenidos por scraping del Registro de la Superintendencia de Salud (js/prestadores.js) */
  const fechaSdS = PRESTADORES_FECHA.split("-").reverse().join("-");
  const SALUD = PRESTADORES.map((p, i) => ({
    id: "sds-" + (p.registro || i), nombre: p.nombre, categoria: "salud",
    tipo: /municipal|servicio de salud|servicio salud/i.test(p.propietario) ? "Público" : "Privado",
    comuna: p.comuna, direccion: p.direccion.replace(/, Región del Maule$/, ""), telefono: p.telefono, web: p.web,
    descripcion: `${p.tipo}, ${p.complejidad.toLowerCase()}. Prestador acreditado${p.registro ? ` (registro N° ${p.registro})` : ""}; propietario: ${p.propietario}.`,
    ofrece: [p.tipo, p.complejidad], lat: p.lat, lng: p.lng, aprox: p.ubicacion_aproximada,
    verificado: true, origen: `Registro de Prestadores Acreditados, extraído el ${fechaSdS}`, fuente: p.fuente
  }));
  const TODOS = [...SALUD, ...SERVICIOS];
  const state = { q: "", cat: "", comuna: "", tipo: "", fav: false, ver: false, limite: POR_PAGINA, favs: new Set(store.get("cur-favs", [])) };

  // Búsqueda que llega desde la portada
  try {
    const b = JSON.parse(sessionStorage.getItem("cur-busqueda"));
    if (b) { state.q = b.q || ""; state.cat = b.cat || ""; sessionStorage.removeItem("cur-busqueda"); }
  } catch { /* nada */ }

  $("#fComuna").insertAdjacentHTML("beforeend", comunaOptions());
  $("#sCom").innerHTML = comunaOptions();
  $("#sCat").innerHTML = Object.values(CATEGORIAS).map(c => `<option>${esc(c.nombre)}</option>`).join("");
  $("#q").value = state.q;

  const chip = (k, c) => `<button type="button" class="chip" data-cat="${esc(k)}" aria-pressed="${state.cat === k}"><i style="background:${c ? c.color : "#999"}"></i>${esc(c ? c.nombre : "Todas")}</button>`;

  const filtrar = () => {
    const q = norm(state.q);
    return TODOS.filter(s =>
      (!state.cat || s.categoria === state.cat) && (!state.comuna || s.comuna === state.comuna) &&
      (!state.tipo || s.tipo === state.tipo) && (!state.fav || state.favs.has(s.id)) && (!state.ver || s.verificado) &&
      (!q || norm([s.nombre, s.descripcion, s.direccion, s.comuna, (s.ofrece || []).join(" "), CATEGORIAS[s.categoria].nombre].join(" ")).includes(q)));
  };

  const card = s => {
    const c = CATEGORIAS[s.categoria], fav = state.favs.has(s.id);
    return `<article class="row-card" style="--c:${c.color}">
      <button type="button" class="fav" data-fav="${esc(s.id)}" aria-pressed="${fav}" aria-label="${fav ? "Quitar de" : "Agregar a"} favoritos">${fav ? "★" : "☆"}</button>
      <span class="cat">${esc(c.nombre)} · ${esc(s.tipo)} ${badge(s)}</span>
      <h3>${esc(s.nombre)}</h3>
      <p class="meta">${esc(s.direccion)} · ${esc(s.comuna)}${s.telefono ? ` · <a href="tel:${esc(s.telefono.replace(/\s/g, ""))}">${esc(s.telefono)}</a>` : ""}</p>
      ${s.horario ? `<p class="meta">Horario: ${esc(s.horario)}</p>` : ""}
      ${s.origen ? `<p class="meta origin">Fuente: ${esc(s.origen)}${s.aprox ? " · ubicación en el mapa aproximada" : ""}</p>` : ""}
      <details><summary>Más información</summary>
        <p>${esc(s.descripcion)}</p>
        <ul class="pills">${(s.ofrece || []).map(o => `<li>${esc(o)}</li>`).join("")}</ul>
        ${s.web ? `<a href="${esc(s.web)}" target="_blank" rel="noopener">Sitio web</a> ` : ""}${s.fuente ? `<a href="${esc(s.fuente)}" target="_blank" rel="noopener">Fuente del dato</a>` : ""}
      </details>
      <div class="acts">
        <button type="button" class="small" data-map="${esc(s.id)}">Ver en mapa</button>
        <a class="small ghost" href="${mapsLink(s.lat, s.lng)}" target="_blank" rel="noopener">Cómo llegar</a>
      </div>
    </article>`;
  };

  /* ---------- Mapa ---------- */
  const map = crearMapa("map", [-35.0, -71.6], 9);
  const markers = {};
  let capa = null;
  if (map) {
    COMUNAS.forEach(c => L.circleMarker([c.lat, c.lng], { radius: 0, opacity: 0 })
      .bindTooltip(c.nombre, { permanent: true, direction: "top", className: "lbl", offset: [0, -10] }).addTo(map));
    capa = L.layerGroup().addTo(map);
  } else {
    $("#mapNote").hidden = false;
    $("#mapNote").textContent = "No se pudo cargar el mapa. Revisa tu conexión a internet.";
  }
  const dibujar = list => {
    if (!map) return;
    capa.clearLayers();
    list.forEach(s => {
      const icon = L.divIcon({ className: "", html: `<div class="pin" style="background:${CATEGORIAS[s.categoria].color}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
      markers[s.id] = L.marker([s.lat, s.lng], { icon, title: s.nombre })
        .bindPopup(`<b>${esc(s.nombre)}</b><br>${esc(s.direccion)}${s.telefono ? "<br>Tel: " + esc(s.telefono) : ""}<br><a href="${mapsLink(s.lat, s.lng)}" target="_blank" rel="noopener">Cómo llegar</a>`)
        .addTo(capa);
    });
  };

  /* ---------- Render ---------- */
  function render() {
    const list = filtrar();
    $("#chips").innerHTML = chip("", null) + Object.entries(CATEGORIAS).map(([k, c]) => chip(k, c)).join("");
    $("#count").textContent = list.length === 1 ? "1 resultado" : `${list.length} resultados`;
    $("#results").innerHTML = list.length ? list.slice(0, state.limite).map(card).join("")
      : `<div class="empty">No hay resultados. Prueba con otra palabra o quita un filtro.</div>`;
    $("#more").hidden = list.length <= state.limite;
    $("#more").textContent = `Ver más resultados (${list.length - state.limite} restantes)`;
    dibujar(list);
  }
  const cambiar = fn => e => { fn(e); state.limite = POR_PAGINA; render(); };

  $("#q").addEventListener("input", cambiar(e => state.q = e.target.value));
  $("#fComuna").addEventListener("change", cambiar(e => state.comuna = e.target.value));
  $("#fTipo").addEventListener("change", cambiar(e => state.tipo = e.target.value));
  $("#fFav").addEventListener("change", cambiar(e => state.fav = e.target.checked));
  $("#fVer").addEventListener("change", cambiar(e => state.ver = e.target.checked));
  $("#chips").addEventListener("click", cambiar(e => { const c = e.target.closest("[data-cat]"); if (c) state.cat = c.dataset.cat; }));
  $("#more").addEventListener("click", () => { state.limite += POR_PAGINA; render(); });

  const setView = v => {
    $("#dir").dataset.view = v;
    document.querySelectorAll("[data-view]").forEach(b => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    if (map) setTimeout(() => map.invalidateSize(), 50);
  };
  document.querySelector(".view-toggle").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setView(b.dataset.view); });

  $("#results").addEventListener("click", e => {
    const f = e.target.closest("[data-fav]");
    if (f) {
      state.favs.has(f.dataset.fav) ? state.favs.delete(f.dataset.fav) : state.favs.add(f.dataset.fav);
      store.set("cur-favs", [...state.favs]);
      render();
      return;
    }
    const m = e.target.closest("[data-map]");
    if (m && map) {
      const s = TODOS.find(x => x.id === m.dataset.map);
      if (matchMedia("(max-width: 900px)").matches) setView("mapa");
      $("#map").scrollIntoView({ block: "center" });
      setTimeout(() => { map.invalidateSize(); map.setView([s.lat, s.lng], 15); markers[s.id]?.openPopup(); }, 300);
    }
  });

  /* ---------- Sugerencias ---------- */
  const renderSaved = () => {
    $("#saved").innerHTML = store.get("cur-sugerencias", []).map(i => `<li>${esc(i.nombre)} (${esc(i.categoria)}, ${esc(i.comuna)})</li>`).join("");
  };
  $("#suggest").addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    store.set("cur-sugerencias", [...store.get("cur-sugerencias", []), { ...data, fecha: new Date().toLocaleString("es-CL") }]);
    e.target.reset();
    $("#sMsg").textContent = `"${data.nombre}" quedó guardado en este navegador. Todavía no se envía a ningún servidor.`;
    renderSaved();
  });

  render();
  renderSaved();
}
