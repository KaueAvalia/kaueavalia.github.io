// Kauê — Observações: anotações do professor sobre os alunos e a turma, para o conselho de classe.
// Ficam só no aparelho (e na cópia de segurança), nunca vão para a IA. Com a senha opcional ligada, o texto, os alunos,
// o tipo e a marca do conselho ficam cifrados; a data, o período e a turma ficam abertos, para listar e juntar cópias.
import * as db from './db.js';
import { criarProtecao, abrirComSenha, abrirComCodigo, trocarSenha, novoCodigo, cifrar, decifrar } from './observacoes-cifra.js';
import { alunosEmOrdem, totalPeriodo, maximoPeriodo, avaliacoesDoPeriodo, faltou, nota2 } from './notas.js';

export const TIPOS = [
  ['aprendizagem', 'Aprendizagem'],
  ['participacao', 'Participação'],
  ['convivencia', 'Convivência'],
  ['avanco', 'Avanço'],
  ['familia', 'Família e encaminhamentos'],
];
export const nomeDoTipo = id => (TIPOS.find(t => t[0] === id) || [id, 'Outro'])[1];
export const LIMITE_TEXTO = 1500;
const CHAVE_CONFIG = 'observacoes-protecao';
const CHAVE_OUTRAS = 'observacoes-protecao-outras'; // senhas que vieram de outro aparelho, junto com uma cópia
const CAMPOS_FECHADOS = ['texto', 'alunoIds', 'tipo', 'conselho'];

// ---------- palavras que pedem cuidado ----------
const SENSIVEIS = [
  [/\blaudo/i, 'laudo'], [/diagn[oó]stic/i, 'diagnóstico'], [/\bcid[\s-]?\d/i, 'CID'], [/\btdah\b/i, 'TDAH'], [/\btea\b/i, 'TEA'], [/autis/i, 'autismo'],
  [/\bdislex/i, 'dislexia'], [/defici[eê]ncia/i, 'deficiência'], [/s[ií]ndrome/i, 'síndrome'], [/rem[eé]dio|medica[çc][ãa]o|medicamento/i, 'medicação'],
  [/psiqui|psic[oó]log/i, 'atendimento de saúde'], [/depress|ansiedade/i, 'saúde mental'], [/viol[eê]ncia|abuso|agress[aã]o em casa/i, 'violência'],
  [/\bburr|\bpregui[çc]os|\bproblem[aá]tic|\bimposs[ií]vel\b/i, 'rótulo'],
];
// devolve os temas sensíveis encontrados no texto (para um aviso, nunca para bloquear)
export function temasSensiveis(texto) {
  const s = String(texto ?? '');
  return [...new Set(SENSIVEIS.filter(([re]) => re.test(s)).map(([, nome]) => nome))];
}

// ---------- estado da senha (só na memória: fecha quando o app fecha) ----------
let aberta = null; // { chave, id }
export const protecao = () => db.config(CHAVE_CONFIG, null);
export async function estado() {
  const p = await protecao();
  return { protegida: !!p, aberta: !p || !!aberta, lembrete: p ? p.lembrete : '' };
}
export function fechar() { aberta = null; }

async function guardarConfig(chave, valor) { if (valor == null) await db.apagar('config', chave); else await db.definirConfig(chave, valor); }

const fechada = n => !!n.cifra;
async function abrirNota(n) {
  if (!fechada(n)) return n;
  if (!aberta || n.chave !== aberta.id) return null;
  const d = await decifrar(aberta.chave, n.cifra);
  if (!d) return null;
  const { cifra, ...resto } = n;
  return { ...resto, ...d };
}
async function fecharNota(n) {
  if (!aberta) return n;
  const segredo = Object.fromEntries(CAMPOS_FECHADOS.map(k => [k, n[k]]));
  const resto = Object.fromEntries(Object.entries(n).filter(([k]) => !CAMPOS_FECHADOS.includes(k) && k !== 'cifra'));
  return { ...resto, chave: aberta.id, cifra: await cifrar(aberta.chave, segredo) };
}

// Depois de abrir: anotações sem cifra (de antes da senha ou de uma cópia) ganham cifra; as que vieram de outro aparelho,
// com outra senha, passam para a senha daqui quando a mesma senha (ou o código) abre a de lá.
async function arrumarDepoisDeAbrir(segredo, tipo) {
  const todas = await db.todos('observacoes');
  const outras = (await db.config(CHAVE_OUTRAS, [])) || [];
  const chavesOutras = {};
  for (const cfg of outras) {
    const k = tipo === 'codigo' ? await abrirComCodigo(cfg, segredo) : await abrirComSenha(cfg, segredo);
    if (k) chavesOutras[cfg.id] = k;
  }
  let convertidas = 0, presas = 0;
  for (const n of todas) {
    if (n.apagado) continue;
    if (!fechada(n)) { await db.guardar('observacoes', await fecharNota(n)); convertidas++; continue; }
    if (n.chave === aberta.id) continue;
    const k = chavesOutras[n.chave];
    if (!k) { presas++; continue; }
    const d = await decifrar(k, n.cifra);
    if (!d) { presas++; continue; }
    const { cifra, chave, ...resto } = n;
    await db.guardar('observacoes', await fecharNota({ ...resto, ...d }));
    convertidas++;
  }
  // ficam guardadas só as senhas de fora que ainda trancam alguma anotação
  const usadas = new Set((await db.todos('observacoes')).filter(n => !n.apagado && fechada(n) && n.chave !== aberta.id).map(n => n.chave));
  const restam = outras.filter(cfg => usadas.has(cfg.id));
  await guardarConfig(CHAVE_OUTRAS, restam.length ? restam : null);
  return { convertidas, presas };
}

// abre com a senha de 6 números ou com o código de recuperação; devolve false se não abriu
export async function abrir(segredo, { codigo = false } = {}) {
  const p = await protecao();
  if (!p) return { ok: true, presas: 0 };
  const chave = codigo ? await abrirComCodigo(p, segredo) : await abrirComSenha(p, segredo);
  if (!chave) return { ok: false };
  aberta = { chave, id: p.id };
  const r = await arrumarDepoisDeAbrir(segredo, codigo ? 'codigo' : 'senha');
  return { ok: true, ...r };
}

// as observações que vieram de outro aparelho com outra senha: com as deste aparelho abertas, a senha (ou o código)
// daquele aparelho abre as de lá, que passam a ficar trancadas com a senha deste
export async function abrirDeOutroAparelho(segredo, { codigo = false } = {}) {
  if (!aberta) throw new Error('Abra as observações deste aparelho antes.');
  const antes = (await listarPresas()).length;
  const r = await arrumarDepoisDeAbrir(segredo, codigo ? 'codigo' : 'senha');
  return { abertas: antes - r.presas, presas: r.presas };
}
async function listarPresas() {
  if (!aberta) return [];
  return (await db.todos('observacoes')).filter(n => !n.apagado && fechada(n) && n.chave !== aberta.id);
}

// liga a senha com o que a tela já preparou (criarProtecao), depois que a pessoa conferiu o código anotado:
// as anotações que já existem passam a ficar cifradas
export async function confirmarSenha(config, chave) {
  if (await protecao()) throw new Error('A senha já está ligada.');
  aberta = { chave, id: config.id };
  for (const n of await db.todos('observacoes')) if (!n.apagado && !fechada(n)) await db.guardar('observacoes', await fecharNota(n));
  await guardarConfig(CHAVE_CONFIG, config);
}

// liga a senha de uma vez (usado nos testes); devolve o código de recuperação, para anotar
export async function ligarSenha(senha, lembrete) {
  if (await protecao()) throw new Error('A senha já está ligada.');
  const { config, chave, codigo } = await criarProtecao(senha, lembrete);
  aberta = { chave, id: config.id };
  for (const n of await db.todos('observacoes')) if (!n.apagado && !fechada(n)) await db.guardar('observacoes', await fecharNota(n));
  await guardarConfig(CHAVE_CONFIG, config);
  return codigo;
}

// desliga a senha (precisa estar aberta): tudo volta a ficar sem cifra
export async function desligarSenha() {
  const p = await protecao();
  if (!p) return;
  if (!aberta) throw new Error('Abra as observações com a senha antes de desligar.');
  const presas = (await listarPresas()).length;
  if (presas) throw new Error(`${presas === 1 ? '1 observação veio' : presas + ' observações vieram'} de outro aparelho e ainda ${presas === 1 ? 'está fechada' : 'estão fechadas'}. Abra antes, na turma, em "Abrir as do outro aparelho", ou a senha não pode ser desligada.`);
  for (const n of await db.todos('observacoes')) {
    if (n.apagado || !fechada(n)) continue;
    const a = await abrirNota(n);
    if (!a) continue;
    const { chave, ...resto } = a;
    await db.guardar('observacoes', resto);
  }
  await guardarConfig(CHAVE_CONFIG, null);
  aberta = null;
}

export async function mudarSenha(novaSenha, lembrete) {
  const p = await protecao();
  if (!p || !aberta) throw new Error('Abra as observações antes de trocar a senha.');
  await guardarConfig(CHAVE_CONFIG, await trocarSenha(p, aberta.chave, novaSenha, lembrete));
}

export async function gerarNovoCodigo() {
  const p = await protecao();
  if (!p || !aberta) throw new Error('Abra as observações antes de gerar um código novo.');
  const r = await novoCodigo(p, aberta.chave);
  await guardarConfig(CHAVE_CONFIG, r.config);
  return r.codigo;
}

// Perdeu a senha e o código: a única saída é apagar todas as observações (o resto do Kauê não muda) e começar de novo.
export async function apagarTudoEComecarDeNovo() {
  for (const n of await db.todos('observacoes')) await db.apagar('observacoes', n.id);
  await guardarConfig(CHAVE_CONFIG, null);
  await guardarConfig(CHAVE_OUTRAS, null);
  aberta = null;
}

// ---------- anotações ----------
// as anotações de uma turma (ou de todas), já abertas; as que não abrem ficam de fora e entram na contagem "presas"
export async function listar(turmaId = null) {
  const todas = turmaId ? await db.observacoesDaTurma(turmaId) : await db.todos('observacoes');
  const out = []; let presas = 0;
  for (const n of todas) {
    if (n.apagado) continue;
    const a = await abrirNota(n);
    if (a) out.push(a); else presas++;
  }
  out.sort((x, y) => (y.data || '').localeCompare(x.data || '') || String(y.alterado).localeCompare(String(x.alterado)));
  return { notas: out, presas };
}

export async function contar(turmaId) {
  return (await db.observacoesDaTurma(turmaId)).filter(n => !n.apagado).length;
}

export async function salvar(nota) {
  const p = await protecao();
  if (p && !aberta) throw new Error('As observações estão fechadas. Abra com a senha para salvar.');
  const n = { ...nota, alterado: new Date().toISOString() };
  n.texto = String(n.texto || '').slice(0, LIMITE_TEXTO);
  await db.guardar('observacoes', p ? await fecharNota(n) : n);
  return n;
}

// apagar deixa uma marca sem conteúdo, para a cópia de outro aparelho não trazer a anotação de volta
export async function apagar(id) {
  const n = await db.pegar('observacoes', id);
  if (!n) return;
  await db.guardar('observacoes', { id: n.id, turmaId: n.turmaId, data: n.data, apagado: true, alterado: new Date().toISOString() });
}

export async function apagarDaTurma(turmaId, { soMarcar = true } = {}) {
  for (const n of await db.observacoesDaTurma(turmaId)) {
    if (soMarcar) await apagar(n.id); else await db.apagar('observacoes', n.id);
  }
}

// as do ano letivo (pelas datas), de todas as turmas
export async function apagarDoAno(ano) {
  let n = 0;
  for (const o of await db.todos('observacoes')) if (!o.apagado && String(o.data || '').startsWith(String(ano))) { await apagar(o.id); n++; }
  return n;
}

// ---------- ficha do conselho de classe ----------
// Junta a planilha do período com as observações: cada aluno com a nota, as faltas nas avaliações e as observações.
// media: a média do período, em pontos (ex.: 6); quem fica abaixo, ou tem observação marcada para o conselho, entra nos destaques.
export function fichaDoConselho(turma, notas, periodoId, { media = null, so = 'conselho' } = {}) {
  const periodo = turma.periodos.find(p => p.id === periodoId) || null;
  const maximo = periodo ? maximoPeriodo(turma, periodoId) : null;
  const avs = periodo ? avaliacoesDoPeriodo(turma, periodoId) : [];
  const doPeriodo = notas.filter(n => n.periodoId === periodoId && (so === 'todas' || n.conselho));
  const alunos = alunosEmOrdem(turma).map(a => {
    const total = periodo ? totalPeriodo(turma, periodoId, a.id) : null;
    const faltas = avs.filter(av => faltou(turma, av.id, a.id)).length;
    const obs = doPeriodo.filter(n => (n.alunoIds || []).includes(a.id)).sort((x, y) => (x.data || '').localeCompare(y.data || ''));
    const abaixo = media != null && total != null && total + 1e-9 < media;
    return { id: a.id, numero: a.numero ?? '', nome: a.nome, total, faltas, abaixo, semNota: total == null && avs.length > 0, observacoes: obs };
  });
  const daTurma = doPeriodo.filter(n => !(n.alunoIds || []).length).sort((x, y) => (x.data || '').localeCompare(y.data || ''));
  const destaques = alunos.filter(a => a.abaixo || a.observacoes.length || a.semNota);
  const comNota = alunos.filter(a => a.total != null);
  const mediaTurma = comNota.length ? nota2(comNota.reduce((s, a) => s + a.total, 0) / comNota.length) : null;
  return { periodo, maximo, media, mediaTurma, avaliacoes: avs.length, alunos, daTurma, destaques };
}

// a média do período, em pontos, a partir do percentual guardado na turma (padrão 60%), arredondada ao meio ponto
export function mediaEmPontos(turma, periodoId, percentual) {
  const max = maximoPeriodo(turma, periodoId);
  if (!max) return null;
  const pct = percentual ?? (turma.config && turma.config.mediaPercentual) ?? 60;
  return Math.round((max * pct / 100) * 2) / 2;
}
