/* Páginas de Turismo, Eventos y Empleos */
{
  const page = document.body.dataset.page;

  /* ---------- Turismo ---------- */
  if (page === "turismo") {
    let tipo = "";
    const tipos = [...new Set(TURISMO.map(t => t.tipo))];
    const render = () => {
      $("#tChips").innerHTML = [""].concat(tipos).map(t =>
        `<button type="button" class="chip" data-t="${esc(t)}" aria-pressed="${tipo === t}">${esc(t || "Todos")}</button>`).join("");
      $("#tResults").innerHTML = TURISMO.filter(t => !tipo || t.tipo === tipo).map((t, i) => `
        <article class="card tcard">
          <div class="t-art">${SCENE(t.escena || SCENE_POR_TIPO[t.tipo], "t" + i)}<span>${esc(t.tipo)}</span></div>
          <div class="body">
            <h3>${esc(t.nombre)}</h3>
            <p class="meta">${esc(t.comuna)}</p>
            <p>${esc(t.descripcion)}</p>
            <div class="acts">
              <a class="small" href="${mapsLink(t.lat, t.lng)}" target="_blank" rel="noopener">Cómo llegar</a>
              ${t.fuente ? `<a class="small ghost" href="${esc(t.fuente)}" target="_blank" rel="noopener">Más información</a>` : ""}
            </div>
          </div>
        </article>`).join("");
    };
    $("#tChips").addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b) { tipo = b.dataset.t; render(); } });
    render();
  }

  /* ---------- Eventos ---------- */
  if (page === "eventos") {
    let when = "prox";
    const render = () => {
      document.querySelectorAll("[data-when]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.when === when)));
      const list = EVENTOS.map(ev => ({ ...ev, d1: parseDate(ev.inicio), d2: parseDate(ev.fin) }))
        .filter(ev => when === "all" || (when === "prox" ? ev.d2 >= today : ev.d2 < today))
        .sort((a, b) => when === "past" ? b.d1 - a.d1 : a.d1 - b.d1);
      $("#eResults").innerHTML = list.length ? list.map(ev => {
        const rango = ev.inicio === ev.fin ? "" : ` · hasta el ${ev.d2.toLocaleDateString("es-CL", { day: "numeric", month: "long" })}`;
        const tag = ev.ejemplo ? ` <span class="tag ej">Simulado</span>` : ev.porConfirmar ? ` <span class="tag ref">Fecha por confirmar</span>` : "";
        return `<li class="${ev.d2 < today ? "past" : ""}">
          <div class="date">${ev.d1.getDate()}<small>${esc(ev.d1.toLocaleDateString("es-CL", { month: "short", year: "numeric" }))}</small></div>
          <div><h3>${esc(ev.nombre)}${tag}</h3>
            <p>${esc(ev.lugar)}, ${esc(ev.comuna)}${esc(rango)}</p>
            <p>${esc(ev.descripcion)}</p>
            ${ev.fuente ? `<p><a href="${esc(ev.fuente)}" target="_blank" rel="noopener">Fuente</a></p>` : ""}
          </div></li>`;
      }).join("") : `<li class="empty">No hay eventos en este periodo.</li>`;
    };
    document.querySelector(".seg").addEventListener("click", e => { const b = e.target.closest("[data-when]"); if (b) { when = b.dataset.when; render(); } });
    render();
  }

  /* ---------- Empleos ---------- */
  if (page === "empleos") {
    $("#jComuna").insertAdjacentHTML("beforeend", comunaOptions());
    const render = () => {
      const q = norm($("#jq").value), c = $("#jComuna").value, j = $("#jJornada").value;
      const list = EMPLEOS.filter(e => (!c || e.comuna === c) && (!j || e.jornada === j) && (!q || norm(e.cargo + " " + e.empresa).includes(q)))
        .sort((a, b) => b.publicado.localeCompare(a.publicado));
      $("#jResults").innerHTML = list.length ? list.map(e => `<li>
          <div><b>${esc(e.cargo)}</b><span>${esc(e.empresa)} · ${esc(e.comuna)}</span></div>
          <div class="job-meta"><span>${esc(e.jornada)} · ${esc(parseDate(e.publicado).toLocaleDateString("es-CL"))}</span>${e.ejemplo ? ` <span class="tag ej">Simulado</span>` : ""}</div>
        </li>`).join("") : `<li class="empty">No hay ofertas con estos filtros.</li>`;
    };
    ["#jq", "#jComuna", "#jJornada"].forEach(id => $(id).addEventListener("input", render));
    $("#portals").innerHTML = PORTALES_EMPLEO.map(p =>
      `<li><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.nombre)}</a><p>${esc(p.desc)}</p></li>`).join("");
    render();
  }
}
