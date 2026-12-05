/* Ilustraciones SVG propias (sin imágenes externas). SCENE(nombre, idUnico) devuelve un <svg>. */
const SCENE = (name, u = Math.random().toString(36).slice(2, 7)) => {
  const sky = (a, b) => `<linearGradient id="s${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const andes = (c1, c2, y = 0) => `<linearGradient id="m${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const peaks = (y = 0) => `<path transform="translate(0 ${y})" d="M0 260 120 150 200 200 330 70 430 180 520 120 640 220 760 110 880 200 980 130 1100 210 1200 160V500H0z" fill="url(#m${u})"/>
    <path transform="translate(0 ${y})" d="M330 70 300 112 318 106 332 122 346 104 364 112z M760 110 736 142 752 138 764 152 776 136 790 142z" fill="#fff" opacity=".92"/>`;
  const wrap = (defs, body) => `<svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${defs}</defs>${body}</svg>`;
  const scenes = {
    vendimia: () => wrap(sky("#f6c27a", "#fbe7cf") + andes("#8a5a74", "#5b2a45") +
      `<pattern id="r${u}" width="34" height="500" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="34" height="500" fill="#5d8a45"/><rect width="12" height="500" fill="#3c6130"/></pattern>`,
      `<rect width="1200" height="500" fill="url(#s${u})"/><circle cx="930" cy="110" r="60" fill="#f2b134"/>${peaks()}
       <path d="M0 330C300 290 600 320 1200 300V500H0z" fill="url(#r${u})"/>
       <g transform="translate(640 330)"><path d="M0 0c40-10 70-40 70-40" stroke="#5a3b22" stroke-width="6" fill="none"/>
       ${[[0,0],[22,0],[44,0],[11,20],[33,20],[55,20],[22,40],[44,40],[33,60]].map(([x,y]) => `<circle cx="${x + 40}" cy="${y + 10}" r="13" fill="#6e1a36"/><circle cx="${x + 36}" cy="${y + 6}" r="4" fill="#b04a6c"/>`).join("")}
       <path d="M70-40c30-30 70-20 90 0-30 10-60 10-90 0z" fill="#4f7d3a"/></g>
       <g transform="translate(900 300)"><path d="M0 0h44l-6 70a16 16 0 0 1-32 0z" fill="#fff" opacity=".85"/><path d="M4 26h36l-4 44a14 14 0 0 1-28 0z" fill="#7a1f3d"/><rect x="18" y="86" width="8" height="60" fill="#fff" opacity=".85"/><ellipse cx="22" cy="148" rx="26" ry="6" fill="#fff" opacity=".85"/></g>`),
    costa: () => wrap(sky("#8fd0e8", "#e6f6fb") +
      `<linearGradient id="w${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7fa8"/><stop offset="1" stop-color="#0f4f72"/></linearGradient>`,
      `<rect width="1200" height="500" fill="url(#s${u})"/><circle cx="260" cy="120" r="56" fill="#ffd76a"/>
       <path d="M0 250h1200v250H0z" fill="url(#w${u})"/>
       ${[280, 320, 360].map((y, i) => `<path d="M0 ${y}q50-14 100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0t100 0" stroke="#fff" stroke-width="3" fill="none" opacity="${.5 - i * .12}"/>`).join("")}
       <path d="M640 500c80-90 260-140 560-150V500z" fill="#e9d3a5"/><path d="M700 500c80-70 240-110 500-118" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>
       <path d="M820 250 900 160 980 250z" fill="#3f6b3a"/><path d="M930 250 1030 130 1140 250z" fill="#2f5527"/>
       <g transform="translate(420 270)"><path d="M0 0h120l-20 30H18z" fill="#c0392b"/><rect x="56" y="-60" width="5" height="60" fill="#5a3b22"/><path d="M61-58 110-8H61z" fill="#fff"/></g>`),
    cascada: () => wrap(sky("#bfe3d0", "#eef8f1") + andes("#6c8f7a", "#3f5f50"),
      `<rect width="1200" height="500" fill="url(#s${u})"/>${peaks(-40)}
       <path d="M0 500V220c120-20 220 10 330 0s150-60 250-60 160 50 260 50 230-30 360-20v310z" fill="#2f5527"/>
       <g fill="#7f7466">${[[380, 200, 180, 80], [470, 290, 200, 70], [560, 370, 220, 70]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30"/>`).join("")}</g>
       <g fill="#7fd0e0">${[[440, 230, 60, 70], [530, 320, 80, 60], [620, 400, 100, 60]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`).join("")}</g>
       <g fill="#2a8fb0">${[[470, 300, 120, 30], [570, 380, 140, 30], [670, 455, 200, 40]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}"/>`).join("")}</g>
       ${[[150, 260], [230, 300], [960, 250], [1060, 290]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-5" y="0" width="10" height="70" fill="#4a3220"/><path d="M0-90 50 10H-50z" fill="#1f4a2a"/><path d="M0-130 40-40H-40z" fill="#2c6338"/></g>`).join("")}`),
    cosecha: () => wrap(sky("#ffd9a0", "#fff1dc") + andes("#b07a5a", "#7a4a3a"),
      `<rect width="1200" height="500" fill="url(#s${u})"/>${peaks(40)}
       <path d="M0 330C300 300 800 320 1200 310V500H0z" fill="#6d9a4a"/>
       ${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${140 + i * 180} ${350 + (i % 2) * 20})"><rect x="-4" y="-10" width="8" height="60" fill="#5a3b22"/><circle cy="-30" r="34" fill="#3f6b3a"/>${[[-14, -30], [10, -40], [6, -14], [-6, -48]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e8562a"/>`).join("")}</g>`).join("")}
       <g transform="translate(860 360)"><rect width="150" height="80" rx="6" fill="#8e6c1f"/><rect x="10" y="10" width="130" height="14" rx="3" fill="#b8902f"/><rect x="10" y="34" width="130" height="14" rx="3" fill="#b8902f"/><rect x="10" y="58" width="130" height="14" rx="3" fill="#b8902f"/></g>`),
    lago: () => wrap(sky("#cfe7f5", "#f3f9fc") + andes("#7c9aa8", "#4f6b78"),
      `<rect width="1200" height="500" fill="url(#s${u})"/>${peaks(10)}
       <path d="M0 300c200-20 400 10 600 0s400-20 600 0v200H0z" fill="#3d7fa8"/>
       <path d="M0 300c200-20 400 10 600 0s400-20 600 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>
       <path d="M0 380c180-30 280 10 420 40V500H0z" fill="#3f6b3a"/><path d="M820 500c60-80 200-110 380-120V500z" fill="#2f5527"/>
       <g transform="translate(640 340)"><path d="M0 0h90l-14 18H12z" fill="#fff"/><rect x="42" y="-50" width="4" height="50" fill="#555"/><path d="M46-48 80-6H46z" fill="#f2b134"/></g>`),
    pueblo: () => wrap(sky("#f4d6b5", "#fbefe2"),
      `<rect width="1200" height="500" fill="url(#s${u})"/>
       <path d="M0 330h1200v170H0z" fill="#c9a77a"/>
       ${[[100, 200, 220], [360, 170, 200], [600, 210, 240], [880, 180, 220]].map(([x, h, w]) => `<g transform="translate(${x} ${330 - h})"><rect width="${w}" height="${h}" fill="#f3ebe0"/><path d="M-14 0 ${w / 2}-60 ${w + 14} 0z" fill="#b4532a"/>${[0.15, 0.6].map(p => `<rect x="${w * p}" y="${h * 0.35}" width="${w * 0.22}" height="${h * 0.3}" fill="#5a3b22"/>`).join("")}</g>`).join("")}`),
    mirador: () => wrap(sky("#ffcf9a", "#fde9d6") + andes("#9a6a80", "#6a3a55"),
      `<rect width="1200" height="500" fill="url(#s${u})"/><circle cx="300" cy="130" r="50" fill="#f2b134"/>${peaks(-20)}
       <path d="M0 500V300c200-120 400-120 560 0z" fill="#4d7a3c"/>
       <g fill="#fff" opacity=".9">${Array.from({ length: 14 }, (_, i) => `<rect x="${640 + i * 38}" y="${380 - (i % 4) * 22}" width="26" height="${120 + (i % 4) * 22}"/>`).join("")}</g>
       <path d="M600 500c100-40 400-60 600-50V500z" fill="#3f6b3a"/>`)
  };
  return (scenes[name] || scenes.vendimia)();
};

const SCENE_POR_TIPO = { Naturaleza: "cascada", Lago: "lago", Playa: "costa", Patrimonio: "pueblo", Enoturismo: "vendimia", Mirador: "mirador" };
