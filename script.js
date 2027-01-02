const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAN8jM6CJgV52SpJuzl1Pw-2EifgAu6-M8",
  authDomain: "minhas-vendas-668ae.firebaseapp.com",
  projectId: "minhas-vendas-668ae",
  storageBucket: "minhas-vendas-668ae.firebasestorage.app",
  messagingSenderId: "72175547279",
  appId: "1:72175547279:web:a1b1444e16da7769dad1fa",
  measurementId: "G-L1PGSH53KR"
};

let db = null;
let auth = null;
if (typeof firebase !== "undefined") {
  firebase.initializeApp(FIREBASE_CONFIG);
  db = firebase.firestore();
  auth = firebase.auth();
}
const BASE = 'https://tarjasuplementos.walisonhenriques.com.br/imagens/';
const LOJA = 'https://tarjapretasuplementos.lojavirtualnuvem.com.br/produtos/';
// categoria => [nome, preço, final do link na loja]
const CATALOGO = {
'Whey Protein': [
['Whey Turbo Refil (907g) Morango - Black Skull','119,90','whey-turbo-refil-907g-black-skull-u7zyk'],
['Super Whey Refil 900g Baunilha - Max Titanium','139,90','super-whey-refil-900g-max-titanium-1lomc'],
['Super Whey Refil 900g Chocolate - Max Titanium','139,90','super-whey-refil-900g-chocolate-max-titanium-1j7zo'],
['Super Whey Refil 900g Morango - Max Titanium','139,90','super-whey-refil-900g-morango-max-titanium-16eeu'],
['Whey Protein 100% Refil 900g Leitinho - Health Time Nutrition','149,90','whey-protein-100-refil-900g-leitinho-health-time-nutrition-wv3qf'],
['Whey Protein 100% Refil 900g Chocolate Branco - Health Time Nutrition','149,90','whey-protein-100-refil-900g-chocolate-branco-health-time-nutrition-f3i65'],
['True Whey Hidrolisado e Isolado 418g','219,90','true-whey-hidrolisado-e-isolado-418g-ebavv'],
['Whey Protein Isolado Dux 450g','289,90','whey-protein-isolado-dux-450g-ng7j2'],
['Whey Protein Isolado Dux 900g','449,90','whey-protein-isolado-dux-900g-mo2ib']],
'Creatina': [
['Creatina Monohidratada (300g) - New Millen','59,90','creatina-monohidratada-300g-new-millen-1lcol'],
['Creatine 100% Pure 300g - Atlhetica Nutrition','69,90','creatine-100-pure-300g-atlhetica-nutrition-1tegv'],
['Creatina Monohidratada 300g - Dux Human Health','79,90','creatina-monohidratada-300g-dux-human-health-1k86l']],
'Pré-treino e energia': [
['Thermo Flame (60 tabs) - Black Skull','49,90','thermo-flame-60-tabs-black-skull-1hgvi'],
['BOPE Pré-Treino 150g - Black Skull','54,90','bope-pre-treino-150g-black-skull-1q4lp'],
['Beta Alanina Pure 123g - Integralmédica','74,90','beta-alanina-pure-123g-integralmedica-jryaf'],
['Hórus (150g) - Max Titanium','79,90','horus-150g-max-titanium-321kr'],
['Kimera (60 Caps) - Iridium Labs','89,90','kimera-60-caps-iridium-labs-19ca3']],
'Vitaminas e minerais': [
['Vitamina D3 2000UI (60 caps) - Apisnutri','34,90','vitamina-d3-2000ui-60-caps-apisnutri-esamt'],
['Magnésio Quelato 350mg (60 caps) - Apisnutri','39,90','magnesio-quelato-350mg-60-caps-apisnutri-i29my'],
['Biotina Hair e Nails Vitamins 60 caps - MaxiNutri','44,90','biotina-hair-e-nails-vitamins-60-caps-maxinutri-1wrf4'],
['Magnésio Treonato 500mg 60 caps - BioNutrir','44,90','magnesio-treonato-500mg-60-caps-bionutrir-ng71a'],
['Nutri Daily Polivitamínico A-Z 610mg 60 caps - Apisnutri','44,90','nutri-daily-polivitaminico-a-z-610mg-60-caps-apisnutri-16b26'],
['Ferro Plus 30 caps - VitaFor','54,90','ferro-plus-30-caps-vitafor-1dtqe'],
['Vita D3 + Vit C + Zinco 60 caps - VitaFor','89,90','vita-d3-vit-c-zinco-60-caps-vitafor-f0707']],
'Colágeno e articulações': [
['Cúrcuma Golden 60 caps - MaxiNutri','74,90','curcuma-golden-60-caps-maxinutri-1w84l'],
['Colágeno Hidrolisado 2 em 1 VERISOL (250g) - MaxiNutri','119,90','colageno-hidrolisado-2-em-1-verisol-250g-maxinutri-1j1bd'],
['Colagentek Tipo II 613mg 60 caps - VitaFor','139,90','colagentek-tipo-ii-613mg-60-caps-vitafor-9kj2r']],
'Sono e bem-estar': [
['Acalentus Melatonina (60 caps) - MaxiNutri','39,90','acalentus-melatonina-60-caps-maxinutri-g6g2z'],
['Acalentus L-Triptofano 60 caps - MaxiNutri','54,90','acalentus-l-triptofano-60-caps-maxinutri-5t3be']],
'Saúde e rotina': [
['Extrato de Própolis Verde 30ml - Apisnutri','39,90','extrato-de-propolis-verde-30ml-apisnutri-108o8'],
['Super Maca Peruana 90 caps 500mg - Gênesis','54,90','super-maca-peruana-90-caps-500mg-genesis-106pb'],
['Ômega 3 1000mg (60 caps) - Apisnutri','59,90','omega-3-1000mg-60-caps-apisnutri-eh9yv'],
['Pasta de Amendoim 600g Avelã - Dr Peanut','84,90','pasta-de-amendoim-600g-avela-dr-peanut-1uak5'],
['Natulax Psyllium 176g - MaxiNutri','89,90','natulax-psyllium-176g-maxinutri-ib3rj'],
['Coenzima Q10 100mg 60 caps - MaxiNutri','94,90','coenzima-q10-100mg-60-caps-maxinutri-11q57'],
['Glutamina 100% Pura 300g - Health Time Nutrition','109,90','glutamina-100-pura-300g-health-time-nutrition-irgy9'],
['Simfort Plus 30 caps - VitaFor','109,90','simfort-plus-30-caps-vitafor-8sc4g']],
'Acessórios de Treino': [
['Copo Shaker 600ml Fumê - Probiótica','34,90','copo-shaker-600ml-fume-probiotica-1iwhy'],
['Corda de Pular PVC 275cm - Hidrolight','42,90','corda-de-pular-pvc-275cm-hidrolight-15ukv'],
['Coqueteleira Bio-Sport 600ml Preta - Universal Nutrition','44,90','coqueteleira-bio-sport-600ml-preta-universal-nutrition-q370e'],
['Coqueteleira 600ml Transparente Tampa Preta - New Millen','44,90','coqueteleira-600ml-transparente-tampa-preta-new-millen-y2gf8'],
['Protetor para Punho Extra Grande - Hidrolight','47,90','protetor-para-punho-extra-grande-hidrolight-flzcp'],
['Galão Cristal Quadrado 1,5L Transparente - Max Titanium','67,90','galao-cristal-quadrado-15l-transparente-max-titanium-1jydb'],
['Corda com Rolamento Preta - Starflex','69,90','corda-com-rolamento-preta-starflex-zdm0i'],
['Galão The Nation Darkness 2,2L','89,90','galao-the-nation-darkness-22l-1th05'],
['Extensor Braços e Pernas com Borda Dupla - Starflex','99,90','extensor-bracos-e-pernas-com-borda-dupla-starflex-1gk5y'],
['Kit Mini Band Fraco/Médio/Forte - Starflex','109,90','kit-mini-band-fraco-medio-forte-starflex-hur2o']]
};

const limpar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const slug = t => limpar(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const produtos = Object.entries(CATALOGO).flatMap(([cat, itens]) =>
  itens.map(([nome, preco, link]) => ({cat, nome, preco, link})));
const foto = (nome, cat) => BASE + slug(nome) + (cat === 'Acessórios de Treino' ? '.jpg' : '.webp');

document.querySelectorAll('[data-img]').forEach(img => img.src = foto(img.dataset.img));

const $ = id => document.getElementById(id);
let atual = 'Todos';
let produtosPainel = [];

function mostrar() {
  const termo = limpar($('busca').value);
  const todos = [...produtos, ...produtosPainel];
  const lista = todos.filter(p => (atual === 'Todos' || p.cat === atual) && limpar(p.nome).includes(termo));
  $('grade').innerHTML = lista.map(p => {
    const href = p.painel ? p.link : LOJA + p.link + '/';
    const imagem = p.painel ? (p.foto || '') : foto(p.nome, p.cat);
    const preco = p.painel ? formatarPreco(p.preco) : 'R$ ' + p.preco;
    return `<a class="item" href="${escapar(href)}">
    <img loading="lazy" src="${escapar(imagem)}" alt=""><span>${escapar(p.nome)}</span>
    <b>${escapar(preco)}</b><span class="btn">Comprar na loja</span></a>`;
  }).join('');
  $('vazio').hidden = lista.length > 0;
}

function garantirFiltro(cat) {
  if (!cat || [...$('filtros').children].some(b => b.dataset.cat === cat)) return;
  const b = document.createElement('button');
  b.dataset.cat = b.textContent = cat;
  b.onclick = () => escolher(cat);
  $('filtros').append(b);
}

function escolher(cat) {
  atual = cat;
  [...$('filtros').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
  mostrar();
}

['Todos', ...Object.keys(CATALOGO)].forEach(cat => {
  const b = document.createElement('button');
  b.dataset.cat = b.textContent = cat;
  b.onclick = () => escolher(cat);
  $('filtros').append(b);
});
$('busca').oninput = mostrar;
document.querySelectorAll('[data-ir]').forEach(a => a.onclick = () => { $('busca').value = ''; escolher(a.dataset.ir); });
escolher('Todos');


function escapar(s) {
  return String(s || "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function formatarPreco(preco) {
  const texto = String(preco || "").trim();
  return texto.startsWith("R$") ? texto : "R$ " + texto;
}

// ---------- Área do administrador ----------
const modal = document.getElementById("modal-admin");
const telaLogin = document.getElementById("tela-login");
const telaPainel = document.getElementById("tela-painel");
const erroLogin = document.getElementById("erro-login");
const statusPainel = document.getElementById("status-painel");
const listaAdmin = document.getElementById("lista-admin");

function abrirModal() {
  modal.classList.add("aberto");
  if (auth && auth.currentUser) mostrarPainel();
  else { telaLogin.hidden = false; telaPainel.hidden = true; }
}
function fecharModal() { modal.classList.remove("aberto"); }

document.getElementById("abrir-admin").addEventListener("click", abrirModal);
document.getElementById("fechar-admin").addEventListener("click", fecharModal);
document.getElementById("fechar-painel").addEventListener("click", fecharModal);
modal.addEventListener("click", function (e) { if (e.target === modal) fecharModal(); });

document.getElementById("form-login").addEventListener("submit", async function (e) {
  e.preventDefault();
  erroLogin.textContent = "";
  const email = document.getElementById("login-email").value.trim();
  const senha = document.getElementById("login-senha").value;
  try {
    await auth.signInWithEmailAndPassword(email, senha);
    mostrarPainel();
  } catch (err) {
    erroLogin.textContent = "E-mail ou senha incorretos.";
  }
});

document.getElementById("sair-admin").addEventListener("click", async function () {
  await auth.signOut();
  fecharModal();
});

async function mostrarPainel() {
  telaLogin.hidden = true;
  telaPainel.hidden = false;
  statusPainel.textContent = "Banco conectado: os produtos cadastrados aqui aparecem para todos os visitantes.";
  await listarProdutosAdmin();
}

async function listarProdutosAdmin() {
  listaAdmin.innerHTML = "";
  if (!db) return;
  const snap = await db.collection("produtos_tarja").orderBy("criadoEm").get();
  if (snap.empty) {
    listaAdmin.innerHTML = "<p>Nenhum produto cadastrado pelo painel ainda.</p>";
    return;
  }
  snap.forEach(function (doc) {
    if (doc.id === "destaques-inicio") return;
    const produto = doc.data();
    const item = document.createElement("div");
    item.className = "item-admin";
    item.innerHTML = "<span>" + escapar(produto.nome) + " — " + escapar(formatarPreco(produto.preco)) + "</span>";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Remover";
    btn.addEventListener("click", async function () {
      if (!confirm("Remover o produto \"" + produto.nome + "\" do site?")) return;
      await db.collection("produtos_tarja").doc(doc.id).delete();
      location.reload();
    });
    item.appendChild(btn);
    listaAdmin.appendChild(item);
  });
}

function lerFoto(arquivo) {
  return new Promise(function (resolve, reject) {
    const img = new Image();
    const url = URL.createObjectURL(arquivo);
    img.onload = function () {
      const max = 600;
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

document.getElementById("form-produto").addEventListener("submit", async function (e) {
  e.preventDefault();
  const nome = document.getElementById("produto-nome").value.trim();
  const categoria = document.getElementById("produto-categoria").value;
  const preco = document.getElementById("produto-preco").value.trim();
  const link = document.getElementById("produto-link").value.trim();
  const fotoUrl = document.getElementById("produto-foto-url").value.trim();
  const fotoArquivo = document.getElementById("produto-foto-arquivo").files[0];
  if (!nome || !preco || !link) {
    alert("Preencha nome, preço e link de compra.");
    return;
  }
  let foto = fotoUrl;
  if (fotoArquivo) foto = await lerFoto(fotoArquivo);
  await db.collection("produtos_tarja").add({
    nome: nome,
    categoria: categoria,
    preco: preco,
    link: link,
    foto: foto,
    criadoEm: firebase.firestore.FieldValue.serverTimestamp()
  });
  alert("Produto cadastrado! Ele já aparece para todos os visitantes.");
  e.target.reset();
  location.reload();
});

/* O painel grava a categoria como código (ex.: "vitaminas");
   aqui ela vira o nome do filtro do catálogo (ex.: "Vitaminas e minerais") */
function normalizarCategoria(categoria) {
  const mapa = {
    whey: "Whey Protein",
    creatina: "Creatina",
    pretreino: "Pré-treino e energia",
    vitaminas: "Vitaminas e minerais",
    colageno: "Colágeno e articulações",
    sono: "Sono e bem-estar",
    outros: "Saúde e rotina",
    acessorios: "Acessórios de Treino"
  };
  const texto = String(categoria || "").trim();
  return mapa[texto.toLowerCase()] || texto || "Outros";
}

/* Produtos cadastrados pelo painel aparecem no catálogo */
(async function carregarProdutosPainel() {
  if (typeof db === "undefined" || !db) return;
  try {
    const snap = await db.collection("produtos_tarja").orderBy("criadoEm").get();
    produtosPainel = snap.docs.filter(function (doc) { return doc.id !== "destaques-inicio"; }).map(function (doc) {
      const p = doc.data();
      return {
        painel: true,
        cat: normalizarCategoria(p.categoria),
        nome: p.nome || "",
        preco: p.preco || "",
        link: p.link || "#",
        foto: p.foto || ""
      };
    });
    produtosPainel.forEach(function (p) { garantirFiltro(p.cat); });
    mostrar();
  } catch (err) { console.warn("Produtos do painel não carregaram.", err); }
})();


/* Animação suave: blocos surgem da borda para o centro ao abrir e rolar */
(function(){
  var alvos = document.querySelectorAll('.surge-esquerda, .surge-direita');
  if (!('IntersectionObserver' in window)) { alvos.forEach(function(el){ el.classList.add('visivel'); }); return; }
  var observador = new IntersectionObserver(function(entradas){
    entradas.forEach(function(entrada){
      entrada.target.classList.toggle('visivel', entrada.isIntersecting);
    });
  }, { threshold: 0.08 });
  alvos.forEach(function(el){ observador.observe(el); });

})();

/* Destaques do início editáveis pelo administrador (config_tarja/destaques) */
const DESTAQUES = [
  { id: "hero", rotulo: "Foto principal (topo)", img: "destaque-hero-img" },
  { id: "d1", rotulo: "Bloco 1 — Creatina", img: "destaque-1-img", titulo: "destaque-1-titulo", texto: "destaque-1-texto" },
  { id: "d2", rotulo: "Bloco 2 — Whey", img: "destaque-2-img", titulo: "destaque-2-titulo", texto: "destaque-2-texto" },
  { id: "d3", rotulo: "Bloco 3 — Vitaminas", img: "destaque-3-img", titulo: "destaque-3-titulo", texto: "destaque-3-texto" }
];
function aplicarDestaques(dados) {
  if (!dados) return;
  DESTAQUES.forEach(function (d) {
    const v = dados[d.id]; if (!v) return;
    if (v.foto) { const el = document.getElementById(d.img); if (el) el.src = v.foto; }
    if (v.titulo && d.titulo) document.getElementById(d.titulo).textContent = v.titulo;
    if (v.texto && d.texto) document.getElementById(d.texto).textContent = v.texto;
  });
}
(async function carregarDestaques() {
  if (!db) return;
  try {
    const doc = await db.collection("produtos_tarja").doc("destaques-inicio").get();
    if (doc.exists) aplicarDestaques(doc.data());
  } catch (err) { console.warn("Destaques não carregaram.", err); }
})();

const abaProdutos = document.getElementById("aba-produtos");
const abaDestaques = document.getElementById("aba-destaques");
function marcarAba(destaques) {
  document.getElementById("menu-produtos").classList.toggle("ativo", !destaques);
  document.getElementById("menu-destaques").classList.toggle("ativo", destaques);
  document.getElementById("titulo-painel").textContent = destaques ? "Destaques do início" : "Cadastrar produto";
}
document.getElementById("menu-produtos").addEventListener("click", function () {
  abaProdutos.hidden = false; abaDestaques.hidden = true; marcarAba(false);
});
document.getElementById("menu-destaques").addEventListener("click", async function () {
  abaProdutos.hidden = true; abaDestaques.hidden = false; marcarAba(true);
  montarFormDestaques();
});
async function montarFormDestaques() {
  const form = document.getElementById("form-destaques");
  let atuais = {};
  try {
    const doc = await db.collection("produtos_tarja").doc("destaques-inicio").get();
    if (doc.exists) atuais = doc.data();
  } catch (err) {}
  form.innerHTML = DESTAQUES.map(function (d) {
    const v = atuais[d.id] || {};
    const imgAtual = document.getElementById(d.img);
    const titAtual = d.titulo ? document.getElementById(d.titulo).textContent : "";
    const txtAtual = d.texto ? document.getElementById(d.texto).textContent : "";
    return "<fieldset><legend>" + d.rotulo + "</legend>" +
      (imgAtual && imgAtual.src ? '<img class="prev-destaque" src="' + imgAtual.src + '" alt="">' : "") +
      (d.titulo ? '<label class="campo"><span>Título</span><input id="dest-' + d.id + '-titulo" value="' + escapar(v.titulo || titAtual) + '"></label>' : "") +
      (d.texto ? '<label class="campo"><span>Texto</span><input id="dest-' + d.id + '-texto" value="' + escapar(v.texto || txtAtual) + '"></label>' : "") +
      '<label class="campo"><span>Foto (enviar imagem)</span><input id="dest-' + d.id + '-arquivo" type="file" accept="image/*"></label>' +
      '<label class="campo"><span>Ou link da foto</span><input id="dest-' + d.id + '-url" type="url" placeholder="https://..." value="' + escapar(imgAtual && imgAtual.src && !imgAtual.src.startsWith('data:') ? imgAtual.src : '') + '"></label>' +
      "</fieldset>";
  }).join("") + '<div class="botoes"><button class="btn" type="submit">Salvar destaques</button></div>';
}
document.getElementById("form-destaques").addEventListener("submit", async function (e) {
  e.preventDefault();
  const dados = {};
  for (const d of DESTAQUES) {
    const item = {};
    const t = document.getElementById("dest-" + d.id + "-titulo");
    const x = document.getElementById("dest-" + d.id + "-texto");
    const u = document.getElementById("dest-" + d.id + "-url");
    const a = document.getElementById("dest-" + d.id + "-arquivo");
    if (t && t.value.trim()) item.titulo = t.value.trim();
    if (x && x.value.trim()) item.texto = x.value.trim();
    if (u && u.value.trim()) item.foto = u.value.trim();
    if (a && a.files[0]) item.foto = await lerFoto(a.files[0]);
    if (Object.keys(item).length) dados[d.id] = item;
  }
  try {
    await db.collection("produtos_tarja").doc("destaques-inicio").set(dados, { merge: true });
    alert("Destaques salvos! Já aparecem no início da página para todos.");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Não consegui salvar os destaques. Erro: " + (err.code || err.message || err) + "\nMe manda print desta mensagem.");
  }
});
