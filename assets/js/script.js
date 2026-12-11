
const SUPABASE_URL = window.BRAZA_SUPABASE_URL;
const SUPABASE_KEY = window.BRAZA_SUPABASE_KEY;

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

let carrinho = [];
let itemAtual = null;
let todosProdutos = [];
let todosComplementos = [];
let complementosSelecionados = [];

const secoesCardapio = {
  "Jantinha": "lista-jantinha",
  "Jantinha Completa": "lista-jantinha-completa",
  "Espetinhos": "lista-espetinho"
};

// CARREGAR COMPLEMENTOS DO SUPABASE
async function carregarComplementos() {
  const lista = document.getElementById("listaComplementos");

  if (!lista) return;

  lista.innerHTML = "Carregando complementos...";

  const { data, error } = await db
    .from("complements")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");

  if (error) {
    console.error("Erro ao carregar complementos:", error);
    lista.innerHTML = "Não foi possível carregar os complementos.";
    return;
  }

  todosComplementos = data || [];

  if (todosComplementos.length === 0) {
    lista.innerHTML = "Nenhum complemento disponível.";
    return;
  }

  lista.innerHTML = todosComplementos.map(c => `
    <label style="display:flex;align-items:center;gap:10px;margin:10px 0;">
      <input
        type="checkbox"
        value="${c.id}"
        onchange="selecionarComplemento('${c.id}')"
      >

      ${c.image_url ? `
        <img
          src="${encodeURI(c.image_url)}"
          alt="${c.name}"
          style="width:55px;height:55px;object-fit:cover;border-radius:8px;"
        >
      ` : ""}

      <span>${c.name} — R$ ${Number(c.price).toFixed(2).replace(".", ",")}</span>
    </label>
  `).join("");
}

// SELECIONAR COMPLEMENTOS
function selecionarComplemento(id) {
  const checkbox = document.querySelectorAll(
    '#listaComplementos input[type="checkbox"]:checked'
  );

  if (checkbox.length > 4) {
    const ultimo = document.querySelector(
      `#listaComplementos input[value="${id}"]`
    );

    if (ultimo) ultimo.checked = false;

    alert("Você pode escolher até 5 complementos.");
    return;
  }

  complementosSelecionados = todosComplementos.filter(c =>
    Array.from(checkbox).some(
      cb => String(cb.value) === String(c.id)
    )
  );

  const total = complementosSelecionados.reduce(
    (soma, c) => soma + Number(c.price), 0
  );

  document.getElementById("totalComplementos").innerText =
    `Adicionais: R$ ${total.toFixed(2).replace(".", ",")}`;
}

// CARREGAR PRODUTOS DO SUPABASE
async function montarCardapio() {
  const secoes = Object.values(secoesCardapio);

  secoes.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = "Carregando cardápio...";
  });

  const { data: categorias, error: erroCategorias } =
    await db
      .from("categories")
      .select("id, name")
      .eq("is_active", true);

  if (erroCategorias) {
    console.error(erroCategorias);
    alert("Não foi possível carregar as categorias.");
    return;
  }

  const { data: produtos, error: erroProdutos } =
    await db
      .from("products")
      .select("*")
      .eq("is_active", true)
      .eq("is_available", true)
      .order("sort_order");

  if (erroProdutos) {
    console.error(erroProdutos);
    alert("Não foi possível carregar os produtos.");
    return;
  }

  todosProdutos = produtos.map(p => ({
    id: p.id,
    name: p.name,
    desc: p.description || "",
    price: Number(p.price),
    img: p.image_url || "",
    category_id: p.category_id
  }));

  categorias.forEach(categoria => {
    const listaId = secoesCardapio[categoria.name];
    if (!listaId) return;

    const el = document.getElementById(listaId);
    if (!el) return;

    const itens = todosProdutos.filter(
      p => p.category_id === categoria.id
    );

    if (itens.length === 0) {
      el.innerHTML = "<p>Nenhum produto disponível no momento.</p>";
      return;
    }

    el.innerHTML = itens.map(p => `
      <div class="card">
        ${p.img ? `
          <img
            src="${encodeURI(p.img)}"
            alt="${p.name}"
            onerror="this.style.display='none'"
          >
        ` : ""}

        <div class="card-body">
          <h4>${p.name}</h4>
          <p>${p.desc}</p>

          <div class="card-foot">
            <span class="price">
              R$ ${p.price.toFixed(2).replace(".", ",")}
            </span>

            <button
              class="add-btn"
              onclick="abrirPonto('${p.id}')"
            >
              + Adicionar
            </button>
          </div>
        </div>
      </div>
    `).join("");
  });
}

// TROCAR CATEGORIA
function mudarAba(secId) {
  document.querySelectorAll(".sec").forEach(s =>
    s.classList.remove("active")
  );

  const alvo = document.getElementById(secId);
  if (alvo) alvo.classList.add("active");

  document.querySelectorAll("[data-sec]").forEach(b => {
    b.classList.toggle(
      "active",
      b.getAttribute("data-sec") === secId
    );
  });

  document.getElementById("drawer").classList.remove("active");
  document.getElementById("overlay").classList.remove("active");
}

// MENU LATERAL
document.getElementById("btnMenu").onclick = () => {
  document.getElementById("drawer").classList.add("active");
  document.getElementById("overlay").classList.add("active");
};

document.getElementById("btnCloseMenu").onclick = () => {
  document.getElementById("drawer").classList.remove("active");
  document.getElementById("overlay").classList.remove("active");
};

document.getElementById("overlay").onclick = () => {
  document.getElementById("drawer").classList.remove("active");
  document.getElementById("overlay").classList.remove("active");
};

document.querySelectorAll("[data-sec]").forEach(b => {
  b.onclick = () => mudarAba(b.getAttribute("data-sec"));
});

// ESCOLHER PONTO
function abrirPonto(id) {
  itemAtual = todosProdutos.find(
    p => String(p.id) === String(id)
  );

  if (!itemAtual) return;

  document.getElementById("modalTitle").innerText =
    itemAtual.name;

  complementosSelecionados = [];

document.querySelectorAll(
  '#listaComplementos input[type="checkbox"]'
).forEach(cb => cb.checked = false);

document.getElementById("totalComplementos").innerText =
  "Adicionais: R$ 0,00";

  document.getElementById("pointModal").classList.add("active");
}

document.getElementById("btnCancelPoint").onclick = () => {
  document.getElementById("pointModal").classList.remove("active");
};

document.getElementById("btnConfirmPoint").onclick = () => {
  if (!itemAtual) return;

  const selecionado = document.querySelector(
    'input[name="ponto"]:checked'
  );

  const ponto = selecionado ? selecionado.value : "Ao ponto";

  const adicionais = [...complementosSelecionados];

  const valorAdicionais = adicionais.reduce(
    (soma, c) => soma + Number(c.price), 0
  );

  carrinho.push({
    ...itemAtual,
    base_price: Number(itemAtual.price),
    price: Number(itemAtual.price) + valorAdicionais,
    complements: adicionais,
    ponto
  });

  itemAtual = null;
  complementosSelecionados = [];

  document.getElementById("pointModal").classList.remove("active");

  atualizarCarrinho();
};
  if (!itemAtual) return;

  const selecionado = document.querySelector(
    'input[name="ponto"]:checked'
  );

  const ponto = selecionado ? selecionado.value : "Ao ponto";

  carrinho.push({
    ...itemAtual,
    ponto
  });

  itemAtual = null;

  document.getElementById("pointModal").classList.remove("active");

  atualizarCarrinho();
};

// ATUALIZAR CARRINHO
function atualizarCarrinho() {
  const bar = document.getElementById("cartBar");

  if (carrinho.length === 0) {
    bar.classList.add("hidden");
    return;
  }

  bar.classList.remove("hidden");

  const total = carrinho.reduce((s, i) => s + i.price, 0);

  document.getElementById("cartCount").innerText =
    `🛒 ${carrinho.length} ${carrinho.length === 1 ? "item" : "itens"}`;

  document.getElementById("cartTotal").innerText =
    `Ver Carrinho • R$ ${total.toFixed(2).replace(".", ",")}`;
}

// ABRIR CARRINHO
function abrirCarrinho() {
  const box = document.getElementById("cartItems");

  box.innerHTML = carrinho.map((item, idx) => `
    <div class="cart-row">
      <div>
        <strong>${item.name}</strong><br>
        ${item.complements && item.complements.length ? `
  <div style="color:#facc15;font-size:13px;margin-top:5px;">
    ${item.complements.map(c =>
      `+ ${c.name} (R$ ${Number(c.price).toFixed(2).replace(".", ",")})`
    ).join("<br>")}
  </div>
` : ""}
        <small style="color:#a8a29e">
          Ponto: ${item.ponto} •
          R$ ${item.price.toFixed(2).replace(".", ",")}
        </small>
      </div>

      <button class="del-btn" onclick="removerItem(${idx})">
        🗑️
      </button>
    </div>
  `).join("");

  const total = carrinho.reduce((s, i) => s + i.price, 0);

  document.getElementById("modalTotal").innerText =
    `R$ ${total.toFixed(2).replace(".", ",")}`;

  document.getElementById("cartModal").classList.add("active");
}

document.getElementById("cartBar").onclick = abrirCarrinho;

document.getElementById("btnCloseCart").onclick = () => {
  document.getElementById("cartModal").classList.remove("active");
};

// REMOVER ITEM
function removerItem(idx) {
  carrinho.splice(idx, 1);

  atualizarCarrinho();

  if (carrinho.length === 0) {
    document.getElementById("cartModal").classList.remove("active");
  } else {
    abrirCarrinho();
  }
}

// IR PARA ENTREGA
document.getElementById("btnWpp").onclick = function () {
  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio!");
    return;
  }

  const total = carrinho.reduce(
    (soma, item) => soma + item.price,
    0
  );

  const pedido = {
    itens: carrinho,
    total: total
  };

  sessionStorage.setItem(
    "pedidoBrazaBoa",
    JSON.stringify(pedido)
  );

  window.location.href = "entrega.html";
};

// HORÁRIO DA LOJA
function atualizarStatusLoja() {
  const hora = new Date().getHours();

  const aberto = hora >= 17 && hora < 23;

  document.getElementById("statusLoja").innerText =
    aberto
      ? "● Aberto • Fecha às 23h"
      : "● Fechado • Abre às 17h";
}

atualizarStatusLoja();
setInterval(atualizarStatusLoja, 60000);

// INICIAR CARDÁPIO
montarCardapio();
carregarComplementos();
