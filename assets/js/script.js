const itensMenu = {
  jantinha: [
    { id: 1, name: "Jantinha de Carne", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 14.90, img: "assets/img/carne-jantinha.png" },
    { id: 2, name: "Jantinha de Frango", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 13.90, img: "" },
    { id: 3, name: "Jantinha de Coração", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 13.90, img: "assets/img/coracao-janta.png" },
    { id: 4, name: "Jantinha de Frango c/ Bacon", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 15.90, img: "assets/img/frangocbacon-jantinha.png" },
    { id: 5, name: "Jantinha de Linguiça", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 14.90, img: "assets/img/linguiça-jantinha.png" },
    { id: 11, name: "Jantinha de Tulipinha", desc: "Vai arroz, mandioca cozida, vinagrete e farofa.", price: 13.90, img: "assets/img/tulipinha-janta.png" }
  ],
  espetinho: [
    { id: 6, name: "Espetinho de Carne", desc: "Macio, com toque agridoce suave.", price: 10.90, img: "assets/img/carne.png" },
    { id: 7, name: "Espetinho de Frango", desc: "Macio, com toque agridoce suave.", price: 10.90, img: "assets/img/frango.png" },
    { id: 8, name: "Espetinho de Coração", desc: "Macio, com toque agridoce suave.", price: 9.99, img: "assets/img/coracao.png" },
    { id: 9, name: "Espetinho de Frango c/ Bacon", desc: "Macio, com toque agridoce suave.", price: 12.90, img: "assets/img/frango c bacon.png" },
    { id: 10, name: "Espetinho de Linguiça", desc: "Macio, com toque agridoce suave.", price: 10.90, img: "assets/img/linguiça.png" }
  ]
};

let carrinho = [];
let itemAtual = null;

function montarCardapio() {
  ['jantinha', 'espetinho'].forEach(cat => {
    const el = document.getElementById('lista-' + cat);
    if (!el) return;
    el.innerHTML = itensMenu[cat].map(p => `
      <div class="card">
        ${p.img ? `<img src="${encodeURI(p.img)}" alt="${p.name}" onerror="this.style.display='none'">` : ''}
        <div class="card-body">
          <h4>${p.name}</h4>
          <p>${p.desc}</p>
          <div class="card-foot">
            <span class="price">R$ ${p.price.toFixed(2).replace('.', ',')}</span>
            <button class="add-btn" onclick="abrirPonto(${p.id})">+ Adicionar</button>
          </div>
        </div>
      </div>
    `).join('');
  });
}

function mudarAba(secId) {
  document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
  const alvo = document.getElementById(secId);
  if (alvo) alvo.classList.add('active');
  document.querySelectorAll('[data-sec]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-sec') === secId);
  });
  document.getElementById('drawer').classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
}

document.getElementById('btnMenu').onclick = () => {
  document.getElementById('drawer').classList.add('active');
  document.getElementById('overlay').classList.add('active');
};
document.getElementById('btnCloseMenu').onclick = () => {
  document.getElementById('drawer').classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
};
document.getElementById('overlay').onclick = () => {
  document.getElementById('drawer').classList.remove('active');
  document.getElementById('overlay').classList.remove('active');
};
document.querySelectorAll('[data-sec]').forEach(b => {
  b.onclick = () => mudarAba(b.getAttribute('data-sec'));
});

function abrirPonto(id) {
  const todos = [...itensMenu.jantinha, ...itensMenu.espetinho];
  itemAtual = todos.find(x => x.id === id);
  document.getElementById('modalTitle').innerText = itemAtual.name;
  document.getElementById('pointModal').classList.add('active');
}

document.getElementById('btnCancelPoint').onclick = () => {
  document.getElementById('pointModal').classList.remove('active');
};

document.getElementById('btnConfirmPoint').onclick = () => {
  const ponto = document.querySelector('input[name="ponto"]:checked').value;
  carrinho.push({ ...itemAtual, ponto });
  document.getElementById('pointModal').classList.remove('active');
  atualizarCarrinho();
};

function atualizarCarrinho() {
  const bar = document.getElementById('cartBar');
  if (carrinho.length === 0) {
    bar.classList.add('hidden');
    return;
  }
  bar.classList.remove('hidden');
  const total = carrinho.reduce((s, i) => s + i.price, 0);
  document.getElementById('cartCount').innerText = `🛒 ${carrinho.length} ${carrinho.length === 1 ? 'item' : 'itens'}`;
  document.getElementById('cartTotal').innerText = `Ver Carrinho • R$ ${total.toFixed(2).replace('.', ',')}`;
}

function abrirCarrinho() {
  const box = document.getElementById('cartItems');
  box.innerHTML = carrinho.map((item, idx) => `
    <div class="cart-row">
      <div>
        <strong>${item.name}</strong><br>
        <small style="color:#a8a29e">Ponto: ${item.ponto} • R$ ${item.price.toFixed(2).replace('.', ',')}</small>
      </div>
      <button class="del-btn" onclick="removerItem(${idx})">🗑️</button>
    </div>
  `).join('');
  const total = carrinho.reduce((s, i) => s + i.price, 0);
  document.getElementById('modalTotal').innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
  document.getElementById('cartModal').classList.add('active');
}

document.getElementById('cartBar').onclick = abrirCarrinho;
document.getElementById('btnCloseCart').onclick = () => {
  document.getElementById('cartModal').classList.remove('active');
};

function removerItem(idx) {
  carrinho.splice(idx, 1);
  atualizarCarrinho();
  if (carrinho.length === 0) document.getElementById('cartModal').classList.remove('active');
  else abrirCarrinho();
}


document.getElementById('btnWpp').onclick = function () {

    const agora = new Date();
    const hora = agora.getHours();

    if (hora < 17 || hora >= 23) {
        alert("🍖 A BRAZA BOA está fechada!\n\nNosso atendimento é todos os dias, das 17h às 23h.\nVolte durante nosso horário de funcionamento!");
        return;
    }
  
    if (carrinho.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
    }

    const total = carrinho.reduce((soma, item) => {
        return soma + item.price * item.qtd;
    }, 0);

    const pedido = {
        itens: carrinho,
        total: total
    };

    sessionStorage.setItem("pedidoBrazaBoa", JSON.stringify(pedido));

    window.location.href = "entrega.html";
};

function atualizarStatusLoja() {
  const agora = new Date();
  const hora = agora.getHours();

  const aberto = hora >= 17 && hora < 23;

  document.getElementById("statusLoja").innerText =
    aberto
      ? "● Aberto • Fecha às 23h"
      : "● Fechado • Abre às 17h";
}

atualizarStatusLoja();
setInterval(atualizarStatusLoja, 60000);

montarCardapio();

