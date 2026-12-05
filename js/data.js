/* =========================================================
   Datos del Portal Provincia de Curicó
   ---------------------------------------------------------
   verificado: true  -> dato contrastado con la fuente indicada
   verificado: false -> dato referencial: confirmar antes de usar
   ejemplo: true     -> registro de muestra (no es real)
   Para agregar un servicio, copia un objeto y edítalo.
   ========================================================= */

const COMUNAS = [
  { nombre: "Curicó", lat: -34.9853, lng: -71.2394 },
  { nombre: "Molina", lat: -35.1144, lng: -71.2825 },
  { nombre: "Teno", lat: -34.8706, lng: -71.1625 },
  { nombre: "Romeral", lat: -34.9617, lng: -71.1247 },
  { nombre: "Rauco", lat: -34.9306, lng: -71.3172 },
  { nombre: "Sagrada Familia", lat: -35.0006, lng: -71.3794 },
  { nombre: "Hualañé", lat: -34.9767, lng: -71.8047 },
  { nombre: "Licantén", lat: -34.9864, lng: -72.0103 },
  { nombre: "Vichuquén", lat: -34.8597, lng: -72.0072 }
];

const CATEGORIAS = {
  salud:      { nombre: "Salud",               color: "#c0392b" },
  educacion:  { nombre: "Educación",           color: "#2c6fb7" },
  municipal:  { nombre: "Municipios y trámites", color: "#7a1f3d" },
  seguridad:  { nombre: "Seguridad",           color: "#34495e" },
  transporte: { nombre: "Transporte",          color: "#8e6c1f" },
  recreacion: { nombre: "Recreación y deporte", color: "#3f7d3a" },
  comercio:   { nombre: "Comercio y empresas", color: "#b5651d" },
  cultura:    { nombre: "Cultura",             color: "#6c4aa5" }
};

const FUENTE_SIS = "https://www.superdesalud.gob.cl/registro/";

const SERVICIOS = [
  /* ---------- SALUD (verificados en Superintendencia de Salud) ---------- */
  { id: "hosp-curico", nombre: "Hospital San Juan de Dios de Curicó", categoria: "salud", tipo: "Público",
    comuna: "Curicó", direccion: "Chacabuco 121, Curicó", telefono: "75 228 6059",
    descripcion: "Hospital base de la provincia. Atención de urgencia, hospitalización y especialidades.",
    ofrece: ["Urgencia", "Hospitalización", "Especialidades", "Maternidad"],
    lat: -34.9790, lng: -71.2368, verificado: true,
    fuente: FUENTE_SIS + "hospital-san-juan-de-dios-de-curico/" },
  { id: "cesfam-centro", nombre: "CESFAM Curicó Centro", categoria: "salud", tipo: "Público",
    comuna: "Curicó", direccion: "Avenida Freire 0189, Curicó", telefono: "75 232 0460",
    descripcion: "Centro de Salud Familiar de atención primaria.",
    ofrece: ["Medicina general", "Control sano", "Vacunatorio", "Farmacia"],
    lat: -34.9838, lng: -71.2296, verificado: true,
    fuente: FUENTE_SIS + "centro-de-salud-familiar-curico-centro/" },
  { id: "hosp-molina", nombre: "Hospital Santa Rosa de Molina", categoria: "salud", tipo: "Público",
    comuna: "Molina", direccion: "Luis Cruz Martínez 2780, Molina", telefono: "9 7964 8987",
    descripcion: "Hospital comunitario de Molina.",
    ofrece: ["Urgencia", "Hospitalización", "Atención ambulatoria"],
    lat: -35.1105, lng: -71.2760, verificado: true,
    fuente: FUENTE_SIS + "hospital-santa-rosa-de-molina/" },
  { id: "hosp-teno", nombre: "Hospital San Juan de Dios de Teno", categoria: "salud", tipo: "Público",
    comuna: "Teno", direccion: "Arturo Prat 030, Teno", telefono: "75 256 5511",
    descripcion: "Hospital comunitario de Teno.",
    ofrece: ["Urgencia", "Atención ambulatoria"],
    lat: -34.8715, lng: -71.1640, verificado: true,
    fuente: FUENTE_SIS + "hospital-san-juan-de-dios-de-teno/" },
  { id: "hosp-hualane", nombre: "Hospital de Hualañé", categoria: "salud", tipo: "Público",
    comuna: "Hualañé", direccion: "Avenida Libertad 402, Hualañé", telefono: "75 256 5451",
    descripcion: "Hospital comunitario del secano interior.",
    ofrece: ["Urgencia", "Hospitalización", "Atención ambulatoria"],
    lat: -34.9760, lng: -71.8030, verificado: true,
    fuente: FUENTE_SIS + "hospital-de-hualane/" },
  { id: "hosp-licanten", nombre: "Hospital de Licantén", categoria: "salud", tipo: "Público",
    comuna: "Licantén", direccion: "Avenida Lautaro 685, Licantén", telefono: "75 256 5755",
    descripcion: "Hospital comunitario que atiende Licantén y el borde costero.",
    ofrece: ["Urgencia", "Atención ambulatoria"],
    lat: -34.9858, lng: -72.0080, verificado: true,
    fuente: FUENTE_SIS + "hospital-de-licanten/" },

  /* ---------- TRÁMITES Y MUNICIPIOS ---------- */
  { id: "muni-curico", nombre: "Municipalidad de Curicó", categoria: "municipal", tipo: "Público",
    comuna: "Curicó", direccion: "Centro de Curicó", telefono: "", web: "https://www.curico.cl",
    descripcion: "Gobierno comunal: trámites municipales, permisos de circulación, licencias de conducir, OMIL y programas sociales.",
    ofrece: ["Permiso de circulación", "Licencia de conducir", "OMIL (empleo)", "Patentes"],
    lat: -34.9850, lng: -71.2400, verificado: false, fuente: "https://www.curico.cl" },
  { id: "sii-curico", nombre: "Servicio de Impuestos Internos, Unidad Curicó", categoria: "municipal", tipo: "Público",
    comuna: "Curicó", direccion: "Carmen 560, 2° piso, Curicó", telefono: "",
    horario: "Lunes a viernes, 8:30 a 13:30",
    descripcion: "Atención presencial del SII: inicio de actividades, timbraje, consultas tributarias.",
    ofrece: ["Inicio de actividades", "Consultas tributarias", "Clave tributaria"],
    lat: -34.9868, lng: -71.2372, verificado: true,
    fuente: "https://www.sii.cl/ayudas/asistencia/oficinas/3048-9_curico-3049.html" },
  ...["Molina", "Teno", "Romeral", "Rauco", "Sagrada Familia", "Hualañé", "Licantén", "Vichuquén"].map(c => {
    const p = COMUNAS.find(x => x.nombre === c);
    return { id: "muni-" + c.toLowerCase().replace(/\s/g, "-"), nombre: "Municipalidad de " + c, categoria: "municipal", tipo: "Público",
      comuna: c, direccion: "Centro de " + c, telefono: "",
      descripcion: "Gobierno comunal: trámites, permisos, programas sociales y oficina de empleo (OMIL).",
      ofrece: ["Trámites municipales", "OMIL", "Programas sociales"],
      lat: p.lat, lng: p.lng, verificado: false, fuente: "" };
  }),

  /* ---------- SEGURIDAD ---------- */
  { id: "carab-curico", nombre: "Carabineros de Chile, Prefectura Curicó", categoria: "seguridad", tipo: "Público",
    comuna: "Curicó", direccion: "Curicó", telefono: "133",
    descripcion: "Emergencias policiales: llamar al 133 desde cualquier teléfono.",
    ofrece: ["Emergencias policiales", "Denuncias", "Constancias"],
    lat: -34.9880, lng: -71.2420, verificado: false, fuente: "" },
  { id: "bomberos-curico", nombre: "Cuerpo de Bomberos de Curicó", categoria: "seguridad", tipo: "Público",
    comuna: "Curicó", direccion: "Curicó", telefono: "132",
    descripcion: "Incendios, rescates y emergencias: llamar al 132.",
    ofrece: ["Incendios", "Rescate vehicular", "Materiales peligrosos"],
    lat: -34.9835, lng: -71.2415, verificado: false, fuente: "" },

  /* ---------- EDUCACIÓN ---------- */
  { id: "utalca-curico", nombre: "Universidad de Talca, Campus Curicó", categoria: "educacion", tipo: "Público",
    comuna: "Curicó", direccion: "Camino a Los Niches, Curicó", telefono: "", web: "https://www.utalca.cl",
    descripcion: "Universidad estatal. El campus Curicó concentra carreras de ingeniería.",
    ofrece: ["Ingeniería", "Postgrado", "Educación continua"],
    lat: -35.0045, lng: -71.2295, verificado: false, fuente: "https://www.utalca.cl" },
  { id: "ucm-curico", nombre: "Universidad Católica del Maule, Sede Curicó", categoria: "educacion", tipo: "Privado",
    comuna: "Curicó", direccion: "Curicó", telefono: "", web: "https://www.ucm.cl",
    descripcion: "Universidad del Consejo de Rectores con sede en Curicó.",
    ofrece: ["Pregrado", "Salud", "Educación"],
    lat: -34.9810, lng: -71.2480, verificado: false, fuente: "https://www.ucm.cl" },
  { id: "inacap-curico", nombre: "INACAP Sede Curicó", categoria: "educacion", tipo: "Privado",
    comuna: "Curicó", direccion: "Curicó", telefono: "", web: "https://www.inacap.cl",
    descripcion: "Instituto profesional y centro de formación técnica.",
    ofrece: ["Carreras técnicas", "Carreras profesionales", "Capacitación"],
    lat: -34.9760, lng: -71.2300, verificado: false, fuente: "https://www.inacap.cl" },

  /* ---------- TRANSPORTE ---------- */
  { id: "efe-curico", nombre: "Estación de Ferrocarriles de Curicó", categoria: "transporte", tipo: "Público",
    comuna: "Curicó", direccion: "Sector poniente del centro, Curicó", telefono: "", web: "https://www.efe.cl",
    descripcion: "Parada del servicio de trenes de pasajeros Santiago–Chillán (EFE).",
    ofrece: ["Trenes a Santiago", "Trenes al sur"],
    lat: -34.9822, lng: -71.2475, verificado: false, fuente: "https://www.efe.cl" },
  { id: "terminal-curico", nombre: "Terminal de Buses de Curicó", categoria: "transporte", tipo: "Privado",
    comuna: "Curicó", direccion: "Curicó", telefono: "",
    descripcion: "Buses interurbanos y rurales hacia las comunas de la provincia y la costa.",
    ofrece: ["Buses rurales", "Buses a la costa", "Buses interregionales"],
    lat: -34.9800, lng: -71.2450, verificado: false, fuente: "" },

  /* ---------- RECREACIÓN ---------- */
  { id: "cerro-condell", nombre: "Cerro Carlos Condell", categoria: "recreacion", tipo: "Público",
    comuna: "Curicó", direccion: "Oriente del centro de Curicó", telefono: "",
    descripcion: "Mirador natural de la ciudad, con senderos para caminar y hacer deporte.",
    ofrece: ["Senderismo", "Mirador", "Deporte al aire libre"],
    lat: -34.9785, lng: -71.2275, verificado: false, fuente: "" },
  { id: "plaza-curico", nombre: "Plaza de Armas de Curicó", categoria: "recreacion", tipo: "Público",
    comuna: "Curicó", direccion: "Centro de Curicó", telefono: "",
    descripcion: "Plaza principal de la ciudad, punto de encuentro y sede habitual de actividades comunales.",
    ofrece: ["Espacio público", "Eventos"],
    lat: -34.9853, lng: -71.2394, verificado: false, fuente: "" },

  /* ---------- COMERCIO Y EMPRESAS ---------- */
  { id: "vina-sanpedro", nombre: "Viña San Pedro", categoria: "comercio", tipo: "Privado",
    comuna: "Molina", direccion: "Ruta 5 Sur, Molina", telefono: "",
    descripcion: "Una de las viñas históricas del valle de Curicó. Consultar visitas en su sitio oficial.",
    ofrece: ["Enoturismo", "Venta de vinos"],
    lat: -35.0950, lng: -71.2550, verificado: false, fuente: "" },
  { id: "vina-torres", nombre: "Miguel Torres Chile", categoria: "comercio", tipo: "Privado",
    comuna: "Curicó", direccion: "Ruta 5 Sur, al sur de Curicó", telefono: "",
    descripcion: "Bodega con restaurante y visitas guiadas. Consultar disponibilidad en su sitio oficial.",
    ofrece: ["Enoturismo", "Restaurante", "Tienda"],
    lat: -35.0100, lng: -71.2550, verificado: false, fuente: "" },
  { id: "ej-ferreteria", nombre: "Ferretería El Roble", categoria: "comercio", tipo: "Privado", ejemplo: true,
    comuna: "Teno", direccion: "Calle principal, Teno", telefono: "9 1234 5678",
    descripcion: "Registro de muestra para mostrar cómo se ve un comercio local.",
    ofrece: ["Materiales de construcción", "Herramientas"],
    lat: -34.8690, lng: -71.1600, verificado: false, fuente: "" },
  { id: "ej-almacen", nombre: "Almacén y Panadería La Costa", categoria: "comercio", tipo: "Privado", ejemplo: true,
    comuna: "Licantén", direccion: "Licantén", telefono: "9 8765 4321",
    descripcion: "Registro de muestra para mostrar cómo se ve un comercio local.",
    ofrece: ["Pan amasado", "Abarrotes"],
    lat: -34.9870, lng: -72.0120, verificado: false, fuente: "" },

  /* ---------- CULTURA ---------- */
  { id: "ej-biblioteca", nombre: "Biblioteca Pública de Molina", categoria: "cultura", tipo: "Público", ejemplo: true,
    comuna: "Molina", direccion: "Molina", telefono: "",
    descripcion: "Registro de muestra: reemplazar con los datos reales de la biblioteca.",
    ofrece: ["Préstamo de libros", "Talleres", "Internet gratuito"],
    lat: -35.1150, lng: -71.2810, verificado: false, fuente: "" }
];

const TURISMO = [
  { nombre: "Parque Nacional Radal Siete Tazas", comuna: "Molina", tipo: "Naturaleza",
    descripcion: "Siete pozones escalonados tallados en roca basáltica por el río Claro, rodeados de bosque nativo. Senderos y miradores, administrado por CONAF.",
    lat: -35.4600, lng: -71.0000, fuente: "https://chile.travel/atractivos/valles-del-maule-y-curico/" },
  { nombre: "Lago Vichuquén", comuna: "Vichuquén", tipo: "Lago",
    descripcion: "Lago costero muy visitado en verano para deportes náuticos, pesca y descanso, cerca del pueblo histórico de Vichuquén.",
    lat: -34.8250, lng: -72.0650, fuente: "" },
  { nombre: "Pueblo de Vichuquén", comuna: "Vichuquén", tipo: "Patrimonio",
    descripcion: "Pueblo de arquitectura tradicional con casas de adobe y tejas, declarado zona típica.",
    lat: -34.8597, lng: -72.0072, fuente: "" },
  { nombre: "Playas de Iloca y Duao", comuna: "Licantén", tipo: "Playa",
    descripcion: "Balnearios del borde costero de la provincia, conocidos por su caleta de pescadores y gastronomía marina.",
    lat: -34.9300, lng: -72.1800, fuente: "" },
  { nombre: "Ruta del Vino del Valle de Curicó", comuna: "Curicó", tipo: "Enoturismo",
    descripcion: "Viñas con tours y degustaciones en uno de los valles vitivinícolas más importantes de Chile.",
    lat: -35.0100, lng: -71.2550, fuente: "https://chile.travel/atractivos/valles-del-maule-y-curico/" },
  { nombre: "Cerro Carlos Condell", comuna: "Curicó", tipo: "Mirador",
    descripcion: "Mirador sobre la ciudad de Curicó y el valle, ideal para caminatas cortas.",
    lat: -34.9785, lng: -71.2275, fuente: "" },
  { nombre: "Laguna de Torca", comuna: "Vichuquén", tipo: "Naturaleza",
    descripcion: "Humedal costero y área protegida, lugar destacado para la observación de aves.", escena: "lago",
    lat: -34.7750, lng: -72.0450, fuente: "" }
];

const EVENTOS = [
  { nombre: "Fiesta de la Vendimia de Curicó 2026", inicio: "2026-03-20", fin: "2026-03-22",
    lugar: "Parque La Granja", comuna: "Curicó",
    descripcion: "Celebración de la cultura del vino con música en vivo, gastronomía local, catas guiadas y tradiciones campesinas.",
    fuente: "https://chile.travel/eventos/fiesta-de-la-vendimia-curico-2026/" },
  { nombre: "Fiesta de la Vendimia de Curicó 2027", inicio: "2027-03-19", fin: "2027-03-21", porConfirmar: true,
    lugar: "Por confirmar", comuna: "Curicó",
    descripcion: "Fecha estimada: la Vendimia se realiza cada año en marzo. Revisar el anuncio oficial en curico.cl.",
    fuente: "https://www.curico.cl" },
  { nombre: "Concierto navideño en la plaza", inicio: "2026-12-20", fin: "2026-12-20", ejemplo: true,
    lugar: "Plaza de Armas", comuna: "Curicó", descripcion: "Evento de muestra." },
  { nombre: "Feria costumbrista de verano", inicio: "2027-01-24", fin: "2027-01-26", ejemplo: true,
    lugar: "Costanera", comuna: "Licantén", descripcion: "Evento de muestra." },
  { nombre: "Campeonato de rodeo", inicio: "2027-02-13", fin: "2027-02-14", ejemplo: true,
    lugar: "Medialuna", comuna: "Teno", descripcion: "Evento de muestra." },
  { nombre: "Fiestas Patrias", inicio: "2027-09-17", fin: "2027-09-19",
    lugar: "Todas las comunas", comuna: "Provincia",
    descripcion: "Fondas, ramadas y desfiles en cada comuna. Programación en cada municipio." }
];

const EMPLEOS = [
  { cargo: "Temporero/a de cosecha de uva", empresa: "Viña del valle", comuna: "Molina", jornada: "Temporada", publicado: "2026-12-01", ejemplo: true },
  { cargo: "Técnico en enfermería (TENS)", empresa: "Centro de salud", comuna: "Curicó", jornada: "Completa", publicado: "2026-11-28", ejemplo: true },
  { cargo: "Vendedor/a de tienda", empresa: "Comercio del centro", comuna: "Curicó", jornada: "Part-time", publicado: "2026-12-03", ejemplo: true },
  { cargo: "Operador/a de packing", empresa: "Exportadora frutícola", comuna: "Teno", jornada: "Temporada", publicado: "2026-11-30", ejemplo: true },
  { cargo: "Garzón/a temporada verano", empresa: "Restaurante costero", comuna: "Vichuquén", jornada: "Temporada", publicado: "2026-12-02", ejemplo: true },
  { cargo: "Profesor/a de Matemática", empresa: "Colegio particular subvencionado", comuna: "Romeral", jornada: "Completa", publicado: "2026-11-25", ejemplo: true }
];

const PORTALES_EMPLEO = [
  { nombre: "Bolsa Nacional de Empleo", url: "https://www.bne.cl", desc: "Portal público del Ministerio del Trabajo." },
  { nombre: "Empleos Públicos", url: "https://www.empleospublicos.cl", desc: "Concursos del Estado, incluidos servicios en la provincia." },
  { nombre: "OMIL Curicó", url: "https://www.curico.cl", desc: "Oficina Municipal de Intermediación Laboral." }
];

const EMERGENCIAS = [
  { num: "131", nombre: "Ambulancia (SAMU)" },
  { num: "132", nombre: "Bomberos" },
  { num: "133", nombre: "Carabineros" },
  { num: "134", nombre: "PDI" },
  { num: "137", nombre: "Emergencias marítimas (Armada)" },
  { num: "600 360 7777", nombre: "Salud Responde" }
];

/* Novedades del carrusel de la portada. "pagina" es el enlace del botón. */
const NOVEDADES = [
  { titulo: "Se viene la Fiesta de la Vendimia 2027", texto: "Cada marzo Curicó celebra la cosecha con vinos del valle, gastronomía y música. Fecha por confirmar.",
    escena: "vendimia", boton: "Ver eventos", pagina: "eventos.html", etiqueta: "Eventos" },
  { titulo: "Verano en la costa curicana", texto: "Iloca, Duao y el lago Vichuquén esperan con playas, caletas y deportes náuticos.",
    escena: "costa", boton: "Planear mi visita", pagina: "turismo.html", etiqueta: "Turismo" },
  { titulo: "Radal Siete Tazas, la joya de la cordillera", texto: "Siete pozones de agua turquesa tallados en roca, a pasos de senderos de bosque nativo.",
    escena: "cascada", boton: "Conocer más", pagina: "turismo.html", etiqueta: "Naturaleza" },
  { titulo: "Temporada de cosecha: hay trabajo", texto: "Viñas, packings y huertos buscan personas para la temporada. Revisa ofertas y dónde postular.",
    escena: "cosecha", boton: "Ver empleos", pagina: "empleos.html", etiqueta: "Empleos" }
];
