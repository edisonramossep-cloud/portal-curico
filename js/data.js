/* =========================================================
   Datos del Portal Provincia de Curicó
   ---------------------------------------------------------
   verificado: true  -> dato contrastado con la fuente indicada
   verificado: false -> dato referencial: confirmar antes de usar
   ejemplo: true     -> dato SIMULADO (no es real; se muestra como "Simulado")
   Los prestadores de salud vienen de js/prestadores.js (scraping del Registro de Prestadores).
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
  salud:      { nombre: "Salud",               color: "#b5574b" },
  educacion:  { nombre: "Educación",           color: "#4a6f96" },
  municipal:  { nombre: "Municipios y trámites", color: "#6f5a7e" },
  seguridad:  { nombre: "Seguridad",           color: "#56636b" },
  transporte: { nombre: "Transporte",          color: "#8a7550" },
  recreacion: { nombre: "Recreación y deporte", color: "#5a7d55" },
  comercio:   { nombre: "Comercio y empresas", color: "#a06b45" },
  cultura:    { nombre: "Cultura",             color: "#7a6a96" }
};

const FUENTE_SIS = "https://www.superdesalud.gob.cl/registro/";

const SERVICIOS = [
  /* ---------- SALUD: viene del scraping del Registro de Prestadores (js/prestadores.js) ---------- */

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
  /* Eventos reales, revisados el 12-12-2026 en las fuentes enlazadas. "recurrente": fiesta anual cuya fecha 2027 aún no se publica;
     se muestra la última edición como referencia. */
  { nombre: "Maratón del Mataquito (2.ª edición)", inicio: "2026-12-13", fin: "2026-12-13",
    lugar: "Salida: Escuela José Cánepa (42K y 21K) y Escuela Orilla de Navarro (11K)", comuna: "Sagrada Familia, Hualañé y Rauco",
    descripcion: "Carrera por el valle del río Mataquito en 42, 21 y 11 km. Inscripción entre $30.000 y $40.000 según categoría, en maratondelmataquito.cl. Organiza Maule Maratones.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Rio_Mataquito_oeste.jpg/960px-Rio_Mataquito_oeste.jpg", lugar: "Río Mataquito", autor: "Claudio Arenas Vergara", licencia: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Rio_Mataquito_oeste.jpg" },
    fuente: "https://chileestuyo.cl/eventos/maraton-del-mataquito/" },
  { nombre: "Expo Pesebres 2026", inicio: "2026-12-14", fin: "2026-12-26",
    lugar: "Plaza de Armas", comuna: "Curicó",
    descripcion: "Muestra de pesebres de colegios, juntas de vecinos, clubes y empresas. Organizan la Corporación Cultural, DAEM, Centro Pastoral y Municipalidad de Curicó.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/Kiosko_C%C3%ADvico_de_la_Plaza_de_Armas_de_Curic%C3%B3_%28frente%29.jpg/960px-Kiosko_C%C3%ADvico_de_la_Plaza_de_Armas_de_Curic%C3%B3_%28frente%29.jpg", lugar: "Plaza de Armas de Curicó", autor: "Carolina Olivares Morales", licencia: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kiosko_C%C3%ADvico_de_la_Plaza_de_Armas_de_Curic%C3%B3_(frente).jpg" },
    fuente: "https://musicaynoticias.cl/region-del-maule/provincia-de-curico/curico/conciertos-navidenos-y-tradicional-expo-pesebre-marcaran-la-programacion-cultural-de-diciembre-en-curico/" },
  { nombre: "Concierto lírico coral de Navidad", inicio: "2026-12-16", fin: "2026-12-16",
    lugar: "Iglesia Matriz, 20:00 horas", comuna: "Curicó",
    descripcion: "Cuatro coros locales y dos solistas líricos. Organiza la Corporación Cultural de Curicó.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Curico%2C_iglesia_la_matriz_%2812213148645%29.jpg/960px-Curico%2C_iglesia_la_matriz_%2812213148645%29.jpg", lugar: "Iglesia La Matriz de Curicó", autor: "order_242", licencia: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Curico,_iglesia_la_matriz_(12213148645).jpg" },
    fuente: "https://musicaynoticias.cl/region-del-maule/provincia-de-curico/curico/conciertos-navidenos-y-tradicional-expo-pesebre-marcaran-la-programacion-cultural-de-diciembre-en-curico/" },
  { nombre: "Concierto navideño de orquesta y coro", inicio: "2026-12-21", fin: "2026-12-21",
    lugar: "Teatro Provincial", comuna: "Curicó",
    descripcion: "Orquesta de adultos y un coro de Talca. Entrada liberada.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Teatro_de_Curico.jpg/960px-Teatro_de_Curico.jpg", lugar: "Teatro de Curicó", autor: "XTSY", licencia: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Teatro_de_Curico.jpg" },
    fuente: "https://musicaynoticias.cl/region-del-maule/provincia-de-curico/curico/conciertos-navidenos-y-tradicional-expo-pesebre-marcaran-la-programacion-cultural-de-diciembre-en-curico/" },
  { nombre: "Festival Folclórico de la Vendimia de Molina", inicio: "2027-03-05", fin: "2027-03-07", recurrente: "Edición 2026: 6 al 8 de marzo",
    lugar: "Estadio Municipal de Molina", comuna: "Molina",
    descripcion: "Competencia folclórica, pisada de uva, carrera de garzones, gastronomía y viñas locales. Organiza la Municipalidad de Molina. La fecha 2027 aún no se publica.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ac/Fuente_de_Plaza_de_Armas_Molina.jpg/960px-Fuente_de_Plaza_de_Armas_Molina.jpg", lugar: "Plaza de Armas de Molina", autor: "Drex C137", licencia: "CC0", url: "https://commons.wikimedia.org/wiki/File:Fuente_de_Plaza_de_Armas_Molina.jpg" },
    fuente: "https://www.enoturismochile.cl/eventos/xlviii-festival-folclorico-de-la-vendimia-de-molina/" },
  { nombre: "Fiesta de la Vendimia de Curicó", inicio: "2027-03-19", fin: "2027-03-21", recurrente: "Edición 2026: 20 al 22 de marzo",
    lugar: "Edición 2026 en Parque La Granja", comuna: "Curicó",
    descripcion: "Música en vivo, gastronomía local y catas guiadas de las viñas del valle. La fecha 2027 aún no se publica; revisar curico.cl.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Vendimia_Curic%C3%B3%2C_2016.jpg/960px-Vendimia_Curic%C3%B3%2C_2016.jpg", lugar: "Vendimia de Curicó, edición 2016", autor: "RL GNZLZ", licencia: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Vendimia_Curic%C3%B3,_2016.jpg" },
    fuente: "https://chile.travel/eventos/fiesta-de-la-vendimia-curico-2026/" },
  { nombre: "Fiesta de la Cultura e Identidad Curicana 2026", inicio: "2026-12-04", fin: "2026-12-06",
    lugar: "Plaza de Armas", comuna: "Curicó",
    descripcion: "Tres días de circo, teatro, música, artesanía, artes visuales y cine curicano.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/58/Plaza_de_Armas%2C_Curic%C3%B3%2C_fountain.jpg/960px-Plaza_de_Armas%2C_Curic%C3%B3%2C_fountain.jpg", lugar: "Plaza de Armas de Curicó", autor: "Basilicofresco", licencia: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Plaza_de_Armas,_Curic%C3%B3,_fountain.jpg" },
    fuente: "https://www.curico.cl/home/curico-inicio-la-fiesta-de-la-cultura-e-identidad-curicana-2026/" },
  { nombre: "El verano 2027 comienza en Llico", inicio: "2026-12-11", fin: "2026-12-11",
    lugar: "Costanera de Llico", comuna: "Vichuquén",
    descripcion: "Lanzamiento regional de la temporada de verano con música, gastronomía y actividades familiares. Organizan Sernatur Maule y la Municipalidad de Vichuquén.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Playa_de_LLico%2C_sector_Llico%2C_comuna_Vichuqu%C3%A9n%2C_Chile.jpg/960px-Playa_de_LLico%2C_sector_Llico%2C_comuna_Vichuqu%C3%A9n%2C_Chile.jpg", lugar: "Playa de Llico", autor: "Marco Antonio Correa Flores", licencia: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Playa_de_LLico,_sector_Llico,_comuna_Vichuqu%C3%A9n,_Chile.jpg" },
    fuente: "https://chileestuyo.cl/eventos/el-verano-2027-comienza-en-llico/" },
  { nombre: "Costa Viva: entre ostras, botes y flamencos", inicio: "2026-11-28", fin: "2026-11-28",
    lugar: "Sector El Médano, desembocadura del Mataquito", comuna: "Licantén",
    descripcion: "Gastronomía local, paseos en bote, avistamiento de flamencos y feria artesanal.",
    img: { src: "https://upload.wikimedia.org/wikipedia/commons/b/b7/CAMPING_SUE%C3%91O_DE_VERANO_EN_PLAYAS_DE_ILOCA%2C_AVISTAMIENTO_AVES_RIO_MATAQUITO.jpg", lugar: "Flamencos en el río Mataquito, Iloca", autor: "Campistaivan", licencia: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:CAMPING_SUE%C3%91O_DE_VERANO_EN_PLAYAS_DE_ILOCA,_AVISTAMIENTO_AVES_RIO_MATAQUITO.jpg" },
    fuente: "https://musicaynoticias.cl/region-del-maule/provincia-de-curico/licanten/licanten-adelantara-la-temporada-estival-con-fiesta-gastronomica-paseos-en-bote-y-avistamiento-de-flamencos/" },
  { nombre: "Fiesta Costumbrista de Licantén «A comer me llaman»", inicio: "2026-10-31", fin: "2026-10-31",
    lugar: "Paseo peatonal junto al Estadio Licantén", comuna: "Licantén",
    descripcion: "12.ª edición: comida típica, artesanía, folclor y baile. Entrada liberada.",
    img: { src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/Puente_Colgante_Licant%C3%A9n_VII_Regi%C3%B3n.JPG/960px-Puente_Colgante_Licant%C3%A9n_VII_Regi%C3%B3n.JPG", lugar: "Puente colgante de Licantén", autor: "Malissette", licencia: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Puente_Colgante_Licant%C3%A9n_VII_Regi%C3%B3n.JPG" },
    fuente: "https://chileestuyo.cl/eventos/fiesta-costumbrista-de-licanten/" }
];

const EMPLEOS = [
  /* Concursos reales publicados por la Municipalidad de Curicó (revisados el 12-12-2026). La página no indica plazos:
     antes de postular hay que revisar las bases enlazadas. */
  { cargo: "Psicólogo/a, terapeuta ocupacional y 4 asistentes de cuidado", empresa: "Municipalidad de Curicó · Programa Red Local de Apoyos y Cuidados", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/llamado-a-concurso-programa-red-local-de-apoyos-y-cuidados/" },
  { cargo: "Técnico PRODESAL (honorarios)", empresa: "Municipalidad de Curicó · Programa de Desarrollo Local", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/concursoprodesal/" },
  { cargo: "Directores/as de establecimientos educacionales", empresa: "Municipalidad de Curicó · DAEM", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/concurso-publico-de-directores-de-establecimientos/" },
  { cargo: "Supervisora externa", empresa: "Municipalidad de Curicó", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/concursosupervisora/" },
  { cargo: "Equipo del Centro de Atención Especializada en Violencia de Género", empresa: "Municipalidad de Curicó", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/concurso-publico-centro-de-atencion-especializada-en-violencia-de-genero/" },
  { cargo: "Equipo Albergue Protege 2026", empresa: "Municipalidad de Curicó", comuna: "Curicó", jornada: "Ver bases",
    url: "https://www.curico.cl/home/llamado-a-concurso-albergue-protege-2026/" }
];

const PORTALES_EMPLEO = [
  { nombre: "Bolsa Nacional de Empleo", url: "https://www.bne.cl", desc: "Portal público del Ministerio del Trabajo." },
  { nombre: "Empleos Públicos", url: "https://www.empleospublicos.cl", desc: "Concursos del Estado. Filtra por Región del Maule y comuna (por ejemplo, Hospital San Juan de Dios de Curicó)." },
  { nombre: "Concursos Municipalidad de Curicó", url: "https://www.curico.cl/home/category/concursos/", desc: "Todos los llamados a concurso del municipio." },
  { nombre: "Chiletrabajos: Curicó", url: "https://www.chiletrabajos.cl/ciudad/curico.html", desc: "Ofertas privadas publicadas por empresas de la zona, incluida la temporada agrícola." }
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
  { titulo: "Todo el comercio", acento: "de la provincia", texto: "Restaurantes, bares, carnicerías, panaderías, tiendas, alojamiento y más de 660 negocios de las nueve comunas, con mapa.",
    escena: "pueblo", boton: "Ver comercio local", pagina: "comercio.html", etiqueta: "Comercio" },
  { titulo: "¿Dónde dormir", acento: "este verano?", texto: "Cabañas, campings, hostales y hoteles en Iloca, el lago Vichuquén, Radal Siete Tazas y la ciudad.",
    escena: "costa", boton: "Ver alojamiento", pagina: "comercio.html?rubro=alojamiento", etiqueta: "Alojamiento" },
  { titulo: "Navidad en", acento: "Curicó", texto: "Expo Pesebres en la Plaza de Armas del 14 al 26 de diciembre y conciertos navideños gratuitos.",
    escena: "vendimia", boton: "Ver eventos", pagina: "eventos.html", etiqueta: "Eventos" },
  { titulo: "Radal Siete Tazas,", acento: "joya de la cordillera", texto: "Siete pozones de agua turquesa tallados en roca, a pasos de senderos de bosque nativo.",
    escena: "cascada", boton: "Conocer más", pagina: "turismo.html", etiqueta: "Naturaleza" }
];

/* Rubros del comercio local (página Comercio). Los negocios vienen de js/datos-negocios.js (OpenStreetMap). */
const RUBROS = {
  alojamiento: { nombre: "Dónde dormir", color: "#3f7d82", desc: "Hoteles, cabañas, hostales y campings" },
  gastronomia: { nombre: "Gastronomía", color: "#b07a4f", desc: "Restaurantes, picadas, comida rápida, cafés y heladerías" },
  bohemia:     { nombre: "Bohemia y vida nocturna", color: "#7a6a96", desc: "Bares, pubs y discotecas" },
  vinos:       { nombre: "Vinos y botillerías", color: "#8a4f5c", desc: "Viñas, salas de venta y botillerías" },
  almacenes:   { nombre: "Supermercados y almacenes", color: "#5a7d55", desc: "Supermercados, minimarkets, verdulerías y pescaderías" },
  carnicerias: { nombre: "Carnicerías", color: "#b5574b", desc: "Carnicerías y avícolas" },
  panaderias:  { nombre: "Panaderías y pastelerías", color: "#b8913f", desc: "Pan, pasteles y dulces" },
  ropa:        { nombre: "Ropa, calzado y tiendas", color: "#4a6f96", desc: "Vestuario, zapaterías, joyerías, bazares y centros comerciales" },
  farmacias:   { nombre: "Farmacias y bienestar", color: "#3f8a88", desc: "Farmacias, ópticas, perfumerías y masajes" },
  hogar:       { nombre: "Ferretería y hogar", color: "#8a7550", desc: "Ferreterías, construcción, muebles, pinturas y viveros" },
  vehiculos:   { nombre: "Vehículos y bicicletas", color: "#56636b", desc: "Talleres, repuestos, neumáticos, automotoras y bicicleterías" },
  servicios:   { nombre: "Servicios varios", color: "#7d7a74", desc: "Fotocopias, peluquerías, lavanderías, telefonía, técnicos y mascotas" }
};

/* Lugares de interés para la temperatura en vivo (Clima y portada) */
const LUGARES = [
  { nombre: "Curicó", detalle: "Centro de la ciudad", lat: -34.9853, lng: -71.2394 },
  { nombre: "Molina", detalle: "Ciudad", lat: -35.1144, lng: -71.2825 },
  { nombre: "Iloca", detalle: "Playa, Licantén", lat: -34.9330, lng: -72.1800 },
  { nombre: "Lago Vichuquén", detalle: "Vichuquén", lat: -34.8250, lng: -72.0650 },
  { nombre: "Radal Siete Tazas", detalle: "Parque nacional, Molina", lat: -35.4600, lng: -71.0000 },
  { nombre: "Teno", detalle: "Ciudad", lat: -34.8706, lng: -71.1625 }
];

/* Contacto del portal para solicitudes de negocios y eventos.
   Las solicitudes se envían por correo (se abre el programa de correo de la persona con el mensaje listo).
   Para usar WhatsApp en su lugar, completar "whatsapp" con solo números, con 56 (ej. "56912345678"). */
const CONTACTO = { whatsapp: "", correo: "edison.ramossep@gmail.com" };
