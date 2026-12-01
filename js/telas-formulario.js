// Kauê — formulários de prova e de aula: montar sem IA (e sem internet) ou editar o que veio da IA.
// O formulário mexe num modelo; ao salvar, o Kauê escreve o Formato Kauê e segue pelo mesmo caminho do texto colado.
import * as db from './db.js';
import { lerFormatoKaue } from './formato-kaue.js';
import { lerAula, APOIOS, LIMITE_DIARIO, textoDoDiario } from './formato-aula.js';
import {
  modeloDaProva, textoDaProva, provaVazia, questaoVazia, modeloDaAula, textoDaAula, aulaVazia, atividadeVazia, apostilaVazia,
  blocoVazio, slideVazio, diarioVazio, numBR, lerNumeroBR, MAX_ALTERNATIVAS,
} from './escrever-kaue.js';
import { salvarProva } from './provas-dados.js';
import { lerDocumento } from './ler-documento.js';
import { provaDoDocumento, aulaDoDocumento } from './importar-modelo.js';
import { guardarAula } from './telas-aulas.js';
import { chaveImagem } from './render-prova.js';
import { $, $$, esc, aviso, uid, medirImagem, prepararImagem } from './util.js';
import { dataHora } from './aparelho.js';

const tela = () => document.getElementById('tela');
const LETRAS = 'abcde';
const NOMES = { multipla: 'Múltipla escolha', vf: 'Verdadeiro ou falso', associe: 'Associar colunas', complete: 'Completar lacunas',
  discursiva: 'Discursiva (resposta escrita)', pratica: 'Prática ou criativa' };
const clonar = o => JSON.parse(JSON.stringify(o));
const idDe = p => 'f-' + String(p).replace(/[^\w]/g, '-');
const curto = (s, n = 70) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

// ---------- caminho dentro do modelo: "grupos.0.questoes.2.enunciado" ----------
const pegar = (obj, p) => (p ? p.split('.').reduce((o, k) => (o == null ? o : o[k]), obj) : obj);
function por(obj, p, v) { const ks = p.split('.'); const ult = ks.pop(); pegar(obj, ks.join('.'))[ult] = v; }

// ---------- peças do formulário ----------
const rot = (p, rotulo, ajuda) => `<label class="rotulo" for="${idDe(p)}">${rotulo}</label>${ajuda ? `<p class="ajuda">${ajuda}</p>` : ''}`;
const campoTexto = (p, rotulo, valor, o = {}) => `<div class="fc ${o.cls || ''}">${rotulo ? rot(p, rotulo, o.ajuda) : ''}
  <input class="campo-form" id="${idDe(p)}" data-c="${p}" value="${esc(valor ?? '')}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} ${o.extra || ''}></div>`;
const campoNum = (p, rotulo, valor, o = {}) => `<div class="fc ${o.cls || 'curto'}">${rotulo ? rot(p, rotulo, o.ajuda) : ''}
  <input class="campo-form curto" id="${idDe(p)}" data-c="${p}" data-t="${o.inteiro ? 'int' : 'num'}" inputmode="${o.inteiro ? 'numeric' : 'decimal'}" value="${esc(o.inteiro ? (valor ?? '') : numBR(valor))}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}></div>`;
const campoArea = (p, rotulo, valor, o = {}) => `<div class="fc">${rotulo ? rot(p, rotulo, o.ajuda) : ''}
  <textarea class="campo-form area" id="${idDe(p)}" data-c="${p}" rows="${o.linhas || 3}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''}>${esc(valor ?? '')}</textarea></div>`;
const campoLinhas = (p, rotulo, lista, o = {}) => `<div class="fc">${rotulo ? rot(p, rotulo, o.ajuda || 'Um por linha.') : ''}
  <textarea class="campo-form area" id="${idDe(p)}" data-c="${p}" data-t="linhas" rows="${o.linhas || 3}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}>${esc((lista || []).join('\n'))}</textarea></div>`;
const campoSelect = (p, rotulo, valor, opcoes, o = {}) => `<div class="fc ${o.cls || ''}">${rotulo ? rot(p, rotulo, o.ajuda) : ''}
  <select class="campo-form" id="${idDe(p)}" data-c="${p}" ${o.redesenhar ? 'data-redesenhar' : ''}>${opcoes.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(valor ?? '') ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
const caixa = (p, rotulo, valor, o = {}) => `<label class="chave inline"><input type="checkbox" data-c="${p}" data-t="bool" ${valor ? 'checked' : ''} ${o.redesenhar ? 'data-redesenhar' : ''}><span>${rotulo}</span></label>`;
const botao = (acao, p, texto, o = {}) => `<button type="button" class="botao ${o.cls || 'pequeno'}" data-acao="${acao}" data-p="${p}" ${o.i != null ? `data-i="${o.i}"` : ''} ${o.extra || ''} ${o.titulo ? `title="${esc(o.titulo)}" aria-label="${esc(o.titulo)}"` : ''}>${texto}</button>`;
const tirar = (p, i, rotulo) => botao('tirar', p, '✕', { i, cls: 'pequeno sutil tirar', titulo: rotulo || 'Tirar' });
const VAZIO = '<span class="seta-vazia" aria-hidden="true"></span>';
const mover = (p, i, total, o = {}) => `${i > 0 || o.antes ? botao('subir', p, '↑', { i, cls: 'pequeno sutil', titulo: 'Subir' }) : VAZIO}${i < total - 1 || o.depois ? botao('descer', p, '↓', { i, cls: 'pequeno sutil', titulo: 'Descer' }) : VAZIO}`;
// <details> que lembra se estava aberto
const sanfona = (obj, p, resumo, corpo, o = {}) => `<details class="sanfona ${o.cls || ''}" data-abre="${p}" ${obj._aberta ?? o.aberta ? 'open' : ''} id="${idDe(p)}-s">
  <summary>${resumo}</summary><div class="sanfona-corpo">${corpo}</div></details>`;

function imagens(p, lista) {
  const mini = im => { const u = estado && estado.miniaturas && estado.miniaturas.get(chaveImagem(im)); return u ? `<img class="mini-img" src="${u}" alt="">` : ''; };
  return `<div class="fc imagens-form"><span class="rotulo">Imagens</span>
    ${(lista || []).map((im, k) => `<div class="linha-form">${mini(im)}${im.arquivo && im.arquivo !== '[inserir]' && !mini(im) ? `<span class="arquivo-img" title="Arquivo">${esc(im.arquivo)}</span>` : ''}
      <input class="campo-form" data-c="${p}.${k}.legenda" value="${esc(im.legenda)}" placeholder="Descrição da imagem (ex.: Abaporu, de Tarsila do Amaral)" aria-label="Descrição da imagem ${k + 1}">${tirar(p, k, 'Tirar a imagem')}</div>`).join('')}
    ${botao('imagem', p, '+ Imagem')} ${botao('figura', p, '+ Figura do banco', { titulo: 'Pôr no texto uma figura do banco de imagens ou a fala de um personagem' })}
    ${(lista || []).some(im => !mini(im)) ? '<p class="ajuda">Você anexa a foto depois de salvar, na tela da prova ou da aula. Até lá, sai um quadro com a descrição.</p>' : ''}</div>`;
}

// ---------- uma questão (de prova) ou atividade (de apostila) ----------
function pendencias(q) {
  const f = [];
  if (!String(q.enunciado || '').trim()) f.push('falta o enunciado');
  if (q.tipo === 'multipla') {
    if (q.alternativas.filter(a => a.texto.trim()).length < 2) f.push('precisa de 2 alternativas');
    if (q.alternativas.filter(a => a.certa).length !== 1) f.push('marque a certa');
  }
  if (q.tipo === 'vf' && q.itensVF.filter(v => v.texto.trim()).length < 2) f.push('precisa de 2 afirmativas');
  if (q.tipo === 'associe' && (q.colunaA.length < 2 || q.colunaB.length < 2 || q.colunaB.some(b => b.par == null))) f.push('complete as colunas');
  if (q.tipo === 'complete' && !/\[\[.+?\]\]/.test(q.enunciado || '')) f.push('marque as lacunas');
  return f;
}
function resumoQuestao(q, n, o) {
  const f = pendencias(q);
  return `<span class="q-num">${n}</span><span class="q-res"><b>${esc(NOMES[q.tipo] || q.tipo)}</b>${q.valor != null ? ` · ${numBR(q.valor)} pt` : ''}${q.revisar ? ' · <span class="alerta">revisar</span>' : ''}
    <span class="q-prev">${esc(curto(q.enunciado) || (o.atividade ? 'Atividade nova' : 'Questão nova'))}</span>${f.length ? `<span class="q-falta">${esc(f.join(' · '))}</span>` : ''}</span>`;
}

function corpoQuestao(q, p, o = {}) {
  const tipos = o.atividade ? ['discursiva', 'multipla', 'vf', 'associe', 'complete', 'pratica'] : ['multipla', 'vf', 'associe', 'complete', 'discursiva'];
  const partes = [];
  partes.push(`<div class="linha-campos">${campoSelect(p + '.tipo', 'Tipo', q.tipo, tipos.map(t => [t, NOMES[t]]), { redesenhar: true })}
    ${campoNum(p + '.valor', 'Valor', q.valor, { ph: o.adaptada ? 'o mesmo' : 'automático', ajuda: '' })}</div>`);
  partes.push(campoArea(p + '.enunciado', o.atividade ? 'Enunciado da atividade' : 'Enunciado', q.enunciado, { linhas: 3,
    ph: q.tipo === 'complete' ? 'Ex.: A Semana de Arte Moderna aconteceu em [[1922]], em [[São Paulo]].' : 'Escreva a pergunta ou o comando.' }));
  if (q.tipo === 'complete') {
    const lac = [...String(q.enunciado || '').matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1]);
    partes.push(`<div class="dica-form"><button type="button" class="botao pequeno" data-acao="lacuna" data-p="${p}.enunciado">Transformar o trecho selecionado em lacuna</button>
      <p class="ajuda">Selecione a palavra no enunciado e toque no botão, ou escreva entre colchetes duplos: <code>[[resposta]]</code>. Mais de uma resposta certa? Separe com barra: <code>[[cor/cores]]</code>.</p>
      <p class="meta" data-lacunas="${p}">${lac.length ? `Lacunas: ${lac.map((l, k) => `${k + 1}) ${esc(l)}`).join(' · ')}` : 'Nenhuma lacuna marcada ainda.'}</p></div>`);
  }
  if (q.tipo === 'multipla') {
    partes.push(`<div class="fc"><span class="rotulo">Alternativas</span><p class="ajuda">Marque a bolinha da alternativa certa.</p>
      ${q.alternativas.map((a, k) => `<div class="linha-form alt-form">
        <label class="alt-certa" title="Alternativa certa"><input type="radio" name="${idDe(p)}-certa" data-certa="${p}" data-i="${k}" ${a.certa ? 'checked' : ''}><span>${LETRAS[k]})</span></label>
        <input class="campo-form" data-c="${p}.alternativas.${k}.texto" value="${esc(a.texto)}" placeholder="Alternativa ${LETRAS[k]}" aria-label="Alternativa ${LETRAS[k]}">
        ${mover(p + '.alternativas', k, q.alternativas.length)}${tirar(p + '.alternativas', k, `Tirar a alternativa ${LETRAS[k]}`)}</div>`).join('')}
      ${q.alternativas.length < MAX_ALTERNATIVAS ? botao('alternativa', p, '+ Alternativa') : '<p class="ajuda">No máximo 5 alternativas (a até e).</p>'}</div>`);
  }
  if (q.tipo === 'vf') {
    partes.push(`<div class="fc"><span class="rotulo">Afirmativas</span><p class="ajuda">Escolha V ou F em cada uma: é o gabarito.</p>
      ${q.itensVF.map((v, k) => `<div class="linha-form">
        <select class="campo-form vf-sel" data-c="${p}.itensVF.${k}.resposta" aria-label="Resposta da afirmativa ${k + 1}"><option value="V" ${v.resposta !== 'F' ? 'selected' : ''}>V</option><option value="F" ${v.resposta === 'F' ? 'selected' : ''}>F</option></select>
        <input class="campo-form" data-c="${p}.itensVF.${k}.texto" value="${esc(v.texto)}" placeholder="Afirmativa ${k + 1}" aria-label="Afirmativa ${k + 1}">
        ${mover(p + '.itensVF', k, q.itensVF.length)}${tirar(p + '.itensVF', k, 'Tirar a afirmativa')}</div>`).join('')}
      ${botao('afirmativa', p, '+ Afirmativa')}</div>`);
  }
  if (q.tipo === 'associe') {
    partes.push(`<div class="colunas-form"><div class="fc"><span class="rotulo">Coluna da esquerda</span>
      ${q.colunaA.map((a, k) => `<div class="linha-form"><span class="letra-form">${LETRAS[k]})</span>
        <input class="campo-form" data-c="${p}.colunaA.${k}.texto" value="${esc(a.texto)}" placeholder="Item ${LETRAS[k]}" aria-label="Item ${LETRAS[k]} da coluna da esquerda">${tirar(p + '.colunaA', k, 'Tirar o item')}</div>`).join('')}
      ${q.colunaA.length < MAX_ALTERNATIVAS ? botao('colunaA', p, '+ Item') : ''}</div>
      <div class="fc"><span class="rotulo">Coluna da direita</span><p class="ajuda">Escolha a letra que combina com cada item: é o gabarito.</p>
      ${q.colunaB.map((b, k) => `<div class="linha-form">
        <select class="campo-form vf-sel" data-c="${p}.colunaB.${k}.par" data-t="int" aria-label="Letra certa do item ${k + 1}"><option value="">?</option>${q.colunaA.map((_, j) => `<option value="${j}" ${b.par === j ? 'selected' : ''}>${LETRAS[j]}</option>`).join('')}</select>
        <input class="campo-form" data-c="${p}.colunaB.${k}.texto" value="${esc(b.texto)}" placeholder="Item ${k + 1}" aria-label="Item ${k + 1} da coluna da direita">${tirar(p + '.colunaB', k, 'Tirar o item')}</div>`).join('')}
      ${botao('colunaB', p, '+ Item')}</div></div>`);
  }
  if (q.tipo === 'discursiva' || q.tipo === 'pratica') {
    partes.push(campoArea(p + '.resposta', q.tipo === 'pratica' ? 'O que se espera (para você corrigir)' : 'Resposta esperada', q.resposta, { linhas: 2, ajuda: 'Aparece só no gabarito e na correção, nunca na folha do aluno.' }));
    partes.push(campoNum(p + '.linhas', q.tipo === 'pratica' ? 'Espaço na folha (linhas)' : 'Linhas para responder', q.linhas, { inteiro: true }));
    if (q.tipo === 'discursiva' && !o.atividade) {
      partes.push(campoLinhas(p + '.aceitas', 'Também vale (opcional)', q.aceitas, { linhas: 2, ajuda: 'Outras respostas que você aceita, uma por linha.' }));
      partes.push(`<div class="fc"><span class="rotulo">Critérios de correção (opcional)</span><p class="ajuda">Quanto vale cada tipo de resposta. Aparecem na correção, para você escolher a nota.</p>
        ${(q.criterios || []).map((c, k) => `<div class="linha-form"><input class="campo-form mini" data-c="${p}.criterios.${k}.valor" data-t="num" inputmode="decimal" value="${esc(numBR(c.valor))}" placeholder="pts" aria-label="Pontos do critério ${k + 1}">
          <input class="campo-form" data-c="${p}.criterios.${k}.texto" value="${esc(c.texto)}" placeholder="Ex.: explica com as próprias palavras" aria-label="Critério ${k + 1}">${tirar(p + '.criterios', k, 'Tirar o critério')}</div>`).join('')}
        ${botao('criterio', p, '+ Critério')}</div>`);
    }
  }
  partes.push(imagens(p + '.imagens', q.imagens));

  if (!o.adaptada && !o.atividade) {
    // versão adaptada
    const modos = q.tipo === 'multipla'
      ? [['auto', 'Automática: fica a certa e menos erradas'], ['manter', 'Escolher as erradas que ficam'], ['igual', 'Igual à original'], ['excluir', 'Fica fora da adaptada'], ['propria', 'Escrever uma versão mais simples']]
      : [['auto', 'Igual à original'], ['excluir', 'Fica fora da adaptada'], ['propria', 'Escrever uma versão mais simples']];
    const m = q.adaptada || { modo: 'auto' };
    let extra = '';
    if (m.modo === 'manter' && q.tipo === 'multipla')
      extra = `<div class="fc">${q.alternativas.map((a, k) => (a.certa ? '' : caixa(`${p}.alternativas.${k}.manter`, `${LETRAS[k]}) ${esc(curto(a.texto, 50)) || '(sem texto)'}`, a.manter))).join('')}
        <p class="ajuda">A certa sempre fica. Marque as erradas que também ficam.</p></div>`;
    if (m.modo === 'propria' && m.questao)
      extra = `<div class="adaptada-propria"><p class="ajuda">Esta é a questão como sai na versão adaptada. O visual (letra maior, uma coluna, mais espaço) é automático.</p>
        ${corpoQuestao(m.questao, p + '.adaptada.questao', { adaptada: true })}</div>`;
    partes.push(`<div class="bloco-adaptada">${campoSelect(p + '.adaptada.modo', 'Na versão adaptada', m.modo, modos, { redesenhar: true })}${extra}</div>`);
  }
  if (!o.adaptada) {
    const mais = [];
    if (!o.atividade) {
      mais.push(`<div class="linha-campos">${campoSelect(p + '.dificuldade', 'Dificuldade', q.dificuldade, [['', '—'], ['facil', 'Fácil'], ['medio', 'Média'], ['dificil', 'Difícil']])}
        ${campoTexto(p + '.bncc', 'BNCC', q.bncc, { ph: 'Ex.: EF69AR01' })}</div>`);
      mais.push(campoTexto(p + '.fonte', 'Fonte', q.fonte, { ph: 'Ex.: autoral, livro p. 34' }));
    }
    if (['vf', 'associe', 'complete'].includes(q.tipo))
      mais.push(campoSelect(p + '.pontuacao', 'Pontuação', q.pontuacao || '', [['', 'Como a prova (padrão)'], ['parcial', 'Parcial: vale cada item certo'], ['inteira', 'Inteira: só se acertar tudo']]));
    if (q.tipo === 'multipla' && !o.atividade) {
      const fixa = q.alternativas.findIndex(a => a.fixa);
      mais.push(`<div class="fc">${rot(p + '.fixar', 'Alternativa que não muda de lugar', 'Use para "todas as anteriores" ou "nenhuma das anteriores".')}
        <select class="campo-form" id="${idDe(p + '.fixar')}" data-fixar="${p}"><option value="-1">Nenhuma</option>${q.alternativas.map((_, k) => `<option value="${k}" ${k === fixa ? 'selected' : ''}>${LETRAS[k]})</option>`).join('')}</select></div>`);
    }
    mais.push(caixa(p + '.revisar', 'Marcar para revisar depois', q.revisar));
    partes.push(`<details class="mais-opcoes"><summary>Mais opções</summary>${mais.join('')}</details>`);
  }
  return partes.join('');
}

function editorQuestao(q, p, n, o, lista, k) {
  return sanfona(q, p, resumoQuestao(q, n, o), `${corpoQuestao(q, p, o)}
    <div class="acoes-q">${mover(lista, k, pegar(estado.modelo, lista).length, o)}${botao('duplicar', lista, 'Duplicar', { i: k })}${botao('tirar', lista, o.atividade ? 'Excluir a atividade' : 'Excluir a questão', { i: k, cls: 'pequeno perigo' })}</div>`,
  { cls: 'q-form', aberta: false });
}

// ======================================================================
// estado do formulário aberto
// ======================================================================
let estado = null;
const chaveRascunho = (tipo, id) => `rascunho:${tipo}:${id || 'nova'}`;
let tempoRascunho = null;
function guardarRascunho() {
  clearTimeout(tempoRascunho);
  const e = estado;
  tempoRascunho = setTimeout(() => { if (e === estado) db.definirConfig(chaveRascunho(e.tipo, e.id), { modelo: e.modelo, em: new Date().toISOString() }); }, 600);
}
const apagarRascunho = (tipo, id) => db.apagar('config', chaveRascunho(tipo, id));

function converter(el) {
  const t = el.dataset.t;
  if (t === 'bool') return el.checked;
  if (t === 'num') return lerNumeroBR(el.value);
  if (t === 'int') { const n = parseInt(el.value, 10); return Number.isFinite(n) ? n : null; }
  if (t === 'linhas') return el.value.split('\n').map(x => x.trim()).filter(Boolean);
  return el.value;
}
function crescer(el) { if (el.tagName === 'TEXTAREA') { el.style.height = 'auto'; el.style.height = Math.max(el.scrollHeight + 2, 44) + 'px'; } }

function ligarEventos(raiz) {
  raiz.addEventListener('input', e => {
    const el = e.target.closest('[data-c]'); if (!el || !estado) return;
    if (el.tagName === 'SELECT' || el.type === 'checkbox') return;
    por(estado.modelo, el.dataset.c, converter(el));
    crescer(el);
    estado.depois && estado.depois(el);
    guardarRascunho();
  });
  raiz.addEventListener('change', e => {
    const el = e.target; if (!estado) return;
    if (el.dataset.certa) {
      const q = pegar(estado.modelo, el.dataset.certa);
      q.alternativas.forEach((a, k) => { a.certa = k === Number(el.dataset.i); if (a.certa) a.manter = false; });
      guardarRascunho(); desenhar(); return;
    }
    if (el.dataset.fixar) {
      const q = pegar(estado.modelo, el.dataset.fixar);
      q.alternativas.forEach((a, k) => { a.fixa = k === Number(el.value); });
      guardarRascunho(); return;
    }
    if (!el.dataset.c || !(el.tagName === 'SELECT' || el.type === 'checkbox')) return;
    const p = el.dataset.c;
    if (/\.tipo$/.test(p)) { trocarTipo(p.replace(/\.tipo$/, ''), el.value, el); return; }
    por(estado.modelo, p, converter(el));
    if (/\.adaptada\.modo$/.test(p) && el.value === 'propria') {
      const q = pegar(estado.modelo, p.replace(/\.adaptada\.modo$/, ''));
      if (!q.adaptada.questao) { const c = clonar(q); delete c.adaptada; delete c._aberta; c.adaptada = { modo: 'auto', questao: null }; q.adaptada.questao = c; }
    }
    guardarRascunho();
    if ('redesenhar' in el.dataset) desenhar(); else estado.depois && estado.depois(el);
  });
  raiz.addEventListener('toggle', e => {
    const d = e.target; if (!d.dataset || !d.dataset.abre || !estado) return;
    if (d.dataset.abre.startsWith('_partes.')) { estado.modelo._partes = estado.modelo._partes || {}; estado.modelo._partes[d.dataset.abre.slice(8)] = d.open; return; }
    const obj = pegar(estado.modelo, d.dataset.abre);
    if (obj && typeof obj === 'object') obj._aberta = d.open;
  }, true);
  raiz.addEventListener('focusout', e => {
    const t = e.target;
    if (t && t.tagName === 'TEXTAREA' && t.dataset.c) ultimoCursor = { c: t.dataset.c, pos: t.selectionStart };
  });
  raiz.addEventListener('click', e => {
    const b = e.target.closest('[data-acao]'); if (!b || !estado) return;
    e.preventDefault();
    acao(b.dataset.acao, b.dataset.p, b.dataset.i != null ? Number(b.dataset.i) : null, b);
  });
}

function trocarTipo(pq, novo, el) {
  const q = pegar(estado.modelo, pq);
  const temConteudo = q.alternativas.some(a => a.texto.trim()) || q.itensVF.some(v => v.texto.trim()) || q.colunaA.some(a => a.texto.trim()) || q.colunaB.some(b => b.texto.trim());
  if (temConteudo && !['discursiva', 'pratica'].includes(novo) && !confirm('Trocar o tipo apaga as alternativas, as afirmativas ou as colunas desta questão. Trocar mesmo?')) { el.value = q.tipo; return; }
  const n = novo === 'pratica' ? atividadeVazia('pratica') : questaoVazia(novo);
  for (const k of ['valor', 'enunciado', 'imagens', 'dificuldade', 'fonte', 'bncc', 'revisar', 'resposta']) n[k] = q[k];
  if (!['discursiva', 'pratica'].includes(novo)) n.resposta = '';
  n._aberta = true;
  if (estado.tipo === 'prova' && novo !== 'pratica' && !/adaptada/.test(pq)) estado.ultimoTipo = novo;
  por(estado.modelo, pq, n);
  guardarRascunho(); desenhar();
}

function acao(nome, p, i, el) {
  const M = estado.modelo;
  const alvo = p != null ? pegar(M, p) : null;
  let foco = null;
  switch (nome) {
    case 'tirar': {
      const item = alvo[i];
      const grande = item && typeof item === 'object' && (item.enunciado || item.texto || item.titulo || item.secoes || item.fazer);
      if (grande && /questoes|atividades|blocos|secoes|slides|apostilas|diario$/.test(p) && !confirm('Excluir mesmo? Não dá para desfazer.')) return;
      alvo.splice(i, 1);
      if (/\.alternativas$/.test(p) && alvo.length && !alvo.some(a => a.certa)) alvo[0].certa = true;
      break;
    }
    case 'subir': if (i > 0) [alvo[i - 1], alvo[i]] = [alvo[i], alvo[i - 1]]; else if (estado.moverEntreGrupos) estado.moverEntreGrupos(p, i, -1); break;
    case 'descer': if (i < alvo.length - 1) [alvo[i + 1], alvo[i]] = [alvo[i], alvo[i + 1]]; else if (estado.moverEntreGrupos) estado.moverEntreGrupos(p, i, 1); break;
    case 'duplicar': { const c = clonar(alvo[i]); c._aberta = true; alvo.splice(i + 1, 0, c); break; }
    case 'alternativa': if (alvo.alternativas.length < MAX_ALTERNATIVAS) { alvo.alternativas.push({ texto: '', certa: false, fixa: false, manter: false }); foco = `${p}.alternativas.${alvo.alternativas.length - 1}.texto`; } break;
    case 'afirmativa': alvo.itensVF.push({ texto: '', resposta: 'V' }); foco = `${p}.itensVF.${alvo.itensVF.length - 1}.texto`; break;
    case 'colunaA': if (alvo.colunaA.length < MAX_ALTERNATIVAS) { alvo.colunaA.push({ texto: '' }); foco = `${p}.colunaA.${alvo.colunaA.length - 1}.texto`; } break;
    case 'colunaB': alvo.colunaB.push({ texto: '', par: null }); foco = `${p}.colunaB.${alvo.colunaB.length - 1}.texto`; break;
    case 'criterio': alvo.criterios = alvo.criterios || []; alvo.criterios.push({ valor: null, texto: '' }); foco = `${p}.criterios.${alvo.criterios.length - 1}.texto`; break;
    case 'imagem': alvo.push({ arquivo: '[inserir]', legenda: '' }); foco = `${p}.${alvo.length - 1}.legenda`; break;
    case 'figura': import('./telas-banco.js').then(m => m.escolherFigura()).then(marca => { if (marca) inserirFigura(p, marca); }); return;
    case 'lacuna': {
      const ta = document.querySelector(`[data-c="${p}"]`); if (!ta) return;
      const [a, b] = [ta.selectionStart, ta.selectionEnd];
      const sel = ta.value.slice(a, b).trim();
      if (!sel) { aviso('Selecione no enunciado a palavra que vai virar lacuna.', 'erro'); ta.focus(); return; }
      por(M, p, ta.value.slice(0, a) + `[[${sel}]]` + ta.value.slice(b));
      break;
    }
    case 'conferir': estado.conferir(); return;
    default: if (estado.acoes && estado.acoes[nome]) { foco = estado.acoes[nome](alvo, i, p, el); if (foco === false) return; break; } return;
  }
  guardarRascunho(); desenhar(foco);
}

// Apoio visual: põe a marcação da figura (ou a linha da fala) no texto da questão, do texto-base, da seção ou do slide,
// no ponto onde o cursor estava; se o cursor não estava nesse texto, no fim dele
let ultimoCursor = null;
function inserirFigura(pImagens, marca) {
  const pai = pImagens.replace(/\.imagens$/, '');
  const obj = pegar(estado.modelo, pai);
  if (!obj) return;
  const ehFala = /^(fala|pensa):/.test(marca);
  if (Array.isArray(obj.itens) && !('enunciado' in obj) && !('texto' in obj)) {
    obj.itens.push(ehFala ? marca + '…' : marca);
    guardarRascunho(); desenhar(`${pai}.itens`); return;
  }
  const campo = 'enunciado' in obj ? 'enunciado' : 'texto';
  const caminho = `${pai}.${campo}`;
  const atual = obj[campo] || '';
  let pos = ultimoCursor && ultimoCursor.c === caminho ? Math.min(ultimoCursor.pos, atual.length) : atual.length;
  let antes = atual.slice(0, pos), depois = atual.slice(pos);
  if (ehFala) {
    if (antes && !antes.endsWith('\n')) antes += '\n';
    if (depois && !depois.startsWith('\n')) depois = '\n' + depois;
  } else {
    if (antes && !/\s$/.test(antes)) antes += ' ';
    if (depois && !/^\s/.test(depois)) depois = ' ' + depois;
  }
  obj[campo] = antes + marca + depois;
  guardarRascunho(); desenhar(caminho);
  const ta = document.querySelector(`[data-c="${caminho}"]`);
  if (ta) { const fim = (antes + marca).length; ta.setSelectionRange(fim, fim); }
}

function desenhar(foco) {
  const y = window.scrollY;
  const raiz = $('#formulario'); if (!raiz || !estado) return;
  raiz.innerHTML = estado.html();
  $$('textarea', raiz).forEach(crescer);
  estado.depois && estado.depois();
  window.scrollTo(0, y);
  if (foco) { const el = raiz.querySelector(`[data-c="${foco}"]`); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } }
}

// rascunho guardado antes: continua de onde parou?
async function escolherRascunho(tipo, id, existente) {
  const r = await db.config(chaveRascunho(tipo, id));
  if (!r || !r.modelo) return null;
  if (existente && existente.atualizadaEm && r.em < existente.atualizadaEm) { await apagarRascunho(tipo, id); return null; }
  return r;
}

function cabecaRascunho(r) {
  if (!r) return '';
  const o = r.origem;
  if (o) return `<div class="cartao ${o.avisos && o.avisos.length ? 'lembrete' : 'tudo-certo'}" id="avisoRascunho"><b>Veio do arquivo ${esc(o.arquivo)}:</b> ${esc(o.resumo || '')}
    Confira cada parte e toque em <b>Conferir e salvar</b>.
    ${o.avisos && o.avisos.length ? `<ul class="msgs">${o.avisos.slice(0, 12).map(a => `<li class="avisoi">${esc(a)}</li>`).join('')}${o.avisos.length > 12 ? `<li>e mais ${o.avisos.length - 12}…</li>` : ''}</ul>` : ''}
    <button type="button" class="botao pequeno sutil" data-acao="descartarRascunho">Descartar e começar de novo</button></div>`;
  return `<div class="cartao lembrete" id="avisoRascunho"><b>Rascunho de ${esc(dataHora(r.em))}.</b> Você continuou de onde parou.
    <button type="button" class="botao pequeno sutil" data-acao="descartarRascunho">Descartar o rascunho</button></div>`;
}

// miniaturas das imagens já guardadas (as que vieram do arquivo, ou as anexadas antes)
let urlsMini = [];
async function carregarMiniaturas(dono) {
  urlsMini.forEach(u => URL.revokeObjectURL(u)); urlsMini = [];
  const mapa = new Map();
  if (dono) for (const a of await db.arquivosDe(dono)) if (a.blob) { const u = URL.createObjectURL(a.blob); urlsMini.push(u); mapa.set(a.chave, u); }
  return mapa;
}
async function descartar(tipo, id, idNovo) {
  estado = null;
  await apagarRascunho(tipo, id);
  if (idNovo && !(await db.pegar(tipo === 'prova' ? 'provas' : 'aulas', idNovo))) await db.apagarArquivosDe(idNovo);
  location.reload();
}

// mensagens da leitura → onde estão no formulário
function listaMensagens(res, achar) {
  const item = (e, cls) => { const alvo = achar(e.msg); return `<li class="${cls}">${esc(e.msg)}${alvo ? ` <button type="button" class="botao pequeno sutil" data-ir="${alvo}">Ir até lá</button>` : ''}</li>`; };
  return `${res.erros.length ? `<h3>Para corrigir (${res.erros.length})</h3><ul class="msgs">${res.erros.map(e => item(e, 'erro')).join('')}</ul>` : ''}
    ${res.avisos.length ? `<h3>Avisos (${res.avisos.length})</h3><ul class="msgs">${res.avisos.map(e => item(e, 'avisoi')).join('')}</ul>` : ''}`;
}
function irPara(p) {
  // abre as sanfonas do caminho até o campo e rola até ele
  let parte = p;
  while (parte) {
    const d = document.querySelector(`details[data-abre="${parte}"]`);
    if (d && !d.open) { d.open = true; const obj = pegar(estado.modelo, parte); if (obj) obj._aberta = true; }
    parte = parte.includes('.') ? parte.slice(0, parte.lastIndexOf('.')) : '';
  }
  const el = document.querySelector(`details[data-abre="${p}"]`) || document.querySelector(`[data-c^="${p}"]`);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// cada imagem leva a chave do anexo que tinha ao abrir o formulário (_chave), e ela anda junto quando a questão muda de lugar
function todasAsImagens(M) {
  const lista = [];
  const visitar = o => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.imagens)) lista.push(...o.imagens);
    for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object' && k !== 'imagens') visitar(v);
  };
  visitar(M);
  return lista;
}
function marcarImagens(M) { todasAsImagens(M).forEach(im => { if (!im._chave) im._chave = chaveImagem(im); }); }
async function remapearImagens(donoId, M) {
  // a descrição de uma imagem a inserir é a chave do anexo: se o texto mudou, o anexo acompanha
  for (const im of todasAsImagens(M)) {
    const nova = chaveImagem(im);
    if (!im._chave || nova === im._chave) continue;
    const velho = await db.pegar('arquivos', `${donoId}::${im._chave}`);
    if (!velho || await db.pegar('arquivos', `${donoId}::${nova}`)) continue;
    await db.guardar('arquivos', { ...velho, id: `${donoId}::${nova}`, chave: nova });
  }
}

// ======================================================================
// PROVA
// ======================================================================
export async function telaProvaFormulario(id) {
  const existente = id ? await db.pegar('provas', id) : null;
  if (id && !existente) { location.hash = '#/provas'; return; }
  const rasc = await escolherRascunho('prova', id, existente);
  const resOriginal = existente ? lerFormatoKaue(existente.texto) : null;
  const modelo = rasc ? rasc.modelo : existente ? modeloDaProva(resOriginal) : provaVazia();
  if (!rasc && !existente) modelo.grupos[0].questoes[0]._aberta = true;
  const ignoradas = resOriginal ? resOriginal.avisos.filter(a => /Linha não reconhecida/.test(a.msg)).length : 0;
  if (existente) marcarImagens(modelo);
  const idNovo = !existente && rasc ? rasc.idNovo || null : null;
  if (idNovo) marcarImagens(modelo);
  const miniaturas = await carregarMiniaturas(existente ? id : idNovo);

  tela().innerHTML = `
    <section class="cabeca"><div><p class="sobre"><a href="${existente ? `#/prova/${id}` : '#/nova'}">‹ ${existente ? 'Voltar à prova' : 'Nova prova'}</a></p>
      <h1>${existente ? 'Editar a prova' : 'Nova prova no formulário'}</h1>
      <p class="meta">Funciona sem internet. O Kauê guarda um rascunho enquanto você preenche.</p></div></section>
    ${cabecaRascunho(rasc)}
    ${ignoradas ? `<div class="cartao lembrete">Esta prova tinha ${ignoradas} ${ignoradas > 1 ? 'linhas' : 'linha'} que o Kauê não reconhecia. Ao salvar pelo formulário, ${ignoradas > 1 ? 'elas ficam' : 'ela fica'} de fora.</div>` : ''}
    ${existente && existente.impressaEm ? '<div class="cartao lembrete"><b>Esta prova já foi impressa.</b> Se você mudar as questões, as folhas impressas deixam de bater com o gabarito novo.</div>' : ''}
    <div id="formulario" class="formulario"></div>
    <div class="barra-form"><span id="somaForm" class="soma-form"></span><button type="button" class="botao principal" data-acao="conferir">Conferir e salvar</button></div>
    <div id="conferir"></div>`;

  estado = {
    tipo: 'prova', id, modelo, idNovo, miniaturas,
    html: () => htmlProva(estado.modelo),
    depois: el => atualizarProva(el),
    moverEntreGrupos: (p, i, dir) => {
      const m = p.match(/^grupos\.(\d+)\.questoes$/); if (!m) return;
      const g = Number(m[1]); const G = estado.modelo.grupos;
      const destino = g + dir;
      const [q] = G[g].questoes.splice(i, 1);
      // além do primeiro ou do último grupo, a questão sai do texto-base e fica sem texto
      if (destino < 0) G.unshift({ bloco: null, questoes: [q] });
      else if (destino >= G.length) G.push({ bloco: null, questoes: [q] });
      else if (dir < 0) G[destino].questoes.push(q); else G[destino].questoes.unshift(q);
      limparGrupos();
    },
    acoes: {
      questao: (alvo, i, p) => {
        const G = estado.modelo.grupos;
        let g = p === 'fim' ? G.length - 1 : Number(p.split('.')[1]);
        if (p === 'fim' && G[g] && G[g].bloco) { G.push({ bloco: null, questoes: [] }); g = G.length - 1; }
        const q = questaoVazia(estado.ultimoTipo || 'multipla'); q._aberta = true;
        G[g].questoes.push(q);
        return `grupos.${g}.questoes.${G[g].questoes.length - 1}.enunciado`;
      },
      textoBase: () => {
        const G = estado.modelo.grupos;
        const q = questaoVazia(estado.ultimoTipo || 'multipla'); q._aberta = true;
        G.push({ bloco: { titulo: `Texto ${G.filter(x => x.bloco).length + 1}`, texto: '', textoAdaptada: '', imagens: [], _aberta: true }, questoes: [q] });
        return `grupos.${G.length - 1}.bloco.texto`;
      },
      tirarTextoBase: (alvo, i, p) => {
        const g = Number(p.split('.')[1]);
        if (!confirm('Tirar o texto-base? As questões dele continuam na prova, sem o texto.')) return false;
        estado.modelo.grupos[g].bloco = null; limparGrupos(); return null;
      },
      descartarRascunho: () => { descartar('prova', id, idNovo); return false; },
    },
    conferir: () => conferirProva(existente),
  };
  ligarEventos(tela());
  desenhar();
}

function limparGrupos() {
  const G = estado.modelo.grupos;
  // grupos sem texto-base e sem questões somem; dois seguidos sem texto-base viram um
  for (let k = G.length - 1; k >= 0; k--) {
    if (!G[k].bloco && !G[k].questoes.length && G.length > 1) { G.splice(k, 1); continue; }
    if (k > 0 && !G[k].bloco && !G[k - 1].bloco) { G[k - 1].questoes.push(...G[k].questoes); G.splice(k, 1); }
  }
}

function htmlProva(M) {
  const p = M.prova;
  let n = 0;
  const dados = sanfona(p, 'prova', `<span class="q-res"><b>Dados da prova</b><span class="q-prev">${esc([p.titulo, p.disciplina, p.serie].filter(Boolean).join(' · ') || 'título, disciplina, ano')}</span></span>`, `
    ${campoTexto('prova.titulo', 'Título', p.titulo, { ph: 'Ex.: Prova de Artes – 3º trimestre' })}
    <div class="linha-campos">${campoTexto('prova.disciplina', 'Disciplina', p.disciplina, { ph: 'Ex.: Artes' })}${campoTexto('prova.serie', 'Ano ou série', p.serie, { ph: 'Ex.: 6º ano' })}</div>
    <div class="linha-campos">${campoTexto('prova.turma', 'Turma (opcional)', p.turma, { ph: 'Ex.: 6º ano A' })}${campoTexto('prova.periodo', 'Período (opcional)', p.periodo, { ph: 'Ex.: 3º trimestre' })}</div>
    <div class="linha-campos">${campoNum('prova.valor_total', 'Valor total', p.valor_total, { ph: '10' })}
      ${campoSelect('prova.alternativas', 'Alternativas', p.alternativas, [['A-D', 'a até d (4)'], ['A-E', 'a até e (5)']])}
      ${campoTexto('prova.tempo', 'Tempo (opcional)', p.tempo, { ph: 'Ex.: 50 minutos', cls: 'curto' })}</div>
    ${campoArea('prova.instrucoes', 'Instruções (opcional)', p.instrucoes, { linhas: 2, ph: 'Ex.: Leia com atenção. Use caneta azul ou preta.' })}
    ${campoArea('prova.mensagem_final', 'Mensagem no fim da prova (opcional)', p.mensagem_final, { linhas: 2, ph: 'Ex.: Boa prova!' })}
    <details class="mais-opcoes"><summary>Mais opções</summary>
      ${campoSelect('prova.pontuacao', 'Pontuação de V ou F, associar e completar', p.pontuacao, [['parcial', 'Parcial: vale cada item certo'], ['inteira', 'Inteira: só se acertar tudo']])}
      <div class="linha-campos">${campoTexto('prova.professor', 'Professor(a)', p.professor)}${campoTexto('prova.escola', 'Escola', p.escola, { ajuda: '' })}</div>
      <p class="ajuda">O cabeçalho com o nome e o logo vem da escola cadastrada: você escolhe a escola na tela da prova.</p></details>`, { aberta: true, cls: 'dados-form' });

  const grupos = M.grupos.map((g, gi) => {
    const qs = g.questoes.map((q, k) => { n++; return editorQuestao(q, `grupos.${gi}.questoes.${k}`, n, { antes: gi > 0 || !!g.bloco, depois: gi < M.grupos.length - 1 || !!g.bloco }, `grupos.${gi}.questoes`, k); }).join('');
    if (!g.bloco) return `<div class="grupo-form">${qs}</div>`;
    const b = g.bloco;
    return `<div class="grupo-form com-texto">${sanfona(b, `grupos.${gi}.bloco`, `<span class="q-num t">T</span><span class="q-res"><b>Texto-base: ${esc(b.titulo || 'sem nome')}</b><span class="q-prev">${esc(curto(b.texto) || 'Escreva o texto que as questões abaixo usam.')}</span></span>`, `
      ${campoTexto(`grupos.${gi}.bloco.titulo`, 'Nome do texto-base', b.titulo, { ph: 'Ex.: Modernismo brasileiro' })}
      ${campoArea(`grupos.${gi}.bloco.texto`, 'Texto', b.texto, { linhas: 5, ph: 'O texto, poema, trecho ou situação que as questões usam.' })}
      ${imagens(`grupos.${gi}.bloco.imagens`, b.imagens)}
      <details class="mais-opcoes"><summary>Mais opções</summary>${campoArea(`grupos.${gi}.bloco.textoAdaptada`, 'Texto mais simples para a versão adaptada (opcional)', b.textoAdaptada, { linhas: 3 })}</details>
      <div class="acoes-q">${botao('tirarTextoBase', `grupos.${gi}`, 'Tirar o texto-base', { cls: 'pequeno perigo' })}</div>`, { cls: 'bloco-texto' })}
      ${qs}<div class="acoes-grupo">${botao('questao', `grupos.${gi}`, '+ Questão sobre este texto')}</div></div>`;
  }).join('');
  return `${dados}<h2 class="titulo-secao">Questões</h2>${grupos || ''}
    <div class="acoes-fim">${botao('questao', 'fim', '+ Questão', { cls: 'principal' })}${botao('textoBase', null, '+ Texto-base com questões', { cls: '' })}</div>
    <p class="ajuda">Toque numa questão para abrir. As setas mudam a ordem; a questão que sobe ou desce além do texto-base passa para o grupo vizinho.</p>`;
}

function somaProva(M) {
  const qs = M.grupos.flatMap(g => g.questoes);
  const def = qs.filter(q => q.valor != null).reduce((s, q) => s + q.valor, 0);
  const auto = qs.filter(q => q.valor == null).length;
  const total = M.prova.valor_total;
  const soma = auto ? (total != null ? Math.max(total, def) : def + auto) : def;
  return { n: qs.length, soma: Math.round(soma * 100) / 100, total };
}
function atualizarProva(el) {
  const s = somaProva(estado.modelo);
  const alvo = $('#somaForm');
  if (alvo) { alvo.innerHTML = `${s.n} ${s.n === 1 ? 'questão' : 'questões'} · ${numBR(s.soma)}${s.total != null ? ` de ${numBR(s.total)}` : ''} pontos`; alvo.classList.toggle('alerta', s.total != null && Math.abs(s.soma - s.total) > 0.011); }
  if (!el || !el.dataset || !el.dataset.c) return;
  // atualiza o resumo da questão e a lista de lacunas sem redesenhar tudo
  const m = el.dataset.c.match(/^(grupos\.\d+\.questoes\.\d+)/);
  if (m) {
    const d = document.querySelector(`details[data-abre="${m[1]}"] > summary`);
    const q = pegar(estado.modelo, m[1]);
    const num = d && d.querySelector('.q-num') ? d.querySelector('.q-num').textContent : '';
    if (d && q) d.innerHTML = resumoQuestao(q, num, {});
    const lac = document.querySelector(`[data-lacunas="${m[1]}"]`);
    if (lac && q) { const l = [...String(q.enunciado || '').matchAll(/\[\[(.+?)\]\]/g)].map(x => x[1]); lac.textContent = l.length ? `Lacunas: ${l.map((x, k) => `${k + 1}) ${x}`).join(' · ')}` : 'Nenhuma lacuna marcada ainda.'; }
  }
}

async function conferirProva(existente) {
  const M = estado.modelo;
  const texto = textoDaProva(M);
  const res = lerFormatoKaue(texto);
  // "Questão 3" → caminho da 3ª questão
  const caminhos = M.grupos.flatMap((g, gi) => g.questoes.map((_, k) => `grupos.${gi}.questoes.${k}`));
  const achar = msg => { const m = msg.match(/Questão (\d+)/); return m ? caminhos[Number(m[1]) - 1] : /Dados da prova/.test(msg) ? 'prova' : null; };
  const ok = !res.erros.length && res.questoes.length;
  const r = res.resumo || {};
  $('#conferir').innerHTML = `<div class="cartao ${ok ? 'tudo-certo' : 'com-erros'}" id="cartaoConferir">
    <h2>${ok ? (res.avisos.length ? 'Pronta, com avisos' : 'Tudo certo') : 'Falta pouco: confira os pontos abaixo'}</h2>
    ${res.questoes.length ? `<p>${r.questoes} ${r.questoes === 1 ? 'questão' : 'questões'} · soma ${numBR(r.somaValores)}${res.prova.valor_total != null ? ` de ${numBR(res.prova.valor_total)}` : ''} pontos${r.imagens && r.imagens.length ? ` · ${r.imagens.length} ${r.imagens.length > 1 ? 'imagens' : 'imagem'} para anexar depois` : ''}</p>` : '<p>A prova ainda não tem questões.</p>'}
    ${listaMensagens(res, achar)}
    ${ok ? `<div class="acoes"><button type="button" class="botao principal" id="salvarForm">${existente ? 'Salvar as alterações' : 'Salvar a prova'}</button></div>
      <p class="ajuda">Depois de salvar, você escolhe a escola, anexa as imagens, define as versões e imprime.</p>` : ''}</div>`;
  $$('#conferir [data-ir]').forEach(b => b.addEventListener('click', () => irPara(b.dataset.ir)));
  $('#cartaoConferir').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const bt = $('#salvarForm');
  if (bt) bt.addEventListener('click', async () => {
    bt.disabled = true;
    const id = await salvarProva(texto, res, existente, { id: estado.idNovo || undefined });
    await remapearImagens(id, M);
    await apagarRascunho('prova', existente ? existente.id : null);
    estado = null;
    location.hash = `#/prova/${id}`;
  });
}

// ======================================================================
// AULA
// ======================================================================
export async function telaAulaFormulario(id) {
  const existente = id ? await db.pegar('aulas', id) : null;
  if (id && !existente) { location.hash = '#/aulas'; return; }
  const rasc = await escolherRascunho('aula', id, existente);
  const resOriginal = existente ? lerAula(existente.texto) : null;
  const modelo = rasc ? rasc.modelo : existente ? modeloDaAula(resOriginal) : aulaVazia();
  if (!modelo.diario.length) modelo.diario.push(diarioVazio());
  const ignoradas = resOriginal ? resOriginal.avisos.filter(a => /não reconhecida|fora do lugar|fora de uma parte|desconhecida/.test(a.msg)).length : 0;
  if (existente) marcarImagens(modelo);
  const idNovo = !existente && rasc ? rasc.idNovo || null : null;
  if (idNovo) marcarImagens(modelo);
  const miniaturas = await carregarMiniaturas(existente ? id : idNovo);
  const irDiario = /diario/.test(location.hash.split('?')[1] || '');

  tela().innerHTML = `
    <section class="cabeca"><div><p class="sobre"><a href="${existente ? `#/aula/${id}` : '#/aula/nova'}">‹ ${existente ? 'Voltar à aula' : 'Nova aula'}</a></p>
      <h1>${existente ? 'Editar a aula' : 'Nova aula no formulário'}</h1>
      <p class="meta">Funciona sem internet. Preencha o que for usar: só o roteiro, só a apostila, tudo. O Kauê guarda um rascunho enquanto você preenche.</p></div></section>
    ${cabecaRascunho(rasc)}
    ${ignoradas ? `<div class="cartao lembrete">Esta aula tinha ${ignoradas} ${ignoradas > 1 ? 'linhas' : 'linha'} que o Kauê não reconhecia. Ao salvar pelo formulário, ${ignoradas > 1 ? 'elas ficam' : 'ela fica'} de fora.</div>` : ''}
    <div id="formulario" class="formulario"></div>
    <div class="barra-form"><span id="somaForm" class="soma-form"></span><button type="button" class="botao principal" data-acao="conferir">Conferir e salvar</button></div>
    <div id="conferir"></div>`;

  estado = {
    tipo: 'aula', id, modelo, idNovo, miniaturas,
    html: () => htmlAula(estado.modelo),
    depois: el => atualizarAula(el),
    acoes: {
      diario: () => { estado.modelo.diario.push(diarioVazio()); return `diario.${estado.modelo.diario.length - 1}.conteudo`; },
      bloco: () => { const b = blocoVazio(); b._aberta = true; estado.modelo.roteiro.blocos.push(b); return `roteiro.blocos.${estado.modelo.roteiro.blocos.length - 1}.titulo`; },
      pergunta: alvo => { alvo.perguntas.push({ texto: '', resposta: '' }); return null; },
      secao: alvo => { alvo.secoes.push({ titulo: '', texto: '', lembrar: '', imagens: [], _aberta: true }); return null; },
      verbete: alvo => { alvo.glossario.push({ termo: '', significado: '' }); return null; },
      atividade: alvo => { const q = atividadeVazia('discursiva'); q._aberta = true; alvo.atividades.push(q); return null; },
      apostila: () => { const ap = apostilaVazia(false); ap._aberta = true; estado.modelo.apostilas.unshift(ap); return null; },
      adaptada: () => {
        const M = estado.modelo;
        const turma = M.apostilas.find(a => !a.adaptada);
        const n = M.apostilas.filter(a => a.adaptada).length + 1;
        if (n > 3) { aviso('Até 3 versões adaptadas por aula.', 'erro'); return false; }
        const ap = apostilaVazia(true, `Adaptada ${n}`);
        if (turma) { const c = clonar(turma); ['secoes', 'glossario', 'atividades'].forEach(k => { ap[k] = c[k]; }); ap.titulo = c.titulo; ap.aprender = c.aprender; }
        ap._aberta = true;
        M.apostilas.push(ap);
        return `apostilas.${M.apostilas.length - 1}.nome`;
      },
      apoio: (alvo, i, p, el) => {
        const k = el.dataset.apoio;
        alvo.apoios = alvo.apoios.includes(k) ? alvo.apoios.filter(x => x !== k) : [...alvo.apoios, k];
        alvo.apoiosTexto = '';
        return null;
      },
      slide: () => { const s = slideVazio(); s._aberta = true; estado.modelo.slides.push(s); return `slides.${estado.modelo.slides.length - 1}.titulo`; },
      slidesDoRoteiro: () => {
        const M = estado.modelo;
        if (M.slides.length && !confirm('Trocar os slides de agora por slides montados a partir do roteiro?')) return false;
        const a = M.aula;
        const blocos = M.roteiro.blocos;
        M.slides = [{ titulo: a.titulo || 'Aula', texto: [a.disciplina, a.turma].filter(Boolean).join(' · '), imagens: [], notas: a.objetivo || '' },
          ...blocos.slice(1, -1).concat(blocos.length === 1 ? blocos : []).map(b => ({ titulo: b.titulo || 'Bloco', texto: b.resumo || '', imagens: [], notas: [...(b.fazer || []), b.fala].filter(Boolean).join('\n') })),
          { titulo: 'Para fechar', texto: M.roteiro.tarefa ? '• ' + M.roteiro.tarefa.split('\n')[0] : '', imagens: [], notas: M.roteiro.verificacao || '' }];
        let sl = 2;
        blocos.forEach((b, k) => { b.slides = k === 0 ? '1' : k === blocos.length - 1 ? String(M.slides.length) : String(sl++); });
        aviso(`${M.slides.length} slides montados a partir do roteiro. Escreva o texto de cada um.`);
        return null;
      },
      descartarRascunho: () => { descartar('aula', id, idNovo); return false; },
    },
    conferir: () => conferirAula(existente),
  };
  ligarEventos(tela());
  desenhar();
  if (irDiario) setTimeout(() => irPara('diario'), 50);
}

const APOIOS_LISTA = Object.entries(APOIOS).filter(([k]) => k !== 'outro');

function htmlDiario(M) {
  return `<div id="diario-form">${M.diario.map((d, k) => {
    const t = textoDoDiario(d);
    return `<div class="diario-form" data-diario="${k}">${M.diario.length > 1 ? `<h3>Horário ${k + 1} ${tirar('diario', k, 'Tirar este resumo')}</h3>` : ''}
      ${campoArea(`diario.${k}.conteudo`, 'Conteúdo (obrigatório)', d.conteudo, { linhas: 2, ph: 'Ex.: Pretérito imperfeito do indicativo: usos e formação.' })}
      ${campoArea(`diario.${k}.atividade`, 'Atividade (opcional)', d.atividade, { linhas: 2, ph: 'Ex.: Exercícios 1 a 5 da apostila, em dupla.' })}
      <p class="meta pequeno contador ${t.length > LIMITE_DIARIO ? 'alerta' : ''}" data-contador="${k}">${t.length} de ${LIMITE_DIARIO} caracteres</p></div>`;
  }).join('')}
    <p class="ajuda aviso-nomes"><b>Não escreva nomes de alunos.</b> O resumo fala da turma e vai para o diário da escola.</p>
    ${M.diario.length < 4 ? botao('diario', null, '+ Resumo para outro horário', {}) : ''}
    <p class="ajuda">A aula ocupa dois horários seguidos? Escreva um resumo para cada um, ou um só para a aula toda.</p></div>`;
}

function htmlApostila(ap, p) {
  const corpo = [];
  if (ap.adaptada) {
    corpo.push(campoTexto(`${p}.nome`, 'Nome da versão (só você vê)', ap.nome, { ph: 'Ex.: Adaptada – leitura' }));
    corpo.push(`<div class="fc"><span class="rotulo">Para quem precisa de apoio em</span><div class="apoios-form">${APOIOS_LISTA.map(([k, nome]) => `<button type="button" class="botao pequeno ${ap.apoios.includes(k) ? 'marcado' : 'sutil'}" data-acao="apoio" data-p="${p}" data-apoio="${k}" aria-pressed="${ap.apoios.includes(k)}">${esc(nome)}</button>`).join('')}</div>
      <p class="ajuda">O visual muda sozinho: letra 14 (18 com apoio de visão), uma coluna e mais espaço. O texto mais simples, se quiser, você escreve abaixo. Não registre diagnósticos nem nomes.</p></div>`);
    corpo.push(campoNum(`${p}.copias`, 'Cópias', ap.copias, { inteiro: true, ph: '1' }));
    corpo.push(campoArea(`${p}.mudou`, 'O que mudou nesta versão (só no roteiro)', ap.mudou, { linhas: 2 }));
    corpo.push(campoLinhas(`${p}.dicas`, 'Dicas de mediação (só no roteiro)', ap.dicas, { linhas: 2 }));
  }
  corpo.push(campoTexto(`${p}.titulo`, 'Título na folha (opcional)', ap.titulo, { ph: 'Se ficar em branco, vale o título da aula' }));
  corpo.push(campoArea(`${p}.aprender`, 'O que vamos aprender (opcional)', ap.aprender, { linhas: 2 }));
  corpo.push(`<h3 class="sub-form">Seções de texto</h3>${ap.secoes.map((s, k) => sanfona(s, `${p}.secoes.${k}`, `<span class="q-num">${k + 1}</span><span class="q-res"><b>${esc(s.titulo || 'Seção sem nome')}</b><span class="q-prev">${esc(curto(s.texto))}</span></span>`, `
      ${campoTexto(`${p}.secoes.${k}.titulo`, 'Título da seção', s.titulo)}
      ${campoArea(`${p}.secoes.${k}.texto`, 'Texto', s.texto, { linhas: 4 })}
      ${campoArea(`${p}.secoes.${k}.lembrar`, 'Para lembrar (caixa de destaque, opcional)', s.lembrar, { linhas: 2 })}
      ${imagens(`${p}.secoes.${k}.imagens`, s.imagens)}
      <div class="acoes-q">${mover(`${p}.secoes`, k, ap.secoes.length)}${botao('tirar', `${p}.secoes`, 'Excluir a seção', { i: k, cls: 'pequeno perigo' })}</div>`)).join('')}
    ${botao('secao', p, '+ Seção')}`);
  corpo.push(`<h3 class="sub-form">Glossário (opcional)</h3>${ap.glossario.map((g, k) => `<div class="linha-form"><input class="campo-form" data-c="${p}.glossario.${k}.termo" value="${esc(g.termo)}" placeholder="Palavra" aria-label="Palavra ${k + 1}">
      <input class="campo-form" data-c="${p}.glossario.${k}.significado" value="${esc(g.significado)}" placeholder="O que quer dizer" aria-label="Significado ${k + 1}">${tirar(`${p}.glossario`, k)}</div>`).join('')}
    ${botao('verbete', p, '+ Palavra')}`);
  corpo.push(`<h3 class="sub-form">Atividades</h3>${ap.atividades.map((q, k) => editorQuestao(q, `${p}.atividades.${k}`, k + 1, { atividade: true }, `${p}.atividades`, k)).join('')}
    ${botao('atividade', p, '+ Atividade')}`);
  return corpo.join('');
}

function htmlAula(M) {
  const a = M.aula, r = M.roteiro;
  const total = r.blocos.reduce((s, b) => s + (Number(b.minutos) || 0), 0);
  const turma = M.apostilas.find(x => !x.adaptada);
  const adaptadas = M.apostilas.map((ap, k) => [ap, k]).filter(([ap]) => ap.adaptada);
  const iTurma = M.apostilas.indexOf(turma);
  const secao = (id, titulo, sub, corpo, aberta) => `<details class="parte-form" id="parte-${id}" data-abre="_partes.${id}" ${(M._partes || {})[id] ?? aberta ? 'open' : ''}><summary><h2>${titulo}</h2><span class="meta">${sub}</span></summary><div class="parte-corpo">${corpo}</div></details>`;
  M._partes = M._partes || {};

  const dados = `${campoTexto('aula.titulo', 'Título da aula', a.titulo, { ph: 'Ex.: Pretérito imperfeito' })}
    <div class="linha-campos">${campoTexto('aula.disciplina', 'Disciplina', a.disciplina)}${campoTexto('aula.turma', 'Turma ou ano', a.turma, { ph: 'Ex.: 7º ano B' })}${campoNum('aula.duracao', 'Duração (minutos)', a.duracao, { inteiro: true, ph: '50' })}</div>
    ${campoArea('aula.objetivo', 'Objetivo', a.objetivo, { linhas: 2, ph: 'O que a turma vai aprender ou conseguir fazer.' })}
    <details class="mais-opcoes"><summary>Mais opções</summary>
      ${campoArea('aula.antes', 'O que precisam saber antes', a.antes, { linhas: 2 })}
      ${campoLinhas('aula.materiais', 'Materiais para separar', a.materiais, { linhas: 2, ajuda: 'Um por linha, com a quantidade. Ex.: 30 folhas sulfite.' })}
      ${campoLinhas('aula.bncc', 'Habilidades da BNCC', a.bncc, { linhas: 2, ajuda: 'Uma por linha. Ex.: EF67LP32 – ...' })}
      <div class="linha-campos">${campoTexto('aula.professor', 'Professor(a)', a.professor)}${campoTexto('aula.escola', 'Escola', a.escola)}</div></details>`;

  const roteiro = `<p class="meta tempo-total ${a.duracao && total !== Number(a.duracao) ? 'alerta' : ''}" id="tempoTotal">${tempoTexto(total, a.duracao)}</p>
    ${r.blocos.map((b, k) => sanfona(b, `roteiro.blocos.${k}`, `<span class="q-num">${k + 1}</span><span class="q-res"><b>${esc(b.titulo || 'Bloco sem nome')}</b> · ${Number(b.minutos) || 0} min<span class="q-prev">${esc(curto((b.fazer || []).join(' · ')))}</span></span>`, `
      <div class="linha-campos">${campoTexto(`roteiro.blocos.${k}.titulo`, 'Nome do bloco', b.titulo, { ph: 'Ex.: Abertura' })}${campoNum(`roteiro.blocos.${k}.minutos`, 'Minutos', b.minutos, { inteiro: true })}</div>
      ${campoLinhas(`roteiro.blocos.${k}.fazer`, 'O que fazer', b.fazer, { linhas: 3, ajuda: 'Um passo por linha.' })}
      <details class="mais-opcoes"><summary>Mais opções</summary>
        ${campoArea(`roteiro.blocos.${k}.resumo`, 'Resumo em uma frase (vai na tabela de tempos)', b.resumo, { linhas: 1 })}
        ${campoArea(`roteiro.blocos.${k}.fala`, 'Fala sugerida', b.fala, { linhas: 2 })}
        <div class="fc"><span class="rotulo">Perguntas para a turma</span>${(b.perguntas || []).map((q, j) => `<div class="linha-form">
          <input class="campo-form" data-c="roteiro.blocos.${k}.perguntas.${j}.texto" value="${esc(q.texto)}" placeholder="Pergunta" aria-label="Pergunta ${j + 1}">
          <input class="campo-form" data-c="roteiro.blocos.${k}.perguntas.${j}.resposta" value="${esc(q.resposta)}" placeholder="Resposta esperada" aria-label="Resposta esperada ${j + 1}">${tirar(`roteiro.blocos.${k}.perguntas`, j)}</div>`).join('')}
          ${botao('pergunta', `roteiro.blocos.${k}`, '+ Pergunta')}</div>
        ${campoTexto(`roteiro.blocos.${k}.slides`, 'Slides deste bloco', b.slides, { ph: 'Ex.: 2 a 4' })}
        ${campoLinhas(`roteiro.blocos.${k}.apoios`, 'Apoios', b.apoios, { linhas: 2 })}
        ${campoArea(`roteiro.blocos.${k}.tempoExtra`, 'Se sobrar ou faltar tempo', b.tempoExtra, { linhas: 2 })}</details>
      <div class="acoes-q">${mover('roteiro.blocos', k, r.blocos.length)}${botao('tirar', 'roteiro.blocos', 'Excluir o bloco', { i: k, cls: 'pequeno perigo' })}</div>`)).join('')}
    ${botao('bloco', null, '+ Bloco')}
    <details class="mais-opcoes"><summary>Fechamento do roteiro</summary>
      ${campoArea('roteiro.verificacao', 'Verificação da aprendizagem', r.verificacao, { linhas: 2 })}
      ${campoArea('roteiro.tarefa', 'Tarefa para casa', r.tarefa, { linhas: 2 })}
      ${campoArea('roteiro.tempoExtra', 'Se sobrar ou faltar tempo (a aula toda)', r.tempoExtra, { linhas: 2 })}
      ${campoLinhas('roteiro.fontes', 'Fontes', r.fontes, { linhas: 2, ajuda: 'Uma por linha. Ex.: livro, p. 34.' })}</details>`;

  const apostila = turma ? htmlApostila(turma, `apostilas.${iTurma}`) : `<p class="ajuda">Esta aula ainda não tem apostila.</p>${botao('apostila', null, '+ Apostila da turma')}`;
  const adapt = `${adaptadas.map(([ap, k]) => sanfona(ap, `apostilas.${k}`, `<span class="q-res"><b>${esc(ap.nome)}</b><span class="q-prev">${esc(ap.apoios.map(x => APOIOS[x]).join(', ') || 'escolha os apoios')}</span></span>`,
      `${htmlApostila(ap, `apostilas.${k}`)}<div class="acoes-q">${botao('tirar', 'apostilas', 'Excluir esta versão', { i: k, cls: 'pequeno perigo' })}</div>`)).join('')}
    ${adaptadas.length < 3 ? botao('adaptada', null, `+ Versão adaptada${turma ? ' (começa como cópia da apostila)' : ''}`) : ''}
    <p class="ajuda">Até 3 versões, por tipo de apoio. A folha do aluno não diz "adaptada": só o rodapé traz uma sigla discreta.</p>`;

  const slides = `${M.slides.map((s, k) => sanfona(s, `slides.${k}`, `<span class="q-num">${k + 1}</span><span class="q-res"><b>${esc(s.titulo || 'Slide sem título')}</b><span class="q-prev">${esc(curto(s.texto))}</span></span>`, `
      ${campoTexto(`slides.${k}.titulo`, 'Título', s.titulo)}
      ${campoArea(`slides.${k}.texto`, 'Texto', s.texto, { linhas: 3, ajuda: 'Frases curtas. Cada linha vira um item.' })}
      ${imagens(`slides.${k}.imagens`, s.imagens)}
      ${campoArea(`slides.${k}.notas`, 'Notas do professor (não aparecem no slide)', s.notas, { linhas: 2 })}
      <div class="acoes-q">${mover('slides', k, M.slides.length)}${botao('tirar', 'slides', 'Excluir o slide', { i: k, cls: 'pequeno perigo' })}</div>`)).join('')}
    <div class="acoes">${botao('slide', null, '+ Slide')}${r.blocos.length ? botao('slidesDoRoteiro', null, 'Montar os slides a partir do roteiro') : ''}</div>
    <p class="ajuda">O primeiro slide é a abertura, e o último, o encerramento. As cores você escolhe na hora de apresentar.</p>`;

  return [
    secao('dados', 'Dados da aula', [a.titulo, a.turma].filter(Boolean).map(esc).join(' · ') || 'título, turma, duração', dados, true),
    secao('diario', 'Resumo para o diário', `${M.diario.filter(d => d.conteudo.trim()).length ? 'pronto para copiar depois da aula' : 'conteúdo e atividade, até 250 caracteres'}`, htmlDiario(M), true),
    secao('roteiro', 'Roteiro do professor', `${r.blocos.length} ${r.blocos.length === 1 ? 'bloco' : 'blocos'} · ${total} min`, roteiro, false),
    secao('apostila', 'Apostila da turma', turma ? `${turma.secoes.length} ${turma.secoes.length === 1 ? 'seção' : 'seções'} · ${turma.atividades.length} ${turma.atividades.length === 1 ? 'atividade' : 'atividades'}` : 'opcional', apostila, false),
    secao('adaptadas', 'Versões adaptadas', adaptadas.length ? `${adaptadas.length}` : 'opcional', adapt, false),
    secao('slides', 'Slides', M.slides.length ? `${M.slides.length} slides` : 'opcional', slides, false),
  ].join('');
}
const tempoTexto = (total, dur) => `Os blocos somam ${total} min${dur ? ` · a aula tem ${dur} min${total !== Number(dur) ? (total < dur ? ` · faltam ${dur - total}` : ` · passam ${total - dur}`) : ''}` : ''}.`;

function atualizarAula(el) {
  const M = estado.modelo;
  const s = $('#somaForm');
  const total = M.roteiro.blocos.reduce((t, b) => t + (Number(b.minutos) || 0), 0);
  if (s) s.textContent = [M.aula.titulo ? curto(M.aula.titulo, 30) : 'Aula sem título', `${total} min`, M.diario.some(d => d.conteudo.trim()) ? 'com resumo' : 'sem resumo'].join(' · ');
  const tt = $('#tempoTotal');
  if (tt) { tt.textContent = tempoTexto(total, M.aula.duracao); tt.classList.toggle('alerta', !!M.aula.duracao && total !== Number(M.aula.duracao)); }
  if (!el || !el.dataset || !el.dataset.c) return;
  const m = el.dataset.c.match(/^diario\.(\d+)/);
  if (m) {
    const t = textoDoDiario(M.diario[Number(m[1])]);
    const c = document.querySelector(`[data-contador="${m[1]}"]`);
    if (c) { c.textContent = `${t.length} de ${LIMITE_DIARIO} caracteres`; c.classList.toggle('alerta', t.length > LIMITE_DIARIO); }
  }
}

async function conferirAula(existente) {
  const M = estado.modelo;
  const texto = textoDaAula(M);
  const res = lerAula(texto);
  const achar = msg => {
    let m;
    if (/diário/.test(msg)) return 'diario';
    if ((m = msg.match(/Bloco (\d+)/))) return `roteiro.blocos.${Number(m[1]) - 1}`;
    if ((m = msg.match(/Slide (\d+)|slide escrito/))) return m[1] ? `slides.${Number(m[1]) - 1}` : null;
    if ((m = msg.match(/^(?:(.+): a|A) atividade (\d+)|Atividade (\d+)/))) {
      const n = Number(m[2] || m[3]);
      const ap = M.apostilas.findIndex(x => (m[1] ? x.nome === m[1] : !x.adaptada));
      return ap >= 0 ? `apostilas.${ap}.atividades.${n - 1}` : null;
    }
    if (/"titulo"|"duracao"|título|duração/.test(msg)) return 'aula';
    return null;
  };
  const ok = !res.erros.length;
  const r = res.resumo || {};
  const diario = res.diario.filter(d => d.conteudo);
  $('#conferir').innerHTML = `<div class="cartao ${ok ? 'tudo-certo' : 'com-erros'}" id="cartaoConferir">
    <h2>${ok ? (res.avisos.length ? 'Pronta, com avisos' : 'Tudo certo') : 'Falta pouco: confira os pontos abaixo'}</h2>
    <ul class="resumo">
      ${res.roteiro && r.blocos ? `<li>Roteiro: ${r.blocos} ${r.blocos === 1 ? 'bloco' : 'blocos'}, ${r.minutos} minutos</li>` : '<li>Sem roteiro</li>'}
      ${r.secoes || r.atividades ? `<li>Apostila: ${r.secoes} ${r.secoes === 1 ? 'seção' : 'seções'}, ${r.atividades} ${r.atividades === 1 ? 'atividade' : 'atividades'}</li>` : ''}
      ${r.adaptadas ? `<li>${r.adaptadas} ${r.adaptadas === 1 ? 'versão adaptada' : 'versões adaptadas'}</li>` : ''}
      ${r.slides ? `<li>${r.slides} slides</li>` : ''}
      <li>${diario.length ? `Resumo para o diário: ${diario.length > 1 ? `${diario.length} horários` : 'pronto'}` : '<span class="alerta">Sem resumo para o diário</span>'}</li>
    </ul>
    ${listaMensagens(res, achar)}
    ${ok ? `<div class="acoes"><button type="button" class="botao principal" id="salvarForm">${existente ? 'Salvar as alterações' : 'Salvar a aula'}</button></div>
      <p class="ajuda">Depois de salvar, você anexa as imagens, imprime o roteiro e as apostilas e apresenta os slides.</p>` : ''}</div>`;
  $$('#conferir [data-ir]').forEach(b => b.addEventListener('click', () => {
    const alvo = b.dataset.ir;
    const parte = alvo === 'aula' ? 'dados' : alvo.startsWith('diario') ? 'diario' : alvo.startsWith('roteiro') ? 'roteiro' : alvo.startsWith('slides') ? 'slides'
      : (estado.modelo.apostilas[Number(alvo.split('.')[1])] || {}).adaptada ? 'adaptadas' : 'apostila';
    const d = $(`#parte-${parte}`); if (d) { d.open = true; M._partes[parte] = true; }
    irPara(alvo);
  }));
  $('#cartaoConferir').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const bt = $('#salvarForm');
  if (bt) bt.addEventListener('click', async () => {
    bt.disabled = true;
    const id = await guardarAula(texto, res, existente, { id: estado.idNovo || undefined });
    await remapearImagens(id, M);
    await apagarRascunho('aula', existente ? existente.id : null);
    estado = null;
    location.hash = `#/aula/${id}`;
  });
}

// ---------- escolha: colar da IA ou preencher o formulário ----------
export async function telaNova(tipo) {
  const prova = tipo === 'prova';
  const rasc = await db.config(chaveRascunho(tipo, null));
  const base = prova ? '#/nova' : '#/aula/nova';
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="${prova ? '#/provas' : '#/aulas'}">‹ ${prova ? 'Provas' : 'Aulas'}</a></p><h1>${prova ? 'Nova prova' : 'Nova aula'}</h1>
      <p class="meta">Escolha como montar. Depois, o caminho é o mesmo: conferir, imprimir${prova ? ' e corrigir' : ' e apresentar'}.</p></div></section>
    ${rasc && rasc.modelo ? `<div class="cartao lembrete"><b>Você tem ${prova ? 'uma prova' : 'uma aula'} começada no formulário</b> (${esc(dataHora(rasc.em))}). <a href="${base}/formulario">Continuar</a></div>` : ''}
    <div class="caminhos">
      <div class="cartao caminho"><h2>Com a IA</h2>
        <p>Monte com o <b>Assistente de ${prova ? 'Provas' : 'Aulas'}</b> no Claude, no ChatGPT ou no Gemini. No fim, copie a resposta e cole aqui.</p>
        <p class="ajuda">A conversa com a IA precisa de internet.</p>
        <div class="acoes"><a class="botao principal" href="${base}/colar">Colar a resposta da IA</a>
          <a class="botao" href="../downloads/Assistente-de-${prova ? 'Provas' : 'Aulas'}-Kaue.pdf">Baixar o Assistente</a></div></div>
      <div class="cartao caminho"><h2>Abrir do Word</h2>
        <p>Preencha o <b>modelo ${prova ? 'de prova' : 'de aula'}</b> no Word, no LibreOffice ou no Google Docs e abra o arquivo aqui. O Kauê preenche o formulário para você conferir.${prova ? ' Imagens coladas no documento entram junto.' : ''}</p>
        <p class="ajuda">Funciona sem internet. Arquivos .docx ou .odt.</p>
        <div class="acoes"><label class="botao principal">Abrir o arquivo<input type="file" id="arquivoModelo" accept=".docx,.odt,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,text/plain" hidden></label>
          <a class="botao" href="../downloads/Modelo-de-${prova ? 'Prova' : 'Aula'}-Kaue.docx" download>Baixar o modelo</a></div>
        <p class="meta" id="lendoArquivo" hidden>Lendo o arquivo…</p></div>
      <div class="cartao caminho"><h2>Preencher o formulário</h2>
        <p>${prova ? 'Escreva as questões aqui mesmo: múltipla escolha, V ou F, associar, completar e discursiva, com o gabarito.' : 'Escreva aqui mesmo o roteiro, a apostila, as atividades, os slides e o resumo para o diário.'}</p>
        <p class="ajuda">Funciona sem internet e sem IA.</p>
        <div class="acoes"><a class="botao principal" href="${base}/formulario">Abrir o formulário</a></div></div>
    </div>
    <p class="ajuda">${prova ? 'Já colou uma prova da IA e quer mudar alguma coisa? Abra a prova e toque em "Editar no formulário".' : 'Já colou uma aula da IA e quer mudar alguma coisa? Abra a aula e toque em "Editar no formulário".'}</p>`;
  $('#arquivoModelo').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    const msg = $('#lendoArquivo'); msg.hidden = false;
    try { await importarArquivo(tipo, f); }
    catch (err) { aviso(err && err.message ? err.message : 'Não consegui ler este arquivo.', 'erro'); }
    finally { msg.hidden = true; e.target.value = ''; }
  });
}

// ---------- abrir do Word: lê o arquivo, guarda as imagens e abre o formulário preenchido ----------
export async function importarArquivo(tipo, arquivo) {
  const prova = tipo === 'prova';
  const doc = await lerDocumento(arquivo);
  const r = prova ? provaDoDocumento(doc) : aulaDoDocumento(doc);
  const M = r.modelo;
  if (prova && !r.questoes) throw new Error('Não achei questões neste arquivo. Use o modelo de prova do Kauê: cada questão começa com QUESTÃO e o número.');
  if (!prova && !M.aula.titulo && !M.roteiro.blocos.length && !M.apostilas.length && !M.slides.length)
    throw new Error('Não achei a aula neste arquivo. Use o modelo de aula do Kauê, a partir de DADOS DA AULA.');
  const velho = await db.config(chaveRascunho(tipo, null));
  if (velho && velho.modelo && !confirm(`Você tem ${prova ? 'uma prova começada' : 'uma aula começada'} no formulário. Trocar pelo que veio do arquivo?`)) return;
  if (velho && velho.idNovo && !(await db.pegar(prova ? 'provas' : 'aulas', velho.idNovo))) await db.apagarArquivosDe(velho.idNovo);
  // as imagens do documento já ficam anexadas, com o id que a prova ou a aula vai ter
  const idNovo = uid();
  let guardadas = 0;
  for (const [nome, im] of r.imagens) {
    if (!im.blob) continue;
    try {
      const blob = await prepararImagem(new File([im.blob], nome, { type: im.blob.type }));
      const { largura, altura } = await medirImagem(blob);
      await db.guardar('arquivos', { id: `${idNovo}::${nome}`, dono: idNovo, chave: nome, nome, tipo: blob.type, blob, largura, altura });
      guardadas++;
    } catch (e) { r.avisos.push(`A imagem ${nome} não pôde ser lida; anexe depois.`); }
  }
  const resumo = prova
    ? `${r.questoes} ${r.questoes === 1 ? 'questão' : 'questões'}${guardadas ? `, ${guardadas} ${guardadas === 1 ? 'imagem anexada' : 'imagens anexadas'}` : ''}.`
    : [M.roteiro.blocos.length && `roteiro com ${M.roteiro.blocos.length} ${M.roteiro.blocos.length === 1 ? 'bloco' : 'blocos'}`,
      M.apostilas.length && (n => `${n} ${n === 1 ? 'atividade' : 'atividades'}`)(M.apostilas.reduce((s, a) => s + a.atividades.length, 0)), M.slides.length && `${M.slides.length} slides`,
      guardadas && `${guardadas} ${guardadas === 1 ? 'imagem anexada' : 'imagens anexadas'}`].filter(Boolean).join(', ') + '.';
  await db.definirConfig(chaveRascunho(tipo, null), { modelo: M, em: new Date().toISOString(), idNovo, origem: { arquivo: doc.nome, avisos: r.avisos, resumo } });
  location.hash = prova ? '#/nova/formulario' : '#/aula/nova/formulario';
}
