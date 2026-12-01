// Kauê — aulas: colar as partes do Assistente de Aulas, conferir, imprimir o roteiro e as apostilas, apresentar os slides
import * as db from './db.js';
import { lerAula, APOIOS, LIMITE_DIARIO } from './formato-aula.js';
import { partesDoRoteiro, partesDaApostila, slidesHTML, semTituloProf, TEMAS_SLIDES, TEMA_PADRAO, temaDe } from './render-aula.js';
import { diagramar } from './diagramar.js';
import { FONTES_PROVA } from './render-prova.js';
import { professorPadrao } from './provas-dados.js';
import { backupDaAula } from './backup.js';
import { $, $$, esc, uid, baixar, nomeArquivo, medirImagem, prepararImagem, aviso, AVISO_APOIO, AVISO_IMPRIMIR, CHAVE_FIGURAS_PB, ligarChaveFigurasPB } from './util.js';
import { carimbo, descreverCarimbo, sufixoArquivo } from './aparelho.js';
import { conferirFiguras } from './banco-imagens.js';
import { garantirNomeAparelho } from './nome-aparelho.js';

const tela = () => document.getElementById('tela');
let urls = [];
const liberar = () => { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; };
const urlDe = blob => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const ASSISTENTE = '../downloads/Assistente-de-Aulas-Kaue.pdf';

async function carregarAula(id) {
  const aula = await db.pegar('aulas', id);
  if (!aula) return null;
  const res = lerAula(aula.texto);
  const escola = aula.escolaId ? await db.pegar('escolas', aula.escolaId) : null;
  return { aula, res, escola };
}
async function arquivosDaAula(aula, escola) {
  const mapa = new Map();
  for (const a of await db.arquivosDe(aula.id)) if (a.blob) mapa.set(a.chave, a);
  if (escola) for (const a of await db.arquivosDe(escola.id)) if (a.blob) mapa.set(a.chave, a);
  return mapa;
}
async function salvar(aula) {
  const cb = await carimbo();
  if (!aula.criada) aula.criada = cb;
  aula.alterada = cb; aula.atualizadaEm = cb.em;
  await db.guardar('aulas', aula);
}

// ---------- lista ----------
export async function telaAulas() {
  liberar();
  const aulas = (await db.todos('aulas')).sort((a, b) => (b.atualizadaEm || '').localeCompare(a.atualizadaEm || ''));
  const item = a => `<a class="cartao prova-item" href="#/aula/${a.id}">
      <div class="prova-num">${a.duracao ? `${a.duracao} min` : 'Aula'}</div>
      <div><h3>${esc(a.titulo || 'Aula sem título')}</h3>
      <p class="meta">${[a.disciplina, a.turma].filter(Boolean).map(esc).join(' · ')}${a.slides ? ` · ${plural(a.slides, 'slide', 'slides')}` : ''}</p>
      <p class="meta pequeno">Alterada em ${esc(descreverCarimbo(a.alterada || a.atualizadaEm))}</p></div></a>`;
  tela().innerHTML = `
    <section class="cabeca"><h1>Suas aulas</h1><a class="botao principal grande" href="#/aula/nova">+ Nova aula</a></section>
    ${aulas.length ? `<div class="lista">${aulas.map(item).join('')}</div>` : `<div class="cartao vazio"><img src="../img/apple-touch-icon.png" alt="" width="64" height="64">
      <h2>Nenhuma aula ainda</h2><p>Planeje a aula com o <a href="${ASSISTENTE}">Assistente de Aulas Kauê</a> no Claude, no ChatGPT ou no Gemini e cole as respostas aqui. Sem IA: escreva a aula no formulário ou abra o <a href="#/baixar">modelo do Word</a> preenchido.</p>
      <p class="ajuda">O Kauê monta o roteiro do professor, a apostila da turma, as versões adaptadas, os slides e o resumo para o diário, de graça e sem internet.</p>
      <a class="botao principal" href="#/aula/nova">Montar a primeira aula</a></div>`}`;
}

// ---------- colar / editar o texto ----------
export async function telaAulaTexto(id) {
  liberar();
  const existente = id ? await db.pegar('aulas', id) : null;
  const acrescentar = /[?&]acrescentar/.test(location.hash);
  tela().innerHTML = `
    <section class="cabeca"><div>${existente ? '' : '<p class="sobre"><a href="#/aula/nova">‹ Nova aula</a></p>'}<h1>${existente ? (acrescentar ? 'Acrescentar uma parte' : 'Editar o texto da aula') : 'Colar uma aula'}</h1></div></section>
    <div class="cartao">
      <label for="texto" class="rotulo">Cole aqui as respostas da IA</label>
      <p class="ajuda">Pode colar todas as partes de uma vez ou uma embaixo da outra, conforme chegarem. O Kauê lê só os blocos de código. Se a IA refizer uma parte, cole a nova no fim: vale a última.</p>
      <textarea id="texto" class="texto-prova" spellcheck="false" placeholder="# AULA&#10;titulo: Expressionismo no Brasil&#10;...">${esc(existente ? existente.texto : '')}</textarea>
      <div class="acoes"><button class="botao principal" id="ler">Ler a aula</button>
        <a class="botao" href="${existente ? `#/aula/${id}` : '#/aula/nova'}">Cancelar</a></div>
    </div>
    <div id="resultado"></div>`;
  const ta = $('#texto');
  $('#ler').addEventListener('click', () => mostrarLeitura(ta, existente));
  if (existente && acrescentar) {
    ta.value = ta.value.replace(/\s*$/, '') + '\n\n';
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); ta.scrollTop = ta.scrollHeight;
  } else if (existente) mostrarLeitura(ta, existente);
  else ta.focus();
}

function irParaLinha(ta, linha) {
  const linhas = ta.value.split('\n');
  const ini = linhas.slice(0, linha - 1).join('\n').length + (linha > 1 ? 1 : 0);
  ta.focus();
  ta.setSelectionRange(ini, ini + (linhas[linha - 1] || '').length);
  const alturaLinha = parseFloat(getComputedStyle(ta).lineHeight) || 20;
  ta.scrollTop = Math.max(0, (linha - 4) * alturaLinha);
  ta.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

const itemMsg = (e, cls) => `<li class="${cls}"><button class="linha" data-linha="${e.linha}">linha ${e.linha}</button> ${esc(e.msg)}</li>`;

function resumoDaAula(res) {
  const r = res.resumo, a = res.aula || {};
  const turma = res.apostilas.find(x => !x.adaptada);
  const linhas = [];
  if (res.roteiro) linhas.push(`Roteiro: ${plural(r.blocos, 'bloco', 'blocos')}, ${r.minutos} minutos${a.duracaoMin && a.duracaoMin !== r.minutos ? ` <b class="alerta">(a aula tem ${a.duracaoMin})</b>` : ''}`);
  if (turma) linhas.push(`Apostila da turma: ${plural(turma.secoes.length, 'seção', 'seções')}, ${plural(turma.atividades.length, 'atividade', 'atividades')}`);
  res.apostilas.filter(x => x.adaptada).forEach(ap => linhas.push(`${esc(ap.nome)}: ${plural(ap.atividades.length, 'atividade', 'atividades')}${ap.copias ? `, ${plural(ap.copias, 'cópia', 'cópias')}` : ''}`));
  if (r.slides) linhas.push(plural(r.slides, 'slide', 'slides'));
  if (r.imagens) linhas.push(`${plural(r.imagens, 'imagem', 'imagens')} para anexar depois`);
  if (r.faltam.length && res.aula) linhas.push(`<span class="alerta">Ainda não veio: ${r.faltam.join(', ')}. Você pode acrescentar depois.</span>`);
  return linhas;
}

const PEDIDO_FORMATO = 'Reescreva esta parte no Formato Kauê – Aula, exatamente como no modelo do arquivo: tudo num único bloco de código; a primeira linha é só "# AULA" (na Parte 1), "## APOSTILA", "## ADAPTADA: nome da versão" ou "## SLIDES"; uma informação por linha, como campo: valor; sem negrito, sem tabelas e sem títulos com ####. Na apostila, escreva as atividades com "tipo:" e a resposta junto, como no modelo.';
// muitas linhas que o Kauê não reconhece: a IA provavelmente escreveu o texto comum
const foraDoFormato = res => res.erros.some(e => /Não encontrei a aula|Falta a Parte 1/.test(e.msg))
  || res.avisos.filter(e => /não reconhecida|fora de uma parte|fora do lugar|desconhecida/.test(e.msg)).length >= 4
  || res.erros.length >= 4;

function mostrarLeitura(ta, existente) {
  const res = lerAula(ta.value);
  const ok = !res.erros.length;
  const a = res.aula || {};
  $('#resultado').innerHTML = `
    <div class="cartao ${ok ? 'tudo-certo' : 'com-erros'}">
      <h2>${ok ? (res.avisos.length ? 'Aula lida, com avisos' : 'Aula lida sem erros') : 'A aula tem erros para corrigir'}</h2>
      ${res.aula ? `<p><b>${esc(a.titulo || 'Sem título')}</b>${[a.disciplina, a.turma].filter(Boolean).map(x => ' · ' + esc(x)).join('')}</p>` : ''}
      <ul class="resumo">${resumoDaAula(res).map(l => `<li>${l}</li>`).join('')}</ul>
      ${res.erros.length ? `<h3>Erros (${res.erros.length})</h3><ul class="msgs">${res.erros.map(e => itemMsg(e, 'erro')).join('')}</ul>` : ''}
      ${res.avisos.length ? `<h3>Avisos (${res.avisos.length})</h3><ul class="msgs">${res.avisos.map(e => itemMsg(e, 'avisoi')).join('')}</ul>` : ''}
      ${!ok ? '<p class="ajuda">Corrija no texto acima (toque em "linha" para ir até o ponto) e leia de novo. Se preferir, peça à IA para refazer a parte e cole a resposta nova no fim.</p>' : ''}
      ${foraDoFormato(res) ? `<div class="fora-formato"><h3>A IA saiu do Formato Kauê?</h3>
        <p>O Kauê lê a aula quando ela vem no Formato Kauê – Aula. Se a IA escreveu o texto comum, para o Word, copie a mensagem abaixo, mande na conversa com a IA e cole aqui a resposta nova.</p>
        <textarea class="msg-ia" id="msgIA" readonly rows="4">${esc(PEDIDO_FORMATO)}</textarea>
        <button class="botao" id="copiarMsg" type="button">Copiar a mensagem</button></div>` : ''}
      ${ok ? `<div class="acoes"><button class="botao principal" id="salvar">${existente ? 'Salvar as alterações' : 'Continuar'}</button></div>` : ''}
    </div>`;
  $$('#resultado .linha').forEach(b => b.addEventListener('click', () => irParaLinha(ta, Number(b.dataset.linha))));
  const bc = $('#copiarMsg');
  if (bc) bc.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(PEDIDO_FORMATO); aviso('Mensagem copiada. Cole na conversa com a IA.'); }
    catch { $('#msgIA').select(); aviso('Selecionei a mensagem: copie e cole na conversa com a IA.'); }
  });
  const bt = $('#salvar');
  if (bt) bt.addEventListener('click', async () => {
    bt.disabled = true;
    const idAula = await guardarAula(ta.value, res, existente);
    location.hash = `#/aula/${idAula}`;
  });
}

// guarda a aula a partir do texto já lido (colado ou escrito pelo formulário)
export async function guardarAula(texto, res, existente, opcoes = {}) {
  const a = res.aula || {};
  const aula = existente ? { ...existente } : { id: opcoes.id || uid() };
  if (!existente) {
    const escolas = await db.todos('escolas');
    const nome = (a.escola || '').toLowerCase().trim();
    const achou = escolas.find(e => nome && e.nome.toLowerCase().trim() === nome) || (escolas.length === 1 ? escolas[0] : null);
    aula.escolaId = achou ? achou.id : null;
  }
  Object.assign(aula, { texto, titulo: a.titulo || '', disciplina: a.disciplina || '', turma: a.turma || '', duracao: a.duracaoMin || null, slides: res.slides.length });
  await salvar(aula);
  await db.pedirArmazenamentoPersistente();
  aviso(existente ? 'Aula atualizada.' : 'Aula guardada neste aparelho.');
  return aula.id;
}

// ---------- uma aula ----------
function conferencia(res, arquivos, texto = '') {
  const r = res.roteiro, a = res.aula;
  const ok = [], atencao = [];
  if (r && a && a.duracaoMin) {
    const tempos = res.avisos.filter(x => /somam|começa aos|minuto 0|termina antes|falta o "tempo"/.test(x.msg));
    if (!tempos.length) ok.push(`Os blocos somam ${r.total} minutos, a duração da aula.`);
  }
  if (r && res.slides.length && r.blocos.some(b => b.slidesLista)) {
    const sl = res.avisos.filter(x => /slide/i.test(x.msg));
    if (!sl.length) ok.push(`Os ${res.slides.length} slides aparecem no roteiro.`);
  }
  const todas = res.apostilas.flatMap(ap => ap.atividades.map(q => ({ ap, q })));
  const semResposta = todas.filter(({ q }) => ['discursiva', 'pratica'].includes(q.tipo) && !q.resposta);
  if (todas.length && !semResposta.length) ok.push('Todas as atividades têm resposta no gabarito.');
  semResposta.forEach(({ ap, q }) => atencao.push(`${ap.adaptada ? ap.nome : 'Apostila da turma'}, atividade ${q.n}: sem a resposta esperada.`));
  const faltamImg = res.imagens.filter(i => !arquivos.get(i.chave));
  if (res.imagens.length && !faltamImg.length) ok.push('Todas as imagens estão anexadas.');
  if (faltamImg.length) atencao.push(`${plural(faltamImg.length, 'imagem ainda não foi anexada', 'imagens ainda não foram anexadas')}. Sem ela, sai um quadro com a descrição.`);
  res.resumo.faltam.forEach(f => atencao.push(`Ainda não veio: ${f}. Quando a IA entregar, toque em "Acrescentar uma parte".`));
  const fig = conferirFiguras(texto);
  if (fig.figuras.length || fig.cenas) ok.push(`Apoio visual: ${[fig.figuras.length && plural(fig.figuras.length, 'figura do banco', 'figuras do banco'), fig.cenas && plural(fig.cenas, 'cena de quadrinho', 'cenas de quadrinho')].filter(Boolean).join(' e ')}.`);
  if (fig.fora.length) atencao.push(`Fora do banco de imagens (sai um quadro para colar a figura): ${fig.fora.join(', ')}. Veja as palavras em Mais › Banco de imagens.`);
  if (fig.semPersonagem.length) atencao.push(`Personagem que não é da turma do Kauê (o balão sai sem desenho): ${fig.semPersonagem.join(', ')}.`);
  if (res.aula && !res.diario.length) atencao.push('Ainda não há o resumo para o diário. Escreva em "Editar no formulário".');
  res.avisos.forEach(x => atencao.push(x.msg));
  return { ok, atencao };
}

export async function telaAula(id) {
  liberar();
  const dados = await carregarAula(id);
  if (!dados) { location.hash = '#/aulas'; return; }
  const { aula, res } = dados;
  const a = res.aula || {};
  const escolas = await db.todos('escolas');
  const arquivos = await arquivosDaAula(aula, dados.escola);
  const conf = conferencia(res, arquivos, aula.texto);
  const turma = res.apostilas.find(x => !x.adaptada);
  const adaptadas = res.apostilas.filter(x => x.adaptada);

  const linhaImg = i => {
    const arq = arquivos.get(i.chave);
    return `<li class="img-item">${arq ? `<img src="${urlDe(arq.blob)}" alt="">` : `<div class="img-falta">${i.inserir ? 'inserir' : 'falta'}</div>`}
      <div><b>${esc(i.inserir ? (i.legenda || 'Imagem a inserir') : i.arquivo)}</b><br><span class="meta">${esc(i.onde.join(' · '))}</span></div>
      <label class="botao pequeno">${arq ? 'Trocar' : 'Anexar'}<input type="file" accept="image/*" data-chave="${esc(i.chave)}" hidden></label>
      ${arq ? `<button class="botao pequeno sutil" data-tirar="${esc(i.chave)}">Tirar</button>` : ''}</li>`;
  };
  const mat = (titulo, detalhe, href, extra = '') => `<div class="mat-item"><div><b>${titulo}</b><small>${detalhe}</small></div>${href ? `<a class="botao" href="${href}">PDF</a>` : ''}${extra}</div>`;

  tela().innerHTML = `
    <section class="cabeca"><div><p class="sobre">Aula${a.duracaoMin ? ` · ${a.duracaoMin} minutos` : ''}</p><h1>${esc(a.titulo || aula.titulo || 'Aula')}</h1>
      <p class="meta">${[a.disciplina, a.turma, a.professor && semTituloProf(a.professor)].filter(Boolean).map(esc).join(' · ')}</p>
      <p class="meta pequeno carimbo">${aula.criada ? `Criada em ${esc(descreverCarimbo(aula.criada))}` : ''}${aula.alterada && (!aula.criada || aula.alterada.em !== aula.criada.em) ? ` · Alterada em ${esc(descreverCarimbo(aula.alterada))}` : ''}</p></div></section>
    ${res.erros.length ? `<div class="cartao com-erros"><b>O texto desta aula tem erros.</b> <a href="#/aula/${id}/texto">Corrigir</a></div>` : ''}

    <div class="cartao ${conf.atencao.length ? 'lembrete' : 'tudo-certo'}" id="conferencia"><h2>Conferência</h2>
      <ul class="conferencia">${conf.ok.map(t => `<li class="ok">${esc(t)}</li>`).join('')}${conf.atencao.map(t => `<li class="atencao">${esc(t)}</li>`).join('')}</ul>
      <p class="ajuda">O Kauê confere os tempos, os slides e as respostas. O conteúdo, quem revisa é você.</p></div>

    <div class="grade-cartoes">
    <div class="cartao"><h2>1. Escola e cabeçalho</h2>
      <select id="escola" class="campo-form"><option value="">Sem escola cadastrada (usa o nome da aula)</option>${escolas.map(e => `<option value="${e.id}" ${e.id === aula.escolaId ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}</select>
      <p class="ajuda">O cabeçalho da escola vai na apostila. <a href="#/escola/nova">Cadastrar uma escola</a></p></div>
    <div class="cartao"><h2>2. Imagens</h2>
      ${res.imagens.length ? `<ul class="imgs">${res.imagens.map(linhaImg).join('')}</ul><p class="ajuda">A mesma imagem vale para a apostila e para o slide. Imagem que faltar sai como um quadro com a descrição.</p>` : '<p class="ajuda">Esta aula não usa imagens.</p>'}</div>
    </div>

    <div class="cartao destaque"><h2>3. Material para imprimir</h2>
      <div class="material">
        ${res.roteiro || res.apostilas.length ? mat('Roteiro do professor', 'Tempos, falas, perguntas, apoios, gabaritos e notas dos slides', `#/aula/${id}/imprimir/roteiro`) : ''}
        ${turma ? mat('Apostila da turma', `${plural(turma.secoes.length, 'seção', 'seções')}, ${plural(turma.atividades.length, 'atividade', 'atividades')}`, `#/aula/${id}/imprimir/turma`) : ''}
        ${adaptadas.map(ap => mat(esc(ap.nome), [ap.copias && plural(ap.copias, 'cópia', 'cópias'), ap.apoios.includes('visao') ? 'letra 18' : 'letra 14', ap.apoios.map(k => APOIOS[k]).join(', ')].filter(Boolean).join(' · '), `#/aula/${id}/imprimir/${ap.chave}`)).join('')}
      </div>
      ${adaptadas.length ? '<p class="ajuda">A folha do aluno não diz "adaptada": só o rodapé traz uma sigla discreta (A1, A2…) para você separar as cópias.</p>' : ''}
    </div>

    <div class="cartao"><h2>4. Slides</h2>
      ${res.slides.length ? `<p>${plural(res.slides.length, 'slide', 'slides')}: o primeiro é a abertura e o último, o encerramento. Cores: <b>${esc(temaDe(aula.temaSlides).nome)}</b> (dá para trocar em Ver e apresentar).</p>
      <div class="acoes"><a class="botao principal" href="#/aula/${id}/slides">Ver e apresentar</a><button class="botao" id="pptx">Baixar em PowerPoint</button></div>
      <p class="ajuda">No PowerPoint ou no Google Apresentações, você pode mudar o visual. As notas de cada slide vão junto.</p>`
      : '<p class="ajuda">Esta aula ainda não tem slides. Quando a IA entregar a parte dos slides, toque em "Acrescentar uma parte".</p>'}</div>

    <div class="cartao" id="diario"><h2>5. Resumo para o diário</h2>
      ${res.diario.length ? `${res.diario.map((d, i) => `<div class="diario-item">
        ${res.diario.length > 1 ? `<h3>Horário ${d.n}</h3>` : ''}
        <p class="diario-texto">${esc(d.texto)}</p>
        <p class="meta pequeno ${d.texto.length > LIMITE_DIARIO ? 'alerta' : ''}">${d.texto.length} de ${LIMITE_DIARIO} caracteres</p>
        <div class="acoes"><button class="botao principal" data-copiar="${i}">Copiar para o diário</button>
          ${d.atividade ? `<button class="botao pequeno sutil" data-copiar-parte="conteudo" data-i="${i}">Só o conteúdo</button><button class="botao pequeno sutil" data-copiar-parte="atividade" data-i="${i}">Só a atividade</button>` : ''}</div></div>`).join('')}
        <p class="ajuda">Depois da aula, confira: se algo mudou, ajuste em <a href="#/aula/${id}/formulario">Editar no formulário</a>. Não escreva nomes de alunos no resumo.</p>`
      : `<p class="ajuda">Esta aula ainda não tem o resumo para o diário: o conteúdo trabalhado e, se quiser, a atividade, em até ${LIMITE_DIARIO} caracteres, prontos para copiar e colar no diário online.</p>
        <div class="acoes"><a class="botao" href="#/aula/${id}/formulario?diario">Escrever o resumo</a></div>`}</div>

    <div class="cartao"><h2>Mais</h2><div class="acoes">
      <a class="botao" href="#/aula/${id}/formulario">Editar no formulário</a>
      <a class="botao" href="#/aula/${id}/texto?acrescentar">Acrescentar uma parte</a>
      <a class="botao" href="#/aula/${id}/texto">Editar o texto</a>
      <button class="botao" id="exportar">Enviar para outro aparelho</button>
      <button class="botao perigo" id="excluir">Excluir</button></div>
      <p class="ajuda">"Acrescentar uma parte" abre o texto no fim, para colar a próxima resposta da IA ou uma parte refeita.</p></div>`;

  $('#escola').addEventListener('change', async e => { aula.escolaId = e.target.value || null; await salvar(aula); telaAula(id); });
  $$('input[type=file][data-chave]').forEach(inp => inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    const blob = await prepararImagem(f);
    const { largura, altura } = await medirImagem(blob);
    await db.guardar('arquivos', { id: `${aula.id}::${inp.dataset.chave}`, dono: aula.id, chave: inp.dataset.chave, nome: f.name, tipo: blob.type || f.type, blob, largura, altura });
    await salvar(aula); aviso('Imagem anexada.'); telaAula(id);
  }));
  $$('[data-tirar]').forEach(b => b.addEventListener('click', async () => { await db.apagar('arquivos', `${aula.id}::${b.dataset.tirar}`); await salvar(aula); telaAula(id); }));
  const bp = $('#pptx'); if (bp) bp.addEventListener('click', () => baixarPptx(id, bp));
  const copiar = async (texto, ok) => {
    try { await navigator.clipboard.writeText(texto); aviso(ok); }
    catch { aviso('Não consegui copiar sozinho. Selecione o texto do resumo e copie.', 'erro'); }
  };
  $$('[data-copiar]').forEach(b => b.addEventListener('click', () => copiar(res.diario[Number(b.dataset.copiar)].texto, 'Resumo copiado. Cole no diário online.')));
  $$('[data-copiar-parte]').forEach(b => b.addEventListener('click', () => {
    const d = res.diario[Number(b.dataset.i)];
    copiar(b.dataset.copiarParte === 'conteudo' ? d.conteudo : d.atividade, b.dataset.copiarParte === 'conteudo' ? 'Conteúdo copiado.' : 'Atividade copiada.');
  }));
  $('#exportar').addEventListener('click', async () => {
    await garantirNomeAparelho();
    baixar(`kaue-aula-${nomeArquivo(aula.titulo)}-${await sufixoArquivo()}.json`, new Blob([JSON.stringify(await backupDaAula(aula.id))], { type: 'application/json' }));
  });
  $('#excluir').addEventListener('click', async () => {
    if (!confirm(`Excluir a aula "${aula.titulo}"? As imagens dela também saem deste aparelho. Não dá para desfazer.`)) return;
    await db.apagarArquivosDe(aula.id); await db.apagar('aulas', aula.id); await db.apagar('config', `rascunho:aula:${aula.id}`);
    aviso('Aula excluída.'); location.hash = '#/aulas';
  });
}

async function baixarPptx(id, botao) {
  const antes = botao.textContent;
  botao.disabled = true; botao.textContent = 'Gerando…';
  try {
    const { slidesPptx } = await import('./slides-pptx.js');
    const { aula, res, escola } = await carregarAula(id);
    const blob = await slidesPptx(res, await arquivosDaAula(aula, escola), aula.temaSlides || TEMA_PADRAO);
    baixar(`slides-${nomeArquivo(aula.titulo)}.pptx`, blob);
  } catch (e) { console.error(e); aviso('Não consegui gerar o PowerPoint: ' + e.message, 'erro'); }
  finally { botao.disabled = false; botao.textContent = antes; }
}

// ---------- imprimir: roteiro, apostila da turma, adaptadas ----------
export async function telaImprimirAula(id, qual) {
  liberar();
  const dados = await carregarAula(id);
  if (!dados) { location.hash = '#/aulas'; return; }
  const { aula, res, escola } = dados;
  const arquivos = await arquivosDaAula(aula, escola);
  const mapa = new Map([...arquivos].map(([k, x]) => [k, urlDe(x.blob)]));
  const ap = qual === 'roteiro' ? null : res.apostilas.find(x => x.chave === qual);
  if (qual !== 'roteiro' && !ap) { location.hash = `#/aula/${id}`; return; }
  const rotulo = qual === 'roteiro' ? 'Roteiro do professor' : ap.adaptada ? ap.nome : 'Apostila da turma';
  document.body.classList.add('modo-impressao');
  tela().innerHTML = `
    <div class="barra-impressao nao-imprimir">
      <a class="botao" href="#/aula/${id}">‹ Voltar</a>
      <div class="barra-titulo"><b>${esc(aula.titulo || 'Aula')}</b> · ${esc(rotulo)}</div>
      <button class="botao principal" id="imprimir" disabled>Imprimir ou salvar PDF</button>
    </div>
    <p class="dica-impressao nao-imprimir" id="encaixe">Montando as folhas…</p>
    <p class="dica-impressao nao-imprimir apoio-impressao">${esc(AVISO_IMPRIMIR)}</p>
    ${CHAVE_FIGURAS_PB}
    <div class="folhas" id="folhas" style="--fonte-prova:${FONTES_PROVA.atkinson.css}"></div>`;
  const v = qual === 'roteiro' ? partesDoRoteiro(res)
    : partesDaApostila(ap, res, { escola, urls: mapa, info: { professor: res.aula.professor || await professorPadrao(escola) } });
  const tam = v.tamanho || 10.5;
  const resumo = await diagramar($('#folhas'), [v], { tamanho: tam, tamanhoAdaptada: tam, minimo: qual === 'roteiro' ? 0.9 : 0.95, minimoAdaptada: 1, tetoAdaptada: null });
  if (!$('#encaixe')) return;
  const pags = resumo[0].paginas[0];
  $('#encaixe').innerHTML = `<b>${plural(pags, 'página', 'páginas')}${ap && ap.copias ? ` · ${plural(ap.copias, 'cópia', 'cópias')}` : ''}.</b> As folhas já vêm no tamanho certo: na janela de impressão, deixe a escala em <b>100%</b> (ou Padrão) e escolha <b>Salvar como PDF</b> ou a sua impressora.${ap && ap.apoios.includes('visao') ? ' Esta versão usa letra 18.' : ''}`;
  $('#imprimir').disabled = false;
  ligarChaveFigurasPB();
  document.title = `${aula.titulo || 'Aula'} – ${rotulo}`;
  $('#imprimir').addEventListener('click', () => window.print());
  window.addEventListener('hashchange', () => { document.title = 'Kauê'; }, { once: true });
}

// ---------- slides: ver, apresentar, PDF, PowerPoint ----------
export async function telaSlides(id) {
  liberar();
  const dados = await carregarAula(id);
  if (!dados) { location.hash = '#/aulas'; return; }
  const { aula, res, escola } = dados;
  if (!res.slides.length) { location.hash = `#/aula/${id}`; return; }
  const arquivos = await arquivosDaAula(aula, escola);
  const mapa = new Map([...arquivos].map(([k, x]) => [k, urlDe(x.blob)]));
  document.body.classList.add('modo-impressao', 'modo-slides');
  document.getElementById('css-paginas').textContent = '@page { size: 254mm 142.875mm; margin: 0; }';
  tela().innerHTML = `
    <div class="barra-impressao nao-imprimir">
      <a class="botao" href="#/aula/${id}">‹ Voltar</a>
      <div class="barra-titulo"><b>${esc(aula.titulo || 'Aula')}</b> · ${plural(res.slides.length, 'slide', 'slides')}</div>
      <div class="acoes-barra"><button class="botao principal" id="apresentar">Apresentar</button><button class="botao" id="pdf">Salvar em PDF</button><button class="botao" id="pptx">PowerPoint</button></div>
    </div>
    <div class="dica-impressao nao-imprimir">
      <fieldset class="temas"><legend>Cores dos slides</legend>
        ${Object.entries(TEMAS_SLIDES).map(([k, t]) => `<label class="tema-op"><input type="radio" name="tema" value="${k}" ${k === (aula.temaSlides || TEMA_PADRAO) ? 'checked' : ''}>
          <span class="amostra" aria-hidden="true"><i style="background:${t.abertura.fundo}"></i><i style="background:${t.conteudo.fundo}"></i><i style="background:${t.conteudo.destaque}"></i><i style="background:${t.encerramento.fundo}"></i></span>${esc(t.nome)}</label>`).join('')}
      </fieldset>
      <p class="apoio-impressao">${esc(AVISO_APOIO)}</p>
      <p>Em <b>Apresentar</b>, passe os slides com as setas, a barra de espaço ou um toque nas laterais da tela; Esc sai. Toque num slide para começar por ele.
      <label class="chave inline"><input type="checkbox" id="verNotas"><span>Mostrar as notas do professor</span></label></p></div>
    <div class="slides-deck" id="deck"></div>`;
  const montarDeck = () => {
    $('#deck').innerHTML = slidesHTML(res, mapa, aula.temaSlides || TEMA_PADRAO);
    // notas embaixo de cada slide, só na tela
    $$('#deck .slide').forEach((el, k) => {
      const s = res.slides[Number(el.dataset.n) - 1];
      if (s.notas) el.insertAdjacentHTML('afterend', `<div class="sl-notas nao-imprimir" ${$('#verNotas').checked ? '' : 'hidden'}><b>Notas · slide ${s.n}</b> ${esc(s.notas)}</div>`);
      el.addEventListener('click', () => apresentar(k));
    });
  };
  montarDeck();
  $$('input[name=tema]').forEach(r => r.addEventListener('change', async () => {
    aula.temaSlides = r.value; await salvar(aula); montarDeck();
    aviso(`Cores: ${temaDe(r.value).nome}. Vale para a apresentação, o PDF e o PowerPoint.`);
  }));
  $('#verNotas').addEventListener('change', e => $$('.sl-notas').forEach(n => { n.hidden = !e.target.checked; }));
  $('#apresentar').addEventListener('click', () => apresentar(0));
  $('#pdf').addEventListener('click', () => window.print());
  $('#pptx').addEventListener('click', () => baixarPptx(id, $('#pptx')));
  document.title = `${aula.titulo || 'Aula'} – Slides`;
  window.addEventListener('hashchange', () => { document.title = 'Kauê'; document.body.classList.remove('modo-slides'); }, { once: true });
}

function apresentar(inicio) {
  const slides = $$('#deck .slide');
  if (!slides.length) return;
  const cont = document.createElement('div');
  cont.className = 'apresentacao nao-imprimir';
  cont.setAttribute('role', 'dialog'); cont.setAttribute('aria-label', 'Apresentação dos slides');
  cont.innerHTML = '<div class="ap-palco"></div><div class="ap-contador"></div><button class="ap-sair" type="button" aria-label="Sair da apresentação">×</button>';
  document.body.appendChild(cont);
  const palco = cont.querySelector('.ap-palco');
  let i = Math.max(0, Math.min(slides.length - 1, inicio));
  const mostrar = () => {
    palco.innerHTML = '';
    palco.appendChild(slides[i].cloneNode(true));
    cont.querySelector('.ap-contador').textContent = `${i + 1} / ${slides.length}`;
  };
  const ir = d => { const n = i + d; if (n >= 0 && n < slides.length) { i = n; mostrar(); } };
  const sair = () => {
    document.removeEventListener('keydown', tecla);
    document.removeEventListener('fullscreenchange', saiuTela);
    window.removeEventListener('hashchange', sair);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    cont.remove();
  };
  const tecla = e => {
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); ir(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); ir(-1); }
    else if (e.key === 'Home') { i = 0; mostrar(); }
    else if (e.key === 'End') { i = slides.length - 1; mostrar(); }
    else if (e.key === 'Escape') sair();
  };
  const saiuTela = () => { if (!document.fullscreenElement) sair(); };
  document.addEventListener('keydown', tecla);
  document.addEventListener('fullscreenchange', saiuTela);
  window.addEventListener('hashchange', sair);
  cont.querySelector('.ap-sair').addEventListener('click', e => { e.stopPropagation(); sair(); });
  palco.addEventListener('click', e => { ir(e.clientX < window.innerWidth * 0.3 ? -1 : 1); });
  let x0 = null;
  palco.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  palco.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) { ir(dx < 0 ? 1 : -1); e.preventDefault(); }
  });
  mostrar();
  if (cont.requestFullscreen) cont.requestFullscreen().catch(() => {});
}

