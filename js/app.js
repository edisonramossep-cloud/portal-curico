/* Portal Provincia de Curicó: lógica de la página (JavaScript sin librerías, salvo Leaflet para el mapa) */
{
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = v => String(v ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } }
  };
  const today = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); })();
  const parseDate = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const mapsLink = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  /* ---------- Estado ---------- */
  const state = { q: "", cat: "", comuna: "", tipo: "", fav: false, ver: false, favs: new Set(store.get("cur-favs", [])) };

  /* ---------- Selects de comuna ---------- */
  const comunaOpts = COMUNAS.map(c => `<option>${esc(c.nombre)}</option>`).join("");
  ["#fComuna", "#jComuna"].forEach(id => $(id).insertAdjacentHTML("beforeend", comunaOpts));
  $("#sCom").innerHTML = comunaOpts;
  $("#sCat").innerHTML = Object.values(CATEGORIAS).map(c => `<option>${esc(c.nombre)}</option>`).join("");

  /* ---------- Chips de categoría ---------- */
  const chipHTML = (key, c, pressed) =>
    `<button type="button" class="chip" data-cat="${esc(key)}" aria-pressed="${pressed}"><i style="background:${c ? c.color : "#999"}"></i>${esc(c ? c.nombre : "Todas")}</button>`;
  function renderChips() {
    $("#chips").innerHTML = chipHTML("", null, state.cat === "") +
      Object.entries(CATEGORIAS).map(([k, c]) => chipHTML(k, c, state.cat === k)).join("");
  }
  $("#quickCats").innerHTML = Object.entries(CATEGORIAS).map(([k, c]) => chipHTML(k, c, false)).join("");

  /* ---------- Badge según calidad del dato ---------- */
  const badge = s => s.ejemplo ? `<span class="tag ej">Ejemplo</span>`
    : s.verificado ? `<span class="tag ok">Verificado</span>` : `<span class="tag ref">Referencial</span>`;

  /* ---------- Directorio ---------- */
  function filtered() {
    const q = norm(state.q);
    return SERVICIOS.filter(s =>
      (!state.cat || s.categoria === state.cat) &&
      (!state.comuna || s.comuna === state.comuna) &&
      (!state.tipo || s.tipo === state.tipo) &&
      (!state.fav || state.favs.has(s.id)) &&
      (!state.ver || s.verificado) &&
      (!q || norm([s.nombre, s.descripcion, s.direccion, s.comuna, (s.ofrece || []).join(" "), CATEGORIAS[s.categoria].nombre].join(" ")).includes(q))
    );
  }

  function card(s) {
    const c = CATEGORIAS[s.categoria];
    const tel = s.telefono ? `<p class="meta">Teléfono: <a href="tel:${esc(s.telefono.replace(/\s/g, ""))}">${esc(s.telefono)}</a></p>` : "";
    const hor = s.horario ? `<p class="meta">Horario: ${esc(s.horario)}</p>` : "";
    const web = s.web ? `<a href="${esc(s.web)}" target="_blank" rel="noopener">Sitio web</a>` : "";
    const src = s.fuente ? `<a href="${esc(s.fuente)}" target="_blank" rel="noopener">Fuente</a>` : "";
    const fav = state.favs.has(s.id);
    return `<article class="card">
      <button type="button" class="fav" data-fav="${esc(s.id)}" aria-pressed="${fav}" aria-label="${fav ? "Quitar de" : "Agregar a"} favoritos">${fav ? "★" : "☆"}</button>
      <span class="cat" style="color:${c.color}">${esc(c.nombre)} · ${esc(s.tipo)}</span>
      <h3>${esc(s.nombre)}</h3>
      <div>${badge(s)}</div>
      <p class="meta">${esc(s.direccion)} · ${esc(s.comuna)}</p>${tel}${hor}
      <p>${esc(s.descripcion)}</p>
      <ul>${(s.ofrece || []).map(o => `<li>${esc(o)}</li>`).join("")}</ul>
      <div class="acts">
        <button type="button" data-map="${esc(s.id)}">Ver en mapa</button>
        <a href="${mapsLink(s.lat, s.lng)}" target="_blank" rel="noopener">Cómo llegar</a>${web}${src}
      </div>
    </article>`;
  }

  function renderDirectory() {
    const list = filtered();
    $("#count").textContent = list.length === 1 ? "1 resultado" : `${list.length} resultados`;
    $("#results").innerHTML = list.length ? list.map(card).join("")
      : `<div class="empty">No hay resultados con estos filtros. Prueba con otra palabra o quita un filtro.</div>`;
    renderChips();
    drawMarkers(list);
  }

  /* ---------- Mapa (Leaflet) ---------- */
  let map = null, layer = null;
  const markers = {};
  if (window.L) {
    map = L.map("map", { scrollWheelZoom: false }).setView([-35.0, -71.6], 9);
    // Mapas base en orden de preferencia. CARTO y Esri aceptan páginas abiertas con doble clic (file://);
    // OpenStreetMap las rechaza sin "Referer". Si un proveedor falla, se pasa al siguiente.
    const BASES = [
      { url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", opt: { subdomains: "abcd", maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>' } },
      { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", opt: { maxZoom: 19,
        attribution: "Tiles &copy; Esri" } }
    ];
    let baseIdx = 0, tileErr = 0, tileOk = 0, tiles = null;
    function setBase(i) {
      if (tiles) map.removeLayer(tiles);
      tileErr = 0; tileOk = 0;
      tiles = L.tileLayer(BASES[i].url, BASES[i].opt).addTo(map);
      tiles.on("tileload", () => { tileOk++; });
      tiles.on("tileerror", () => {
        if (++tileErr < 4 || tileOk) return;
        if (baseIdx < BASES.length - 1) setBase(++baseIdx);
        else $("#mapNote").hidden = false;
      });
    }
    setBase(0);
    COMUNAS.forEach(c => L.circleMarker([c.lat, c.lng], { radius: 0, opacity: 0 })
      .bindTooltip(c.nombre, { permanent: true, direction: "top", className: "lbl", offset: [0, -10] }).addTo(map));
    layer = L.layerGroup().addTo(map);
  } else {
    $("#mapNote").hidden = false;
    $("#mapNote").textContent = "No se pudo cargar la librería del mapa. Revisa tu conexión a internet.";
  }

  function drawMarkers(list) {
    if (!map) return;
    layer.clearLayers();
    list.forEach(s => {
      const color = CATEGORIAS[s.categoria].color;
      const icon = L.divIcon({ className: "", html: `<div class="pin" style="background:${color}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
      markers[s.id] = L.marker([s.lat, s.lng], { icon, title: s.nombre })
        .bindPopup(`<b>${esc(s.nombre)}</b><br>${esc(s.direccion)}${s.telefono ? "<br>Tel: " + esc(s.telefono) : ""}<br><a href="${mapsLink(s.lat, s.lng)}" target="_blank" rel="noopener">Cómo llegar</a>`)
        .addTo(layer);
    });
  }

  function focusOnMap(id) {
    const s = SERVICIOS.find(x => x.id === id);
    if (!s || !map) return;
    $("#mapa").scrollIntoView();
    setTimeout(() => { map.invalidateSize(); map.setView([s.lat, s.lng], 15); markers[id]?.openPopup(); }, 350);
  }

  /* ---------- Eventos de la UI del directorio ---------- */
  document.addEventListener("click", e => {
    const chip = e.target.closest("[data-cat]");
    if (chip) {
      state.cat = chip.dataset.cat;
      if (chip.closest("#quickCats")) $("#directorio").scrollIntoView();
      renderDirectory();
      return;
    }
    const f = e.target.closest("[data-fav]");
    if (f) {
      const id = f.dataset.fav;
      state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
      store.set("cur-favs", [...state.favs]);
      renderDirectory();
      return;
    }
    const m = e.target.closest("[data-map]");
    if (m) focusOnMap(m.dataset.map);
  });
  $("#q").addEventListener("input", e => { state.q = e.target.value; renderDirectory(); });
  $("#fComuna").addEventListener("change", e => { state.comuna = e.target.value; renderDirectory(); });
  $("#fTipo").addEventListener("change", e => { state.tipo = e.target.value; renderDirectory(); });
  $("#fFav").addEventListener("change", e => { state.fav = e.target.checked; renderDirectory(); });
  $("#fVer").addEventListener("change", e => { state.ver = e.target.checked; renderDirectory(); });
  $("#heroSearch").addEventListener("submit", e => {
    e.preventDefault();
    state.q = $("#heroQ").value; $("#q").value = state.q; state.cat = "";
    renderDirectory();
    $("#directorio").scrollIntoView();
  });

  /* ---------- Turismo ---------- */
  const tipoColor = { Naturaleza: "#3f6b3a", Lago: "#2c6fb7", Playa: "#1f8a9a", Patrimonio: "#8e6c1f", Enoturismo: "#7a1f3d", Mirador: "#6c4aa5" };
  let tTipo = "";
  function renderTurismo() {
    const tipos = [...new Set(TURISMO.map(t => t.tipo))];
    $("#tChips").innerHTML = [""].concat(tipos).map(t =>
      `<button type="button" class="chip" data-ttipo="${esc(t)}" aria-pressed="${tTipo === t}">${esc(t || "Todos")}</button>`).join("");
    $("#tResults").innerHTML = TURISMO.filter(t => !tTipo || t.tipo === tTipo).map(t => `
      <article class="card">
        <div class="tbanner" style="background:linear-gradient(135deg,${tipoColor[t.tipo] || "#7a1f3d"},#21171a)">${esc(t.tipo)} · ${esc(t.comuna)}</div>
        <div class="body">
          <h3>${esc(t.nombre)}</h3>
          <p>${esc(t.descripcion)}</p>
          <div class="acts">
            <a href="${mapsLink(t.lat, t.lng)}" target="_blank" rel="noopener">Cómo llegar</a>
            ${t.fuente ? `<a href="${esc(t.fuente)}" target="_blank" rel="noopener">Más información</a>` : ""}
          </div>
        </div>
      </article>`).join("");
  }
  $("#tChips").addEventListener("click", e => {
    const b = e.target.closest("[data-ttipo]");
    if (b) { tTipo = b.dataset.ttipo; renderTurismo(); }
  });

  /* ---------- Eventos ---------- */
  const fmtDay = d => d.getDate();
  const fmtMon = d => d.toLocaleDateString("es-CL", { month: "short", year: "numeric" });
  function renderEventos() {
    const when = $("#eWhen").value;
    const list = EVENTOS.map(ev => ({ ...ev, d1: parseDate(ev.inicio), d2: parseDate(ev.fin) }))
      .filter(ev => when === "all" || (when === "prox" ? ev.d2 >= today : ev.d2 < today))
      .sort((a, b) => when === "past" ? b.d1 - a.d1 : a.d1 - b.d1);
    $("#eResults").innerHTML = list.length ? list.map(ev => {
      const range = ev.inicio === ev.fin ? "" : ` al ${ev.d2.toLocaleDateString("es-CL", { day: "numeric", month: "long" })}`;
      const tag = ev.ejemplo ? ` <span class="tag ej">Ejemplo</span>` : ev.porConfirmar ? ` <span class="tag ref">Fecha por confirmar</span>` : "";
      return `<li class="${ev.d2 < today ? "past" : ""}">
        <div class="date">${fmtDay(ev.d1)}<small>${esc(fmtMon(ev.d1))}</small></div>
        <div><h3>${esc(ev.nombre)}${tag}</h3>
          <p>${esc(ev.lugar)}, ${esc(ev.comuna)}${esc(range)}</p>
          <p>${esc(ev.descripcion)}</p>
          ${ev.fuente ? `<p><a href="${esc(ev.fuente)}" target="_blank" rel="noopener">Fuente</a></p>` : ""}
        </div></li>`;
    }).join("") : `<li><div></div><p>No hay eventos en este periodo.</p></li>`;
    $("#stEventos").textContent = EVENTOS.filter(ev => parseDate(ev.fin) >= today).length;
  }
  $("#eWhen").addEventListener("change", renderEventos);

  /* ---------- Empleos ---------- */
  function renderEmpleos() {
    const q = norm($("#jq").value), c = $("#jComuna").value, j = $("#jJornada").value;
    const list = EMPLEOS.filter(e => (!c || e.comuna === c) && (!j || e.jornada === j) && (!q || norm(e.cargo + " " + e.empresa).includes(q)))
      .sort((a, b) => b.publicado.localeCompare(a.publicado));
    $("#jResults").innerHTML = list.length ? list.map(e => `<li>
        <div><b>${esc(e.cargo)}</b><span>${esc(e.empresa)} · ${esc(e.comuna)}</span></div>
        <div><span>${esc(e.jornada)} · ${esc(parseDate(e.publicado).toLocaleDateString("es-CL"))}</span>${e.ejemplo ? ` <span class="tag ej">Ejemplo</span>` : ""}</div>
      </li>`).join("") : `<li>No hay ofertas con estos filtros.</li>`;
  }
  ["#jq", "#jComuna", "#jJornada"].forEach(id => $(id).addEventListener("input", renderEmpleos));
  $("#portals").innerHTML = PORTALES_EMPLEO.map(p =>
    `<li><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.nombre)}</a><p>${esc(p.desc)}</p></li>`).join("");

  /* ---------- Emergencias ---------- */
  $("#sos").innerHTML = EMERGENCIAS.map(e =>
    `<li><b><a href="tel:${esc(e.num.replace(/\s/g, ""))}" style="color:inherit;text-decoration:none">${esc(e.num)}</a></b>${esc(e.nombre)}</li>`).join("");

  /* ---------- Sugerencias (guardadas solo en este navegador) ---------- */
  function renderSaved() {
    const items = store.get("cur-sugerencias", []);
    $("#saved").innerHTML = items.map(i => `<li>${esc(i.nombre)} (${esc(i.categoria)}, ${esc(i.comuna)})</li>`).join("");
  }
  $("#suggest").addEventListener("submit", e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const items = store.get("cur-sugerencias", []);
    items.push({ ...data, fecha: new Date().toLocaleString("es-CL") });
    store.set("cur-sugerencias", items);
    e.target.reset();
    $("#sMsg").textContent = `Sugerencia "${data.nombre}" guardada en este navegador. Aún no se envía a ningún servidor.`;
    renderSaved();
  });

  /* ---------- Inicio ---------- */
  $("#stServicios").textContent = SERVICIOS.length;
  $("#stTurismo").textContent = TURISMO.length;
  renderDirectory();
  renderTurismo();
  renderEventos();
  renderEmpleos();
  renderSaved();
}
