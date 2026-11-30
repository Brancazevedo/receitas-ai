"use strict";

/* ==========================================================
   OBJETOS LITERAIS
   ========================================================== */

// Configuração da aplicação (endereço base e endpoints da API)
const CONFIG = {
  baseUrl: "https://www.themealdb.com/api/json/v1/1/",
  endpoints: {
    buscar: "search.php?s=",
    categorias: "categories.php",
    filtrarCategoria: "filter.php?c=",
    detalhes: "lookup.php?i=",
  },
  chaveFavoritos: "receitas-favoritas",
};

// Estado atual da aplicação
const estado = {
  receitas: [],
  categoriaAtual: null,
  favoritos: [],
};

/* ==========================================================
   CLASSE Receita
   ========================================================== */

class Receita {
  /**
   * @param {object} dados - objeto bruto vindo da API
   * @param {string} [categoriaPadrao] - usada quando a API não envia a categoria
   */
  constructor(dados, categoriaPadrao = "") {
    this.id = dados.idMeal;
    this.nome = dados.strMeal;
    this.foto = dados.strMealThumb;
    this.categoria = dados.strCategory || categoriaPadrao;
    this.pais = dados.strArea || "";
    this.instrucoes = dados.strInstructions || "";
    this.dadosBrutos = dados;
  }

  // Retorna lista "medida ingrediente" (a API usa strIngredient1..20)
  listarIngredientes() {
    const lista = [];
    for (let i = 1; i <= 20; i++) {
      const ingrediente = (this.dadosBrutos[`strIngredient${i}`] || "").trim();
      const medida = (this.dadosBrutos[`strMeasure${i}`] || "").trim();
      if (ingrediente) {
        lista.push(medida ? `${medida} ${ingrediente}` : ingrediente);
      }
    }
    return lista;
  }

  possuiDetalhes() {
    return Boolean(this.instrucoes);
  }
}

/* ==========================================================
   SELEÇÃO DE ELEMENTOS DO DOM
   ========================================================== */

const formBusca = document.querySelector("#form-busca");
const campoBusca = document.querySelector("#campo-busca");
const campoFiltro = document.querySelector("#campo-filtro");
const areaCategorias = document.querySelector("#categorias");
const areaResultados = document.querySelector("#resultados");
const areaMensagem = document.querySelector("#mensagem");
const janelaDetalhes = document.querySelector("#detalhes");
const conteudoDetalhes = document.querySelector("#detalhes-conteudo");
const botaoFechar = document.querySelector("#fechar-detalhes");

/* ==========================================================
   FUNÇÕES AUXILIARES
   ========================================================== */

function mostrarMensagem(texto, tipo = "") {
  areaMensagem.textContent = texto;
  areaMensagem.className = `mensagem ${tipo}`.trim();
}

function limparElemento(elemento) {
  while (elemento.firstChild) {
    elemento.removeChild(elemento.firstChild);
  }
}

function criarElemento(tag, texto = "", classe = "") {
  const el = document.createElement(tag);
  if (texto) el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

/* ==========================================================
   COMUNICAÇÃO COM A API (fetch + async/await)
   ========================================================== */

async function requisitar(endpoint) {
  const resposta = await fetch(CONFIG.baseUrl + endpoint);
  if (!resposta.ok) {
    throw new Error(`Falha na requisição (status ${resposta.status}).`);
  }
  return resposta.json();
}

async function carregarCategorias() {
  try {
    const dados = await requisitar(CONFIG.endpoints.categorias);
    renderizarCategorias(dados.categories || []);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível carregar as categorias. Verifique sua conexão.", "erro");
  }
}

async function buscarPorNome(nome) {
  mostrarMensagem("Carregando receitas...", "carregando");
  limparElemento(areaResultados);
  try {
    const dados = await requisitar(CONFIG.endpoints.buscar + encodeURIComponent(nome));
    estado.categoriaAtual = null;
    atualizarBotaoAtivo();
    estado.receitas = (dados.meals || []).map((item) => new Receita(item));
    exibirResultados(`Resultados para "${nome}"`);
  } catch (erro) {
    console.error(erro);
    estado.receitas = [];
    mostrarMensagem("Erro de conexão ao buscar receitas. Tente novamente.", "erro");
  }
}

async function buscarPorCategoria(categoria) {
  mostrarMensagem("Carregando receitas...", "carregando");
  limparElemento(areaResultados);
  try {
    const dados = await requisitar(
      CONFIG.endpoints.filtrarCategoria + encodeURIComponent(categoria)
    );
    estado.categoriaAtual = categoria;
    atualizarBotaoAtivo();
    estado.receitas = (dados.meals || []).map((item) => new Receita(item, categoria));
    exibirResultados(`Categoria: ${categoria}`);
  } catch (erro) {
    console.error(erro);
    estado.receitas = [];
    mostrarMensagem("Erro de conexão ao carregar a categoria. Tente novamente.", "erro");
  }
}

async function abrirDetalhes(id) {
  mostrarMensagem("Carregando detalhes...", "carregando");
  try {
    const dados = await requisitar(CONFIG.endpoints.detalhes + encodeURIComponent(id));
    if (!dados.meals) {
      mostrarMensagem("Receita não encontrada.", "erro");
      return;
    }
    const receita = new Receita(dados.meals[0]);
    renderizarDetalhes(receita);
    mostrarMensagem("");
    janelaDetalhes.showModal();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível carregar os detalhes da receita.", "erro");
  }
}

/* ==========================================================
   RENDERIZAÇÃO (DOM dinâmico)
   ========================================================== */

function renderizarCategorias(categorias) {
  limparElemento(areaCategorias);
  categorias.forEach((cat) => {
    const botao = criarElemento("button", cat.strCategory, "btn-categoria");
    botao.type = "button";
    botao.dataset.categoria = cat.strCategory;
    areaCategorias.appendChild(botao);
  });
}

function atualizarBotaoAtivo() {
  areaCategorias.querySelectorAll(".btn-categoria").forEach((botao) => {
    botao.classList.toggle("ativa", botao.dataset.categoria === estado.categoriaAtual);
  });
}

function ehFavorita(id) {
  return estado.favoritos.includes(id);
}

function criarCartao(receita) {
  const card = criarElemento("article", "", "card");
  card.dataset.id = receita.id;
  if (ehFavorita(receita.id)) card.classList.add("favorita");

  const img = document.createElement("img");
  img.src = receita.foto;
  img.alt = `Foto do prato ${receita.nome}`;
  img.loading = "lazy";

  const corpo = criarElemento("div", "", "card-corpo");
  corpo.appendChild(criarElemento("h3", receita.nome));

  const meta = [receita.categoria, receita.pais].filter(Boolean).join(" · ");
  if (meta) corpo.appendChild(criarElemento("p", meta, "card-meta"));

  const acoes = criarElemento("div", "", "card-acoes");

  const btnDetalhes = criarElemento("button", "Ver receita", "btn-detalhes");
  btnDetalhes.type = "button";

  const btnFav = criarElemento("button", ehFavorita(receita.id) ? "★" : "☆", "btn-favorito");
  btnFav.type = "button";
  btnFav.setAttribute("aria-pressed", String(ehFavorita(receita.id)));
  btnFav.setAttribute("aria-label", `Favoritar ${receita.nome}`);

  acoes.append(btnDetalhes, btnFav);
  corpo.appendChild(acoes);
  card.append(img, corpo);
  return card;
}

function renderizarCartoes(lista) {
  limparElemento(areaResultados);
  lista.forEach((receita) => areaResultados.appendChild(criarCartao(receita)));
}

function exibirResultados(titulo) {
  campoFiltro.value = "";
  if (estado.receitas.length === 0) {
    mostrarMensagem("Nenhum resultado encontrado.");
    limparElemento(areaResultados);
    return;
  }
  mostrarMensagem(`${titulo} — ${estado.receitas.length} receita(s)`);
  renderizarCartoes(estado.receitas);
}

function renderizarDetalhes(receita) {
  limparElemento(conteudoDetalhes);

  const titulo = criarElemento("h2", receita.nome);
  titulo.id = "detalhes-titulo";

  const meta = [receita.categoria, receita.pais].filter(Boolean).join(" · ");
  const img = document.createElement("img");
  img.src = receita.foto;
  img.alt = `Foto do prato ${receita.nome}`;

  const listaIng = document.createElement("ul");
  receita.listarIngredientes().forEach((item) => {
    listaIng.appendChild(criarElemento("li", item));
  });

  conteudoDetalhes.append(
    titulo,
    criarElemento("p", meta, "card-meta"),
    img,
    criarElemento("h3", "Ingredientes"),
    listaIng,
    criarElemento("h3", "Modo de preparo"),
    criarElemento("p", receita.instrucoes)
  );
}

/* ==========================================================
   FAVORITOS (localStorage)
   ========================================================== */

function carregarFavoritos() {
  try {
    estado.favoritos = JSON.parse(localStorage.getItem(CONFIG.chaveFavoritos)) || [];
  } catch (erro) {
    estado.favoritos = [];
  }
}

function salvarFavoritos() {
  try {
    localStorage.setItem(CONFIG.chaveFavoritos, JSON.stringify(estado.favoritos));
  } catch (erro) {
    console.error("Não foi possível salvar os favoritos.", erro);
  }
}

function alternarFavorito(id, card, botao) {
  const indice = estado.favoritos.indexOf(id);
  if (indice >= 0) {
    estado.favoritos.splice(indice, 1);
  } else {
    estado.favoritos.push(id);
  }
  salvarFavoritos();

  const favorita = ehFavorita(id);
  card.classList.toggle("favorita", favorita);
  botao.textContent = favorita ? "★" : "☆";
  botao.setAttribute("aria-pressed", String(favorita));
}

/* ==========================================================
   EVENTOS
   ========================================================== */

// Busca por nome
formBusca.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const termo = campoBusca.value.trim();
  if (termo) buscarPorNome(termo);
});

// Filtro local (já exibidos)
campoFiltro.addEventListener("input", () => {
  const termo = campoFiltro.value.trim().toLowerCase();
  const filtradas = estado.receitas.filter((r) => r.nome.toLowerCase().includes(termo));
  renderizarCartoes(filtradas);
  if (estado.receitas.length > 0 && filtradas.length === 0) {
    mostrarMensagem("Nenhuma receita corresponde ao filtro.");
  } else if (estado.receitas.length > 0) {
    mostrarMensagem(`${filtradas.length} receita(s) exibida(s)`);
  }
});

// Clique nas categorias (delegação)
areaCategorias.addEventListener("click", (evento) => {
  const botao = evento.target.closest(".btn-categoria");
  if (botao) buscarPorCategoria(botao.dataset.categoria);
});

// Clique nos cartões: detalhes e favoritar (delegação)
areaResultados.addEventListener("click", (evento) => {
  const card = evento.target.closest(".card");
  if (!card) return;

  const botaoFav = evento.target.closest(".btn-favorito");
  if (botaoFav) {
    alternarFavorito(card.dataset.id, card, botaoFav);
    return;
  }
  if (evento.target.closest(".btn-detalhes") || evento.target.tagName === "IMG") {
    abrirDetalhes(card.dataset.id);
  }
});

// Fechar modal
botaoFechar.addEventListener("click", () => janelaDetalhes.close());
janelaDetalhes.addEventListener("click", (evento) => {
  if (evento.target === janelaDetalhes) janelaDetalhes.close();
});

/* ==========================================================
   INICIALIZAÇÃO
   ========================================================== */

function iniciar() {
  carregarFavoritos();
  carregarCategorias();
  buscarPorNome("Chicken"); // resultados iniciais
}

iniciar();
