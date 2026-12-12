/* Scraper del Registro de Prestadores Acreditados (Superintendencia de Salud), Región del Maule.
   Cómo se usó:
   1. Abrir https://www.superdesalud.gob.cl/registro/region-del-maule-2/ en el navegador.
   2. Revisar https://www.superdesalud.gob.cl/robots.txt: /registro/ no está bloqueado.
   3. Pegar este código en la consola del navegador (F12 > Consola) y esperar ~1 minuto.
   4. Copiar el JSON que se imprime en scraping/salida_bruta.json y ejecutar scraping/procesar.py.
   Se hace una petición cada 0,7 s (unas 60 en total) para no cargar el sitio.
   Solo se guardan datos del establecimiento; NO se guardan los datos del representante legal. */
(async () => {
  const COMUNAS = ["Curicó", "Molina", "Teno", "Romeral", "Rauco", "Sagrada Familia", "Hualañé", "Hualañe", "Licantén", "Vichuquén"];
  const nrm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const esperar = ms => new Promise(r => setTimeout(r, ms));

  // 1) Enlaces a la ficha de cada prestador listados en la página regional
  const enlaces = [...new Map([...document.querySelectorAll('main a[href*="/registro/"]')]
    .filter(a => a.closest("ul") && a.textContent.trim() &&
      !/region-|orden|isapres|contralores|agentes|prestadores-individuales|registro\/$/.test(a.href))
    .map(a => [a.href, a.textContent.trim()])).keys()];

  // 2) Visitar cada ficha y leer la primera tabla ("Datos del Prestador")
  const salida = [];
  for (const href of enlaces) {
    const html = await fetch(href).then(r => r.text());
    const doc = new DOMParser().parseFromString(html, "text/html");
    const tabla = doc.querySelector("table");
    if (tabla) {
      const f = {};
      tabla.querySelectorAll("tr").forEach(tr => {
        const th = tr.querySelector("th"), td = tr.querySelector("td");
        if (th && td && !(th.textContent.trim() in f)) f[th.textContent.trim()] = td.textContent.trim();
      });
      const dir = f["Dirección"] || "";
      const comuna = COMUNAS.find(c => nrm(dir).includes(nrm(c)));
      // 3) Quedarse solo con las comunas de la Provincia de Curicó
      if (comuna) salida.push({
        registro: f["N° de registro"], nombre: f["Nombre"], direccion: dir,
        comuna: comuna === "Hualañe" ? "Hualañé" : comuna, telefono: f["Teléfono"] || "",
        tipo: f["Tipo de Establecimiento"] || "", complejidad: f["Complejidad Asistencial"] || "",
        propietario: f["Propietario del Prestador"] || "", web: f["Página Web"] || "", fuente: href
      });
    }
    await esperar(700);
  }
  console.log(`${enlaces.length} fichas revisadas, ${salida.length} en la Provincia de Curicó`);
  console.log(JSON.stringify(salida, null, 1));
})();
