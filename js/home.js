/* Portada: carrusel de novedades, buscador, accesos rápidos y destacados */
{
  /* ---------- Carrusel (scroll nativo con snap) ---------- */
  const slides = $("#slides"), dots = $("#dots");
  slides.innerHTML = NOVEDADES.map((n, i) => `
    <article class="slide" id="slide-${i}" aria-roledescription="diapositiva" aria-label="${i + 1} de ${NOVEDADES.length}">
      <div class="slide-art">${SCENE(n.escena, "n" + i)}</div>
      <div class="slide-text">
        <span class="kicker">${esc(n.etiqueta)}</span>
        <h2>${esc(n.titulo)}</h2>
        <p>${esc(n.texto)}</p>
        <a class="btn" href="${esc(n.pagina)}">${esc(n.boton)}</a>
      </div>
    </article>`).join("");
  dots.innerHTML = NOVEDADES.map((n, i) => `<button type="button" class="dot" data-i="${i}" aria-label="Ir a: ${esc(n.titulo)}"></button>`).join("");

  let actual = 0;
  const ir = i => {
    actual = (i + NOVEDADES.length) % NOVEDADES.length;
    slides.scrollTo({ left: slides.children[actual].offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const marcar = () => {
    actual = Math.round(slides.scrollLeft / slides.clientWidth);
    dots.querySelectorAll(".dot").forEach((d, i) => d.setAttribute("aria-current", String(i === actual)));
  };
  slides.addEventListener("scroll", () => { clearTimeout(slides._t); slides._t = setTimeout(marcar, 80); });
  $("#prev").addEventListener("click", () => { ir(actual - 1); pausar(); });
  $("#next").addEventListener("click", () => { ir(actual + 1); pausar(); });
  dots.addEventListener("click", e => { const d = e.target.closest(".dot"); if (d) { ir(+d.dataset.i); pausar(); } });
  slides.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); ir(actual + 1); pausar(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); ir(actual - 1); pausar(); }
  });
  marcar();

  // Avance automático cada 7 s; se detiene al interactuar o si la persona prefiere menos movimiento
  let auto = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : setInterval(() => ir(actual + 1), 7000);
  function pausar() { clearInterval(auto); auto = null; }
  ["pointerdown", "focusin", "wheel"].forEach(ev => $(".carousel").addEventListener(ev, pausar, { passive: true }));

  /* ---------- Buscador y accesos: se pasa la búsqueda a servicios.html ---------- */
  const irAServicios = (q, cat) => {
    try { sessionStorage.setItem("cur-busqueda", JSON.stringify({ q, cat })); } catch { /* sin almacenamiento */ }
    location.href = "servicios.html";
  };
  $("#homeSearch").addEventListener("submit", e => { e.preventDefault(); irAServicios($("#homeQ").value.trim(), ""); });

  const ICON = {
    salud: '<path d="M18 6h12v12h12v12H30v12H18V30H6V18h12z"/>',
    educacion: '<path d="M24 8 2 19l22 11 18-9v13h4V19z"/><path d="M12 27v9c6 6 18 6 24 0v-9l-12 6z"/>',
    municipal: '<path d="M24 4 4 14v4h40v-4z"/><path d="M8 20h5v16H8zm9 0h5v16h-5zm9 0h5v16h-5zm9 0h5v16h-5zM4 38h40v6H4z"/>',
    turismo: '<path d="M4 40 18 16l8 12 6-8 12 20z"/><circle cx="34" cy="10" r="5"/>',
    eventos: '<path d="M8 10h32v32H8z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 10h32v8H8zM15 4h4v10h-4zm14 0h4v10h-4z"/><circle cx="24" cy="30" r="5"/>',
    comercio: '<path d="M6 8h36l-3 12H9z"/><path d="M9 22h30v20H9z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 30h8v12h-8z"/>',
    empleos: '<path d="M18 8h12v6H18z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 14h40v26H4z"/>'
  };
  const tiles = [
    { k: "salud", t: "Salud", d: "Hospitales y CESFAM", cat: "salud" },
    { k: "educacion", t: "Educación", d: "Universidades e institutos", cat: "educacion" },
    { k: "municipal", t: "Trámites", d: "Municipios y servicios públicos", cat: "municipal" },
    { k: "comercio", t: "Comercio", d: "Comida, bares y tiendas", href: "comercio.html" },
    { k: "turismo", t: "Turismo", d: "Cordillera, valle y costa", href: "turismo.html" },
    { k: "empleos", t: "Empleos", d: "Ofertas y bolsas de trabajo", href: "empleos.html" }
  ];
  $("#tiles").innerHTML = tiles.map(x => `
    <a class="tile" href="${x.href || "servicios.html"}" ${x.cat ? `data-cat="${x.cat}"` : ""}>
      <svg viewBox="0 0 48 48" aria-hidden="true">${ICON[x.k]}</svg>
      <b>${esc(x.t)}</b><span>${esc(x.d)}</span>
    </a>`).join("");
  $("#tiles").addEventListener("click", e => {
    const a = e.target.closest("[data-cat]");
    if (a) { e.preventDefault(); irAServicios("", a.dataset.cat); }
  });

  /* ---------- Comercio local: accesos por rubro ---------- */
  $("#homeRubros").innerHTML = Object.entries(RUBROS).map(([k, r]) =>
    `<a class="rubro" href="comercio.html?rubro=${k}" style="--c:${r.color}"><b>${esc(r.nombre)}</b><span>${esc(r.desc)}</span></a>`).join("");

  /* ---------- Destacados ---------- */
  const prox = EVENTOS.map(ev => ({ ...ev, d1: parseDate(ev.inicio), d2: parseDate(ev.fin) }))
    .filter(ev => ev.d2 >= today).sort((a, b) => a.d1 - b.d1).slice(0, 3);
  $("#homeEvents").innerHTML = prox.map(ev => `<li>
      <div class="date">${ev.d1.getDate()}<small>${esc(ev.d1.toLocaleDateString("es-CL", { month: "short" }))}</small></div>
      <div><h3>${esc(ev.nombre)}</h3><p>${esc(ev.lugar)}, ${esc(ev.comuna)}${ev.recurrente ? ' · <span class="tag ref">Fecha 2027 por confirmar</span>' : ""}</p></div>
    </li>`).join("") || "<li>No hay eventos próximos.</li>";

  $("#homeTur").innerHTML = TURISMO.slice(0, 3).map((t, i) => `
    <a class="mini" href="turismo.html">
      <div class="mini-art">${SCENE(t.escena || SCENE_POR_TIPO[t.tipo], "h" + i)}</div>
      <div><b>${esc(t.nombre)}</b><span>${esc(t.comuna)} · ${esc(t.tipo)}</span></div>
    </a>`).join("");

  /* ---------- Hoy en la provincia: temperatura en vivo (Open-Meteo) ---------- */
  (async () => {
    const L = LUGARES.filter(l => ["Curicó", "Molina", "Iloca"].includes(l.nombre));
    try {
      const r = await API.clima(L.map(l => l.lat), L.map(l => l.lng), 1);
      const arr = Array.isArray(r.data) ? r.data : [r.data];
      $("#today").innerHTML = arr.map((d, i) => `<div><span>${esc(L[i].nombre)} ahora</span><b>${Math.round(d.current.temperature_2m)} °C</b><small>${esc(WMO(d.current.weather_code))}</small></div>`).join("")
        + `<a class="small" href="clima.html">El tiempo en toda la provincia</a>${r.enVivo ? "" : '<p class="note">Datos de la última consulta guardada.</p>'}`;
    } catch {
      $("#today").innerHTML = `<p class="note">No se pudo consultar el clima en este momento. <a href="clima.html">Reintentar en El tiempo</a></p>`;
    }
  })();
}
