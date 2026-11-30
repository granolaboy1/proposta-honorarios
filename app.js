/* Gerador de proposta de honorários · Marchetti & Miranda
   Nada é salvo: tudo roda no navegador e some ao fechar a página. */

const $ = (s, el = document) => el.querySelector(s);
const PAG = { w: 595.5, h: 842.25 };
const BG = {
  capa: "assets/bg-capa.jpg",
  quem: "assets/bg-quem-somos.jpg",
  texto: "assets/bg-texto.jpg",
  caixa: "assets/bg-invest.jpg",
  validade: "assets/bg-validade.jpg",
};

/* ───────────────────────── números por extenso ───────────────────────── */
const UN = ["zero","um","dois","três","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","quatorze","quinze","dezesseis","dezessete","dezoito","dezenove"];
const DZ = ["","","vinte","trinta","quarenta","cinquenta","sessenta","setenta","oitenta","noventa"];
const CT = ["","cento","duzentos","trezentos","quatrocentos","quinhentos","seiscentos","setecentos","oitocentos","novecentos"];

function ate999(n) {
  if (n === 0) return "";
  if (n === 100) return "cem";
  const p = [];
  const c = Math.floor(n / 100), r = n % 100;
  if (c) p.push(CT[c]);
  if (r) p.push(r < 20 ? UN[r] : DZ[Math.floor(r / 10)] + (r % 10 ? " e " + UN[r % 10] : ""));
  return p.join(" e ");
}
function inteiro(n) {
  if (n === 0) return "zero";
  const mi = Math.floor(n / 1e6), mil = Math.floor((n % 1e6) / 1000), r = n % 1000;
  const partes = [];
  if (mi) partes.push({ v: mi * 1e6, t: mi === 1 ? "um milhão" : ate999(mi) + " milhões" });
  if (mil) partes.push({ v: mil * 1000, t: mil === 1 ? "mil" : ate999(mil) + " mil" });
  if (r) partes.push({ v: r, t: ate999(r) });
  let s = partes[0].t;
  for (let i = 1; i < partes.length; i++) {
    const v = partes[i].v % 1000 === 0 ? partes[i].v / 1000 : partes[i].v;
    s += (v < 100 || v % 100 === 0) ? " e " + partes[i].t : " " + partes[i].t;
  }
  return s;
}
function feminino(s) {
  return s.replace(/\bum\b/g, "uma").replace(/\bdois\b/g, "duas").replace(/entos\b/g, "entas");
}
function porExtensoReais(v) {
  const cents = Math.round(v * 100);
  const r = Math.floor(cents / 100), c = cents % 100;
  let s = "";
  if (r) {
    s = inteiro(r);
    const redondo = r >= 1e6 && r % 1e6 === 0;
    s += redondo ? " de reais" : r === 1 ? " real" : " reais";
  }
  if (c) s += (r ? " e " : "") + inteiro(c) + (c === 1 ? " centavo" : " centavos");
  return s || "zero real";
}
function parseValor(txt) {
  if (txt === undefined || txt === null) return 0;
  let s = String(txt).replace(/[^\d.,]/g, "");
  if (!s) return 0;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}
const fmtBRL = (v) => "R$\u00a0" + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ROMANOS = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ───────────────────────── estado ───────────────────────── */
const hoje = new Date();
const state = {
  nome: "",
  saudacao: "auto",
  data: `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`,
  abertura: "",
  servicos: [],
};
let uidSeq = 1;

function saudacao() {
  if (state.saudacao !== "auto") return state.saudacao;
  const nome = state.nome.trim();
  if (/\s(e|&)\s/i.test(nome) || nome.includes(",")) return "Prezados";
  const primeiro = nome.split(/\s+/)[0] || "";
  return /a$/i.test(primeiro) ? "Prezada" : "Prezado";
}
// concordância de "contratante" conforme a saudação
function tokens(txt) {
  const s = saudacao();
  const pl = s === "Prezados" || s === "Prezadas";
  const fem = s === "Prezada" || s === "Prezadas";
  const art = fem ? (pl ? "as" : "a") : (pl ? "os" : "o");
  const ct = pl ? "contratantes" : "contratante";
  const map = {
    pelo_contratante: `pel${art} ${ct}`,
    ao_contratante: fem ? (pl ? `às ${ct}` : `à ${ct}`) : (pl ? `aos ${ct}` : `ao ${ct}`),
    do_contratante: `d${art} ${ct}`,
    o_contratante: `${art} ${ct}`,
  };
  return String(txt || "").replace(/\{(\w+)\}/g, (m, k) => map[k] ?? m);
}
function dataExtenso() {
  const [a, m, d] = (state.data || "").split("-").map(Number);
  if (!a) return "";
  const meses = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  return `Mogi das Cruzes, ${d} de ${meses[m - 1]} de ${a}.`;
}

function novoServico(id) {
  const base = SERVICOS.find((s) => s.id === id);
  const sv = structuredClone(base);
  return {
    uid: uidSeq++,
    id,
    titulo: id === "outro" ? "" : sv.titulo,
    objeto: sv.objeto,
    descricao: sv.descricao,
    detalhes: "",
    honorarios: sv.honorarios,
  };
}

/* ───────────────────────── montagem do conteúdo ───────────────────────── */
// Transforma o texto do campo em blocos: parágrafos e tópicos
function textoParaBlocos(txt) {
  const blocos = [];
  const paras = tokens(txt).replace(/\r/g, "").split(/\n\s*\n/);
  for (const para of paras) {
    const linhas = para.split("\n").map((l) => l.trim()).filter(Boolean);
    let buf = [];
    const flush = () => { if (buf.length) { blocos.push({ tipo: "p", html: esc(buf.join(" ")) }); buf = []; } };
    linhas.forEach((l) => {
      if (/^[-•*]\s+/.test(l)) { flush(); blocos.push({ tipo: "li", html: esc(l.replace(/^[-•*]\s+/, "")) }); }
      else buf.push(l);
    });
    flush();
  }
  // marca o último tópico de cada lista
  blocos.forEach((b, i) => { if (b.tipo === "li" && blocos[i + 1]?.tipo !== "li") b.ult = true; });
  return blocos;
}

function nomeCliente() { return state.nome.trim() || "[nome do cliente]"; }

function blocosCarta() {
  const n = state.servicos.length;
  const B = [
    { tipo: "p", html: "Em continuidade ao diálogo mantido anteriormente, encaminhamos nossa proposta de serviços de advocacia." },
    { tipo: "p", html: "Desde já queremos agradecer pela confiança em nosso trabalho, buscaremos aliar nossa experiência e qualificação, pautados na ética e eficiência, para garantir que os melhores meios sejam utilizados para os fins almejados, conforme condições abaixo." },
    { tipo: "bar", html: "DESCRIÇÃO DOS SERVIÇOS" },
  ];
  let abertura = state.abertura.trim();
  if (abertura) {
    B.push(...textoParaBlocos(abertura));
  } else if (n <= 1) {
    const obj = state.servicos[0]?.objeto?.trim();
    B.push({ tipo: "p", html: `A presente proposta tem por objeto a prestação de serviços advocatícios destinados à representação e defesa dos interesses de ${esc(nomeCliente())}${obj ? ", " + esc(tokens(obj)) : ""}, conforme descrito a seguir.` });
  } else {
    B.push({ tipo: "p", html: `A presente proposta tem por objeto a prestação de serviços advocatícios destinados à representação e defesa dos interesses de ${esc(nomeCliente())}, compreendendo ${feminino(inteiro(n))} medidas distintas e independentes, que poderão ser contratadas individualmente ou em conjunto.` });
  }
  return B;
}

function blocosServicos() {
  const n = state.servicos.length;
  const B = [{ tipo: "bar", html: "DESCRIÇÃO DOS SERVIÇOS", keep: true }];
  state.servicos.forEach((sv, i) => {
    const tit = (n > 1 ? ROMANOS[i] + " – " : "") + (sv.titulo.trim() || "[nome do serviço]");
    B.push({ tipo: "t", html: esc(tit), sep: i > 0, keep: true });
    const desc = textoParaBlocos(sv.descricao);
    B.push(...(desc.length ? desc : [{ tipo: "p", html: '<span class="ph">[escreva a descrição do serviço]</span>' }]));
  });
  return B;
}

function etapasValidas(h) {
  return (h.etapas || []).map((e) => ({ ...e, v: parseValor(e.valor) })).filter((e) => e.v > 0);
}

function textoPagamento(h, nEtapas) {
  const p = h.pagamento || {};
  if (p.tipo === "personalizado") return esc(tokens(p.texto || "").trim());
  const N = Math.max(1, parseInt(p.parcelas, 10) || 1);
  const vezes = `${N} (${feminino(inteiro(N))}) ${N === 1 ? "vez" : "vezes"}`;
  const indiv = nEtapas > 1 ? ", individualmente," : "";
  const suj = nEtapas > 1 ? "os honorários de cada etapa" : "os honorários";
  switch (p.tipo) {
    case "cartao": return `${suj} poderão ser parcelados${indiv} em até ${vezes} no cartão de crédito.`;
    case "pix_cartao": return `${suj} poderão ser pagos à vista, via PIX, ou parcelados${indiv} em até ${vezes} no cartão de crédito.`;
    case "mensal": return `${suj} poderão ser pagos em ${N} (${feminino(inteiro(N))}) ${N === 1 ? "parcela" : "parcelas mensais e sucessivas"}, via PIX ou boleto bancário, vencendo-se a primeira no ato da contratação.`;
    case "avista": return `${suj} deverão ser pagos à vista, via PIX ou transferência bancária.`;
    default: return "";
  }
}

function blocosInvestimento() {
  const n = state.servicos.length;
  const B = [];
  if (n > 1) B.push({ tipo: "p", html: "Os honorários profissionais serão estabelecidos individualmente para cada uma das medidas, permitindo a escolha dos serviços a serem contratados, de acordo com as necessidades e prioridades do caso." });
  state.servicos.forEach((sv, i) => {
    const h = sv.honorarios;
    const ets = etapasValidas(h);
    const ex = h.exito?.ativo && parseValor(h.exito.pct) > 0;
    const tit = (n > 1 ? ROMANOS[i] + " – " : "") + (sv.titulo.trim() || "[nome do serviço]");
    B.push({ tipo: "t", html: esc(tit), keep: true });
    if (!ets.length && !ex) {
      B.push({ tipo: "p", html: '<span class="ph">[preencha o valor dos honorários]</span>' });
      return;
    }
    if (ets.length > 1) {
      B.push({ tipo: "p", html: `Os honorários serão divididos em ${feminino(inteiro(ets.length))} etapas${ex ? ", além de eventual remuneração vinculada ao resultado econômico obtido" : ""}.` });
    }
    ets.forEach((e) => {
      const quando = tokens(e.quando || "").trim().replace(/[.;]\s*$/, "");
      const valor = `${fmtBRL(e.v)} (${porExtensoReais(e.v)})${quando ? ", " + esc(quando) : ""}.`;
      if (ets.length === 1 && !ex) {
        B.push({ tipo: "p", html: `<b>${esc(e.titulo || "Honorários")}:</b> ${valor}` });
      } else {
        B.push({ tipo: "st", html: esc(e.titulo || "Honorários"), keep: true });
        B.push({ tipo: "p", html: valor });
      }
    });
    if (ex) {
      const pct = parseValor(h.exito.pct);
      const pctTxt = `${String(pct).replace(".", ",")}% (${inteiro(Math.round(pct))} por cento)`;
      const itens = (h.exito.itens || "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
      B.push({ tipo: "st", html: "Honorários de êxito", keep: true });
      B.push({ tipo: "p", html: `${ets.length ? "Além dos valores anteriores, serão devidos" : "Serão devidos"} honorários correspondentes a ${pctTxt} ${esc(tokens(h.exito.base || "").trim())}`, keep: itens.length > 0 });
      itens.forEach((it, k) => B.push({ tipo: "li", html: esc(tokens(it)), ult: k === itens.length - 1 }));
      B.push({ tipo: "p", html: "Os honorários de êxito serão exigíveis após o efetivo recebimento dos respectivos valores." });
    }
    if (ets.length) {
      const pag = textoPagamento(h, ets.length);
      if (pag) B.push({ tipo: "p", html: `<b>Condições de pagamento:</b> ${pag}` });
    }
  });
  return B;
}

function blocosCondicoes() {
  const n = state.servicos.length;
  const B = [];
  if (n > 1) B.push({ tipo: "p", html: `As ${feminino(inteiro(n))} medidas constituem serviços independentes, podendo ser contratadas separadamente ou em conjunto, sem obrigatoriedade de contratação integral.` });
  B.push({ tipo: "p", html: `Os honorários profissionais não incluem custas judiciais, emolumentos, despesas com certidões, perícias ou outros gastos necessários à tramitação ${n > 1 ? "dos processos" : "do processo"}, que serão de responsabilidade ${tokens("{do_contratante}")}, mediante prévia comunicação.` });
  B.push({ tipo: "p", html: "A contratação dos serviços não implica garantia de resultado, uma vez que as decisões judiciais dependem da análise das provas, dos requisitos legais e do entendimento dos órgãos julgadores." });
  B.push({ tipo: "p", html: "Eventuais recursos às instâncias superiores e procedimentos autônomos de cumprimento de sentença poderão ser objeto de contratação específica, quando necessários." });
  return B;
}

/* ───────────────────────── páginas ───────────────────────── */
function criarPagina(bg) {
  const pg = document.createElement("div");
  pg.className = "page";
  pg.style.backgroundImage = `url("${bg}")`;
  return pg;
}
function pnum(pg) { const s = document.createElement("div"); s.className = "pnum"; pg.appendChild(s); }

function paginaTexto(primeira) {
  const pg = criarPagina(BG.texto);
  if (primeira) {
    const s = document.createElement("div");
    s.className = "saud";
    s.textContent = `${saudacao()} ${nomeCliente()}`;
    pg.appendChild(s);
  }
  const top = primeira ? 325 : 339;
  const flow = document.createElement("div");
  flow.className = "flow";
  flow.style.top = top + "px";
  pg.appendChild(flow);
  pnum(pg);
  return { pg, flow, maxH: 785 - top };
}
function paginaCaixa(titulo) {
  const pg = criarPagina(BG.caixa);
  const bar = document.createElement("div");
  bar.className = "bar2";
  bar.textContent = titulo;
  const cx = document.createElement("div");
  cx.className = "caixa";
  const flow = document.createElement("div");
  flow.className = "flow";
  cx.appendChild(flow);
  pg.append(bar, cx);
  pnum(pg);
  return { pg, flow, maxH: 783 - 279 - 14 };
}

function blocoEl(b) {
  const el = document.createElement(b.tipo === "bar" ? "div" : b.tipo === "p" ? "p" : "div");
  if (b.tipo === "li") { el.className = "li" + (b.ult ? " ult" : ""); el.innerHTML = `<b>•</b>${b.html}`; }
  else if (b.tipo === "t") { el.className = "t" + (b.sep ? " sep" : ""); el.innerHTML = b.html; }
  else if (b.tipo === "st") { el.className = "st"; el.innerHTML = b.html; }
  else if (b.tipo === "bar") { el.className = "bar"; el.innerHTML = b.html; }
  else el.innerHTML = b.html;
  if (b.keep) el.dataset.keep = "1";
  return el;
}

// Distribui os blocos pelas páginas, quebrando parágrafo longo e mantendo título junto do texto
function fluir(blocos, nova, palco) {
  const paginas = [];
  let cur = nova(true);
  palco.appendChild(cur.pg);
  paginas.push(cur.pg);
  const cabe = () => cur.flow.offsetHeight <= cur.maxH + 0.5;
  const virar = () => {
    const ant = cur;
    cur = nova(false);
    palco.appendChild(cur.pg);
    paginas.push(cur.pg);
    // leva junto títulos que ficariam sozinhos no pé da página anterior
    const presos = [];
    while (ant.flow.lastElementChild?.dataset.keep && ant.flow.children.length > 1) presos.unshift(ant.flow.lastElementChild);
    presos.forEach((e) => cur.flow.appendChild(e));
  };
  for (const b of blocos) {
    let el = blocoEl(b);
    cur.flow.appendChild(el);
    if (cabe()) continue;
    cur.flow.removeChild(el);
    if (b.tipo === "p" && !b.html.includes("<span")) {
      const palavras = b.html.split(" ");
      let lo = 0, hi = palavras.length - 1, melhor = 0;
      const teste = blocoEl({ ...b, html: "" });
      teste.classList.add("cont");
      cur.flow.appendChild(teste);
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        teste.innerHTML = palavras.slice(0, mid).join(" ");
        if (cabe()) { melhor = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (melhor >= 12) {
        teste.innerHTML = palavras.slice(0, melhor).join(" ");
        delete teste.dataset.keep;
        virar();
        el = blocoEl({ ...b, html: palavras.slice(melhor).join(" ") });
        cur.flow.appendChild(el);
        continue;
      }
      cur.flow.removeChild(teste);
    }
    virar();
    cur.flow.appendChild(el);
  }
  return paginas;
}

function montarDocumento(palco) {
  palco.innerHTML = "";
  const pags = [];
  const capa = criarPagina(BG.capa); palco.appendChild(capa); pags.push(capa);
  const quem = criarPagina(BG.quem); palco.appendChild(quem); pags.push(quem);
  pags.push(...fluir(blocosCarta(), paginaTexto, palco));
  pags.push(...fluir(blocosServicos(), () => paginaTexto(false), palco));
  pags.push(...fluir(blocosInvestimento(), () => paginaCaixa("INVESTIMENTO"), palco));
  pags.push(...fluir(blocosCondicoes(), () => paginaCaixa("CONDIÇÕES GERAIS"), palco));
  const val = criarPagina(BG.validade);
  const d = document.createElement("div"); d.className = "data"; d.textContent = dataExtenso();
  val.appendChild(d); pnum(val);
  palco.appendChild(val); pags.push(val);
  pags.forEach((p, i) => { const n = p.querySelector(".pnum"); if (n) n.textContent = i + 1; });
  return pags;
}

/* ───────────────────────── prévia ───────────────────────── */
function atualizarPrevia() {
  const palco = $("#palco");
  const pags = montarDocumento(palco);
  const alvo = $("#paginas");
  const largura = Math.min(alvo.clientWidth || 600, 700);
  const esc = largura / PAG.w;
  alvo.innerHTML = "";
  pags.forEach((p) => {
    const f = document.createElement("div");
    f.className = "folha";
    f.style.width = largura + "px";
    f.style.height = PAG.h * esc + "px";
    p.style.transform = `scale(${esc})`;
    f.appendChild(p);
    alvo.appendChild(f);
  });
  $("#nPag").textContent = `· ${pags.length} páginas`;
  palco.innerHTML = "";
}
let tPrev;
const agendarPrevia = () => { clearTimeout(tPrev); tPrev = setTimeout(atualizarPrevia, 250); };

/* ───────────────────────── formulário ───────────────────────── */
function preencherCatalogo() {
  const sel = $("#novoServico");
  const areas = [...new Set(SERVICOS.map((s) => s.area))];
  sel.innerHTML = '<option value="">Escolha o serviço…</option>' + areas.map((a) =>
    `<optgroup label="${a}">${SERVICOS.filter((s) => s.area === a).map((s) => `<option value="${s.id}">${s.titulo}</option>`).join("")}</optgroup>`
  ).join("");
}

const getK = (obj, k) => k.split(".").reduce((o, p) => o?.[p], obj);
function setK(obj, k, v) {
  const ps = k.split(".");
  const last = ps.pop();
  ps.reduce((o, p) => o[p], obj)[last] = v;
}

function autoAltura(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }

function renderServicos() {
  const lista = $("#listaServicos");
  lista.innerHTML = "";
  state.servicos.forEach((sv, i) => {
    const card = $("#tplServico").content.firstElementChild.cloneNode(true);
    card.dataset.uid = sv.uid;
    card.querySelector(".sv-num").textContent = state.servicos.length > 1 ? ROMANOS[i] : "";
    card.querySelectorAll("[data-k]").forEach((inp) => {
      const v = getK(sv, inp.dataset.k);
      if (inp.type === "checkbox") inp.checked = !!v; else inp.value = v ?? "";
    });
    const et = card.querySelector(".etapas");
    sv.honorarios.etapas.forEach((e, j) => {
      const row = $("#tplEtapa").content.firstElementChild.cloneNode(true);
      row.dataset.j = j;
      row.querySelectorAll("[data-e]").forEach((inp) => (inp.value = e[inp.dataset.e] ?? ""));
      et.appendChild(row);
    });
    lista.appendChild(card);
    estadoVisual(card, sv);
    card.querySelectorAll("textarea").forEach(autoAltura);
  });
  $("#btnAdd").textContent = state.servicos.length ? "+ Outro serviço" : "+ Adicionar";
}

function estadoVisual(card, sv) {
  card.querySelector(".exito").classList.toggle("on", !!sv.honorarios.exito.ativo);
  const tipo = sv.honorarios.pagamento.tipo;
  card.classList.toggle("pers", tipo === "personalizado");
  card.classList.toggle("semparc", tipo === "avista" || tipo === "personalizado");
  card.querySelectorAll(".etapa").forEach((row) => {
    const e = sv.honorarios.etapas[row.dataset.j];
    const v = parseValor(e?.valor);
    row.querySelector(".extenso").textContent = v > 0 ? `${fmtBRL(v)} (${porExtensoReais(v)})` : "Sem valor: esta etapa não aparece no PDF.";
  });
}

function svDoEvento(ev) {
  const card = ev.target.closest(".servico");
  if (!card) return {};
  return { card, sv: state.servicos.find((s) => s.uid == card.dataset.uid) };
}

function ligarEventos() {
  $("#nome").addEventListener("input", (e) => { state.nome = e.target.value; agendarPrevia(); });
  $("#saudacao").addEventListener("change", (e) => { state.saudacao = e.target.value; agendarPrevia(); });
  $("#data").value = state.data;
  $("#data").addEventListener("input", (e) => { state.data = e.target.value; agendarPrevia(); });
  $("#abertura").addEventListener("input", (e) => { state.abertura = e.target.value; autoAltura(e.target); agendarPrevia(); });

  const adicionar = () => {
    const id = $("#novoServico").value;
    if (!id) { $("#novoServico").focus(); return; }
    state.servicos.push(novoServico(id));
    $("#novoServico").value = "";
    renderServicos();
    atualizarPrevia();
    const ult = $("#listaServicos").lastElementChild;
    ult?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (id === "outro") ult?.querySelector(".sv-titulo")?.focus();
  };
  $("#btnAdd").addEventListener("click", adicionar);
  $("#novoServico").addEventListener("change", () => { if (!state.servicos.length) adicionar(); });

  const lista = $("#listaServicos");
  const onInput = (ev) => {
    const { card, sv } = svDoEvento(ev);
    if (!sv) return;
    const t = ev.target;
    if (t.dataset.k) setK(sv, t.dataset.k, t.type === "checkbox" ? t.checked : t.value);
    if (t.dataset.e) sv.honorarios.etapas[t.closest(".etapa").dataset.j][t.dataset.e] = t.value;
    if (t.tagName === "TEXTAREA") autoAltura(t);
    estadoVisual(card, sv);
    agendarPrevia();
  };
  lista.addEventListener("input", onInput);
  lista.addEventListener("change", onInput);

  lista.addEventListener("click", async (ev) => {
    const btn = ev.target.closest("[data-acao]");
    if (!btn) return;
    const { sv } = svDoEvento(ev);
    if (!sv) return;
    const i = state.servicos.indexOf(sv);
    switch (btn.dataset.acao) {
      case "remover":
        if (!confirm(`Remover "${sv.titulo || "serviço"}" da proposta?`)) return;
        state.servicos.splice(i, 1); break;
      case "subir":
        if (i > 0) [state.servicos[i - 1], state.servicos[i]] = [state.servicos[i], state.servicos[i - 1]];
        break;
      case "addEtapa":
        sv.honorarios.etapas.push({ titulo: `${sv.honorarios.etapas.length + 1}ª Etapa`, valor: "", quando: "devidos " });
        break;
      case "remEtapa":
        sv.honorarios.etapas.splice(btn.closest(".etapa").dataset.j, 1); break;
      case "ia":
        await pedirIA(sv, btn); return;
    }
    renderServicos();
    atualizarPrevia();
  });

  $("#btnPdf").addEventListener("click", gerarPDF);
  let tRes;
  window.addEventListener("resize", () => { clearTimeout(tRes); tRes = setTimeout(atualizarPrevia, 150); });
}

/* ───────────────────────── ChatGPT ───────────────────────── */
async function pedirIA(sv, btn) {
  const exemplo = SERVICOS.find((s) => s.id === "guarda").descricao;
  const prompt = `Sou advogada (Dra. Vanessa Miranda, do escritório Marchetti & Miranda Advogados) e preciso do texto da seção "DESCRIÇÃO DOS SERVIÇOS" de uma proposta de honorários.

Serviço: ${sv.titulo || "(descrever)"}
Detalhes do caso: ${sv.detalhes.trim() || "(sem detalhes adicionais)"}
${sv.descricao.trim() ? `\nRascunho atual (pode melhorar ou reescrever):\n${sv.descricao.trim()}\n` : ""}
Regras:
- Português do Brasil, tom formal e impessoal (não cite o nome do cliente nem de terceiros).
- Primeiro, um parágrafo com o objetivo da atuação e até onde ela vai (ex.: "desde o ajuizamento da ação até a sentença de primeiro grau").
- Depois, se fizer sentido, a frase "A atuação compreende:" seguida de tópicos, um por linha, começando com "- ".
- Se houver despesas que não fazem parte dos honorários (custas, cartório, impostos, perícia), avise em uma frase no final.
- Não prometa resultado. Não use markdown, negrito, títulos nem emojis.
- Responda só com o texto, pronto para colar.

Exemplo do formato esperado:
${exemplo}`;
  try {
    await navigator.clipboard.writeText(prompt);
  } catch {
    window.prompt("Copie o pedido abaixo (Ctrl+C):", prompt);
  }
  const orig = btn.textContent;
  btn.textContent = "Pedido copiado! Cole no ChatGPT com Ctrl+V";
  setTimeout(() => (btn.textContent = orig), 4000);
  window.open("https://chatgpt.com/", "_blank", "noopener");
}

/* ───────────────────────── PDF ───────────────────────── */
function validar() {
  if (!state.nome.trim()) return "Preencha o nome do cliente.";
  if (!state.servicos.length) return "Adicione pelo menos um serviço.";
  for (const sv of state.servicos) {
    if (!sv.titulo.trim()) return "Há um serviço sem nome.";
    if (!sv.descricao.trim()) return `Escreva a descrição de "${sv.titulo}".`;
    const h = sv.honorarios;
    if (!etapasValidas(h).length && !(h.exito.ativo && parseValor(h.exito.pct) > 0)) return `Preencha o valor dos honorários de "${sv.titulo}".`;
    if (h.pagamento.tipo === "personalizado" && etapasValidas(h).length && !h.pagamento.texto.trim()) return `Escreva as condições de pagamento de "${sv.titulo}".`;
  }
  return "";
}

async function gerarPDF() {
  const st = $("#status");
  const erro = validar();
  st.classList.toggle("erro", !!erro);
  if (erro) { st.textContent = erro; return; }
  const btn = $("#btnPdf");
  btn.disabled = true;
  try {
    await document.fonts.ready;
    const palco = $("#palco");
    const pags = montarDocumento(palco);
    await Promise.all(Object.values(BG).map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; })));
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "pt", format: [PAG.w, PAG.h], compress: true });
    for (let i = 0; i < pags.length; i++) {
      st.textContent = `Gerando página ${i + 1} de ${pags.length}…`;
      const canvas = await html2canvas(pags[i], { scale: 3, useCORS: true, backgroundColor: "#ffffff", logging: false, width: PAG.w, height: PAG.h, windowWidth: 1200 });
      if (i) pdf.addPage([PAG.w, PAG.h]);
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, PAG.w, PAG.h, undefined, "FAST");
    }
    palco.innerHTML = "";
    pdf.setProperties({ title: `Proposta de honorários - ${state.nome.trim()}`, author: "Marchetti & Miranda Advogados Associados" });
    const nomeArq = `Proposta honorários - ${state.nome.trim().replace(/[\\/:*?"<>|]/g, "")}.pdf`;
    pdf.save(nomeArq);
    st.textContent = `Pronto: "${nomeArq}" foi baixado.`;
  } catch (e) {
    console.error(e);
    st.classList.add("erro");
    st.textContent = "Não foi possível gerar o PDF: " + e.message;
  } finally {
    btn.disabled = false;
  }
}

/* ───────────────────────── início ───────────────────────── */
preencherCatalogo();
ligarEventos();
renderServicos();
document.fonts.ready.then(atualizarPrevia);
atualizarPrevia();
