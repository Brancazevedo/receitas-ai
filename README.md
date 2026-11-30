# Receitas por AI - FE3

Aplicação web para descobrir receitas culinárias de várias partes do mundo.

## Integrantes

- Branca Azevedo

## API utilizada

- **TheMealDB** — https://www.themealdb.com/api.php
- Endpoints usados:
  - `search.php?s=<nome>` — busca por nome
  - `categories.php` — lista de categorias
  - `filter.php?c=<categoria>` — receitas de uma categoria
  - `lookup.php?i=<id>` — detalhes de uma receita
- Dados exibidos: nome, foto, categoria, país, ingredientes com medidas e modo de preparo.

## Funcionalidades

- Busca de receitas por nome
- Filtro por categoria (botões)
- Cartões com foto, nome, categoria e país
- Detalhes da receita (ingredientes, medidas, preparo)
- Filtro local nos resultados exibidos
- Favoritos (salvos no `localStorage`)
- Mensagens de "carregando", "nenhum resultado" e erro de conexão

## Estrutura

```
index.html   → estrutura semântica
style.css    → estilos e responsividade
script.js    → lógica, API e DOM
README.md
```

## Conteúdos aplicados

- **Objetos literais:** `CONFIG` (endereço e endpoints) e `estado` (receitas, categoria, favoritos)
- **Classe:** `Receita`, com o método `listarIngredientes()`
- **DOM:** `createElement`, `textContent`, `appendChild`, `removeChild`, `querySelector`
- **Eventos:** `submit`, `click`, `input`
- **Assíncrono:** `fetch()` com `async/await`, `response.ok` e `try/catch`

## Como executar

1. Baixe os arquivos na mesma pasta.
2. Abra `index.html` no navegador.
   - Opcional: use a extensão *Live Server* do VS Code.

## Requisitos

- Navegador moderno (Chrome, Edge, Firefox)
- Conexão com a internet (para acessar a API)
- Nenhuma instalação ou dependência
#
