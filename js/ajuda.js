// Kauê — Ajuda (desde a 1.12.0): "Por tarefa" (o mapa de tarefas) e "Tutorial completo", e o botão "Como fazer?" nas telas.
// O mapa de tarefas vem de portal-fonte/tarefas.json (gerado em js/tarefas.js), o mesmo da página Como usar do site.
import { TUTORIAL } from './tutorial.js';
import { GRUPOS, TAREFAS, NOME_DOWNLOAD } from './tarefas.js';
import { $, $$, esc } from './util.js';

const tela = () => document.getElementById('tela');
const REGRAS = TAREFAS.map(t => ({ t, telas: t.telas.map(r => new RegExp(r)) }));

export function tarefaDaTela(hash) {
  const achada = REGRAS.find(({ telas }) => telas.some(r => r.test(hash)));
  return achada ? achada.t : null;
}

const linksDownload = t => t.downloads.map(d => `<a class="botao" href="../downloads/${esc(d)}" download>${esc(NOME_DOWNLOAD[d] || d)}</a>`).join('');
// o vídeo curto da tarefa fica no site (precisa de internet): abre a página Como usar no ponto do vídeo
const linkVideo = t => t.video ? `<a class="botao" href="../como-usar.html#v-${esc(t.video.replace(/\.mp4$/, ''))}" target="_blank" rel="noopener">Ver o vídeo</a>` : '';

// ---------- a tela de Ajuda ----------
export function telaAjuda() {
  const ir = sessionStorage.getItem('kaue-ir');
  if (ir) sessionStorage.removeItem('kaue-ir');
  const cartao = t => `<details class="cartao tarefa" id="tarefa-${esc(t.id)}">
      <summary><b>${esc(t.titulo)}</b><span class="meta">${esc(t.resumo)}</span></summary>
      <ol class="tarefa-passos">${t.passos.map(p => `<li>${p}</li>`).join('')}</ol>
      <div class="acoes"><a class="botao principal" href="${esc(t.app.rota)}">${esc(t.app.rotulo)}</a>
        <button type="button" class="botao" data-tutorial="${esc(t.tutorial)}">Passo a passo com fotos</button>${linkVideo(t)}${linksDownload(t)}</div>
    </details>`;
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Ajuda</h1></div><div class="acoes-cabeca"><a class="botao" href="#/opiniao">Dar opinião</a><a class="botao" href="../como-usar.html">Abrir no site</a></div></section>
    <div class="abas-ajuda" role="tablist">
      <button type="button" role="tab" id="aba-tarefas" aria-controls="painel-tarefas">Por tarefa</button>
      <button type="button" role="tab" id="aba-tutorial" aria-controls="painel-tutorial">Tutorial completo</button>
    </div>
    <div id="painel-tarefas" role="tabpanel" aria-labelledby="aba-tarefas">
      <p class="meta">O que você quer fazer? Toque na tarefa para ver o caminho. Nas telas, o botão <b>Como fazer?</b> mostra o passo a passo da tarefa daquela tela.</p>
      ${GRUPOS.map(g => `<h2 class="grupo-tarefas">${esc(g.titulo)}</h2>${TAREFAS.filter(t => t.grupo === g.id).map(cartao).join('')}`).join('')}
    </div>
    <div id="painel-tutorial" role="tabpanel" aria-labelledby="aba-tutorial">
      <article class="tutorial no-app">${TUTORIAL.replaceAll('{{IMG}}', '../img/tutorial')}</article>
    </div>`;
  const mostrar = qual => {
    const tut = qual === 'tutorial';
    $('#painel-tarefas').hidden = tut; $('#painel-tutorial').hidden = !tut;
    $('#aba-tarefas').setAttribute('aria-selected', String(!tut)); $('#aba-tutorial').setAttribute('aria-selected', String(tut));
  };
  const irPara = id => {
    mostrar('tutorial');
    const alvo = document.getElementById(id);
    if (alvo) setTimeout(() => alvo.scrollIntoView(), 50);
  };
  $('#aba-tarefas').addEventListener('click', () => { mostrar('tarefas'); window.scrollTo(0, 0); });
  $('#aba-tutorial').addEventListener('click', () => { mostrar('tutorial'); window.scrollTo(0, 0); });
  $$('[data-tutorial]').forEach(b => b.addEventListener('click', () => irPara(b.dataset.tutorial)));
  $$('.tutorial a[href^="#t-"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const alvo = document.getElementById(a.getAttribute('href').slice(1)); if (alvo) alvo.scrollIntoView({ behavior: 'smooth' }); }));
  if (ir && ir.startsWith('tarefa-')) {
    mostrar('tarefas');
    const d = document.getElementById(ir);
    if (d) { d.open = true; setTimeout(() => d.scrollIntoView(), 50); }
  } else if (ir) irPara(ir);
  else mostrar('tarefas');
}

// ---------- o botão "Como fazer?" no alto das telas ----------
export function botaoComoFazer(hash) {
  if (document.body.classList.contains('modo-impressao') || document.body.classList.contains('modo-slides')) return;
  const t = tarefaDaTela(hash);
  const cab = tela().querySelector('.cabeca');
  if (!t || !cab || cab.querySelector('.como-fazer')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'botao sutil pequeno como-fazer nao-imprimir';
  b.textContent = 'Como fazer?';
  b.setAttribute('aria-haspopup', 'dialog');
  b.addEventListener('click', () => abrirComoFazer(t));
  // junta o botão às ações que a tela já tem no alto (à direita), para não ficar solto no meio
  let lugar = cab.querySelector(':scope > .acoes-cabeca');
  if (!lugar) {
    const outros = [...cab.children].slice(1);
    lugar = document.createElement('div');
    lugar.className = 'acoes-cabeca';
    outros.forEach(el => lugar.appendChild(el));
    cab.appendChild(lugar);
  }
  lugar.appendChild(b);
}

export function abrirComoFazer(t) {
  document.querySelector('.como-fazer-fundo')?.remove();
  const fundo = document.createElement('div');
  fundo.className = 'como-fazer-fundo nao-imprimir';
  fundo.innerHTML = `<div class="caixa" role="dialog" aria-modal="true" aria-labelledby="cf-titulo">
    <p class="sobre">Como fazer?</p><h2 id="cf-titulo">${esc(t.titulo)}</h2>
    <ol class="tarefa-passos">${t.passos.map(p => `<li>${p}</li>`).join('')}</ol>
    ${t.downloads.length || t.video ? `<div class="acoes">${linkVideo(t)}${linksDownload(t)}</div>` : ''}
    <div class="acoes"><a class="botao" href="#/instrucoes" data-ir-ajuda="${esc(t.tutorial)}">Passo a passo com fotos</a>
      <a class="botao sutil" href="#/instrucoes" data-ir-ajuda="tarefa-${esc(t.id)}">Outras tarefas</a>
      <button type="button" class="botao principal" data-fechar>Entendi</button></div></div>`;
  document.body.appendChild(fundo);
  const fechar = () => { fundo.remove(); document.removeEventListener('keydown', tecla); window.removeEventListener('hashchange', fechar); };
  const tecla = e => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', tecla);
  window.addEventListener('hashchange', fechar);
  fundo.addEventListener('click', e => { if (e.target === fundo) fechar(); });
  fundo.querySelector('[data-fechar]').addEventListener('click', fechar);
  fundo.querySelectorAll('[data-ir-ajuda]').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('kaue-ir', a.dataset.irAjuda)));
  fundo.querySelector('[data-fechar]').focus();
}
