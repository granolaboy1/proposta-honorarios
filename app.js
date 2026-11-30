/* Gerador de proposta de honorários · Marchetti & Miranda
   Nada é salvo: tudo roda no navegador e some ao fechar a página. */

const $ = (s, el = document) => el.querySelector(s);
const PAG_H = 842.25;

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
    honorarios: { ...sv.honorarios, pagamento: { entrada: "", meio: "pix_boleto", venc: "30", dia: "", ...sv.honorarios.pagamento } },
  };
}

/* ───────────────────────── conteúdo ─────────────────────────
   Blocos: { tipo: "p" | "li" | "t" | "st", txt, sep?, keep?, ph? }
   Dentro de txt, **trecho** sai em negrito. */
function textoParaBlocos(txt) {
  const blocos = [];
  const paras = tokens(txt).replace(/\r/g, "").split(/\n\s*\n/);
  for (const para of paras) {
    const linhas = para.split("\n").map((l) => l.trim()).filter(Boolean);
    let buf = [];
    const flush = () => { if (buf.length) { blocos.push({ tipo: "p", txt: buf.join(" ") }); buf = []; } };
    linhas.forEach((l) => {
      if (/^[-•*]\s+/.test(l)) { flush(); blocos.push({ tipo: "li", txt: l.replace(/^[-•*]\s+/, "") }); }
      else buf.push(l);
    });
    flush();
  }
  return blocos;
}

function nomeCliente() { return state.nome.trim() || "[nome do cliente]"; }
const tituloSv = (sv, i) => (state.servicos.length > 1 ? ROMANOS[i] + " – " : "") + (sv.titulo.trim() || "[nome do serviço]");

function blocosAbertura() {
  const n = state.servicos.length;
  if (state.abertura.trim()) return textoParaBlocos(state.abertura);
  if (n <= 1) {
    const obj = state.servicos[0]?.objeto?.trim();
    return [{ tipo: "p", txt: `A presente proposta tem por objeto a prestação de serviços advocatícios destinados à representação e defesa dos interesses de ${nomeCliente()}${obj ? ", " + tokens(obj) : ""}, conforme descrito a seguir.` }];
  }
  return [{ tipo: "p", txt: `A presente proposta tem por objeto a prestação de serviços advocatícios destinados à representação e defesa dos interesses de ${nomeCliente()}, compreendendo ${feminino(inteiro(n))} medidas distintas e independentes, que poderão ser contratadas individualmente ou em conjunto.` }];
}

function blocosServicos() {
  const B = [];
  state.servicos.forEach((sv, i) => {
    B.push({ tipo: "t", txt: tituloSv(sv, i), sep: i > 0, keep: true });
    const desc = textoParaBlocos(sv.descricao);
    B.push(...(desc.length ? desc : [{ tipo: "p", txt: "[escreva a descrição do serviço]", ph: true }]));
  });
  if (!B.length) B.push({ tipo: "p", txt: "[escolha um serviço]", ph: true });
  return B;
}

function etapasValidas(h) {
  return (h.etapas || []).map((e) => ({ ...e, v: parseValor(e.valor) })).filter((e) => e.v > 0);
}

const MEIOS = { pix_boleto: "via PIX ou boleto bancário", pix: "via PIX", boleto: "por boleto bancário", cartao: "no cartão de crédito", transferencia: "por transferência bancária" };
// Calcula entrada + parcelas sobre um valor. Devolve null se não fizer sentido.
function calcParcelas(total, p) {
  const N = Math.max(1, parseInt(p.parcelas, 10) || 1);
  const entrada = p.tipo === "parcelado" ? parseValor(p.entrada) : 0;
  if (!(total > 0) || entrada >= total) return null;
  const saldo = Math.round((total - entrada) * 100);
  const base = Math.floor(saldo / N), resto = saldo - base * N;
  return { N, entrada, saldo: saldo / 100, parcela: base / 100, ultima: (base + resto) / 100 };
}
const reais = (v) => `${fmtBRL(v)} (${porExtensoReais(v)})`;
function frasePlano(c, p) {
  const meio = MEIOS[p.meio] || MEIOS.pix_boleto;
  const nExt = `${c.N} (${feminino(inteiro(c.N))})`;
  const iguais = c.parcela === c.ultima;
  const parcelas = c.N === 1
    ? `em 1 (uma) parcela de ${reais(c.ultima)}`
    : iguais ? `em ${nExt} parcelas mensais e sucessivas de ${reais(c.parcela)}`
             : `em ${nExt} parcelas mensais e sucessivas, sendo ${c.N - 1 === 1 ? "a primeira" : `as ${feminino(inteiro(c.N - 1))} primeiras`} de ${reais(c.parcela)} e a última de ${reais(c.ultima)}`;
  let venc;
  if (p.venc === "ato" && !c.entrada) venc = c.N === 1 ? "com vencimento no ato da contratação" : "vencendo-se a primeira no ato da contratação e as demais no mesmo dia dos meses subsequentes";
  else venc = c.N === 1 ? "com vencimento em 30 (trinta) dias após a contratação" : "vencendo-se a primeira em 30 (trinta) dias após a contratação e as demais no mesmo dia dos meses subsequentes";
  if (p.venc === "dia" && parseInt(p.dia, 10) >= 1) venc = `com vencimento no dia ${parseInt(p.dia, 10)} de cada mês, a partir do mês seguinte ao da contratação`;
  const ent = c.entrada ? `entrada de ${reais(c.entrada)}, no ato da contratação, e saldo de ${reais(c.saldo)} ` : "";
  return `${ent}${parcelas}, ${meio}, ${venc}.`;
}

function textoPagamento(h, nEtapas, ets = []) {
  const p = h.pagamento || {};
  if (p.tipo === "parcelado" || p.tipo === "mensal") {
    const c = calcParcelas(ets[0]?.v, p);
    if (!c) return "[confira o valor da entrada: ela precisa ser menor que o valor dos honorários]";
    const suj = nEtapas > 1 ? `os honorários da ${(ets[0].titulo || "1ª etapa").replace(/\s*[–-].*$/, "").toLowerCase()}` : "os honorários";
    let t = `${suj} poderão ser pagos ${c.entrada ? "com " : ""}${frasePlano(c, p)}`;
    if (nEtapas > 1) t += " Os honorários das demais etapas serão pagos à vista, via PIX, na data em que se tornarem devidos.";
    return t;
  }
  if (p.tipo === "personalizado") return tokens(p.texto || "").trim();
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
  if (n > 1) B.push({ tipo: "p", txt: "Os honorários profissionais serão estabelecidos individualmente para cada uma das medidas, permitindo a escolha dos serviços a serem contratados, de acordo com as necessidades e prioridades do caso." });
  state.servicos.forEach((sv, i) => {
    const h = sv.honorarios;
    const ets = etapasValidas(h);
    const ex = h.exito?.ativo && parseValor(h.exito.pct) > 0;
    B.push({ tipo: "t", txt: tituloSv(sv, i), keep: true });
    if (!ets.length && !ex) { B.push({ tipo: "p", txt: "[preencha o valor dos honorários]", ph: true }); return; }
    if (ets.length > 1) B.push({ tipo: "p", txt: `Os honorários serão divididos em ${feminino(inteiro(ets.length))} etapas${ex ? ", além de eventual remuneração vinculada ao resultado econômico obtido" : ""}.` });
    ets.forEach((e, k) => {
      let quando = tokens(e.quando || "").trim().replace(/[.;,]\s*$/, "");
      // com entrada/parcelas, "devidos no ato da contratação" contradiz o parcelamento
      if (k === 0 && ["parcelado", "mensal"].includes(h.pagamento?.tipo)) quando = quando.replace(/^devidos no ato da contratação,?\s*/i, "");
      const valor = `${fmtBRL(e.v)} (${porExtensoReais(e.v)})${quando ? ", " + quando : ""}.`;
      if (ets.length === 1 && !ex) B.push({ tipo: "p", txt: `**${(e.titulo || "Honorários").trim()}:** ${valor}`, cola: true });
      else { B.push({ tipo: "st", txt: e.titulo || "Honorários", keep: true }); B.push({ tipo: "p", txt: valor, cola: true }); }
    });
    if (ex) {
      const pct = parseValor(h.exito.pct);
      const itens = (h.exito.itens || "").split("\n").map((l) => l.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
      B.push({ tipo: "st", txt: "Honorários de êxito", keep: true });
      B.push({ tipo: "p", txt: `${ets.length ? "Além dos valores anteriores, serão devidos" : "Serão devidos"} honorários correspondentes a ${String(pct).replace(".", ",")}% (${inteiro(Math.round(pct))} por cento) ${tokens(h.exito.base || "").trim()}`, cola: true, keep: itens.length > 0 });
      itens.forEach((it) => B.push({ tipo: "li", txt: tokens(it) }));
      B.push({ tipo: "p", txt: "Os honorários de êxito serão exigíveis após o efetivo recebimento dos respectivos valores." });
    }
    if (ets.length) {
      const pag = textoPagamento(h, ets.length, ets);
      if (pag) B.push({ tipo: "p", txt: `**Condições de pagamento:** ${pag}` });
    }
  });
  if (!B.length) B.push({ tipo: "p", txt: "[escolha um serviço]", ph: true });
  return B;
}

function blocosCondicoes() {
  const n = state.servicos.length;
  const B = [];
  if (n > 1) B.push({ tipo: "p", txt: `As ${feminino(inteiro(n))} medidas constituem serviços independentes, podendo ser contratadas separadamente ou em conjunto, sem obrigatoriedade de contratação integral.` });
  B.push({ tipo: "p", txt: `Os honorários profissionais não incluem custas judiciais, emolumentos, despesas com certidões, perícias ou outros gastos necessários à tramitação ${n > 1 ? "dos processos" : "do processo"}, que serão de responsabilidade ${tokens("{do_contratante}")}, mediante prévia comunicação.` });
  B.push({ tipo: "p", txt: "A contratação dos serviços não implica garantia de resultado, uma vez que as decisões judiciais dependem da análise das provas, dos requisitos legais e do entendimento dos órgãos julgadores." });
  B.push({ tipo: "p", txt: "Eventuais recursos às instâncias superiores e procedimentos autônomos de cumprimento de sentença poderão ser objeto de contratação específica, quando necessários." });
  return B;
}

/* ───────────────────────── PDF vetorial (pdf-lib) ─────────────────────────
   O PDF parte de assets/modelo.pdf, que é a proposta original com o texto variável
   removido. Fotos, logos e títulos são os originais; o texto novo é escrito em
   Helvetica, no mesmo tamanho, cor e espaçamento medidos no original. */
const MOD = { capa: 0, quem: 1, carta: 2, serv1: 3, servN: 4, invest: 5, cond: 6, validade: 7 };
const COR = { r: 0x2e / 255, g: 0x33 / 255, b: 0x3d / 255 };
const ESTILO = {
  // medidas tiradas do PDF original (pt)
  carta: { x: 60, w: 481.7, size: 12.67978, cs: 0.93, lh: 15.8, ini: 537.2, max: 785, ind: 20, bul: 6 },
  serv:  { x: 60, w: 481.7, size: 12.67978, cs: 0.93, lh: 15.8, ini: 420, iniN: 352, max: 785, ind: 20, bul: 6 },
  caixa: { x: 71, w: 454.2, size: 12.70229, cs: 0, lh: 17.3, ini: 301.5, max: 762, ind: 22, bul: 9, topo: 279 },
};
function gap(est, b, ant) {
  if (!ant) return 0;
  if (est === "carta") return 15.8;
  if (est === "serv") {
    if (b.tipo === "t") return b.sep ? 31.5 : 15.8;
    if (ant.tipo === "t") return 15.7;
    if (b.tipo === "li" && ant.tipo === "li") return 2;
    return 7.9;
  }
  // caixa: igual ao original (linha em branco entre parágrafos, nada depois dos títulos)
  if (ant.tipo === "t" || ant.tipo === "st") return 0;
  if (b.tipo === "li") return 0;
  if (b.cola && ant.tipo !== "li") return 0;
  return 17.3;
}

const WINANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
function limpaTexto(s) {
  return String(s).replace(/[\t\u2028\u2029]/g, " ").replace(/[\u2010\u2011\u2012]/g, "-").replace(/[\u2032\u2033]/g, "'")
    .replace(/./gu, (ch) => {
      const c = ch.codePointAt(0);
      return (c >= 0x20 && c <= 0x7e) || (c >= 0xa0 && c <= 0xff) || WINANSI_EXTRA.includes(ch) ? ch : "";
    });
}

function quebrar(b, st, F) {
  const negritoTudo = b.tipo === "t" || b.tipo === "st";
  const palavras = [];
  limpaTexto(b.txt).split("**").forEach((trecho, k) => {
    const bold = negritoTudo || k % 2 === 1;
    trecho.split(/\s+/).filter(Boolean).forEach((t) => palavras.push({ t, bold }));
  });
  const larg = (p) => (p.bold ? F.b : F.r).widthOfTextAtSize(p.t, st.size) + st.cs * p.t.length;
  const esp = F.r.widthOfTextAtSize(" ", st.size) + st.cs;
  const ind = b.tipo === "li" ? st.ind : 0;
  const max = st.w - ind;
  const linhas = [];
  let cur = [], w = 0;
  for (const p of palavras) {
    p.w = larg(p);
    if (cur.length && w + esp + p.w > max) { linhas.push({ ps: cur, w }); cur = []; w = 0; }
    w += (cur.length ? esp : 0) + p.w;
    cur.push(p);
  }
  if (cur.length) linhas.push({ ps: cur, w });
  linhas.forEach((l, i) => { l.just = i < linhas.length - 1 && !negritoTudo; l.ind = ind; l.max = max; l.esp = esp; l.bullet = b.tipo === "li" && i === 0; l.ph = b.ph; });
  return linhas;
}

// Distribui os blocos em páginas. Devolve [{ linhas:[{...linha, y}], ultimoY }]
function paginar(blocos, est, F, iniPrimeira, iniDemais) {
  const st = ESTILO[est];
  const pags = [];
  let pg = null, y = 0, ant = null;
  const nova = () => { pg = { linhas: [], ultimoY: 0 }; pags.push(pg); y = null; ant = null; };
  nova();
  const ini = () => (pags.length === 1 ? iniPrimeira : iniDemais);
  const lin = blocos.map((b) => quebrar(b, st, F));
  blocos.forEach((b, i) => {
    const ls = lin[i];
    const g = gap(est, b, ant);
    // título (keep) precisa caber com pelo menos 2 linhas do bloco seguinte
    let precisa = ls.length * st.lh;
    if (b.keep && lin[i + 1]) precisa = (ls.length + Math.min(2, lin[i + 1].length)) * st.lh + gap(est, blocos[i + 1], b);
    else precisa = Math.min(2, ls.length) * st.lh;
    const prox = y === null ? ini() : y + st.lh + g;
    if (y !== null && prox - st.lh + precisa > st.max) nova();
    ls.forEach((l, k) => {
      let by = y === null ? ini() : y + st.lh + (k === 0 ? g : 0);
      if (y !== null && by > st.max) { nova(); by = ini(); }
      pg.linhas.push({ ...l, y: by });
      y = by;
    });
    pg.ultimoY = y;
    ant = b;
  });
  return pags;
}

function topoPDF(page) { const b=page.getCropBox(); return b.y+b.height; }
// Cada trecho usa o subconjunto incorporado que contém seus glifos. Só os
// caracteres ausentes no arquivo original usam a Helvetica padrão do PDF.
function textoNativo(page, t, x, y, size, estilo, F, cor, cs=0) {
  const L=PDFLib, metric=estilo==='b'?F.b:F.r;
  const ops=[L.pushGraphicsState(), L.beginText(), L.setFillingRgbColor(cor.red,cor.green,cor.blue), L.setCharacterSpacing(cs), L.setTextMatrix(1,0,0,1,x,y)];
  let runs=[];
  for (const c of t) {
    const v=TIPOGRAFIA[estilo]?.[c]; const key=v?.[0] || (estilo==='b'?'SuplBold':'SuplRoman');
    const hex=v?.[1] || metric.encodeText(c).asString();
    if (runs.length && runs.at(-1).key===key) runs.at(-1).hex+=hex; else runs.push({key,hex});
  }
  for (const r of runs) {
    const name=L.PDFName.of(r.key); page.node.setFontDictionary(name,F.recursos.get(name)||metric.ref);
    ops.push(L.setFontAndSize(name,size),L.showText(L.PDFHexString.of(r.hex)));
  }
  page.pushOperators(...ops,L.endText(),L.popGraphicsState());
}
function desenharLinhas(page, linhas, st, F) {
  const { rgb, setCharacterSpacing } = PDFLib;
  const cor = rgb(COR.r, COR.g, COR.b), vermelho = rgb(0.75, 0.1, 0.1);
  page.pushOperators(setCharacterSpacing(st.cs));
  for (const l of linhas) {
    const yy = topoPDF(page) - l.y;
    if (l.bullet) page.drawText("•", { x: st.x + st.bul, y: yy, size: st.size, font: F.r, color: cor });
    const extra = l.just && l.ps.length > 1 ? (l.max - l.w) / (l.ps.length - 1) : 0;
    let x = st.x + l.ind;
    for (const p of l.ps) {
      textoNativo(page, p.t, x, yy, st.size, p.bold ? "b":"r", F, l.ph ? vermelho : cor, st.cs);
      x += p.w + l.esp + extra;
    }
  }
  page.pushOperators(setCharacterSpacing(0));
}

function caixaArredondada(page, topo, base) {
  const { rgb } = PDFLib;
  const x = 60, w = 476, h = base - topo, r = 12;
  const d = `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${r} Q0,0 ${r},0 Z`;
  page.drawSvgPath(d, { x, y: topoPDF(page) - topo, color: rgb(0xee / 255, 0xee / 255, 0xee / 255), borderWidth: 0 });
}

let modeloBytes = null;
async function carregarModelo() {
  if (!modeloBytes) {
    const r = await fetch("assets/modelo.pdf");
    if (!r.ok) throw new Error("não encontrei assets/modelo.pdf");
    modeloBytes = await r.arrayBuffer();
  }
  return modeloBytes;
}

async function montarPDF() {
  const { PDFDocument, StandardFonts, rgb, setCharacterSpacing } = PDFLib;
  const modelo = await PDFDocument.load(await carregarModelo());
  const doc = await PDFDocument.create();
  const F = { r: await doc.embedFont(StandardFonts.Helvetica), b: await doc.embedFont(StandardFonts.HelveticaBold) };

  // 1) diagrama todas as seções
  const pCarta = paginar(blocosAbertura(), "carta", F, ESTILO.carta.ini, ESTILO.serv.iniN);
  const pServ = paginar(blocosServicos(), "serv", F, ESTILO.serv.ini, ESTILO.serv.iniN);
  const pInv = paginar(blocosInvestimento(), "caixa", F, ESTILO.caixa.ini, ESTILO.caixa.ini);
  const pCond = paginar(blocosCondicoes(), "caixa", F, ESTILO.caixa.ini, ESTILO.caixa.ini);

  const plano = [
    { m: MOD.capa }, { m: MOD.quem },
    ...pCarta.map((p, i) => ({ m: i ? MOD.servN : MOD.carta, linhas: p.linhas, st: ESTILO.carta, saud: !i })),
    ...pServ.map((p, i) => ({ m: i ? MOD.servN : MOD.serv1, linhas: p.linhas, st: ESTILO.serv })),
    ...pInv.map((p) => ({ m: MOD.invest, linhas: p.linhas, st: ESTILO.caixa, caixa: p.ultimoY })),
    ...pCond.map((p) => ({ m: MOD.cond, linhas: p.linhas, st: ESTILO.caixa, caixa: p.ultimoY })),
    { m: MOD.validade, data: true },
  ];

  // 2) copia as páginas do modelo numa chamada só (imagens repetidas não duplicam)
  const copias = await doc.copyPages(modelo, plano.map((p) => p.m));
  const cor = rgb(COR.r, COR.g, COR.b);
  F.recursos=copias[0].node.normalizedEntries().Font;
  copias.forEach((page, i) => {
    doc.addPage(page);
    const p = plano[i];
    if (p.caixa) caixaArredondada(page, ESTILO.caixa.topo, p.caixa + 17);
    if (p.linhas) desenharLinhas(page, p.linhas, p.st, F);
    if (p.saud) {
      const s = { x: 232, w: 330, size: 17.95427, cs: 1.43, lh: 22 };
      const ls = quebrar({ tipo: "t", txt: `${saudacao()} ${nomeCliente()}` }, s, F).map((l, k) => ({ ...l, y: 229.8 + k * s.lh }));
      desenharLinhas(page, ls, { ...s, bul: 0 }, F);
    }
    if (p.data) {
      textoNativo(page, limpaTexto(dataExtenso()),62.899,topoPDF(page)-253.0957,13.5426,"r",F,cor);
    }
    if (i > 0) {
      const t = String(i + 1), sz = 9;
      textoNativo(page,t,579.4-F.r.widthOfTextAtSize(t,sz)/2,topoPDF(page)-825.6,9.00339,"n",F,rgb(1,1,1));
    }
  });
  doc.setTitle(`Proposta de honorários - ${state.nome.trim() || "cliente"}`);
  doc.setAuthor("Marchetti & Miranda Advogados Associados");
  doc.setProducer("Marchetti & Miranda");
  doc.setCreator("Gerador de proposta de honorários");
  return { bytes: await doc.save(), paginas: plano.length };
}

/* ───────────────────────── prévia ───────────────────────── */
let urlPrevia = null, gerando = false, pendente = false;
async function atualizarPrevia() {
  if (gerando) { pendente = true; return; }
  gerando = true;
  try {
    const { bytes, paginas } = await montarPDF();
    const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    $("#frame").src = url + "#view=FitH&toolbar=0&navpanes=0";
    if (urlPrevia) setTimeout(((u) => () => URL.revokeObjectURL(u))(urlPrevia), 3000);
    urlPrevia = url;
    $("#nPag").textContent = `· ${paginas} páginas`;
  } catch (e) {
    console.error(e);
    $("#nPag").textContent = "· erro ao montar a prévia: " + e.message;
  } finally {
    gerando = false;
    if (pendente) { pendente = false; atualizarPrevia(); }
  }
}
let tPrev;
const agendarPrevia = () => { clearTimeout(tPrev); tPrev = setTimeout(atualizarPrevia, 700); };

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
  const plano = tipo === "parcelado" || tipo === "mensal";
  card.classList.toggle("tem-plano", plano);
  card.classList.toggle("tem-entrada", tipo === "parcelado");
  card.classList.toggle("tem-dia", sv.honorarios.pagamento.venc === "dia");
  card.querySelector(".lbl-parc").textContent = plano ? "Nº de parcelas" : "Até quantas vezes";
  const res = card.querySelector(".resumo-parc");
  if (plano) {
    const ets = etapasValidas(sv.honorarios);
    const c = calcParcelas(ets[0]?.v, sv.honorarios.pagamento);
    res.classList.toggle("aviso", !c && ets.length > 0);
    res.textContent = !ets.length ? "Preencha o valor dos honorários para calcular as parcelas."
      : !c ? "A entrada precisa ser menor que o valor dos honorários."
      : `${c.entrada ? `Entrada ${fmtBRL(c.entrada)} + ` : ""}${c.N}× ${fmtBRL(c.parcela)}${c.ultima !== c.parcela ? ` (última ${fmtBRL(c.ultima)})` : ""} = ${fmtBRL(ets[0].v)}${ets.length > 1 ? ` · vale para a ${ets[0].titulo}` : ""}`;
  }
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
    if (["parcelado", "mensal"].includes(h.pagamento.tipo) && etapasValidas(h).length && !calcParcelas(etapasValidas(h)[0].v, h.pagamento)) return `Em "${sv.titulo}", a entrada precisa ser menor que o valor dos honorários.`;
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
  st.textContent = "Gerando…";
  try {
    const { bytes } = await montarPDF();
    const nomeArq = `Proposta honorários - ${state.nome.trim().replace(/[\\/:*?"<>|]/g, "")}.pdf`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    a.download = nomeArq;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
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
atualizarPrevia();
