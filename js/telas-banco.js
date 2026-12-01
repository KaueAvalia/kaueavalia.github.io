// Kauê — Apoio visual: a tela do banco de imagens e a janela para escolher uma figura no formulário
import { $, $$, esc, aviso } from './util.js';
import { CATALOGO, CATEGORIAS, NOMES_PERSONAGENS, EXPRESSOES, pictogramaSVG, personagemSVG, cenaSVG, lerFala, normBanco, nomeCurto } from './banco-imagens.js';

const marcaDe = palavra => `[PICTOGRAMA: ${palavra}]`;
const falaDe = (nome, expr, tipo = 'fala') => `${tipo}: ${nomeCurto(nome)} ${expr} | `;
const EXEMPLO_CENA = ['fala: Davi feliz | Eu tinha 5 lápis. Dei 2 para a Cléo.', 'pensa: Cléo pensando | Quantos lápis ficaram com o Davi?'];

function filtrar(busca, cat) {
  const k = normBanco(busca);
  return CATALOGO.filter(it => (!cat || it.cat === cat)
    && (!k || [it.palavra, ...it.sin].some(t => normBanco(t).includes(k))));
}
const cartaoFigura = it => `<button type="button" class="fig-banco" data-palavra="${esc(it.palavra)}" title="${esc(it.palavra)}">${pictogramaSVG(it.palavra)}<span>${esc(it.palavra)}</span></button>`;
const cartaoPersonagem = nome => `<button type="button" class="fig-banco pers-banco" data-nome="${esc(nome)}">${personagemSVG(nome, 'feliz')}<span>${esc(nome)}</span></button>`;

function gradeFiguras(busca, cat) {
  const itens = filtrar(busca, cat);
  if (!itens.length) return `<p class="ajuda">Nenhuma figura com "${esc(busca)}". Tente outra palavra, no singular. A palavra que não estiver no banco sai na folha como um quadro para colar a figura.</p>`;
  if (cat || busca) return `<div class="grade-banco">${itens.map(cartaoFigura).join('')}</div>`;
  return CATEGORIAS.map(([c, nome]) => `<h3 class="cat-banco">${esc(nome)}</h3><div class="grade-banco">${CATALOGO.filter(it => it.cat === c).map(cartaoFigura).join('')}</div>`).join('');
}
const chipsCategorias = () => `<div class="chips-banco" role="group" aria-label="Categorias"><button type="button" class="chip ativo" data-cat="">Todas</button>${CATEGORIAS.map(([c, nome]) => `<button type="button" class="chip" data-cat="${c}">${esc(nome)}</button>`).join('')}</div>`;

// liga a busca e as categorias de uma área do banco
function ligarBusca(raiz, aoMudar) {
  let cat = '';
  const campo = $('.busca-banco', raiz);
  const atualizar = () => aoMudar(campo.value, cat);
  campo.addEventListener('input', atualizar);
  $$('.chip', raiz).forEach(b => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    $$('.chip', raiz).forEach(x => x.classList.toggle('ativo', x === b));
    atualizar();
  }));
}

async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); aviso('Marcação copiada. Cole no texto da prova ou da aula.'); }
  catch (e) { window.prompt('Copie a marcação:', texto); }
}

function abrirJanela(html) {
  const d = document.createElement('dialog');
  d.className = 'janela-banco';
  d.innerHTML = html;
  document.body.appendChild(d);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  d.showModal();
  return d;
}

// detalhe de uma figura: o desenho grande, a marcação e as outras palavras que acham a figura
function detalheFigura(palavra) {
  const it = CATALOGO.find(x => x.palavra === palavra);
  const d = abrirJanela(`<div class="janela-miolo"><div class="fig-grande">${pictogramaSVG(palavra)}</div>
    <h2>${esc(palavra)}</h2>
    ${it && it.sin.length ? `<p class="ajuda">Também acha por: ${it.sin.map(esc).join(', ')}.</p>` : ''}
    <p>Escreva no texto da prova ou da aula:</p><p><code class="marca-banco">${esc(marcaDe(palavra))}</code></p>
    <div class="acoes"><button class="botao principal" data-copiar>Copiar a marcação</button><button class="botao" data-fechar>Fechar</button></div></div>`);
  $('[data-copiar]', d).addEventListener('click', () => { copiar(marcaDe(palavra)); d.close(); });
  $('[data-fechar]', d).addEventListener('click', () => d.close());
}

function detalhePersonagem(nome, aoEscolher) {
  const d = abrirJanela(`<div class="janela-miolo"><h2>${esc(nome)}</h2>
    <p class="ajuda">Escolha a expressão. ${aoEscolher ? 'A linha da fala entra no texto; depois é só escrever o que o personagem diz.' : 'Toque para copiar a linha da fala.'}</p>
    <div class="grade-expr">${EXPRESSOES.map(x => `<button type="button" class="fig-banco" data-expr="${x}">${personagemSVG(nome, x)}<span>${x}</span></button>`).join('')}</div>
    <div class="chaves-fala"><label class="chave inline"><input type="radio" name="tipoFala" value="fala" checked><span>Balão de fala</span></label>
      <label class="chave inline"><input type="radio" name="tipoFala" value="pensa"><span>Balão de pensamento</span></label></div>
    <div class="acoes"><button class="botao" data-fechar>Fechar</button></div></div>`);
  $$('[data-expr]', d).forEach(b => b.addEventListener('click', () => {
    const tipo = $('input[name="tipoFala"]:checked', d).value;
    const linha = falaDe(nome, b.dataset.expr, tipo);
    d.close();
    if (aoEscolher) aoEscolher(linha); else copiar(linha);
  }));
  $('[data-fechar]', d).addEventListener('click', () => d.close());
}

// ---------- tela: Mais › Banco de imagens ----------
export async function telaBanco() {
  const exemplo = EXEMPLO_CENA.map(lerFala);
  document.getElementById('tela').innerHTML = `
    <section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Banco de imagens</h1>
      <p class="meta">Apoio visual: figuras e personagens para provas e aulas.</p></div></section>
    <div class="cartao"><p>As <b>${CATALOGO.length} figuras</b> do Apoio visual e os <b>${NOMES_PERSONAGENS.length} personagens</b> das cenas de quadrinho, desenhados para o Kauê. Funcionam sem internet e servem para provas e aulas, sobretudo nas versões adaptadas.</p>
      <p class="ajuda">Para usar, escreva a marcação no texto: <code>[PICTOGRAMA: maçã]</code>. A figura sai com a palavra embaixo. Toque numa figura para copiar a marcação dela. No formulário, use <b>+ Figura do banco</b>.</p></div>
    <div class="cartao" id="areaFiguras"><h2>Figuras</h2>
      <input type="search" class="campo-form busca-banco" placeholder="Procurar (ex.: ler, maçã, recreio)" aria-label="Procurar figura">
      ${chipsCategorias()}<div id="gradeFiguras">${gradeFiguras('', '')}</div></div>
    <div class="cartao"><h2>Personagens</h2>
      <p class="ajuda">Para uma cena de quadrinho, escreva uma linha por fala: <code>fala: Davi feliz | o que ele diz</code> ou <code>pensa: Cléo pensando | o que ela pensa</code>. Linhas seguidas viram uma cena só, com até dois personagens por faixa. Toque num personagem para escolher a expressão.</p>
      <div class="grade-banco grade-pers">${NOMES_PERSONAGENS.map(cartaoPersonagem).join('')}</div>
      <p class="ajuda">Expressões: ${EXPRESSOES.join(', ')}.</p></div>
    <div class="cartao"><h2>Exemplo de cena</h2>
      <pre class="codigo-banco">${EXEMPLO_CENA.map(esc).join('\n')}</pre>
      <div class="cena-previa">${cenaSVG(exemplo)}</div>
      <p class="ajuda">Na impressão, a chave <b>Figuras em preto e branco, para fotocópia</b> clareia as cores, para a cópia não escurecer os rostos.</p></div>`;
  const area = $('#areaFiguras');
  const ligarCartoes = () => $$('#gradeFiguras .fig-banco').forEach(b => b.addEventListener('click', () => detalheFigura(b.dataset.palavra)));
  ligarBusca(area, (busca, cat) => { $('#gradeFiguras').innerHTML = gradeFiguras(busca, cat); ligarCartoes(); });
  ligarCartoes();
  $$('.pers-banco').forEach(b => b.addEventListener('click', () => detalhePersonagem(b.dataset.nome)));
}

// ---------- janela para escolher uma figura (formulário) ----------
// devolve a marcação "[PICTOGRAMA: …]" ou a linha "fala: … | " escolhida, ou null
export function escolherFigura() {
  return new Promise(ok => {
    let resposta = null;
    const d = abrirJanela(`<div class="janela-miolo janela-escolher"><h2>Figura do banco</h2>
      <input type="search" class="campo-form busca-banco" placeholder="Procurar (ex.: ler, maçã, recreio)" aria-label="Procurar figura">
      ${chipsCategorias()}<div class="lista-escolher" id="escolherFiguras">${gradeFiguras('', '')}</div>
      <h3 class="cat-banco">Personagens, para uma cena de quadrinho</h3>
      <div class="grade-banco grade-pers">${NOMES_PERSONAGENS.map(cartaoPersonagem).join('')}</div>
      <div class="acoes"><button class="botao" data-fechar>Cancelar</button></div></div>`);
    d.addEventListener('close', () => ok(resposta));
    const ligar = () => $$('#escolherFiguras .fig-banco', d).forEach(b => b.addEventListener('click', () => { resposta = marcaDe(b.dataset.palavra); d.close(); }));
    ligarBusca(d, (busca, cat) => { $('#escolherFiguras', d).innerHTML = gradeFiguras(busca, cat); ligar(); });
    ligar();
    $$('.pers-banco', d).forEach(b => b.addEventListener('click', () => detalhePersonagem(b.dataset.nome, linha => { resposta = linha; d.close(); })));
    $('[data-fechar]', d).addEventListener('click', () => d.close());
  });
}
