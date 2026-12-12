/* Somos Curicó (portal de la Provincia de Curicó): utilidades y diseño común a todas las páginas */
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
const badge = s => s.ejemplo ? `<span class="tag ej">Simulado</span>`
  : s.verificado ? `<span class="tag ok">Verificado</span>` : `<span class="tag ref">Referencial</span>`;
const comunaOptions = () => COMUNAS.map(c => `<option>${esc(c.nombre)}</option>`).join("");

/* Paleta de colores: "valle" (predeterminada) o "cordillera". Se prueba con ?paleta=cordillera y queda guardada. */
(() => {
  const q = new URLSearchParams(location.search).get("paleta");
  if (q === "valle" || q === "cordillera") store.set("cur-paleta", q);
  document.documentElement.dataset.paleta = store.get("cur-paleta", "valle");
})();

const PAGINAS = [
  { href: "index.html", id: "inicio", nombre: "Inicio" },
  { href: "servicios.html", id: "servicios", nombre: "Servicios" },
  { href: "turismo.html", id: "turismo", nombre: "Turismo" },
  { href: "eventos.html", id: "eventos", nombre: "Eventos" },
  { href: "comercio.html", id: "comercio", nombre: "Comercio" },
  { href: "empleos.html", id: "empleos", nombre: "Empleos" },
  { href: "clima.html", id: "clima", nombre: "El tiempo" }
];

/* Mapas base: OpenStreetMap cuando el sitio se abre desde internet (GitHub Pages);
   Esri cuando se abre con doble clic (file://), porque OpenStreetMap rechaza peticiones sin "Referer".
   Si el primero falla se usa el otro. (CARTO se descartó: sin clave muestra mosaicos "API KEY REQUIRED"). */
function crearMapa(id, centro, zoom) {
  if (!window.L) return null;
  const map = L.map(id, { scrollWheelZoom: false }).setView(centro, zoom);
  const OSM = { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", opt: { maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' } };
  const ESRI = { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", opt: { maxZoom: 19,
    attribution: "Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap" } };
  const BASES = location.protocol === "file:" ? [ESRI, OSM] : [OSM, ESRI];
  let idx = 0, err = 0, ok = 0, capa = null;
  const usar = i => {
    if (capa) map.removeLayer(capa);
    err = 0; ok = 0;
    capa = L.tileLayer(BASES[i].url, BASES[i].opt).addTo(map);
    capa.on("tileload", () => ok++);
    capa.on("tileerror", () => {
      if (++err < 4 || ok) return;
      if (idx < BASES.length - 1) usar(++idx);
      else { const n = $("#mapNote"); if (n) n.hidden = false; }
    });
  };
  usar(0);
  return map;
}

/* Cabecera, pie y botón de emergencias */
(function layout() {
  const actual = document.body.dataset.page;
  const nav = PAGINAS.map(p => `<a href="${p.href}"${p.id === actual ? ' aria-current="page"' : ""}>${p.nombre}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="skip" href="#contenido">Saltar al contenido</a>
    <header class="top">
      <a class="brand" href="index.html" aria-label="Somos Curicó, inicio">
        <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff"/><path d="M6 27 15 15l6 7 5-5 8 10z" fill="#7a1f3d"/><circle cx="27" cy="12" r="3" fill="#f2b134"/></svg>
        <span>Somos Curicó<small>Provincia de Curicó</small></span>
      </a>
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="mainNav">Menú</button>
      <nav class="nav" id="mainNav" aria-label="Secciones">${nav}</nav>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="foot">
      <nav class="foot-nav" aria-label="Pie">${nav}</nav>
      <p>Somos Curicó · Provincia de Curicó, Región del Maule, Chile. Fuentes: Registro de Prestadores Acreditados (Superintendencia de Salud), OpenStreetMap (ODbL), Open-Meteo, SII y chile.travel. Los datos referenciales deben confirmarse y los avisos marcados como "Ejemplo" no son reales.</p>
      <p class="copy">© ${new Date().getFullYear()} Somos Curicó. Todos los derechos reservados. Los datos de terceros (OpenStreetMap, Open-Meteo, Superintendencia de Salud y otras fuentes citadas) mantienen sus propias licencias.</p>
    </footer>
    <button type="button" class="sos-fab" id="sosBtn" aria-haspopup="dialog">Emergencias</button>
    <dialog id="sosDlg" aria-labelledby="sosTitle">
      <h2 id="sosTitle">Números de emergencia</h2>
      <ul class="sosgrid">${EMERGENCIAS.map(e => `<li><b><a href="tel:${esc(e.num.replace(/\s/g, ""))}">${esc(e.num)}</a></b>${esc(e.nombre)}</li>`).join("")}</ul>
      <form method="dialog"><button>Cerrar</button></form>
    </dialog>`);
  const btn = $(".menu-btn"), navEl = $("#mainNav");
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    navEl.classList.toggle("open", !open);
  });
  const dlg = $("#sosDlg");
  $("#sosBtn").addEventListener("click", () => dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", ""));
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
})();
