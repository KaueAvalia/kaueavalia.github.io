// Kauê — escreve o Formato Kauê a partir de um modelo editável (o formulário) e faz o caminho de volta:
// do texto lido (pela IA, pelo Word ou pelo próprio formulário) para o modelo. Assim o formulário serve
// para criar do zero e para editar o que veio de fora, e tudo o mais no app continua lendo o mesmo texto.
import { lerFormatoKaue, linhaArriscadaProva } from './formato-kaue.js';
import { lerAula, lerApoios, linhaArriscadaAula, APOIOS } from './formato-aula.js';

const LETRAS = 'abcde';
export const MAX_ALTERNATIVAS = 5;
export const TIPOS_QUESTAO = ['multipla', 'vf', 'associe', 'complete', 'discursiva'];

// número no jeito brasileiro: 0,5 · 1 · 2,25
export const numBR = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? '' : String(Math.round(Number(v) * 100) / 100).replace('.', ','));
export const lerNumeroBR = v => {
  if (v == null || String(v).trim() === '') return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const tem = v => v != null && String(v).trim() !== '';

// ---------- texto de várias linhas depois de "chave:" ----------
// As linhas que o leitor tomaria por outra coisa (um campo, uma alternativa, um título) são juntadas à linha anterior.
function linhasDoTexto(texto, arriscada) {
  const t = String(texto ?? '').replace(/\r\n?/g, '\n').trim();
  if (!t) return [];
  const out = [];
  for (const bruta of t.split('\n')) {
    const l = bruta.trim();
    if (!l) { if (out.length && out[out.length - 1] !== '') out.push(''); continue; }
    if (out.length && arriscada(l)) {
      if (out[out.length - 1] === '') out.pop();
      out[out.length - 1] += ' ' + l;
      continue;
    }
    out.push(l);
  }
  while (out.length && out[out.length - 1] === '') out.pop();
  return out;
}
function campo(out, chave, valor, arriscada) {
  if (!tem(valor)) return;
  const linhas = linhasDoTexto(valor, arriscada);
  if (!linhas.length) return;
  out.push(`${chave}: ${linhas[0]}`, ...linhas.slice(1));
}
// valor de uma linha só (título, disciplina…): quebras viram espaço
const umaLinha = v => String(v ?? '').replace(/\s*\n+\s*/g, ' ').trim();
function campoLinha(out, chave, valor) { const v = umaLinha(valor); if (v) out.push(`${chave}: ${v}`); }
const imagemTexto = i => `${umaLinha(i.arquivo) || '[inserir]'}${tem(i.legenda) ? ' | ' + umaLinha(i.legenda) : ''}`;

// ======================================================================
// PROVA
// ======================================================================
export const CAMPOS_PROVA = ['titulo', 'disciplina', 'serie', 'turma', 'periodo', 'tempo', 'escola', 'professor', 'avaliacao'];

export function questaoVazia(tipo = 'multipla') {
  const q = {
    tipo, valor: null, dificuldade: '', fonte: '', bncc: '', enunciado: '', imagens: [],
    alternativas: [], itensVF: [], colunaA: [], colunaB: [], resposta: '', aceitas: [], criterios: [],
    linhas: null, pontuacao: '', revisar: false, adaptada: { modo: 'auto', questao: null },
  };
  if (tipo === 'multipla') q.alternativas = [0, 1, 2, 3].map(k => ({ texto: '', certa: k === 0, fixa: false, manter: false }));
  if (tipo === 'vf') q.itensVF = [{ texto: '', resposta: 'V' }, { texto: '', resposta: 'F' }];
  if (tipo === 'associe') { q.colunaA = [{ texto: '' }, { texto: '' }]; q.colunaB = [{ texto: '', par: 0 }, { texto: '', par: 1 }]; }
  if (tipo === 'discursiva') q.linhas = 4;
  return q;
}

export function provaVazia() {
  const prova = Object.fromEntries(CAMPOS_PROVA.map(k => [k, '']));
  Object.assign(prova, { alternativas: 'A-D', valor_total: 10, pontuacao: 'parcial', instrucoes: '', mensagem_final: '', imagem_final: '' });
  return { prova, grupos: [{ bloco: null, questoes: [questaoVazia('multipla')] }] };
}

// ---------- do texto lido para o modelo ----------
function regraAdaptadaDoModelo(q, n) {
  const r = (q.adaptadaRegra || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  if (q.adaptadaQuestao) return 'propria';
  if (!r) return 'auto';
  if (r === 'excluir') return 'excluir';
  if (r === 'igual') return 'igual';
  if (/^manter\s+[a-e]/.test(r)) return n === 'multipla' ? 'manter' : 'auto';
  return 'auto';
}
function questaoDoTexto(q, eAdaptada = false) {
  const letras = new Map(q.colunaA.map((a, k) => [a.letra, k]));
  const regra = (q.adaptadaRegra || '').toLowerCase();
  const manter = new Set((regra.match(/^\s*manter\s+(.*)$/) || [, ''])[1].split(',').map(s => s.trim()).filter(Boolean));
  const m = {
    tipo: q.tipo || 'multipla', valor: q.valorCalculado ? null : q.valor, dificuldade: q.dificuldade || '', fonte: q.fonte || '', bncc: q.bncc || '',
    enunciado: q.enunciado || '', imagens: q.imagens.map(i => ({ arquivo: i.arquivo, legenda: i.legenda || '' })),
    alternativas: q.alternativas.map(a => ({ texto: a.texto, certa: !!a.certa, fixa: q.fixar === a.letra, manter: manter.has(a.letra) })),
    itensVF: q.itensVF.map(v => ({ texto: v.texto, resposta: v.resposta === 'F' ? 'F' : 'V' })),
    colunaA: q.colunaA.map(a => ({ texto: a.texto })),
    colunaB: q.colunaB.map(b => ({ texto: b.texto, par: b.resposta != null && letras.has(b.resposta) ? letras.get(b.resposta) : null })),
    resposta: q.resposta || '', aceitas: q.aceitas.map(a => a.texto), criterios: q.criterios.map(c => ({ valor: c.valor, texto: c.texto })),
    linhas: q.linhas ?? null, pontuacao: q.pontuacao || '', revisar: !!q.revisar,
    adaptada: { modo: 'auto', questao: null },
  };
  if (!eAdaptada) {
    m.adaptada.modo = regraAdaptadaDoModelo(q, m.tipo);
    if (q.adaptadaQuestao) m.adaptada.questao = questaoDoTexto(q.adaptadaQuestao, true);
  }
  if (eAdaptada && q.valor != null) m.valor = q.valor;
  return m;
}

export function modeloDaProva(entrada) {
  const res = typeof entrada === 'string' ? lerFormatoKaue(entrada) : entrada;
  const p = res.prova || {};
  const prova = Object.fromEntries(CAMPOS_PROVA.map(k => [k, p[k] || '']));
  Object.assign(prova, {
    alternativas: p.alternativas ? (p.nAlternativas === 5 || /e/i.test(String(p.alternativas).replace(/^a/i, '')) ? 'A-E' : 'A-D')
      : (Math.max(0, ...res.questoes.filter(q => q.tipo === 'multipla').map(q => q.alternativas.length)) === 5 ? 'A-E' : 'A-D'),
    valor_total: p.valor_total ?? null, pontuacao: p.pontuacao === 'inteira' ? 'inteira' : 'parcial',
    instrucoes: p.instrucoes || '', mensagem_final: p.mensagem_final || '', imagem_final: p.imagem_final || '',
  });
  // grupos: um texto-base com as questões dele, ou questões sem texto-base, na ordem em que aparecem
  const eventos = [...res.blocos.map(b => ({ linha: b.linha, bloco: b })), ...res.questoes.map(q => ({ linha: q.linha, q }))].sort((a, b) => a.linha - b.linha);
  const grupos = [];
  let atual = null;
  for (const e of eventos) {
    if (e.bloco) {
      atual = { bloco: { titulo: e.bloco.titulo || '', texto: e.bloco.texto || '', textoAdaptada: e.bloco.textoAdaptada || '', imagens: e.bloco.imagens.map(i => ({ arquivo: i.arquivo, legenda: i.legenda || '' })) }, questoes: [], id: e.bloco.id };
      grupos.push(atual);
      continue;
    }
    const idBloco = e.q.bloco;
    if (!atual || (atual.id ?? null) !== idBloco) { atual = { bloco: null, questoes: [], id: idBloco }; grupos.push(atual); }
    atual.questoes.push(questaoDoTexto(e.q));
  }
  grupos.forEach(g => delete g.id);
  if (!grupos.length) grupos.push({ bloco: null, questoes: [] });
  return { prova, grupos };
}

// ---------- do modelo para o texto ----------
const arrP = l => linhaArriscadaProva(l, 'questao');
const arrProva = l => linhaArriscadaProva(l, 'prova');
const arrBloco = l => linhaArriscadaProva(l, 'bloco');
function escreverQuestao(out, q, { eAdaptada = false, valorOriginal = null } = {}) {
  out.push(`tipo: ${q.tipo}`);
  if (q.valor != null && (!eAdaptada || q.valor !== valorOriginal)) out.push(`valor: ${numBR(q.valor)}`);
  if (!eAdaptada) {
    campoLinha(out, 'dificuldade', q.dificuldade);
    campoLinha(out, 'fonte', q.fonte);
    campoLinha(out, 'bncc', q.bncc);
  }
  if (['vf', 'associe', 'complete'].includes(q.tipo) && ['parcial', 'inteira'].includes(q.pontuacao)) out.push(`pontuacao: ${q.pontuacao}`);
  if (q.tipo === 'discursiva' && q.linhas != null) out.push(`linhas: ${q.linhas}`);
  campo(out, 'enunciado', q.enunciado, arrP);
  (q.imagens || []).forEach(i => out.push(`imagem: ${imagemTexto(i)}`));
  if (q.tipo === 'multipla') q.alternativas.slice(0, MAX_ALTERNATIVAS).forEach((a, k) => out.push(`${a.certa ? '*' : ''}${LETRAS[k]}) ${umaLinha(a.texto)}`));
  if (q.tipo === 'vf') q.itensVF.forEach(v => out.push(`${v.resposta === 'F' ? 'F' : 'V'}) ${umaLinha(v.texto)}`));
  if (q.tipo === 'associe') {
    q.colunaA.slice(0, MAX_ALTERNATIVAS).forEach((a, k) => out.push(`${LETRAS[k]}) ${umaLinha(a.texto)}`));
    q.colunaB.forEach(b => out.push(`(${b.par != null && b.par < MAX_ALTERNATIVAS ? LETRAS[b.par] : ' '}) ${umaLinha(b.texto)}`));
  }
  if (q.tipo === 'discursiva') {
    campo(out, 'resposta', q.resposta, arrP);
    const aceitas = (q.aceitas || []).map(umaLinha).filter(Boolean);
    if (aceitas.length) out.push('aceitas:', ...aceitas.map(a => `- ${a}`));
    const crit = (q.criterios || []).filter(c => tem(c.texto) || c.valor != null);
    if (crit.length) out.push('criterios:', ...crit.map(c => `- ${numBR(c.valor ?? 0) || '0'}: ${umaLinha(c.texto)}`));
  }
  if (!eAdaptada && q.tipo === 'multipla') {
    const k = q.alternativas.findIndex(a => a.fixa);
    if (k >= 0 && k < MAX_ALTERNATIVAS) out.push(`fixar: ${LETRAS[k]}`);
  }
  if (!eAdaptada) {
    const modo = q.adaptada ? q.adaptada.modo : 'auto';
    if (modo === 'excluir') out.push('adaptada: excluir');
    else if (modo === 'igual' && q.tipo === 'multipla') out.push('adaptada: igual');
    else if (modo === 'manter' && q.tipo === 'multipla') {
      const ficam = q.alternativas.slice(0, MAX_ALTERNATIVAS).map((a, k) => (a.manter && !a.certa ? LETRAS[k] : null)).filter(Boolean);
      if (ficam.length) out.push(`adaptada: manter ${ficam.join(', ')}`);
    }
  }
  if (q.revisar) out.push('revisar: sim');
  if (!eAdaptada && q.adaptada && q.adaptada.modo === 'propria' && q.adaptada.questao) {
    out.push('--- ADAPTADA');
    escreverQuestao(out, q.adaptada.questao, { eAdaptada: true, valorOriginal: q.valor });
  }
}

export function textoDaProva(modelo) {
  const p = modelo.prova || {};
  const out = ['# PROVA'];
  for (const k of CAMPOS_PROVA) campoLinha(out, k, p[k]);
  out.push(`alternativas: ${p.alternativas === 'A-E' ? 'A-E' : 'A-D'}`);
  if (p.valor_total != null && p.valor_total !== '') out.push(`valor_total: ${numBR(p.valor_total)}`);
  if (p.pontuacao === 'inteira') out.push('pontuacao: inteira');
  campo(out, 'instrucoes', p.instrucoes, arrProva);
  campo(out, 'mensagem_final', p.mensagem_final, arrProva);
  campoLinha(out, 'imagem_final', p.imagem_final);
  let tinhaBloco = false;
  for (const g of modelo.grupos || []) {
    if (g.bloco) {
      out.push('', `## BLOCO: ${umaLinha(g.bloco.titulo) || 'Texto'}`);
      campo(out, 'texto', g.bloco.texto, arrBloco);
      campo(out, 'texto_adaptada', g.bloco.textoAdaptada, arrBloco);
      (g.bloco.imagens || []).forEach(i => out.push(`imagem: ${imagemTexto(i)}`));
      tinhaBloco = true;
    } else if (tinhaBloco && g.questoes.length) { out.push('', '## SEM BLOCO'); tinhaBloco = false; }
    for (const q of g.questoes) { out.push('', '### QUESTÃO'); escreverQuestao(out, q); }
  }
  return out.join('\n') + '\n';
}

// ======================================================================
// AULA
// ======================================================================
export function atividadeVazia(tipo = 'discursiva') {
  const q = questaoVazia(tipo === 'pratica' ? 'discursiva' : tipo);
  q.tipo = tipo;
  if (tipo === 'pratica') q.linhas = 12;
  return q;
}
export const apostilaVazia = (adaptada = false, nome = '') => ({
  nome: adaptada ? nome || 'Adaptada' : 'Turma', adaptada, titulo: '', aprender: '', apoiosTexto: '', apoios: [], copias: null,
  mudou: '', dicas: [], rotina: [], sairam: '', secoes: [], glossario: [], atividades: [],
});
export const blocoVazio = () => ({ titulo: '', minutos: 10, resumo: '', slides: '', fazer: [], fala: '', perguntas: [], apoios: [], tempoExtra: '' });
export const slideVazio = () => ({ titulo: '', texto: '', imagens: [], notas: '' });
export const diarioVazio = () => ({ conteudo: '', atividade: '' });

export function aulaVazia() {
  return {
    aula: { titulo: '', disciplina: '', turma: '', escola: '', professor: '', duracao: 50, objetivo: '', antes: '', bncc: [], materiais: [] },
    roteiro: { blocos: [{ ...blocoVazio(), titulo: 'Abertura', minutos: 10 }, { ...blocoVazio(), titulo: 'Desenvolvimento', minutos: 30 }, { ...blocoVazio(), titulo: 'Fechamento', minutos: 10 }],
      verificacao: '', tarefa: '', tempoExtra: '', fontes: [] },
    apostilas: [apostilaVazia(false)],
    slides: [],
    diario: [diarioVazio()],
  };
}

const atividadeDoTexto = q => { const m = questaoDoTexto(q, true); m.tipo = q.tipo === 'pratica' ? 'pratica' : m.tipo; m.adaptada = { modo: 'auto', questao: null }; m.valor = q.valorCalculado ? null : q.valor; return m; };

export function modeloDaAula(entrada) {
  const res = typeof entrada === 'string' ? lerAula(entrada) : entrada;
  const a = res.aula || {};
  const m = aulaVazia();
  m.aula = {
    titulo: a.titulo || '', disciplina: a.disciplina || '', turma: a.turma || '', escola: a.escola || '', professor: a.professor || '',
    duracao: a.duracaoMin ?? null, objetivo: a.objetivo || '', antes: a.antes || '', bncc: [...(a.bncc || [])], materiais: [...(a.materiais || [])],
  };
  const r = res.roteiro;
  m.roteiro = r ? {
    blocos: r.blocos.map(b => ({ titulo: b.titulo || '', minutos: Math.max(0, b.minutos || 0), resumo: b.resumo || '', slides: b.slides ?? '', fazer: [...b.fazer],
      fala: b.fala || '', perguntas: b.perguntas.map(p => ({ texto: p.texto, resposta: p.resposta || '' })), apoios: [...b.apoios], tempoExtra: b.tempoExtra || '' })),
    verificacao: r.verificacao || '', tarefa: r.tarefa || '', tempoExtra: r.tempoExtra || '', fontes: [...r.fontes],
  } : { blocos: [], verificacao: '', tarefa: '', tempoExtra: '', fontes: [] };
  m.apostilas = res.apostilas.map(ap => ({
    nome: ap.nome, adaptada: ap.adaptada, titulo: ap.titulo || '', aprender: ap.aprender || '', apoiosTexto: ap.apoiosTexto || '', apoios: [...(ap.apoios || [])],
    copias: ap.copias ?? null, mudou: ap.mudou || '', dicas: [...ap.dicas], rotina: [...ap.rotina], sairam: ap.sairam || '',
    secoes: ap.secoes.map(s => ({ titulo: s.titulo || '', texto: s.texto || '', lembrar: s.lembrar || '', imagens: s.imagens.map(i => ({ arquivo: i.arquivo, legenda: i.legenda || '' })) })),
    glossario: ap.glossario.map(g => ({ termo: g.termo, significado: g.significado })),
    atividades: ap.atividades.map(atividadeDoTexto),
  }));
  m.slides = res.slides.map(s => ({ titulo: s.titulo || '', texto: s.texto || '', imagens: s.imagens.map(i => ({ arquivo: i.arquivo, legenda: i.legenda || '' })), notas: s.notas || '' }));
  m.diario = (res.diario || []).map(d => ({ conteudo: d.conteudo || '', atividade: d.atividade || '' }));
  return m;
}

// numa aula, a linha precisa passar pelos dois leitores: o da aula e, nas atividades, o da prova
const arrA = ctx => l => linhaArriscadaAula(l, ctx);
const arrAtiv = l => linhaArriscadaAula(l, null) || linhaArriscadaProva(l, 'questao');
function lista(out, chave, itens) {
  const v = (itens || []).map(umaLinha).filter(Boolean);
  if (!v.length) return;
  out.push(`${chave}:`, ...v.map(x => `- ${x}`));
}
function textoSolto(out, texto, arriscada) {
  const linhas = linhasDoTexto(texto, arriscada);
  out.push(...linhas);
}

function escreverAtividade(out, q, n) {
  out.push('', `### ATIVIDADE ${n}`);
  const tipo = q.tipo === 'pratica' ? 'pratica' : q.tipo;
  out.push(`tipo: ${tipo}`);
  if (q.valor != null) out.push(`valor: ${numBR(q.valor)}`);
  if (['vf', 'associe', 'complete'].includes(tipo) && ['parcial', 'inteira'].includes(q.pontuacao)) out.push(`pontuacao: ${q.pontuacao}`);
  if ((tipo === 'discursiva' || tipo === 'pratica') && q.linhas != null) out.push(`linhas: ${q.linhas}`);
  campo(out, 'enunciado', q.enunciado, arrAtiv);
  (q.imagens || []).forEach(i => out.push(`imagem: ${imagemTexto(i)}`));
  if (tipo === 'multipla') q.alternativas.slice(0, MAX_ALTERNATIVAS).forEach((a, k) => out.push(`${a.certa ? '*' : ''}${LETRAS[k]}) ${umaLinha(a.texto)}`));
  if (tipo === 'vf') q.itensVF.forEach(v => out.push(`${v.resposta === 'F' ? 'F' : 'V'}) ${umaLinha(v.texto)}`));
  if (tipo === 'associe') {
    q.colunaA.slice(0, MAX_ALTERNATIVAS).forEach((a, k) => out.push(`${LETRAS[k]}) ${umaLinha(a.texto)}`));
    q.colunaB.forEach(b => out.push(`(${b.par != null && b.par < MAX_ALTERNATIVAS ? LETRAS[b.par] : ' '}) ${umaLinha(b.texto)}`));
  }
  if (tipo === 'discursiva' || tipo === 'pratica') {
    campo(out, 'resposta', q.resposta, arrAtiv);
    const aceitas = (q.aceitas || []).map(umaLinha).filter(Boolean);
    if (aceitas.length) out.push('aceitas:', ...aceitas.map(a => `- ${a}`));
    const crit = (q.criterios || []).filter(c => tem(c.texto) || c.valor != null);
    if (crit.length) out.push('criterios:', ...crit.map(c => `- ${numBR(c.valor ?? 0) || '0'}: ${umaLinha(c.texto)}`));
  }
  if (q.revisar) out.push('revisar: sim');
}

function escreverApostila(out, ap) {
  out.push('', ap.adaptada ? `## ADAPTADA: ${umaLinha(ap.nome) || 'Adaptada'}` : '## APOSTILA');
  campoLinha(out, 'titulo', ap.titulo);
  campo(out, 'aprender', ap.aprender, arrA('apostila'));
  if (ap.adaptada) {
    const doTexto = lerApoios(ap.apoiosTexto || '');
    const iguais = doTexto.length === ap.apoios.length && doTexto.every(k => ap.apoios.includes(k));
    const apoios = ap.apoiosTexto && iguais ? ap.apoiosTexto : ap.apoios.map(k => APOIOS[k]).filter(Boolean).join(', ');
    campoLinha(out, 'apoios', apoios);
    if (ap.copias) out.push(`copias: ${ap.copias}`);
    campo(out, 'mudou', ap.mudou, arrA('apostila'));
    lista(out, 'dicas', ap.dicas);
    lista(out, 'rotina', ap.rotina);
    campo(out, 'sairam', ap.sairam, arrA('apostila'));
  }
  for (const s of ap.secoes || []) {
    out.push('', `### SEÇÃO: ${umaLinha(s.titulo) || 'Seção'}`);
    campo(out, 'texto', s.texto, arrA('secao'));
    campo(out, 'lembrar', s.lembrar, arrA('secao'));
    (s.imagens || []).forEach(i => out.push(`imagem: ${imagemTexto(i)}`));
  }
  const gl = (ap.glossario || []).filter(g => tem(g.termo));
  if (gl.length) out.push('', '### GLOSSÁRIO', ...gl.map(g => `- ${umaLinha(g.termo)}${tem(g.significado) ? ': ' + umaLinha(g.significado) : ''}`));
  (ap.atividades || []).forEach((q, k) => escreverAtividade(out, q, k + 1));
}

export function textoDaAula(modelo) {
  const a = modelo.aula || {};
  const out = ['# AULA'];
  campoLinha(out, 'titulo', a.titulo);
  campoLinha(out, 'disciplina', a.disciplina);
  campoLinha(out, 'turma', a.turma);
  campoLinha(out, 'escola', a.escola);
  campoLinha(out, 'professor', a.professor);
  if (tem(a.duracao)) out.push(`duracao: ${umaLinha(a.duracao)}`);
  campo(out, 'objetivo', a.objetivo, arrA('aula'));
  campo(out, 'antes', a.antes, arrA('aula'));
  lista(out, 'bncc', a.bncc);
  lista(out, 'materiais', a.materiais);

  const r = modelo.roteiro;
  if (r && (r.blocos.length || tem(r.verificacao) || tem(r.tarefa) || tem(r.tempoExtra) || (r.fontes || []).length)) {
    out.push('', '## ROTEIRO');
    let t = 0;
    for (const b of r.blocos) {
      const min = Math.max(0, Math.round(Number(b.minutos) || 0));
      out.push('', `### BLOCO: ${umaLinha(b.titulo) || 'Bloco'}`, `tempo: ${t}-${t + min}`);
      t += min;
      campo(out, 'resumo', b.resumo, arrA('bloco'));
      if (tem(b.slides)) out.push(`slides: ${umaLinha(b.slides)}`);
      lista(out, 'fazer', b.fazer);
      campo(out, 'fala', b.fala, arrA('bloco'));
      const pergs = (b.perguntas || []).filter(p => tem(p.texto));
      if (pergs.length) out.push('perguntas:', ...pergs.map(p => `- ${umaLinha(p.texto)}${tem(p.resposta) ? ` (Resposta esperada: ${umaLinha(p.resposta)})` : ''}`));
      lista(out, 'apoios', b.apoios);
      campo(out, 'tempo_extra', b.tempoExtra, arrA('bloco'));
    }
    if (tem(r.verificacao)) { out.push('', '### VERIFICAÇÃO'); campo(out, 'texto', r.verificacao, arrA('verificacao')); }
    if (tem(r.tarefa)) { out.push('', '### TAREFA'); campo(out, 'texto', r.tarefa, arrA('tarefa')); }
    if (tem(r.tempoExtra)) { out.push('', '### SE SOBRAR OU FALTAR TEMPO'); textoSolto(out, r.tempoExtra, arrA(null)); }
    const fontes = (r.fontes || []).map(umaLinha).filter(Boolean);
    if (fontes.length) out.push('', '### FONTES', ...fontes.map(f => `- ${f}`));
  }

  const aps = modelo.apostilas || [];
  aps.filter(x => !x.adaptada).slice(0, 1).forEach(ap => escreverApostila(out, ap));
  aps.filter(x => x.adaptada).forEach(ap => escreverApostila(out, ap));

  const slides = modelo.slides || [];
  if (slides.length) {
    out.push('', '## SLIDES');
    slides.forEach((s, k) => {
      out.push('', `### SLIDE ${k + 1}: ${umaLinha(s.titulo) || 'Slide'}`);
      campo(out, 'texto', s.texto, arrA('slide'));
      (s.imagens || []).forEach(i => out.push(`imagem: ${imagemTexto(i)}`));
      campo(out, 'notas', s.notas, arrA('slide'));
    });
  }

  const diario = (modelo.diario || []).filter(d => tem(d.conteudo) || tem(d.atividade));
  if (diario.length) {
    out.push('', '## DIÁRIO');
    diario.forEach((d, k) => {
      if (diario.length > 1) out.push(`### HORÁRIO ${k + 1}`);
      campoLinha(out, 'conteudo', d.conteudo);
      campoLinha(out, 'atividade', d.atividade);
    });
  }
  return out.join('\n') + '\n';
}
