/* ==========================================================
   CONFIGURAÇÃO — É AQUI QUE VOCÊ PERSONALIZA O SITE
   ========================================================== */
const CONFIG = {
  // 1) DATA E HORA DE INÍCIO DO NAMORO (troque pela real).
  //    Formato: "AAAA-MM-DDTHH:MM:SS". Sem fuso, vale o horário local de quem abre o site.
  //    Para fixar um fuso, adicione o deslocamento: "2024-01-01T00:00:00-03:00".
  DATA_INICIO: "2024-12-06T00:00:00",

  // 2) TEXTOS (provisórios)
  subtitulo: "Nossas fotinhas mais mídias",
  titulo: "2 Zé Ruelas",
  mensagemFinal: "Muito obrigado por tudo amorzinho",
  assinatura: "te amo muito muito",

  // 3) FOTOS
  //    As imagens ficam em assets/images/ com os nomes img1.jpg, img2.jpg, img3.jpg...
  //    Para trocar uma foto: substitua o arquivo mantendo o nome.
  //    Para exibir mais ou menos fotos: altere a quantidade abaixo.
  pastaImagens: "assets/images/",
  extensao: "jpg",
  quantidadeFotos: 11,

  // Quantas dessas fotos aparecem no varal de Polaroids do início (usa img1, img2... de novo)
  fotosNoVaral: 8,

  // 4) LEGENDAS OPCIONAIS — número da foto: "texto". Deixe de fora as que não quiser.
  legendas: {
    1: "",
    2: "",
    3: "",
  },

  // 5) TEXTO ALTERNATIVO (acessibilidade) quando não há legenda
  altPadrao: "Fotinha",
};

/* ==========================================================
   CONTADOR — calcula a partir da data real, sem valores fixos.
   Não reinicia ao recarregar, pois depende só de DATA_INICIO.
   ========================================================== */
const inicio = new Date(CONFIG.DATA_INICIO);

/** Soma meses a uma data; se o dia não existir no mês (ex.: 31), usa o último dia dele. */
function somarMeses(data, meses) {
  const d = new Date(data.getTime());
  const dia = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + meses);
  const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(dia, ultimo));
  return d;
}

function calcularTempo(de, ate) {
  let meses = (ate.getFullYear() - de.getFullYear()) * 12 + (ate.getMonth() - de.getMonth());
  let ancora = somarMeses(de, meses);
  if (ancora > ate) { meses--; ancora = somarMeses(de, meses); }
  let resto = Math.floor((ate - ancora) / 1000);
  const dias = Math.floor(resto / 86400); resto %= 86400;
  const horas = Math.floor(resto / 3600); resto %= 3600;
  const minutos = Math.floor(resto / 60);
  const segundos = resto % 60;
  return { anos: Math.floor(meses / 12), meses: meses % 12, dias, horas, minutos, segundos };
}

const els = {};
["anos", "meses", "dias", "horas", "minutos", "segundos"].forEach((k) => {
  els[k] = document.getElementById("c-" + k);
});
const rotulos = {
  anos: ["ano", "anos"], meses: ["mês", "meses"], dias: ["dia", "dias"],
  horas: ["hora", "horas"], minutos: ["minuto", "minutos"], segundos: ["segundo", "segundos"],
};

function atualizarContador() {
  if (isNaN(inicio)) return; // data inválida em CONFIG.DATA_INICIO
  const agora = new Date();
  const t = agora < inicio ? { anos: 0, meses: 0, dias: 0, horas: 0, minutos: 0, segundos: 0 } : calcularTempo(inicio, agora);
  for (const k in t) {
    els[k].textContent = t[k];
    els[k].nextElementSibling.textContent = rotulos[k][t[k] === 1 ? 0 : 1];
  }
}

/* Texto lido por leitores de tela (atualiza só a cada minuto, para não incomodar) */
function atualizarTextoAcessivel() {
  if (isNaN(inicio)) return;
  const t = calcularTempo(inicio, new Date());
  document.getElementById("contador-sr").textContent =
    `Juntos há ${t.anos} anos, ${t.meses} meses e ${t.dias} dias.`;
}

/* ==========================================================
   TEXTOS DA PÁGINA
   ========================================================== */
document.getElementById("subtitulo").textContent = CONFIG.subtitulo;
document.getElementById("titulo").textContent = CONFIG.titulo;
document.getElementById("mensagem-final").textContent = CONFIG.mensagemFinal;
document.getElementById("assinatura").textContent = CONFIG.assinatura;
if (!isNaN(inicio)) {
  document.getElementById("desde").textContent =
    "Desde " + inicio.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
}

/* ==========================================================
   MURAL DE FOTOS
   ========================================================== */
/** Placeholder estilizado (usado enquanto a foto real não existe). */
function placeholder(n) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">` +
    `<rect width="400" height="500" fill="#f1e0da"/>` +
    `<rect x="24" y="24" width="352" height="452" fill="none" stroke="#d98fa0" stroke-width="1.5" stroke-dasharray="3 7"/>` +
    `<path d="M200 270c-18-26-54-12-42 12c9 17 42 24 42 42c0-18 33-25 42-42c12-24-24-38-42-12z" fill="#d98fa0" opacity=".55"/>` +
    `<text x="200" y="370" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#6b1f38">foto ${n}</text>` +
    `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const fotos = [];
const board = document.getElementById("mural-board");

for (let n = 1; n <= CONFIG.quantidadeFotos; n++) {
  const legenda = (CONFIG.legendas[n] || "").trim();
  const src = `${CONFIG.pastaImagens}img${n}.${CONFIG.extensao}`;
  const alt = legenda || `${CONFIG.altPadrao} ${n}`;
  fotos.push({ n, src, legenda, alt });

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "foto";
  btn.setAttribute("aria-label", `Ampliar: ${alt}`);

  const img = document.createElement("img");
  img.className = "foto__img";
  img.loading = "lazy";
  img.decoding = "async";
  img.alt = alt;
  img.src = src;
  img.addEventListener("error", () => {
    img.onerror = null;
    img.src = placeholder(n);
    fotos[n - 1].src = img.src; // a lightbox também usa o placeholder
  }, { once: true });

  const cap = document.createElement("span");
  cap.className = "foto__legenda";
  cap.textContent = legenda;

  btn.append(img, cap);
  btn.addEventListener("click", () => abrir(n - 1));
  board.appendChild(btn);
}


/* ==========================================================
   VARAL DE POLAROIDS (fundo do Hero) — reaproveita as mesmas fotos
   ========================================================== */
(function montarVaral() {
  const varal = document.getElementById("varal");
  const fio = document.getElementById("varal-fio");
  const total = Math.min(CONFIG.fotosNoVaral, fotos.length);
  if (!varal || !total) return;
  varal.style.setProperty("--n", total);

  const ALTURA = 240, BASE = 16, CAIDA = 56; // px: altura da área, ponto de fixação e quanto o fio "cai" no meio
  const yEm = (t) => BASE + 4 * CAIDA * t * (1 - t);
  fio.setAttribute("viewBox", `0 0 100 ${ALTURA}`);
  fio.innerHTML = `<path d="M0 ${BASE} Q50 ${BASE + 2 * CAIDA} 100 ${BASE}"/>`;

  for (let i = 0; i < total; i++) {
    const t = (i + 0.5) / total;
    const ruido = ((i * 37) % 11 - 5) / 5;          // variação fixa entre -1 e 1 (não muda a cada carregamento)
    const el = document.createElement("div");
    el.className = "polaroid";
    el.style.left = (t * 100) + "%";
    el.style.top = (yEm(t) - 6) + "px";
    el.style.setProperty("--rot", (ruido * 5).toFixed(1) + "deg");
    el.style.setProperty("--dur", (5 + ((i * 7) % 4)) + "s");
    el.style.setProperty("--atraso", (-(i * 1.3)).toFixed(1) + "s");
    el.style.scale = (0.94 + ((i * 5) % 4) * 0.04).toFixed(2);

    const card = document.createElement("div");
    card.className = "polaroid__card";
    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.src = fotos[i].src; // mesmo arquivo do mural (se já caiu no placeholder, usa ele)
    img.addEventListener("error", () => { img.onerror = null; img.src = placeholder(fotos[i].n); }, { once: true });
    card.appendChild(img);
    el.appendChild(card);
    varal.appendChild(el);
  }
})();

/* ==========================================================
   LIGHTBOX
   ========================================================== */
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbLeg = document.getElementById("lb-legenda");
let atual = 0;
let ultimoFoco = null;

function mostrar(i) {
  atual = (i + fotos.length) % fotos.length;
  const f = fotos[atual];
  lbImg.src = f.src;
  lbImg.alt = f.alt;
  lbLeg.textContent = f.legenda;
}
function abrir(i) {
  ultimoFoco = document.activeElement;
  mostrar(i);
  lb.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("lb-fechar").focus();
}
function fechar() {
  lb.hidden = true;
  document.body.style.overflow = "";
  if (ultimoFoco) ultimoFoco.focus();
}

document.getElementById("lb-fechar").addEventListener("click", fechar);
document.getElementById("lb-ant").addEventListener("click", () => mostrar(atual - 1));
document.getElementById("lb-prox").addEventListener("click", () => mostrar(atual + 1));
lb.addEventListener("click", (e) => { if (e.target === lb) fechar(); }); // toque fora da foto fecha

document.addEventListener("keydown", (e) => {
  if (lb.hidden) return;
  if (e.key === "Escape") fechar();
  if (e.key === "ArrowLeft") mostrar(atual - 1);
  if (e.key === "ArrowRight") mostrar(atual + 1);
});

/* Deslizar para os lados no celular */
let toqueX = null;
lb.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
  toqueX = null;
}, { passive: true });

/* ==========================================================
   INICIALIZAÇÃO
   ========================================================== */
atualizarContador();
atualizarTextoAcessivel();
setInterval(atualizarContador, 1000);
setInterval(atualizarTextoAcessivel, 60000);
