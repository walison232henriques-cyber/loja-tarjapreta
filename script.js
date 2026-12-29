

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

const busca = document.getElementById("busca");
const chips = [].slice.call(document.querySelectorAll(".chip"));
const vazio = document.getElementById("vazio");
let filtro = "todos";

function norm(s) {
  return (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function escapar(s) {
  return String(s || "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function formatarPreco(valor) {
  const texto = String(valor || "").trim();
  if (!texto) return "";
  if (/^R\$/i.test(texto)) return texto;
  const numero = Number(texto.replace(/\./g, "").replace(",", "."));
  if (!isNaN(numero)) {
    return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }
  return texto;
}

function atualizarContagens() {
  let total = 0;
  document.querySelectorAll(".cat").forEach(function (sec) {
    const qtd = sec.querySelectorAll(".card").length;
    total += qtd;
    const contador = sec.querySelector(".count");
    if (contador) contador.textContent = qtd + (qtd === 1 ? " produto" : " produtos");
    const chip = document.querySelector('.chip[data-filter="' + sec.dataset.cat + '"]');
    if (chip) {
      const rotulo = chip.textContent.split("·")[0].trim();
      chip.textContent = rotulo + " · " + qtd;
    }
  });
  const chipTodos = document.querySelector('.chip[data-filter="todos"]');
  if (chipTodos) chipTodos.textContent = "Todos · " + total;
}

function aplicar() {
  const q = norm(busca.value.trim());
  let algum = false;
  document.querySelectorAll(".cat").forEach(function (sec) {
    const visivelCat = filtro === "todos" || sec.dataset.cat === filtro;
    let visiveis = 0;
    sec.querySelectorAll(".card").forEach(function (card) {
      const ok = visivelCat && (!q || norm(card.dataset.name).indexOf(q) > -1);
      card.style.display = ok ? "" : "none";
      if (ok) visiveis++;
    });
    sec.style.display = visiveis ? "" : "none";
    if (visiveis) algum = true;
  });
  vazio.style.display = algum ? "none" : "block";
}

busca.addEventListener("input", aplicar);
chips.forEach(function (chip) {
  chip.addEventListener("click", function () {
    chips.forEach(function (c) { c.classList.remove("active"); });
    chip.classList.add("active");
    filtro = chip.dataset.filter;
    aplicar();
    if (filtro !== "todos") {
      const el = document.getElementById(filtro);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});


document.addEventListener("click", function (e) {
  const a = e.target.closest ? e.target.closest('a[href^="https://"]') : null;
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const url = a.href;
  function fallback() {
    let win = null;
    try { win = window.open(url, "_blank"); } catch (err) { win = null; }
    if (win) { try { win.opener = null; } catch (err) {} }
    else { window.location.href = url; }
  }
  try {
    if (window.top && window.top !== window) {
      const timer = setTimeout(fallback, 900);
      window.addEventListener("pagehide", function () { clearTimeout(timer); }, { once: true });
      window.top.location.href = url;
      return;
    }
  } catch (err) { /* janela principal inacessível: cai no fallback */ }
  fallback();
});

// ---------- Produtos cadastrados no painel ----------
function cartaoProduto(produto) {
  const a = document.createElement("a");
  a.className = "card";
  a.href = produto.link || "#";
  a.target = "_top";
  a.rel = "noopener";
  a.dataset.name = norm(produto.nome);
  a.innerHTML =
    '<span class="ph">' + (produto.foto ? '<img src="' + escapar(produto.foto) + '" alt="">' : "") + "</span>" +
    '<span class="info">' +
      '<span class="name">' + escapar(produto.nome) + "</span>" +
      '<span class="price">' + escapar(formatarPreco(produto.preco)) + "</span>" +
      '<span class="buy">Comprar na loja <span aria-hidden="true">↗</span></span>' +
    "</span>";
  return a;
}

async function carregarProdutos() {
  if (!db) return;
  try {
    const snap = await db.collection("produtos_tarja").orderBy("criadoEm").get();
    snap.forEach(function (doc) {
      const produto = doc.data();
      const sec = document.querySelector('.cat[data-cat="' + produto.categoria + '"] .grid');
      if (sec) sec.appendChild(cartaoProduto(produto));
    });
    atualizarContagens();
    aplicar();
  } catch (err) {
    console.warn("Não foi possível carregar os produtos do painel.", err);
  }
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

atualizarContagens();
carregarProdutos();

/* Animação suave: blocos surgem da borda para o centro ao abrir e rolar */
(function(){
  var alvos = document.querySelectorAll('.surge-esquerda, .surge-direita');
  if (!('IntersectionObserver' in window)) {
    alvos.forEach(function(el){ el.classList.add('visivel'); });
    return;
  }
  var observador = new IntersectionObserver(function(entradas){
    entradas.forEach(function(entrada){
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.08 });
  alvos.forEach(function(el){ observador.observe(el); });
  setTimeout(function(){
    alvos.forEach(function(el){ el.classList.add('visivel'); });
  }, 2500);
})();
