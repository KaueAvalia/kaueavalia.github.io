// Kauê — Agenda: os horários da semana, o planejamento de cada turma e disciplina, os dias sem aula
// e, em cada horário, o que dar e o resumo para o diário. Tudo no aparelho, sem internet.
import * as db from './db.js';
import {
  organizar, hojeISO, ehData, somarDias, diaDaSemana, segundaDaSemana, dataBR, diaMesBR, dataPorExtenso, minutos, hora, DIAS, DIAS_CURTOS,
  aulasDaData, aulasDoPeriodo, previsao, proximas, nomeDaFrente, tituloDaUnidade, contaDaUnidade, resumoSugerido, chaveEscola,
  feriadosNacionais, feriadoEm, periodoEm, periodosIguais, DIVISOES, horarioAtivo, idDoRegistro, motivoSemAula,
} from './agenda-calendario.js';
import { agendaDaPlanilha, abasDaAgenda, planoPorParte, textoDoPeriodo } from './agenda-planilha.js';
import { lerPlanejamento, abaDoPlanejamento, avisoDoTexto } from './formato-planejamento.js';
import { lerPlanilha } from './ler-planilha.js';
import { montarXlsx } from './xlsx.js';
import { lerAula, textoDoDiario, LIMITE_DIARIO } from './formato-aula.js';
import { backupDaAgenda } from './backup.js';
import { carimbo, aparelho, dataHora, sufixoArquivo } from './aparelho.js';
import { garantirNomeAparelho } from './nome-aparelho.js';
import { $, $$, esc, uid, baixar, nomeArquivo, aviso } from './util.js';

const tela = () => document.getElementById('tela');
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const maiuscula = s => s.charAt(0).toUpperCase() + s.slice(1);
export const AVISO_DIARIO = 'Não escreva nomes de alunos. Confira antes de colar: o registro no diário é de responsabilidade de quem usa.';

// ---------- dados ----------
async function carregar() {
  const itens = await db.todos('agenda');
  return { itens, ctx: organizar(itens, { hoje: hojeISO() }) };
}
async function salvar(item) {
  const novo = { ...item, alterado: await carimbo() };
  delete novo.apagado;
  await db.guardar('agenda', novo);
  return novo;
}
async function apagarItem(item) {
  await db.guardar('agenda', { id: item.id, tipo: item.tipo, apagado: true, alterado: await carimbo() });
}
async function textoGerado() {
  const a = await aparelho();
  return `Gerado pelo Kauê em ${dataHora(new Date().toISOString())}${a.nome ? ' · ' + a.nome : ''}`;
}
// redesenha a tela sem perder o lugar nem o campo em que se estava
async function redesenhar(fn) {
  const y = window.scrollY;
  const foco = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
  await fn();
  window.scrollTo(0, y);
  if (foco) { const el = document.querySelector(`[data-k="${CSS.escape(foco)}"]`); if (el) el.focus(); }
}
async function copiarTexto(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* tenta do jeito antigo */ }
  const ta = document.createElement('textarea');
  ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
// as aulas do Kauê ligadas ao planejamento: título e resumo para o diário
async function aulasLigadas(ids) {
  const mapa = new Map();
  for (const id of new Set(ids.filter(Boolean))) {
    const a = await db.pegar('aulas', id);
    if (!a) continue;
    let diario = [];
    try { diario = lerAula(a.texto || '').diario || []; } catch (e) { diario = []; }
    mapa.set(id, { id, titulo: a.titulo || 'Aula sem título', diario });
  }
  return mapa;
}

const ABAS = [['#/agenda', 'Dia'], ['#/agenda/semana', 'Semana'], ['#/agenda/horarios', 'Horários'], ['#/agenda/planejamento', 'Planejamento'], ['#/agenda/calendario', 'Dias sem aula']];
const abas = ativa => `<nav class="abas-agenda nao-imprimir" aria-label="Partes da agenda">${ABAS.map(([h, t]) => `<a href="${h}"${h === ativa ? ' class="ativa" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
const cabeca = (titulo, sub = '', voltar = '') => `<section class="cabeca"><div><p class="sobre">${voltar || 'Agenda'}</p><h1>${titulo}</h1>${sub ? `<p class="meta">${sub}</p>` : ''}</div></section>`;

function comecoDaAgenda() {
  return `<div class="cartao comece-aqui comece-agenda">
    <h2>Monte a sua agenda</h2>
    <p>Preencha uma vez. A agenda mostra o que dar em cada horário, empurra o planejamento quando não há aula e deixa o resumo pronto para o diário.</p>
    <ol class="passos-comece">
      <li><b>Meus horários</b><p>As turmas e disciplinas e a grade da semana.</p><p class="acao-passo"><a href="#/agenda/horarios">Preencher os horários</a></p></li>
      <li><b>Planejamento</b><p>Os temas de cada turma e disciplina, divididos em partes, com o número de aulas.</p></li>
      <li><b>Dias sem aula</b><p>Os feriados nacionais já estão lá. Acrescente os recessos e os feriados da sua cidade.</p></li>
    </ol>
    <p class="ajuda">Prefere planilha? <a href="#/agenda/planilha">Preencha o modelo no Excel, no LibreOffice ou no Google Planilhas e abra aqui</a>.
      Fez o planejamento com a IA? <a href="#/agenda/colar">Cole aqui o que o Assistente Kauê entregou</a>.</p>
  </div>`;
}

// ---------- resumo para o diário de uma aula ----------
function resumosDe(oc, aulas) {
  const n = oc.frente.resumoPor === 'aula' ? 1 : oc.slots.length;
  const reg = oc.registro;
  const ligada = oc.unidade && oc.unidade.aulaId ? aulas.get(oc.unidade.aulaId) : null;
  const diario = ligada ? ligada.diario : [];
  return Array.from({ length: n }, (_, i) => {
    const r = reg && reg.resumos && reg.resumos[i];
    if (r && (r.conteudo || r.atividade)) return { conteudo: r.conteudo || '', atividade: r.atividade || '', origem: 'salvo' };
    const d = diario[i] || diario[0];
    if (d) return { conteudo: d.conteudo || '', atividade: d.atividade || '', origem: 'aula' };
    if (oc.unidade) return { ...resumoSugerido(oc.unidade), origem: 'sugestao' };
    return { conteudo: '', atividade: '', origem: 'vazio' };
  });
}
const ORIGEM = { salvo: 'escrito por você', aula: 'veio da aula do Kauê', sugestao: 'sugestão a partir do planejamento: ajuste', vazio: '' };

function cartaoAula(oc, ctx, aulas) {
  const f = oc.frente, reg = oc.registro, estado = reg ? reg.estado : '';
  const chave = chaveEscola(f.escola);
  const periodo = periodoEm(oc.data, chave, ctx);
  const passou = oc.data < ctx.hoje, hoje = oc.data === ctx.hoje;
  const dupla = oc.slots.length > 1;
  const etiqueta = estado === 'dada' ? '<span class="etq-estado dada">Aula dada</span>' : oc.semAula ? '<span class="etq-estado sem">Sem aula</span>'
    : passou ? '<span class="etq-estado pendente">Não marcada</span>' : '';
  const topo = `<div class="ag-topo"><span class="ag-hora">${esc(oc.inicio)}–${esc(oc.fim)}</span>${dupla ? '<span class="etq-estado">aula dupla</span>' : ''}${etiqueta}</div>
    <h3>${esc(nomeDaFrente(f))}</h3>${[f.escola, f.ano, periodo && periodo.nome].filter(Boolean).length ? `<p class="meta">${[f.escola, f.ano, periodo && periodo.nome].filter(Boolean).map(esc).join(' · ')}</p>` : ''}`;
  if (oc.semAula) {
    const s = oc.semAula;
    let corpo;
    if (s.tipo === 'provavel') corpo = `<p class="ag-sem">Provavelmente sem aula: <b>${esc(s.motivo)}</b> é ponto facultativo. Confirme com a escola.</p>
      <div class="acoes"><button class="botao pequeno" data-acao="temAula">A escola vai ter aula</button></div>`;
    else if (s.tipo === 'feriado') corpo = `<p class="ag-sem">Sem aula: <b>${esc(s.motivo)}</b> (feriado nacional).</p>
      <div class="acoes"><button class="botao pequeno sutil" data-acao="temAula">Nesta escola tem aula</button></div>`;
    else if (s.tipo === 'folga') corpo = `<p class="ag-sem">Sem aula: <b>${esc(s.motivo)}</b>.</p><p class="ajuda"><a href="#/agenda/calendario">Ver os dias sem aula</a></p>`;
    else corpo = `<p class="ag-sem">Não houve aula. O planejamento passou para o próximo horário.</p>
      <label class="rotulo" for="mot-${esc(oc.id)}">Motivo <span class="meta">(opcional)</span></label>
      <input class="campo-form" id="mot-${esc(oc.id)}" data-motivo value="${esc(reg.motivo || '')}" maxlength="80" placeholder="Ex.: conselho de classe, passeio, falta de luz">
      <div class="acoes"><button class="botao pequeno" data-acao="desfazer">Desfazer</button></div>`;
    return `<article class="cartao aula-agenda sem-aula" data-oc="${esc(oc.id)}">${topo}${corpo}</article>`;
  }
  const u = oc.unidade;
  const ligada = u && u.aulaId ? aulas.get(u.aulaId) : null;
  const oque = u ? `<p class="ag-tema"><b>${esc(tituloDaUnidade(u))}</b> <span class="meta">· ${esc(contaDaUnidade(u))}</span></p>
      ${ligada ? `<p class="ag-ligada"><a href="#/aula/${esc(ligada.id)}">Abrir a aula: ${esc(ligada.titulo)}</a></p>` : ''}`
    : `<p class="ag-fim">O planejamento desta turma e disciplina acabou. <a href="#/agenda/plano/${esc(f.id)}">Acrescentar temas</a></p>`;
  const marcar = estado === 'dada'
    ? `<div class="acoes"><button class="botao pequeno" data-acao="desfazer">Desfazer</button>${u ? `<button class="botao pequeno sutil" data-acao="maisUma">Precisa de mais uma aula para esta parte</button>` : ''}
        <a class="botao pequeno sutil" href="#/observacoes/anotar?turma=${encodeURIComponent(f.turma || '')}&data=${esc(oc.data)}">Anotar observação</a></div>`
    : `<div class="acoes">${passou && !reg ? '<p class="ag-pendente">Deu esta aula? Marque para o planejamento seguir certo.</p>' : ''}
        <button class="botao pequeno principal" data-acao="dada">Aula dada</button><button class="botao pequeno" data-acao="semAula">Não houve aula</button></div>`;
  const resumos = resumosDe(oc, aulas);
  const aberto = (passou || hoje) ? ' open' : '';
  const diario = `<details class="ag-diario"${aberto}><summary>Resumo para o diário${resumos[0].origem && ORIGEM[resumos[0].origem] ? ` <span class="meta">· ${ORIGEM[resumos[0].origem]}</span>` : ''}</summary>
    ${resumos.map((r, i) => {
      const n = textoDoDiario(r).length;
      return `<div class="ag-resumo" data-i="${i}">
      ${resumos.length > 1 ? `<p class="etq">Horário ${i + 1} · ${esc(oc.slots[i].inicio)}</p>` : ''}
      <label class="rotulo" for="c-${esc(oc.id)}-${i}">Conteúdo</label>
      <textarea class="campo-form" rows="2" id="c-${esc(oc.id)}-${i}" data-campo="conteudo" data-i="${i}">${esc(r.conteudo)}</textarea>
      <label class="rotulo" for="a-${esc(oc.id)}-${i}">Atividade <span class="meta">(opcional)</span></label>
      <textarea class="campo-form" rows="2" id="a-${esc(oc.id)}-${i}" data-campo="atividade" data-i="${i}">${esc(r.atividade)}</textarea>
      <div class="ag-contador"><span class="${n > LIMITE_DIARIO ? 'alerta' : 'meta'}" data-contador="${i}">${n} de ${LIMITE_DIARIO} caracteres</span>
        <button class="botao pequeno principal" data-copiar="${i}">Copiar para o diário</button></div></div>`;
    }).join('')}
    <p class="ajuda aviso-diario">${esc(AVISO_DIARIO)}</p></details>`;
  return `<article class="cartao aula-agenda${estado === 'dada' ? ' dada' : ''}" data-oc="${esc(oc.id)}">${topo}${oque}${marcar}${diario}</article>`;
}

// as ações dos cartões de aula (no Dia e no Início)
function ligarCartoes(raiz, lista, ctx, aulas, redesenhe) {
  const porId = new Map(lista.map(o => [o.id, o]));
  const registro = async (oc, mudancas) => {
    const atual = oc.registro || { id: oc.id, tipo: 'registro', data: oc.data, horarioId: oc.slots[0].id, frenteId: oc.frente.id, estado: '', unidade: null, motivo: '', resumos: [] };
    oc.registro = await salvar({ ...atual, ...mudancas });
    return oc.registro;
  };
  const lerResumos = art => {
    const n = $$('.ag-resumo', art).length;
    return Array.from({ length: n }, (_, i) => ({ conteudo: $(`textarea[data-campo="conteudo"][data-i="${i}"]`, art).value.trim(), atividade: $(`textarea[data-campo="atividade"][data-i="${i}"]`, art).value.trim() }));
  };
  const espera = new Map();
  raiz.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-acao], [data-copiar]');
    const art = ev.target.closest('[data-oc]');
    if (!b || !art) return;
    const oc = porId.get(art.dataset.oc);
    if (!oc) return;
    if (b.dataset.copiar != null) {
      const r = lerResumos(art)[Number(b.dataset.copiar)];
      if (!r.conteudo) { aviso('Escreva o conteúdo antes de copiar.', 'erro'); return; }
      await registro(oc, { resumos: lerResumos(art) });
      const texto = textoDoDiario(r);
      const ok = await copiarTexto(texto);
      if (!ok) aviso('Não consegui copiar. Selecione o texto e copie à mão.', 'erro');
      else if (texto.length > LIMITE_DIARIO) aviso(`Copiado, mas passou de ${LIMITE_DIARIO} caracteres: encurte antes de colar, ou o diário pode cortar o fim.`, 'erro');
      else aviso('Resumo copiado. Cole no diário online da escola.');
      return;
    }
    const acao = b.dataset.acao;
    b.disabled = true;
    if (acao === 'dada') { await registro(oc, { estado: 'dada', unidade: oc.unidade ? oc.unidade.chave : null, motivo: '' }); aviso('Aula marcada como dada.'); }
    else if (acao === 'semAula') { await registro(oc, { estado: 'sem-aula', unidade: null }); aviso('Pronto: o planejamento passou para o próximo horário.'); }
    else if (acao === 'desfazer') { await registro(oc, { estado: '', unidade: null, motivo: '' }); }
    else if (acao === 'temAula') {
      const f = oc.frente;
      await salvar({ id: `letivo:${oc.data}:${chaveEscola(f.escola) || 'todas'}`, tipo: 'diaLetivo', data: oc.data, escola: f.escola || '' });
      aviso(`Pronto: ${dataBR(oc.data)} conta como dia de aula${f.escola ? ` em ${f.escola}` : ''}.`);
    } else if (acao === 'maisUma' && oc.unidade) {
      const f = (await db.pegar('agenda', oc.frente.id)) || oc.frente;
      const t = (f.temas || []).find(x => x.id === oc.unidade.tema.id);
      const p = t && t.partes.find(x => x.id === oc.unidade.parte.id);
      if (p) {
        p.aulas = (Number(p.aulas) || 0) + 1;
        await salvar(f);
        aviso(`Mais uma aula para "${tituloDaUnidade(oc.unidade)}". A próxima aula continua nela.`);
      }
    }
    await redesenhe();
  });
  raiz.addEventListener('input', ev => {
    const art = ev.target.closest('[data-oc]');
    if (!art) return;
    const oc = porId.get(art.dataset.oc);
    if (ev.target.matches('textarea[data-campo]')) {
      const i = ev.target.dataset.i;
      const r = lerResumos(art)[Number(i)];
      const n = textoDoDiario(r).length;
      const c = $(`[data-contador="${i}"]`, art);
      c.textContent = `${n} de ${LIMITE_DIARIO} caracteres`;
      c.className = n > LIMITE_DIARIO ? 'alerta' : 'meta';
      clearTimeout(espera.get(oc.id));
      espera.set(oc.id, setTimeout(() => registro(oc, { resumos: lerResumos(art) }), 700));
    } else if (ev.target.matches('[data-motivo]')) {
      clearTimeout(espera.get(oc.id));
      espera.set(oc.id, setTimeout(() => registro(oc, { motivo: ev.target.value.trim() }), 700));
    }
  });
}

// ---------- Dia ----------
export async function telaAgenda() {
  const { ctx } = await carregar();
  const hoje = ctx.hoje;
  let dia = params().get('dia');
  if (!ehData(dia)) dia = hoje;
  if (!ctx.frentes.length) {
    tela().innerHTML = `${cabeca('Agenda')}${abas('#/agenda')}${comecoDaAgenda()}`;
    return;
  }
  const temSabado = ctx.horarios.some(h => h.dia === 6);
  const passo = (d, n) => { let x = somarDias(d, n); for (let i = 0; i < 3 && (diaDaSemana(x) === 0 || (!temSabado && diaDaSemana(x) === 6)); i++) x = somarDias(x, n); return x; };
  const antes = passo(dia, -1), depois = passo(dia, 1);
  const lista = aulasDaData(ctx, dia);
  const aulas = await aulasLigadas(lista.map(o => o.unidade && o.unidade.aulaId));
  const fe = feriadoEm(dia);
  const geral = motivoSemAula(dia, '\u0000', ctx);
  const faixa = fe ? `<div class="cartao dica ag-faixa">${fe.provavel ? `<b>${esc(fe.nome)}</b>: ponto facultativo. Provavelmente sem aula; confirme com a escola.` : `<b>${esc(fe.nome)}</b>: feriado nacional.`}</div>`
    : geral && geral.tipo === 'folga' ? `<div class="cartao dica ag-faixa"><b>${esc(geral.motivo)}</b>: sem aula em todas as escolas.</div>` : '';
  let vazio = '';
  if (!lista.length) {
    const prox = ctx.frentes.map(f => proximas(f, ctx, somarDias(dia, 1), 1)[0]).filter(Boolean).sort((a, b) => a.data.localeCompare(b.data) || (minutos(a.inicio) - minutos(b.inicio)))[0];
    vazio = `<div class="cartao vazio-dia"><p><b>Nenhuma aula ${dia === hoje ? 'hoje' : 'neste dia'}.</b></p>
      ${prox ? `<p class="meta">Próxima: <a href="#/agenda?dia=${prox.data}">${esc(maiuscula(dataPorExtenso(prox.data)))}, ${esc(prox.inicio)}</a> · ${esc(nomeDaFrente(prox.frente))}</p>` : ''}</div>`;
  }
  const desenhar = async () => {
    tela().innerHTML = `<div id="ag">
      ${cabeca(dia === hoje ? 'Hoje' : maiuscula(DIAS[diaDaSemana(dia)]), `${dia === hoje ? maiuscula(dataPorExtenso(dia)) : dataBR(dia)}`)}
      ${abas('#/agenda')}
      <div class="nav-dias nao-imprimir">
        <a class="botao pequeno" href="#/agenda?dia=${antes}" aria-label="Dia anterior">‹ ${DIAS_CURTOS[diaDaSemana(antes)]} ${diaMesBR(antes)}</a>
        ${dia !== hoje ? '<a class="botao pequeno principal" href="#/agenda">Hoje</a>' : ''}
        <input type="date" class="campo-form curto" id="irPara" value="${dia}" aria-label="Ir para o dia">
        <a class="botao pequeno" href="#/agenda?dia=${depois}" aria-label="Próximo dia">${DIAS_CURTOS[diaDaSemana(depois)]} ${diaMesBR(depois)} ›</a>
      </div>
      ${faixa}${vazio}
      <div class="lista-agenda">${lista.map(o => cartaoAula(o, ctx, aulas)).join('')}</div>
      <p class="ajuda rodape-agenda nao-imprimir"><a href="#/agenda/planilha">Planilha e outro aparelho</a> · <a href="#/instrucoes">Ajuda</a></p>
    </div>`;
    $('#irPara').addEventListener('change', e => { if (ehData(e.target.value)) location.hash = `#/agenda?dia=${e.target.value}`; });
    ligarCartoes($('#ag'), lista, ctx, aulas, () => redesenhar(telaAgenda));
  };
  await desenhar();
}

// o cartão "Hoje" do Início (só quando já há agenda)
export async function cartaoHoje() {
  const { ctx } = await carregar();
  if (!ctx.frentes.length || !ctx.horarios.length) return '';
  const lista = aulasDaData(ctx, ctx.hoje);
  const linha = o => `<li><span class="ag-hora">${esc(o.inicio)}</span> <b>${esc(nomeDaFrente(o.frente))}</b>${o.semAula ? ` <span class="meta">· sem aula (${esc(o.semAula.motivo)})</span>`
    : o.unidade ? ` <span class="meta">· ${esc(tituloDaUnidade(o.unidade))}, ${esc(contaDaUnidade(o.unidade))}</span>` : ''}${o.registro && o.registro.estado === 'dada' ? ' <span class="etq-estado dada">dada</span>' : ''}</li>`;
  let corpo;
  if (lista.length) corpo = `<ul class="ag-hoje-lista">${lista.slice(0, 6).map(linha).join('')}</ul>${lista.length > 6 ? `<p class="meta">e mais ${lista.length - 6}.</p>` : ''}`;
  else {
    const prox = ctx.frentes.map(f => proximas(f, ctx, somarDias(ctx.hoje, 1), 1)[0]).filter(Boolean).sort((a, b) => a.data.localeCompare(b.data) || (minutos(a.inicio) - minutos(b.inicio)))[0];
    corpo = `<p class="meta">Nenhuma aula hoje.${prox ? ` Próxima: ${esc(dataPorExtenso(prox.data))}, ${esc(prox.inicio)}, ${esc(nomeDaFrente(prox.frente))}.` : ''}</p>`;
  }
  return `<div class="cartao ag-hoje"><div class="comece-topo"><h2>Hoje na agenda</h2><a class="botao pequeno" href="#/agenda">Abrir a agenda</a></div>${corpo}</div>`;
}

// ---------- Semana ----------
export async function telaSemana() {
  const { ctx } = await carregar();
  if (!ctx.frentes.length) { tela().innerHTML = `${cabeca('Semana')}${abas('#/agenda/semana')}${comecoDaAgenda()}`; return; }
  const p = params().get('de');
  const de = segundaDaSemana(ehData(p) ? p : ctx.hoje);
  const temSabado = ctx.horarios.some(h => h.dia === 6);
  const ate = somarDias(de, temSabado ? 5 : 4);
  const mapa = aulasDoPeriodo(ctx, de, ate);
  const linha = o => {
    const est = o.registro && o.registro.estado === 'dada' ? '<span class="ag-marca dada" title="Aula dada">✓</span>' : o.semAula ? '<span class="ag-marca sem" title="Sem aula">—</span>' : '<span class="ag-marca"></span>';
    const oque = o.semAula ? `Sem aula: ${o.semAula.motivo}` : o.unidade ? `${tituloDaUnidade(o.unidade)} (${o.unidade.n}/${o.unidade.de})` : 'Planejamento acabou';
    return `<a class="ag-linha${o.semAula ? ' sem' : ''}" href="#/agenda?dia=${o.data}">${est}<span class="ag-hora">${esc(o.inicio)}</span><span class="ag-nome">${esc(nomeDaFrente(o.frente))}</span><span class="ag-oque">${esc(oque)}</span></a>`;
  };
  const dias = [...mapa.entries()].map(([d, l]) => {
    const fe = feriadoEm(d);
    return `<section class="ag-dia${d === ctx.hoje ? ' hoje' : ''}"><h3><a href="#/agenda?dia=${d}">${DIAS[diaDaSemana(d)]} <span class="meta">${diaMesBR(d)}</span></a>${fe ? ` <span class="etq-estado sem">${esc(fe.nome)}</span>` : ''}</h3>
      ${l.length ? l.map(linha).join('') : '<p class="meta ag-nada">Sem aulas.</p>'}</section>`;
  }).join('');
  tela().innerHTML = `${cabeca(`Semana de ${diaMesBR(de)} a ${diaMesBR(ate)}`)}${abas('#/agenda/semana')}
    <div class="nav-dias nao-imprimir">
      <a class="botao pequeno" href="#/agenda/semana?de=${somarDias(de, -7)}">‹ Anterior</a>
      ${de !== segundaDaSemana(ctx.hoje) ? '<a class="botao pequeno principal" href="#/agenda/semana">Esta semana</a>' : ''}
      <a class="botao pequeno" href="#/agenda/semana?de=${somarDias(de, 7)}">Próxima ›</a>
      <button class="botao pequeno sutil" id="imprimirSemana">Imprimir a semana</button>
    </div>
    <div class="ag-semana">${dias}</div>`;
  $('#imprimirSemana').addEventListener('click', () => window.print());
}

// ---------- Meus horários ----------
const ativoAgora = (h, hoje) => !h.ate || h.ate >= hoje;
// o horário já teve aula no passado? (aí, mudar a turma ou tirar o horário vale só daqui para a frente)
function temPassado(h, ctx) {
  const f = ctx.frentes.find(x => x.id === h.frenteId);
  let ini = [h.desde, f && f.inicio].filter(Boolean).sort().pop() || ctx.hoje;
  if (ini >= ctx.hoje) return false;
  if (somarDias(ini, 7) <= ctx.hoje) return true;
  for (let d = ini; d < ctx.hoje; d = somarDias(d, 1)) if (diaDaSemana(d) === h.dia) return true;
  return false;
}

export async function telaHorarios() {
  const { ctx } = await carregar();
  const hoje = ctx.hoje;
  const [escolasKaue, turmasKaue] = await Promise.all([db.todos('escolas'), db.todos('turmas')]);
  const escolasConhecidas = [...new Set([...escolasKaue.map(e => e.nome), ...ctx.frentes.map(f => f.escola)].filter(Boolean))].sort();
  const turmasConhecidas = [...new Set([...turmasKaue.map(t => t.nome), ...ctx.frentes.map(f => f.turma)].filter(Boolean))].sort();
  const frentes = [...ctx.frentes].sort((a, b) => (a.escola || '').localeCompare(b.escola || '') || nomeDaFrente(a).localeCompare(nomeDaFrente(b)));
  const ativos = ctx.horarios.filter(h => ativoAgora(h, hoje));
  const porSemana = f => ativos.filter(h => h.frenteId === f.id && !h.dupla).length;
  const linhaFrente = f => `<div class="ag-frente" data-f="${esc(f.id)}">
      <div class="ag-campos">
        <label><span>Turma</span><input class="campo-form" data-k="f:${esc(f.id)}:turma" data-campo="turma" list="dl-turmas" value="${esc(f.turma)}" placeholder="Ex.: 7º A" maxlength="40"></label>
        <label><span>Disciplina</span><input class="campo-form" data-k="f:${esc(f.id)}:disciplina" data-campo="disciplina" value="${esc(f.disciplina)}" placeholder="Ex.: Gramática" maxlength="60"></label>
        <label><span>Escola <small>(opcional)</small></span><input class="campo-form" data-k="f:${esc(f.id)}:escola" data-campo="escola" list="dl-escolas" value="${esc(f.escola)}" maxlength="80"></label>
        <label><span>Ano <small>(opcional)</small></span><input class="campo-form" data-k="f:${esc(f.id)}:ano" data-campo="ano" value="${esc(f.ano)}" placeholder="Ex.: 7º ano" maxlength="30"></label>
      </div>
      <div class="ag-frente-acoes"><span class="meta">${plural(porSemana(f), 'aula por semana', 'aulas por semana')}</span>
        <a class="botao pequeno" href="#/agenda/plano/${esc(f.id)}">Planejamento ›</a>
        <button class="botao pequeno sutil" data-acao="apagarFrente">Apagar</button></div>
    </div>`;
  const opcoes = sel => frentes.map(f => `<option value="${esc(f.id)}"${f.id === sel ? ' selected' : ''}>${esc(nomeDaFrente(f))}${f.escola ? ' – ' + esc(f.escola) : ''}</option>`).join('');
  const blocoDia = d => {
    const hs = ativos.filter(h => h.dia === d).sort((a, b) => minutos(a.inicio) - minutos(b.inicio));
    return `<div class="ag-dia-grade" data-dia="${d}"><h3>${DIAS[d]}</h3>
      ${hs.map((h, i) => {
        const ant = hs[i - 1];
        const podeDupla = ant && ant.frenteId === h.frenteId;
        return `<div class="ag-horario" data-h="${esc(h.id)}">
          <input type="time" class="campo-form" data-k="h:${esc(h.id)}:inicio" data-campo="inicio" value="${esc(h.inicio)}" aria-label="Começa às">
          <span class="meta">às</span>
          <input type="time" class="campo-form" data-k="h:${esc(h.id)}:fim" data-campo="fim" value="${esc(h.fim)}" aria-label="Termina às">
          <select class="campo-form" data-k="h:${esc(h.id)}:frente" data-campo="frenteId" aria-label="Turma e disciplina">${opcoes(h.frenteId)}</select>
          ${podeDupla ? `<label class="chave inline"><input type="checkbox" data-campo="dupla"${h.dupla ? ' checked' : ''}> aula dupla</label>` : ''}
          <button class="botao pequeno sutil" data-acao="apagarHorario" aria-label="Tirar este horário" title="Tirar este horário">×</button>
        </div>`;
      }).join('')}
      <button class="botao pequeno" data-acao="novoHorario" data-dia="${d}"${frentes.length ? '' : ' disabled'}>+ Horário ${d === 6 ? 'no sábado' : 'na ' + DIAS[d].toLowerCase()}</button></div>`;
  };
  tela().innerHTML = `<div id="ag">
    ${cabeca('Meus horários', 'Preencha uma vez. Se a grade mudar no meio do ano, mude aqui: o que já passou continua como estava.')}
    ${abas('#/agenda/horarios')}
    <div class="cartao"><h2>1. Turmas e disciplinas</h2>
      <p class="ajuda">Cada turma e disciplina tem o seu planejamento: 7º A · Gramática e 7º A · Redação andam separadas, cada uma nos seus horários. Uma turma pode ter só o nome.</p>
      <div class="ag-frentes">${frentes.map(linhaFrente).join('')}</div>
      <div class="acoes"><button class="botao${frentes.length ? '' : ' principal'}" data-acao="novaFrente">+ Turma e disciplina</button></div>
    </div>
    <div class="cartao"><h2>2. Grade da semana</h2>
      ${frentes.length ? '<p class="ajuda">Dois horários seguidos da mesma turma e disciplina podem ser uma aula só: marque <b>aula dupla</b> no segundo.</p>' : '<p class="ajuda">Cadastre primeiro uma turma e disciplina, acima.</p>'}
      <div class="ag-grade">${[1, 2, 3, 4, 5, 6].map(blocoDia).join('')}</div>
    </div>
    <p class="ajuda">Tem tudo numa planilha? <a href="#/agenda/planilha">Preencha o modelo e abra aqui</a>.</p>
    <datalist id="dl-escolas">${escolasConhecidas.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <datalist id="dl-turmas">${turmasConhecidas.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  </div>`;
  const raiz = $('#ag');
  const de = id => ctx.frentes.find(f => f.id === id);
  const horario = id => ctx.horarios.find(h => h.id === id);
  const novoFoco = async k => { await redesenhar(telaHorarios); const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } };

  raiz.addEventListener('change', async ev => {
    const el = ev.target;
    const fBox = el.closest('[data-f]'), hBox = el.closest('[data-h]');
    if (fBox && el.dataset.campo) {
      const f = de(fBox.dataset.f);
      f[el.dataset.campo] = el.value.trim().replace(/\s+/g, ' ');
      await salvar(f);
      aviso('Salvo.');
      return;
    }
    if (hBox && el.dataset.campo) {
      const h = horario(hBox.dataset.h);
      const campo = el.dataset.campo;
      if (campo === 'dupla') { h.dupla = el.checked; await salvar(h); return redesenhar(telaHorarios); }
      if (campo === 'inicio' || campo === 'fim') {
        if (minutos(el.value) == null) return;
        const dur = minutos(h.fim) - minutos(h.inicio);
        h[campo] = el.value;
        if (campo === 'inicio' && dur > 0) h.fim = hora(minutos(h.inicio) + dur);
        if (minutos(h.fim) <= minutos(h.inicio)) h.fim = hora(minutos(h.inicio) + 50);
        await salvar(h);
        return redesenhar(telaHorarios);
      }
      if (campo === 'frenteId') {
        if (temPassado(h, ctx)) {
          // a troca vale daqui para a frente: o horário antigo fica nas aulas que já passaram
          await salvar({ ...h, ate: somarDias(hoje, -1) });
          await salvar({ ...h, id: uid(), frenteId: el.value, dupla: false, desde: hoje, ate: null });
          aviso('Trocado a partir de hoje. As aulas que já passaram continuam como estavam.');
        } else { h.frenteId = el.value; h.dupla = false; await salvar(h); }
        return redesenhar(telaHorarios);
      }
    }
  });
  raiz.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-acao]');
    if (!b) return;
    const acao = b.dataset.acao;
    if (acao === 'novaFrente') {
      const ult = frentes[frentes.length - 1];
      const unica = escolasConhecidas.length === 1 ? escolasConhecidas[0] : '';
      const f = await salvar({ id: uid(), tipo: 'frente', escola: ult ? ult.escola : unica, turma: '', ano: '', disciplina: '', inicio: hoje, jaDadas: 0, resumoPor: 'horario', temas: [] });
      return novoFoco(`f:${f.id}:turma`);
    }
    if (acao === 'apagarFrente') {
      const f = de(b.closest('[data-f]').dataset.f);
      if (!confirm(`Apagar ${nomeDaFrente(f)}, com os horários, o planejamento e os resumos para o diário? Não dá para desfazer.`)) return;
      for (const h of ctx.horarios.filter(x => x.frenteId === f.id)) await apagarItem(h);
      for (const r of [...ctx.registros.values()].filter(x => x.frenteId === f.id)) await apagarItem(r);
      await apagarItem(f);
      aviso('Turma e disciplina apagada.');
      return redesenhar(telaHorarios);
    }
    if (acao === 'novoHorario') {
      const d = Number(b.dataset.dia);
      const doDia = ativos.filter(h => h.dia === d).sort((a, c) => minutos(a.inicio) - minutos(c.inicio));
      const ult = doDia[doDia.length - 1];
      const primeiro = [...ativos].sort((a, c) => minutos(a.inicio) - minutos(c.inicio))[0];
      const modelo = ult || primeiro;
      const dur = modelo ? Math.max(10, minutos(modelo.fim) - minutos(modelo.inicio)) : 50;
      const ini = ult ? ult.fim : primeiro ? primeiro.inicio : '07:00';
      const frenteId = ult ? ult.frenteId : frentes[0].id;
      const f = de(frenteId);
      const jaTem = ativos.some(h => h.frenteId === frenteId);
      const h = await salvar({ id: uid(), tipo: 'horario', frenteId, dia: d, inicio: ini, fim: hora(Math.min(minutos(ini) + dur, 1439)), dupla: false,
        desde: jaTem && f.inicio && f.inicio < hoje ? hoje : null, ate: null });
      return novoFoco(`h:${h.id}:frente`);
    }
    if (acao === 'apagarHorario') {
      const h = horario(b.closest('[data-h]').dataset.h);
      if (temPassado(h, ctx)) { await salvar({ ...h, ate: somarDias(hoje, -1) }); aviso('O horário saiu da grade a partir de hoje. As aulas que já passaram continuam registradas.'); }
      else await apagarItem(h);
      return redesenhar(telaHorarios);
    }
  });
}

// ---------- Planejamento (lista) ----------
export async function telaPlanejamento() {
  const { ctx } = await carregar();
  const frentes = [...ctx.frentes].sort((a, b) => nomeDaFrente(a).localeCompare(nomeDaFrente(b)) || (a.escola || '').localeCompare(b.escola || ''));
  const item = f => {
    const p = previsao(f, ctx);
    const status = !p.total ? 'Ainda sem temas.' : !p.horariosPorSemana ? 'Sem horários na grade.'
      : `${p.ultima ? `Última aula prevista em ${dataBR(p.ultima.data)}.` : ''}${p.semData ? ` ${plural(p.semData, 'aula não cabe', 'aulas não cabem')} até ${dataBR(p.ate)}.` : ''}`;
    return `<a class="cartao prova-item" href="#/agenda/plano/${esc(f.id)}"><div class="prova-num">${p.dadas}/${p.total}</div>
      <div><h3>${esc(nomeDaFrente(f))}</h3><p class="meta">${[f.escola, plural(p.horariosPorSemana, 'aula por semana', 'aulas por semana')].filter(Boolean).map(esc).join(' · ')}</p>
      <p class="meta pequeno${p.semData ? ' alerta' : ''}">${esc(status)}</p></div></a>`;
  };
  tela().innerHTML = `${cabeca('Planejamento', 'Os temas de cada turma e disciplina, em ordem. À esquerda: as aulas dadas (ou que já passaram) e o total.')}
    ${abas('#/agenda/planejamento')}
    ${frentes.length ? `<div class="lista">${frentes.map(item).join('')}</div>
      <div class="acoes"><a class="botao" href="#/agenda/colar">Colar da IA</a><a class="botao" href="#/agenda/imprimir">Imprimir ou salvar PDF</a><button class="botao" id="excel">Baixar em Excel</button><button class="botao" id="word">Baixar em Word</button></div>
      <p class="ajuda">O Excel sai no formato do modelo: dá para mudar lá e abrir de novo aqui, em <a href="#/agenda/planilha">Planilha</a>. Fez o planejamento com o Assistente Kauê? Toque em <b>Colar da IA</b>.</p>`
    : `<div class="cartao vazio"><h2>Nenhuma turma e disciplina ainda</h2><p>Comece pelos horários: cadastre as turmas e disciplinas e a grade da semana.</p>
      <a class="botao principal" href="#/agenda/horarios">Preencher os horários</a>
      <p class="ajuda">Já tem o planejamento feito com o Assistente Kauê? <a href="#/agenda/colar">Cole aqui</a>: a turma e a disciplina entram junto.</p></div>`}`;
  if (frentes.length) {
    $('#excel').addEventListener('click', () => exportarExcel());
    $('#word').addEventListener('click', () => exportarWord());
  }
}

// ---------- Planejamento de uma turma e disciplina ----------
export async function telaPlano(id) {
  const { ctx } = await carregar();
  const original = ctx.frentes.find(f => f.id === id);
  if (!original) { location.hash = '#/agenda/planejamento'; return; }
  const f = JSON.parse(JSON.stringify(original));
  f.temas = f.temas || [];
  const aulasKaue = (await db.todos('aulas')).sort((a, b) => (a.titulo || '').localeCompare(b.titulo || ''));
  const opcoesAulas = sel => `<option value="">Nenhuma</option>${aulasKaue.map(a => `<option value="${esc(a.id)}"${a.id === sel ? ' selected' : ''}>${esc(a.titulo || 'Aula sem título')}${a.turma ? ' · ' + esc(a.turma) : ''}</option>`).join('')}`;
  let espera = null;
  const gravar = async () => { clearTimeout(espera); await salvar(f); };
  const adiar = () => { clearTimeout(espera); espera = setTimeout(async () => { await salvar(f); atualizarPrevisao(); }, 600); };

  const ctxCom = () => { const c = { ...ctx, frentes: ctx.frentes.map(x => (x.id === f.id ? f : x)) }; return c; };
  const htmlPrevisao = () => {
    const c = ctxCom();
    const p = previsao(f, c);
    if (!p.total) return '<h2>Previsão</h2><p class="meta">Acrescente os temas para ver as datas.</p>';
    if (!p.horariosPorSemana) return `<h2>Previsão</h2><p><b>${plural(p.total, 'aula', 'aulas')}</b> no planejamento.</p><p class="alerta">Esta turma e disciplina ainda não tem horários. <a href="#/agenda/horarios">Preencher os horários</a></p>`;
    return `<h2>Previsão</h2><p><b>${plural(p.total, 'aula', 'aulas')}</b> no planejamento · ${plural(p.horariosPorSemana, 'aula por semana', 'aulas por semana')} · ${p.dadas} já ${p.dadas === 1 ? 'dada' : 'dadas'} ou passadas.</p>
      ${p.ultima ? `<p>A última aula prevista é em <b>${dataBR(p.ultima.data)}</b>.</p>` : ''}
      ${p.semData ? `<p class="alerta">${plural(p.semData, 'aula não cabe', 'aulas não cabem')} até ${p.temFimDoAno ? `o fim do ano letivo (${dataBR(p.ate)})` : dataBR(p.ate)}. Diminua aulas ou temas.</p>` : ''}
      ${p.temFimDoAno ? '' : '<p class="ajuda">Cadastre o fim do ano letivo em <a href="#/agenda/calendario">Dias sem aula</a> para o Kauê avisar se o planejamento não couber.</p>'}`;
  };
  const quandoDasPartes = () => {
    const { linhas } = planoPorParte(f, ctxCom());
    const out = new Map();
    let k = 0;
    for (const t of f.temas) for (const pa of t.partes) { const l = linhas[k++]; out.set(pa.id, l ? (l.dadas >= l.aulas && l.aulas ? 'já dadas' : textoDoPeriodo(l)) : ''); }
    return out;
  };
  const atualizarPrevisao = () => {
    const q = quandoDasPartes();
    $$('[data-quando]').forEach(el => { el.textContent = q.get(el.dataset.quando) || ''; });
    const box = $('#previsao');
    if (box) box.innerHTML = htmlPrevisao();
  };
  const htmlTemas = () => {
    const q = quandoDasPartes();
    return f.temas.map((t, i) => `<div class="ag-tema-bloco" data-t="${esc(t.id)}">
      <div class="ag-tema-topo"><span class="tema-n">${i + 1}</span>
        <input class="campo-form" data-k="t:${esc(t.id)}" value="${esc(t.titulo)}" placeholder="Tema (ex.: Classes de palavras)" maxlength="120" aria-label="Tema ${i + 1}">
        <button class="botao pequeno sutil" data-acao="subirTema" aria-label="Subir o tema"${i ? '' : ' disabled'}>↑</button>
        <button class="botao pequeno sutil" data-acao="descerTema" aria-label="Descer o tema"${i < f.temas.length - 1 ? '' : ' disabled'}>↓</button>
        <button class="botao pequeno sutil" data-acao="apagarTema" aria-label="Apagar o tema">×</button></div>
      <div class="ag-partes">${t.partes.map((p, k) => `<div class="ag-parte" data-p="${esc(p.id)}">
          <input class="campo-form" data-k="p:${esc(p.id)}" value="${esc(p.titulo)}" placeholder="${t.partes.length > 1 ? 'Parte (ex.: exercícios)' : 'Parte (opcional, ex.: teoria)'}" maxlength="80" aria-label="Parte ${k + 1} do tema ${i + 1}">
          <label class="ag-num"><input type="number" class="campo-form" data-k="n:${esc(p.id)}" value="${esc(p.aulas)}" min="1" max="60" inputmode="numeric" aria-label="Número de aulas"> <span class="meta">${Number(p.aulas) === 1 ? 'aula' : 'aulas'}</span></label>
          <span class="ag-botoes"><button class="botao pequeno sutil" data-acao="subirParte" aria-label="Subir a parte"${k ? '' : ' disabled'}>↑</button>
          <button class="botao pequeno sutil" data-acao="descerParte" aria-label="Descer a parte"${k < t.partes.length - 1 ? '' : ' disabled'}>↓</button>
          ${t.partes.length > 1 ? '<button class="botao pequeno sutil" data-acao="apagarParte" aria-label="Apagar a parte">×</button>' : ''}</span>
          <span class="ag-quando meta" data-quando="${esc(p.id)}">${esc(q.get(p.id) || '')}</span>
          <details class="ag-ligar"><summary>Ligar às aulas do Kauê${(p.aulaIds || []).filter(Boolean).length ? ` (${(p.aulaIds || []).filter(Boolean).length})` : ''}</summary>
            ${aulasKaue.length ? Array.from({ length: Math.max(1, Number(p.aulas) || 1) }, (_, j) => `<label class="ag-liga">Aula ${j + 1}<select class="campo-form" data-k="a:${esc(p.id)}:${j}">${opcoesAulas((p.aulaIds || [])[j])}</select></label>`).join('')
              : '<p class="ajuda">Você ainda não tem aulas no Kauê. Quando tiver, ligue aqui: no dia, a agenda mostra o atalho para a aula e usa o resumo para o diário dela.</p>'}
          </details></div>`).join('')}
        <button class="botao pequeno" data-acao="novaParte">+ Parte</button></div></div>`).join('');
  };
  const desenhar = () => {
    tela().innerHTML = `<div id="ag">
      ${cabeca(esc(nomeDaFrente(f)), esc([f.escola, f.ano].filter(Boolean).join(' · ')), '<a href="#/agenda/planejamento">‹ Planejamento</a>')}
      ${abas('')}
      <div class="cartao">
        <div class="colunas-form">
          <label class="rotulo">Começa em<input type="date" class="campo-form" data-k="inicio" value="${esc(f.inicio || '')}"></label>
          <label class="rotulo">Aulas já dadas antes dessa data<input type="number" class="campo-form" data-k="jaDadas" value="${esc(f.jaDadas || 0)}" min="0" max="400" inputmode="numeric"></label>
        </div>
        <p class="ajuda">Começou o ano sem o Kauê? Ponha a data de hoje e quantas aulas do planejamento já deu: o Kauê continua dali.</p>
        <div class="linha-form"><span class="rotulo">Resumo para o diário</span>
          <div class="segmentos" role="group" aria-label="Resumo para o diário"><button data-resumo="horario" class="${f.resumoPor !== 'aula' ? 'ativo' : ''}">Um por horário</button><button data-resumo="aula" class="${f.resumoPor === 'aula' ? 'ativo' : ''}">Um por aula</button></div></div>
        <p class="ajuda">Só muda na aula dupla: um resumo para cada horário, ou um só para os dois.</p>
      </div>
      <div class="cartao"><h2>Temas</h2>
        <p class="ajuda">Em ordem. Cada tema pode ter partes (ex.: teoria, exercícios), cada uma com o número de aulas. O Kauê distribui as aulas nos horários desta turma e disciplina, pulando feriados e dias sem aula.</p>
        <div id="temas">${htmlTemas()}</div>
        <div class="acoes"><button class="botao${f.temas.length ? '' : ' principal'}" data-acao="novoTema">+ Tema</button></div>
      </div>
      <div class="cartao" id="previsao">${htmlPrevisao()}</div>
      <div class="acoes nao-imprimir"><a class="botao" href="#/agenda/imprimir?f=${esc(f.id)}">Imprimir ou salvar PDF</a><button class="botao" data-acao="excel">Baixar em Excel</button><button class="botao" data-acao="word">Baixar em Word</button></div>
    </div>`;
  };
  const refazer = async foco => {
    const y = window.scrollY;
    const k = foco || (document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null);
    desenhar(); ligar();
    window.scrollTo(0, y);
    if (k) { const el = document.querySelector(`[data-k="${CSS.escape(k)}"]`); if (el) { el.focus(); if (foco) el.scrollIntoView({ block: 'center' }); } }
  };
  const acharParte = pid => { for (const t of f.temas) { const k = t.partes.findIndex(p => p.id === pid); if (k >= 0) return { t, k, p: t.partes[k] }; } return {}; };
  const trocar = (lista, i, j) => { if (j < 0 || j >= lista.length) return; [lista[i], lista[j]] = [lista[j], lista[i]]; };
  function ligar() {
    const raiz = $('#ag');
    raiz.addEventListener('input', ev => {
      const k = ev.target.dataset.k;
      if (!k) return;
      const v = ev.target.value;
      if (k === 'inicio') { if (ehData(v)) { f.inicio = v; adiar(); } return; }
      if (k === 'jaDadas') { f.jaDadas = Math.max(0, Math.round(Number(v) || 0)); adiar(); return; }
      const [tipo, tid] = k.split(':');
      if (tipo === 't') { const t = f.temas.find(x => x.id === tid); if (t) { t.titulo = v; adiar(); } }
      if (tipo === 'p') { const { p } = acharParte(tid); if (p) { p.titulo = v; adiar(); } }
      if (tipo === 'n') { const { p } = acharParte(tid); const n = Math.round(Number(v)); if (p && n >= 1 && n <= 60) { p.aulas = n; adiar(); } }
    });
    raiz.addEventListener('change', async ev => {
      const k = ev.target.dataset.k;
      if (!k) return;
      if (k.startsWith('a:')) {
        const [, pid, j] = k.split(':');
        const { p } = acharParte(pid);
        if (!p) return;
        p.aulaIds = Array.from({ length: Math.max(Number(p.aulas) || 1, (p.aulaIds || []).length) }, (_, x) => (p.aulaIds || [])[x] || null);
        p.aulaIds[Number(j)] = ev.target.value || null;
        await gravar();
        return;
      }
      if (k.startsWith('n:')) { const { p } = acharParte(k.slice(2)); if (p && !(Number(ev.target.value) >= 1)) { p.aulas = 1; } await gravar(); return refazer(); }
      if (k === 'inicio' || k === 'jaDadas') { await gravar(); atualizarPrevisao(); }
    });
    raiz.addEventListener('click', async ev => {
      const r = ev.target.closest('[data-resumo]');
      if (r) { f.resumoPor = r.dataset.resumo; await gravar(); return refazer(); }
      const b = ev.target.closest('[data-acao]');
      if (!b) return;
      const acao = b.dataset.acao;
      if (acao === 'excel') return exportarExcel([f]);
      if (acao === 'word') return exportarWord([f]);
      const tBox = b.closest('[data-t]'), pBox = b.closest('[data-p]');
      const ti = tBox ? f.temas.findIndex(t => t.id === tBox.dataset.t) : -1;
      const t = f.temas[ti];
      let foco = null;
      if (acao === 'novoTema') { const nt = { id: uid(), titulo: '', partes: [{ id: uid(), titulo: '', aulas: 1, aulaIds: [] }] }; f.temas.push(nt); foco = `t:${nt.id}`; }
      else if (acao === 'subirTema') trocar(f.temas, ti, ti - 1);
      else if (acao === 'descerTema') trocar(f.temas, ti, ti + 1);
      else if (acao === 'apagarTema') {
        const aulas = t.partes.reduce((s, p) => s + (Number(p.aulas) || 0), 0);
        if ((t.titulo || aulas > 1) && !confirm(`Apagar o tema "${t.titulo || 'sem nome'}", com ${plural(aulas, 'aula', 'aulas')}? As aulas já marcadas como dadas continuam registradas.`)) return;
        f.temas.splice(ti, 1);
      } else if (acao === 'novaParte') { const np = { id: uid(), titulo: '', aulas: 1, aulaIds: [] }; t.partes.push(np); foco = `p:${np.id}`; }
      else if (pBox) {
        const k = t.partes.findIndex(p => p.id === pBox.dataset.p);
        if (acao === 'subirParte') trocar(t.partes, k, k - 1);
        else if (acao === 'descerParte') trocar(t.partes, k, k + 1);
        else if (acao === 'apagarParte') t.partes.splice(k, 1);
      }
      await gravar();
      refazer(foco);
    });
  }
  desenhar(); ligar();
}

// ---------- Dias sem aula, feriados e ano letivo ----------
export async function telaCalendario() {
  const { ctx } = await carregar();
  const anoP = Number(params().get('ano'));
  const ano = anoP >= 2000 && anoP <= 2100 ? anoP : Number(ctx.hoje.slice(0, 4)) + (ctx.hoje.slice(5) >= '11-15' ? 1 : 0);
  const nomes = [...new Map(ctx.frentes.map(f => [chaveEscola(f.escola), f.escola || ''])).values()].sort((a, b) => (a ? 1 : 0) - (b ? 1 : 0) || a.localeCompare(b));
  const nomeados = nomes.filter(Boolean);
  const folgas = [...ctx.folgas].sort((a, b) => (b.repete ? 1 : 0) - (a.repete ? 1 : 0) || a.inicio.localeCompare(b.inicio));
  const quando = f => `${f.repete ? diaMesBR(f.inicio) : dataBR(f.inicio)}${f.fim && f.fim !== f.inicio ? ` a ${f.repete ? diaMesBR(f.fim) : dataBR(f.fim)}` : ''}`;
  const linhaFolga = f => `<li class="ag-folga" data-fo="${esc(f.id)}"><div><b>${esc(quando(f))}</b> · ${esc(f.motivo || 'Dia sem aula')}
      <p class="meta pequeno">${esc(f.escola || 'Todas as escolas')}${f.repete ? ' · repete todo ano' : ''}</p></div>
      <button class="botao pequeno sutil" data-acao="apagarFolga" aria-label="Tirar este dia sem aula">×</button></li>`;
  // "tem aula" num feriado: com uma escola só, vale para ela; com várias, uma marca por escola e uma para todas
  const grupos = nomes.length > 1 ? ['', ...nomeados] : [nomes[0] || ''];
  const letivo = (data, escola) => ctx.diasLetivos.some(x => x.data === data && (chaveEscola(x.escola) === chaveEscola(escola) || (grupos.length > 1 && !x.escola)));
  const linhaFeriado = fe => `<tr${fe.data < ctx.hoje ? ' class="passou"' : ''}><td class="ag-data">${diaMesBR(fe.data)} <span class="meta">${DIAS_CURTOS[diaDaSemana(fe.data)]}</span></td>
      <td>${esc(fe.nome)}${fe.provavel ? ' <span class="etq-estado pendente">ponto facultativo: confirme</span>' : ''}</td>
      <td class="ag-tem-aula">${grupos.map(g => `<label class="chave inline"><input type="checkbox" data-letivo="${fe.data}" data-escola="${esc(g)}"${letivo(fe.data, g) ? ' checked' : ''}> ${grupos.length > 1 ? esc(g || 'Todas') : 'tem aula'}</label>`).join('')}</td></tr>`;
  const anos = (nomes.length ? nomes : ['']).map(nome => {
    const k = chaveEscola(nome);
    const e = ctx.escolas.get(k) || { id: `escola:${k || 'sem-escola'}`, tipo: 'escola', nome, inicio: '', fim: '', divisao: '', periodos: [] };
    return `<div class="ag-ano" data-escola="${esc(nome)}"><h3>${esc(nome || (nomeados.length ? 'Turmas sem escola' : 'Ano letivo'))}</h3>
      <div class="colunas-form tres">
        <label class="rotulo">Início<input type="date" class="campo-form" data-ano="inicio" value="${esc(e.inicio || '')}"></label>
        <label class="rotulo">Fim<input type="date" class="campo-form" data-ano="fim" value="${esc(e.fim || '')}"></label>
        <label class="rotulo">Divisão<select class="campo-form" data-ano="divisao"><option value="">Nenhuma</option>${Object.keys(DIVISOES).map(d => `<option value="${d}"${e.divisao === d ? ' selected' : ''}>${maiuscula(d)}</option>`).join('')}</select></label>
      </div>
      ${(e.periodos || []).length ? `<table class="ag-periodos"><tbody>${e.periodos.map((p, i) => `<tr><td>${esc(p.nome)}</td>
        <td><input type="date" class="campo-form" data-periodo="${i}" data-lado="inicio" value="${esc(p.inicio)}" aria-label="Início do ${esc(p.nome)}"></td>
        <td><input type="date" class="campo-form" data-periodo="${i}" data-lado="fim" value="${esc(p.fim)}" aria-label="Fim do ${esc(p.nome)}"></td></tr>`).join('')}</tbody></table>
        <button class="botao pequeno sutil" data-acao="dividir">Dividir por igual</button>` : ''}
    </div>`;
  }).join('');
  tela().innerHTML = `<div id="ag">
    ${cabeca('Dias sem aula', 'Feriados, recessos e o ano letivo. Nesses dias, o planejamento passa para o próximo horário.')}
    ${abas('#/agenda/calendario')}
    <div class="cartao"><h2>Seus dias sem aula</h2>
      <p class="ajuda">Recessos, feriados estaduais e municipais (como o aniversário da cidade), conselhos de classe. Os nacionais o Kauê já sabe, aqui embaixo.</p>
      ${folgas.length ? `<ul class="ag-folgas">${folgas.map(linhaFolga).join('')}</ul>` : ''}
      <div class="ag-nova-folga">
        <div class="colunas-form">
          <label class="rotulo">Data<input type="date" class="campo-form" id="foData"></label>
          <label class="rotulo"><span>Até <small>(opcional)</small></span><input type="date" class="campo-form" id="foAte"></label>
          <label class="rotulo">Escola<select class="campo-form" id="foEscola"><option value="">Todas as escolas</option>${nomeados.map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select></label>
          <label class="rotulo">Motivo<input class="campo-form" id="foMotivo" maxlength="80" placeholder="Ex.: Recesso, Conselho de classe"></label>
        </div>
        <label class="chave"><input type="checkbox" id="foRepete"><span>Repete todo ano<small>Para feriados estaduais e municipais e datas que voltam todo ano.</small></span></label>
        <div class="acoes"><button class="botao principal" data-acao="novaFolga">Acrescentar</button></div>
      </div>
    </div>
    <div class="cartao"><div class="comece-topo"><h2>Feriados nacionais de ${ano}</h2>
      <span class="nav-ano"><a class="botao pequeno" href="#/agenda/calendario?ano=${ano - 1}" aria-label="Ano anterior">‹ ${ano - 1}</a><a class="botao pequeno" href="#/agenda/calendario?ano=${ano + 1}" aria-label="Próximo ano">${ano + 1} ›</a></span></div>
      <p class="ajuda">Sem aula nesses dias. Carnaval e Corpus Christi são pontos facultativos: o Kauê conta como provavelmente sem aula até você confirmar. Se a escola tiver aula, marque.</p>
      <table class="ag-feriados"><tbody>${feriadosNacionais(ano).map(linhaFeriado).join('')}</tbody></table>
      <p class="ajuda">A lista segue a lei federal e é conferida todo ano. Confira sempre o calendário da sua escola.</p>
    </div>
    <div class="cartao"><h2>Ano letivo e períodos</h2>
      <p class="ajuda">Opcional. Antes do início e depois do fim não há aula, e o Kauê avisa se o planejamento não couber. Os períodos aparecem na agenda e no planejamento.</p>
      ${ctx.frentes.length ? anos : '<p class="meta">Cadastre as turmas e disciplinas em <a href="#/agenda/horarios">Horários</a> para preencher o ano letivo de cada escola.</p>'}
    </div>
  </div>`;
  const raiz = $('#ag');
  const escolaItem = nome => {
    const k = chaveEscola(nome);
    return JSON.parse(JSON.stringify(ctx.escolas.get(k) || { id: `escola:${k || 'sem-escola'}`, tipo: 'escola', nome, inicio: '', fim: '', divisao: '', periodos: [], periodosManuais: false }));
  };
  raiz.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-acao]');
    if (!b) return;
    const acao = b.dataset.acao;
    if (acao === 'novaFolga') {
      const ini = $('#foData').value, fim = $('#foAte').value;
      if (!ehData(ini)) { aviso('Escolha a data.', 'erro'); $('#foData').focus(); return; }
      if (fim && fim < ini) { aviso('O "até" vem depois da data.', 'erro'); return; }
      await salvar({ id: uid(), tipo: 'folga', inicio: ini, fim: fim && fim !== ini ? fim : '', escola: $('#foEscola').value, motivo: $('#foMotivo').value.trim(), repete: $('#foRepete').checked });
      aviso('Dia sem aula acrescentado. O planejamento já foi empurrado.');
      return redesenhar(telaCalendario);
    }
    if (acao === 'apagarFolga') {
      const f = ctx.folgas.find(x => x.id === b.closest('[data-fo]').dataset.fo);
      await apagarItem(f);
      return redesenhar(telaCalendario);
    }
    if (acao === 'dividir') {
      const e = escolaItem(b.closest('[data-escola]').dataset.escola);
      e.periodos = periodosIguais(e.inicio, e.fim, e.divisao); e.periodosManuais = false;
      await salvar(e);
      return redesenhar(telaCalendario);
    }
  });
  raiz.addEventListener('change', async ev => {
    const el = ev.target;
    if (el.dataset.letivo) {
      const data = el.dataset.letivo, escola = el.dataset.escola;
      const id = `letivo:${data}:${chaveEscola(escola) || 'todas'}`;
      if (el.checked) await salvar({ id, tipo: 'diaLetivo', data, escola });
      else for (const x of ctx.diasLetivos.filter(x => x.data === data && chaveEscola(x.escola) === chaveEscola(escola))) await apagarItem(x);
      aviso(el.checked ? `${dataBR(data)} conta como dia de aula.` : `${dataBR(data)} volta a ser sem aula.`);
      return redesenhar(telaCalendario);
    }
    const box = el.closest('[data-escola]');
    if (!box) return;
    const e = escolaItem(box.dataset.escola);
    if (el.dataset.ano) {
      e[el.dataset.ano] = el.value;
      if (e.inicio && e.fim && e.fim <= e.inicio) { aviso('O fim do ano letivo vem depois do início.', 'erro'); return; }
      if (!e.periodosManuais || el.dataset.ano === 'divisao') { e.periodos = periodosIguais(e.inicio, e.fim, e.divisao); e.periodosManuais = false; }
    } else if (el.dataset.periodo != null) {
      const p = e.periodos[Number(el.dataset.periodo)];
      if (p && ehData(el.value)) { p[el.dataset.lado] = el.value; e.periodosManuais = true; }
    }
    await salvar(e);
    aviso('Salvo.');
    return redesenhar(telaCalendario);
  });
}

// ---------- Planilha: modelo, abrir e outro aparelho ----------
// ---------- o que vai entrar na agenda (da planilha ou do texto colado) ----------
function mostrarPrevia(previa, resultado, { origem = 'planilha', avisos = null, depois = '#/agenda/planejamento', temaNovo = () => true } = {}) {
  const r = resultado.resumo;
  const itens = [
    r.frentes && plural(r.frentes, 'turma e disciplina nova', 'turmas e disciplinas novas'),
    r.horarios && plural(r.horarios, 'horário', 'horários'),
    r.temas && `${plural(r.temas, 'tema', 'temas')}, com ${plural(r.aulas, 'aula', 'aulas')}`,
    r.folgas && plural(r.folgas, 'dia sem aula', 'dias sem aula'),
    r.escolas && `ano letivo de ${plural(r.escolas, 'escola', 'escolas')}`,
  ].filter(Boolean);
  const lista = avisos || resultado.avisos;
  const repetidos = origem === 'texto'
    ? `${plural(r.repetidos, 'parte de tema já estava', 'partes de temas já estavam')} na agenda e não se repete${r.repetidos === 1 ? '' : 'm'}.`
    : `${plural(r.repetidos, 'linha já estava', 'linhas já estavam')} na agenda e não se repete${r.repetidos === 1 ? '' : 'm'}.`;
  const frentes = resultado.itens.filter(i => i.tipo === 'frente').map(f => ({ f, temas: (f.temas || []).filter(temaNovo) })).filter(x => x.temas.length);
  previa.innerHTML = `<div class="cartao ${resultado.vazia ? 'com-erros' : 'tudo-certo'}">
    <h3>${resultado.vazia ? 'Nada novo para entrar' : 'Vai entrar na agenda'}</h3>
    ${itens.length ? `<ul class="resumo">${itens.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    ${origem === 'texto' && frentes.length ? `<ul class="msgs">${frentes.map(({ f, temas }) => `<li><b>${esc(nomeDaFrente(f))}</b>${f.escola ? ` · ${esc(f.escola)}` : ''}: ${esc(temas.map(t => t.titulo).join(', '))}</li>`).join('')}</ul>` : ''}
    ${r.repetidos ? `<p class="meta">${repetidos}</p>` : ''}
    ${r.frentes && origem === 'texto' ? '<p class="ajuda">Turma e disciplina nova entram sem horários: depois, preencha em <b>Horários</b>. Se a turma já existe com outro nome, corrija o nome no texto e leia de novo.</p>' : ''}
    ${lista.length ? `<h3>Confira</h3><ul class="msgs">${lista.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
    <div class="acoes">${resultado.vazia ? '' : '<button class="botao principal" id="juntar">Juntar à agenda</button>'}<button class="botao sutil" id="cancelar">Cancelar</button></div></div>`;
  $('#cancelar', previa).addEventListener('click', () => { previa.innerHTML = ''; });
  const j = $('#juntar', previa);
  if (j) j.addEventListener('click', async () => {
    j.disabled = true;
    for (const it of resultado.itens) await salvar(it);
    aviso(origem === 'texto' ? 'Pronto: o planejamento entrou na agenda.' : 'Pronto: a planilha entrou na agenda.');
    location.hash = depois;
  });
}

// ---------- colar o planejamento que a IA entregou (Formato Kauê – Planejamento) ----------
export async function telaColarPlanejamento() {
  tela().innerHTML = `<div id="ag">
    ${cabeca('Colar o planejamento da IA', '', '<a href="#/agenda/planejamento">‹ Planejamento</a>')}
    ${abas('')}
    <div class="cartao">
      <label for="texto" class="rotulo">Cole aqui a resposta da IA</label>
      <p class="ajuda">Monte com o <b>Assistente Kauê – Planejamento</b> no Claude, no ChatGPT ou no Gemini. Pode colar a resposta inteira: o Kauê lê só o bloco de código, que começa com <b># PLANEJAMENTO</b>. Os temas entram no fim do planejamento da turma; o que já está lá não se repete.</p>
      <textarea id="texto" class="texto-prova" spellcheck="false" placeholder="# PLANEJAMENTO&#10;turma: 7º ano B&#10;disciplina: Artes&#10;&#10;## TEMA: Arte rupestre&#10;- O que é arte rupestre | 1&#10;- Pigmentos e técnicas | 2"></textarea>
      <div class="acoes"><button class="botao principal" id="ler">Ler o planejamento</button><a class="botao" href="#/agenda/planejamento">Cancelar</a></div>
    </div>
    <div id="previa"></div>
  </div>`;
  const ta = $('#texto');
  ta.focus();
  $('#ler').addEventListener('click', async () => {
    const previa = $('#previa');
    const lido = lerPlanejamento(ta.value, { hoje: hojeISO() });
    if (lido.erros.length) {
      previa.innerHTML = `<div class="cartao com-erros"><h3>O planejamento tem erros para corrigir</h3>
        <ul class="msgs">${lido.erros.map(e => `<li>${e.n ? `Linha ${e.n}: ` : ''}${esc(e.texto)}</li>`).join('')}</ul>
        <p class="ajuda">Corrija no texto acima e leia de novo, ou peça à IA para refazer o planejamento no Formato Kauê e cole a resposta nova.</p></div>`;
      return;
    }
    const existentes = await db.todos('agenda');
    const { aba, limite } = abaDoPlanejamento(lido.planos, existentes);
    const resultado = agendaDaPlanilha([aba], existentes, { hoje: hojeISO(), novoId: uid });
    const avisos = [...lido.avisos.map(a => `${a.n ? `Linha ${a.n}: ` : ''}${a.texto}`), ...resultado.avisos.map(a => avisoDoTexto(a, limite))];
    const antigos = new Set(existentes.filter(i => i.tipo === 'frente').flatMap(f => (f.temas || []).map(t => t.id)));
    mostrarPrevia(previa, resultado, { origem: 'texto', avisos, temaNovo: t => !antigos.has(t.id) });
  });
}

export async function telaPlanilhaAgenda() {
  tela().innerHTML = `<div id="ag">
    ${cabeca('Agenda pela planilha', '', '<a href="#/agenda">‹ Agenda</a>')}
    ${abas('')}
    <div class="cartao"><h2>1. Baixe o modelo</h2>
      <p>Uma planilha com as abas <b>Horários</b>, <b>Planejamento</b>, <b>Dias sem aula</b> e <b>Ano letivo</b>, e uma aba de instruções com exemplos. Abre no Excel, no LibreOffice e no Google Planilhas.</p>
      <div class="acoes"><a class="botao" href="../downloads/Modelo-de-Agenda-Kaue.xlsx" download>Baixar o modelo (.xlsx)</a></div>
      <p class="ajuda">No Google Planilhas, quando terminar: Arquivo › Fazer download › Microsoft Excel (.xlsx).</p>
    </div>
    <div class="cartao"><h2>2. Abra a planilha preenchida</h2>
      <p>O Kauê junta com o que já está na agenda: o que já existe não se repete.</p>
      <input type="file" id="arquivo" accept=".xlsx,.ods,.csv" hidden>
      <div class="acoes"><button class="botao principal" id="abrir">Abrir a planilha (.xlsx, .ods ou .csv)</button></div>
      <div id="previa"></div>
    </div>
    <div class="cartao"><h2>Levar a agenda para outro aparelho</h2>
      <p>Baixa um arquivo com a agenda inteira: horários, planejamento, dias sem aula e os resumos já escritos. No outro aparelho, abra em <b>Mais › Cópias de segurança › Abrir uma cópia</b>. O que foi mudado por último fica valendo, item por item.</p>
      <div class="acoes"><button class="botao" id="enviar">Enviar para outro aparelho</button><button class="botao sutil" id="excel">Baixar a agenda em Excel</button></div>
    </div>
  </div>`;
  let resultado = null;
  $('#abrir').addEventListener('click', () => $('#arquivo').click());
  $('#arquivo').addEventListener('change', async ev => {
    const arq = ev.target.files[0];
    ev.target.value = '';
    if (!arq) return;
    const previa = $('#previa');
    previa.innerHTML = '<p class="carregando">Lendo a planilha…</p>';
    try {
      const { abas: lidas } = await lerPlanilha(arq);
      const existentes = await db.todos('agenda');
      resultado = agendaDaPlanilha(lidas, existentes, { hoje: hojeISO(), novoId: uid });
    } catch (e) {
      previa.innerHTML = `<div class="cartao com-erros"><p>${esc(e.message || 'Não consegui ler a planilha.')}</p></div>`;
      return;
    }
    mostrarPrevia(previa, resultado);
  });
  $('#enviar').addEventListener('click', async () => {
    await garantirNomeAparelho();
    const dados = await backupDaAgenda();
    baixar(`kaue-agenda-${await sufixoArquivo()}.json`, new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    aviso('Arquivo da agenda baixado. No outro aparelho, abra o Kauê em Mais › Cópias de segurança › Abrir uma cópia.');
  });
  $('#excel').addEventListener('click', () => exportarExcel());
}

// ---------- exportar: Excel, impressão (PDF) e Word ----------
async function exportarExcel(frentes = null) {
  const { ctx } = await carregar();
  const lista = frentes ? frentes.map(f => ctx.frentes.find(x => x.id === f.id) || f) : null;
  const ids = (lista || ctx.frentes).flatMap(f => (f.temas || []).flatMap(t => t.partes.flatMap(p => p.aulaIds || [])));
  const aulas = await aulasLigadas(ids);
  const abasX = abasDaAgenda(ctx, { aulas, frentes: lista, gerado: await textoGerado() });
  const nome = lista && lista.length === 1 ? `planejamento-${nomeArquivo(nomeDaFrente(lista[0]))}` : 'agenda';
  baixar(`${nome}-${hojeISO()}.xlsx`, montarXlsx(abasX, { titulo: 'Agenda – Kauê' }));
  aviso('Planilha baixada.');
}

export async function telaImprimirAgenda() {
  const { ctx } = await carregar();
  const fid = params().get('f');
  const frentes = (fid ? ctx.frentes.filter(f => f.id === fid) : [...ctx.frentes].sort((a, b) => nomeDaFrente(a).localeCompare(nomeDaFrente(b)))).filter(f => (f.temas || []).length);
  const gerado = esc(await textoGerado());
  const folha = f => {
    const { linhas, previsao: p } = planoPorParte(f, ctx);
    let n = 0;
    return `<section class="folha planilha-folha ag-folha">
      <h1>Planejamento – ${esc(nomeDaFrente(f))}</h1>
      <p class="sub">${[f.escola, f.ano, f.inicio && `começa em ${dataBR(f.inicio)}`, plural(p.total, 'aula', 'aulas'), p.horariosPorSemana && plural(p.horariosPorSemana, 'aula por semana', 'aulas por semana')].filter(Boolean).map(esc).join(' · ')}</p>
      <table class="planilha-impressa"><thead><tr><th style="width:9mm">Nº</th><th class="nome">Tema</th><th class="nome">Parte</th><th style="width:14mm">Aulas</th><th class="nome" style="width:52mm">Datas previstas</th></tr></thead>
      <tbody>${linhas.map(l => `<tr><td>${++n}</td><td class="nome">${esc(l.tema)}</td><td class="nome">${esc(l.parte || '—')}</td><td>${l.aulas}</td><td>${esc(textoDoPeriodo(l))}</td></tr>`).join('')}</tbody></table>
      ${p.semData ? `<p class="sub">${plural(p.semData, 'aula não cabe', 'aulas não cabem')} até ${dataBR(p.ate)}.</p>` : ''}
      <p class="rodape-planilha">${gerado} · As datas são uma previsão: mudam com os feriados, os dias sem aula e as aulas marcadas.</p></section>`;
  };
  document.getElementById('css-paginas').textContent = '@page planilhaEmPe { size: A4; margin: 12mm; }';
  document.body.classList.add('modo-impressao');
  tela().innerHTML = `<div class="barra-impressao nao-imprimir"><a class="botao" href="${fid ? `#/agenda/plano/${esc(fid)}` : '#/agenda/planejamento'}">‹ Voltar</a>
      <div class="barra-titulo"><b>Planejamento</b>${fid && frentes[0] ? ' · ' + esc(nomeDaFrente(frentes[0])) : ''}</div><button class="botao principal" id="imprimir">Imprimir ou salvar PDF</button></div>
    <p class="dica-impressao nao-imprimir">Cada turma e disciplina sai numa página. Na janela de impressão, escolha <b>Salvar como PDF</b>.</p>
    <div class="folhas">${frentes.length ? frentes.map(folha).join('') : '<p class="dica-impressao">Ainda não há temas no planejamento.</p>'}</div>`;
  $('#imprimir').addEventListener('click', () => window.print());
}

async function exportarWord(frentes = null) {
  const { carregarDocx } = await import('./word.js');
  let d;
  try { d = await carregarDocx(); } catch (e) { aviso(e.message, 'erro'); return; }
  const { ctx } = await carregar();
  const lista = (frentes ? frentes.map(f => ctx.frentes.find(x => x.id === f.id) || f) : [...ctx.frentes].sort((a, b) => nomeDaFrente(a).localeCompare(nomeDaFrente(b)))).filter(f => (f.temas || []).length);
  if (!lista.length) { aviso('Ainda não há temas no planejamento.', 'erro'); return; }
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, PageBreak, Footer } = d;
  const gerado = await textoGerado();
  const run = (t, extra = {}) => new TextRun({ text: String(t), font: 'Arial', size: 20, ...extra });
  const borda = { style: BorderStyle.SINGLE, size: 4, color: '999999' };
  const larg = [600, 3300, 2600, 900, 2806]; // soma = largura útil (11906 − 2 × 850)
  const cel = (t, l, extra = {}, fundo) => new TableCell({ width: { size: l, type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 90, right: 90 },
    ...(fundo ? { shading: { type: ShadingType.CLEAR, fill: fundo, color: 'auto' } } : {}), children: [new Paragraph({ children: [run(t, extra)] })] });
  const filhos = [];
  lista.forEach((f, i) => {
    const { linhas, previsao: p } = planoPorParte(f, ctx);
    if (i) filhos.push(new Paragraph({ children: [new PageBreak()] }));
    filhos.push(new Paragraph({ spacing: { after: 60 }, children: [run(`Planejamento – ${nomeDaFrente(f)}`, { bold: true, size: 30 })] }));
    filhos.push(new Paragraph({ spacing: { after: 160 }, children: [run([f.escola, f.ano, f.inicio && `começa em ${dataBR(f.inicio)}`, plural(p.total, 'aula', 'aulas'), p.horariosPorSemana && plural(p.horariosPorSemana, 'aula por semana', 'aulas por semana')].filter(Boolean).join(' · '), { color: '545C63' })] }));
    filhos.push(new Table({ width: { size: larg.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: larg,
      borders: { top: borda, bottom: borda, left: borda, right: borda, insideVertical: borda, insideHorizontal: borda },
      rows: [new TableRow({ tableHeader: true, children: ['Nº', 'Tema', 'Parte', 'Aulas', 'Datas previstas'].map((t, k) => cel(t, larg[k], { bold: true }, 'F1EAD8')) }),
        ...linhas.map((l, k) => new TableRow({ children: [cel(String(k + 1), larg[0]), cel(l.tema, larg[1]), cel(l.parte || '—', larg[2]), cel(String(l.aulas), larg[3]), cel(textoDoPeriodo(l), larg[4])] }))] }));
    if (p.semData) filhos.push(new Paragraph({ spacing: { before: 120 }, children: [run(`${plural(p.semData, 'aula não cabe', 'aulas não cabem')} até ${dataBR(p.ate)}.`, { color: 'A63A24' })] }));
    filhos.push(new Paragraph({ spacing: { before: 160 }, children: [run('As datas são uma previsão: mudam com os feriados, os dias sem aula e as aulas marcadas.', { size: 17, color: '545C63' })] }));
  });
  const doc = new Document({ creator: 'Kauê', title: 'Planejamento',
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } },
      footers: { default: new Footer({ children: [new Paragraph({ children: [run(gerado, { size: 16, color: '555555' })] })] }) }, children: filhos }] });
  const nome = lista.length === 1 ? `planejamento-${nomeArquivo(nomeDaFrente(lista[0]))}` : 'planejamento';
  baixar(`${nome}-${hojeISO()}.docx`, await Packer.toBlob(doc));
  aviso('Arquivo do Word baixado.');
}

export { idDoRegistro, horarioAtivo };
