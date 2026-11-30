// Kauê — Agenda em planilha: lê o modelo preenchido (Horários, Planejamento, Dias sem aula, Ano letivo) e
// junta com a agenda que já existe; e faz o caminho de volta, para exportar no mesmo formato (dá para abrir de novo).
// Só funções puras: rodam no navegador e nos testes do Node.
import { chaveEscola, lerData, minutos, hora, ehData, periodosIguais, DIAS, dataBR, unidadesDaFrente, previsao, tituloDaUnidade, nomeDaFrente, hojeISO } from './agenda-calendario.js';

const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const norm = s => semAcento(s).toLowerCase().replace(/[º°ª]/g, 'o').replace(/[^a-z0-9]+/g, ' ').trim();
const txt = v => (v == null ? '' : typeof v === 'number' ? String(v) : String(v)).replace(/\s+/g, ' ').trim();

export const COLUNAS = {
  horarios: ['Dia', 'Início', 'Fim', 'Escola', 'Turma', 'Ano', 'Disciplina', 'Aula dupla'],
  planejamento: ['Escola', 'Turma', 'Disciplina', 'Tema', 'Parte', 'Nº de aulas', 'Começa em'],
  folgas: ['Data', 'Até', 'Escola', 'Motivo', 'Repete todo ano'],
  ano: ['Escola', 'Início do ano letivo', 'Fim do ano letivo', 'Divisão'],
};
export const NOMES_ABAS = { horarios: 'Horários', planejamento: 'Planejamento', folgas: 'Dias sem aula', ano: 'Ano letivo' };

// nomes de coluna aceitos (sem acento, minúsculos) → campo
const APELIDOS = {
  dia: ['dia', 'dia da semana', 'dias'],
  inicio: ['inicio', 'hora de inicio', 'hora inicio', 'comeca', 'comeco', 'entrada', 'inicio do horario', 'de', 'horario', 'inicio do ano letivo', 'inicio do ano', 'data de inicio'],
  fim: ['fim', 'termino', 'hora de termino', 'hora fim', 'final', 'saida', 'ate as', 'fim do ano letivo', 'fim do ano', 'data de fim', 'data final'],
  escola: ['escola', 'colegio', 'unidade', 'instituicao'],
  turma: ['turma', 'classe', 'sala'],
  ano: ['ano', 'serie', 'ano serie', 'ano escolar', 'etapa'],
  disciplina: ['disciplina', 'materia', 'componente', 'componente curricular', 'frente'],
  dupla: ['aula dupla', 'dupla', 'junto com o anterior', 'geminada', 'aula geminada'],
  tema: ['tema', 'unidade tematica', 'conteudo', 'assunto', 'titulo'],
  parte: ['parte', 'etapa do tema', 'subtema', 'topico'],
  aulas: ['n de aulas', 'no de aulas', 'numero de aulas', 'aulas', 'quantidade de aulas', 'qtd de aulas', 'quantas aulas', 'n aulas'],
  comeca: ['comeca em', 'inicio do planejamento', 'a partir de', 'data de inicio do planejamento'],
  data: ['data', 'dia sem aula', 'data inicial', 'de'],
  ate: ['ate', 'ate o dia', 'data final ate', 'fim do periodo'],
  motivo: ['motivo', 'descricao', 'feriado', 'por que', 'observacao'],
  repete: ['repete todo ano', 'repete', 'todo ano', 'anual'],
  divisao: ['divisao', 'divisao do ano', 'periodos', 'bimestre ou trimestre'],
};
const CAMPOS_ABA = {
  horarios: ['dia', 'inicio', 'fim', 'escola', 'turma', 'ano', 'disciplina', 'dupla'],
  planejamento: ['escola', 'turma', 'disciplina', 'tema', 'parte', 'aulas', 'comeca'],
  folgas: ['data', 'ate', 'escola', 'motivo', 'repete'],
  ano: ['escola', 'inicio', 'fim', 'divisao'],
};

function tipoDaAba(nome, linhas) {
  const n = norm(nome);
  if (/horario|grade/.test(n)) return 'horarios';
  if (/planej|plano|tema/.test(n)) return 'planejamento';
  if (/sem aula|feriado|folga|recesso/.test(n)) return 'folgas';
  if (/ano letivo|calendario|bimestre|trimestre/.test(n)) return 'ano';
  const cab = (linhas.slice(0, 10).map(l => (l || []).map(norm)).find(l => l.filter(Boolean).length >= 2) || []);
  if (cab.includes('tema')) return 'planejamento';
  if (cab.includes('dia') && cab.some(c => APELIDOS.inicio.includes(c))) return 'horarios';
  if (cab.includes('motivo') || cab.includes('repete todo ano')) return 'folgas';
  if (cab.includes('divisao')) return 'ano';
  return null;
}

// acha a linha de cabeçalho e o número da coluna de cada campo
function mapaDeColunas(linhas, tipo) {
  const campos = CAMPOS_ABA[tipo];
  for (let r = 0; r < Math.min(12, linhas.length); r++) {
    const cab = (linhas[r] || []).map(norm);
    const mapa = {};
    cab.forEach((c, k) => {
      if (!c) return;
      for (const campo of campos) if (mapa[campo] == null && APELIDOS[campo].includes(c)) { mapa[campo] = k; return; }
    });
    // "Início" e "Fim" no ano letivo; "Data" e "Até" nos dias sem aula
    if (Object.keys(mapa).length >= 2) return { linha: r, mapa };
  }
  return null;
}

const DIAS_TEXTO = [[/^2( ?[ao])?( feira)?$|^seg(unda)?( feira)?$/, 1], [/^3( ?[ao])?( feira)?$|^ter(ca)?( feira)?$/, 2], [/^4( ?[ao])?( feira)?$|^qua(rta)?( feira)?$/, 3],
  [/^5( ?[ao])?( feira)?$|^qui(nta)?( feira)?$/, 4], [/^6( ?[ao])?( feira)?$|^sex(ta)?( feira)?$/, 5], [/^7$|^sab(ado)?$/, 6]];
export function lerDia(v) {
  const n = norm(v);
  for (const [re, d] of DIAS_TEXTO) if (re.test(n)) return d;
  return null;
}
export function lerHora(v) {
  if (typeof v === 'number') {
    if (v >= 0 && v < 1) return hora(Math.round(v * 1440) % 1440);
    if (v >= 0 && v < 24) return hora(Math.round(v * 60));
    if (v >= 100 && v < 2400 && v % 100 < 60) return hora(Math.floor(v / 100) * 60 + (v % 100));
    return '';
  }
  const s = String(v ?? '').toLowerCase().replace(/\s/g, '');
  const m = /^(\d{1,2})(?:[:h.](\d{2})?)?(?:min|m)?(?::00)?$/.exec(s);
  if (!m) return '';
  const min = Number(m[1]) * 60 + Number(m[2] || 0);
  return Number(m[1]) < 24 && Number(m[2] || 0) < 60 ? hora(min) : '';
}
const lerDataCelula = (v, anoPadrao) => (typeof v === 'number' ? (v > 20000 && v < 80000 ? new Date(Date.UTC(1899, 11, 30) + v * 864e5).toISOString().slice(0, 10) : '') : lerData(txt(v), anoPadrao));
const sim = v => /^(s|sim|x|yes|y|true|verdadeiro|1|v)$/i.test(norm(v)) || /[✓✔]/.test(String(v ?? ''));
const ehTodas = v => !txt(v) || /^todas?( as escolas)?$/.test(norm(v));
const lerAulas = v => { const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? Math.min(200, Math.round(n)) : null; };
const lerDivisao = v => { const n = norm(v); return /bim/.test(n) ? 'bimestres' : /tri/.test(n) ? 'trimestres' : /sem/.test(n) ? 'semestres' : ''; };
const chaveFrente = (escola, turma, disciplina) => `${chaveEscola(escola)}|${norm(turma)}|${norm(disciplina)}`;

// Lê as abas e diz o que entra: { itens (para gravar), resumo, avisos, vazia }
// "itens" já existentes são usados para não repetir (a turma e disciplina, o horário, o tema e o dia sem aula que já estão na agenda).
export function agendaDaPlanilha(abas, existentes = [], { hoje = hojeISO(), novoId } = {}) {
  const id = novoId || (() => 'k' + Math.random().toString(36).slice(2, 12));
  const vivos = existentes.filter(i => !i.apagado);
  const avisos = [];
  const resumo = { frentes: 0, horarios: 0, temas: 0, aulas: 0, folgas: 0, escolas: 0, repetidos: 0 };
  const frentes = new Map(vivos.filter(i => i.tipo === 'frente').map(f => [chaveFrente(f.escola, f.turma, f.disciplina), { ...f, temas: (f.temas || []).map(t => ({ ...t, partes: [...(t.partes || [])] })) }]));
  const mudadas = new Set();
  const horarios = vivos.filter(i => i.tipo === 'horario' && !i.ate);
  const folgas = vivos.filter(i => i.tipo === 'folga');
  const escolas = new Map(vivos.filter(i => i.tipo === 'escola').map(e => [chaveEscola(e.nome), { ...e }]));
  const novos = [];
  const ano = Number(hoje.slice(0, 4));
  let reconhecidas = 0;

  const frenteDe = (escola, turma, disciplina, extra = {}) => {
    const k = chaveFrente(escola, turma, disciplina);
    let f = frentes.get(k);
    if (!f) {
      const cal = escolas.get(chaveEscola(escola));
      f = { id: id(), tipo: 'frente', escola, turma, ano: '', disciplina, inicio: (cal && cal.inicio && cal.inicio > hoje ? cal.inicio : hoje), jaDadas: 0, resumoPor: 'horario', temas: [], ...extra };
      frentes.set(k, f); resumo.frentes++;
    }
    mudadas.add(k);
    return f;
  };

  const porTipo = { horarios: [], planejamento: [], folgas: [], ano: [] };
  for (const aba of abas) {
    const tipo = tipoDaAba(aba.nome, aba.linhas);
    if (!tipo) continue;
    const m = mapaDeColunas(aba.linhas, tipo);
    if (!m) continue;
    reconhecidas++;
    porTipo[tipo].push({ aba, ...m });
  }
  const linhasDe = ({ aba, linha, mapa }) => aba.linhas.slice(linha + 1).map((l, k) => {
    const r = {};
    for (const [campo, col] of Object.entries(mapa)) r[campo] = (l || [])[col] ?? '';
    return { r, n: linha + k + 2, aba: aba.nome };
  }).filter(({ r }) => Object.values(r).some(v => txt(v)));
  const avisar = (x, texto) => avisos.push(`${x.aba}, linha ${x.n}: ${texto}`);

  // 1) ano letivo primeiro: o início do planejamento novo usa a data dele
  for (const bloco of porTipo.ano) for (const x of linhasDe(bloco)) {
    const nome = txt(x.r.escola);
    const ini = lerDataCelula(x.r.inicio, ano), fim = lerDataCelula(x.r.fim, ano);
    if (!ini || !fim || fim <= ini) { avisar(x, 'o início e o fim do ano letivo precisam de datas, como 01/02/2027 e 17/12/2027.'); continue; }
    const k = chaveEscola(nome);
    const divisao = lerDivisao(x.r.divisao);
    const e = escolas.get(k) || { id: `escola:${k || 'sem-escola'}`, tipo: 'escola', nome };
    Object.assign(e, { nome: e.nome || nome, inicio: ini, fim, divisao, periodos: periodosIguais(ini, fim, divisao) });
    escolas.set(k, e); novos.push(e); resumo.escolas++;
  }

  // 2) horários
  for (const bloco of porTipo.horarios) for (const x of linhasDe(bloco)) {
    const dia = lerDia(x.r.dia);
    const ini = lerHora(x.r.inicio);
    if (!dia) { avisar(x, `não entendi o dia "${txt(x.r.dia)}". Use segunda, terça, quarta, quinta, sexta ou sábado.`); continue; }
    if (!ini) { avisar(x, `não entendi a hora de início "${txt(x.r.inicio)}". Use 07:00.`); continue; }
    const turma = txt(x.r.turma), disciplina = txt(x.r.disciplina);
    if (!turma && !disciplina) { avisar(x, 'falta a turma (ou a disciplina).'); continue; }
    let fim = lerHora(x.r.fim);
    if (!fim || minutos(fim) <= minutos(ini)) fim = hora(minutos(ini) + 50);
    const f = frenteDe(txt(x.r.escola), turma, disciplina);
    if (txt(x.r.ano) && !f.ano) f.ano = txt(x.r.ano);
    if (horarios.some(h => h.frenteId === f.id && h.dia === dia && h.inicio === ini)) { resumo.repetidos++; continue; }
    const h = { id: id(), tipo: 'horario', frenteId: f.id, dia, inicio: ini, fim, dupla: sim(x.r.dupla) };
    horarios.push(h); novos.push(h); resumo.horarios++;
  }

  // 3) planejamento: cada linha é uma parte; linhas seguidas com o mesmo tema (ou com o tema em branco) são partes do mesmo tema
  for (const bloco of porTipo.planejamento) {
    let ultimo = null;
    for (const x of linhasDe(bloco)) {
      const turma = txt(x.r.turma), disciplina = txt(x.r.disciplina), escola = txt(x.r.escola);
      let tema = txt(x.r.tema);
      const parte = txt(x.r.parte);
      const mesmaFrente = ultimo && ((!turma && !disciplina && !escola) || ultimo.k === chaveFrente(escola, turma, disciplina));
      if (!turma && !disciplina && !mesmaFrente) { avisar(x, 'falta a turma (ou a disciplina).'); continue; }
      if (!tema && mesmaFrente && ultimo.tema) tema = ultimo.tema.titulo;
      if (!tema) { avisar(x, 'falta o tema.'); continue; }
      const f = mesmaFrente && !turma && !disciplina && !escola ? ultimo.f : frenteDe(escola, turma, disciplina);
      const k = chaveFrente(f.escola, f.turma, f.disciplina);
      const comeca = lerDataCelula(x.r.comeca, ano);
      if (comeca && !f._comecaLido && !f.temas.some(tt => !tt._daPlanilha)) { f.inicio = comeca; f._comecaLido = true; mudadas.add(k); }
      let t = ultimo && ultimo.k === k && ultimo.tema && norm(ultimo.tema.titulo) === norm(tema) ? ultimo.tema : null;
      if (!t && f.temas.some(tt => norm(tt.titulo) === norm(tema) && !tt._daPlanilha)) t = { titulo: tema, _pular: true }; // já está na agenda
      if (t && t._pular) { resumo.repetidos++; ultimo = { k, f, tema: t }; continue; }
      let aulas = lerAulas(x.r.aulas);
      if (!aulas) { aulas = 1; avisar(x, `sem o número de aulas; contei 1 aula para "${tema}${parte ? ' – ' + parte : ''}".`); }
      if (!t) {
        t = { id: id(), titulo: tema, partes: [], _daPlanilha: true };
        f.temas.push(t); resumo.temas++; mudadas.add(k);
      }
      t.partes.push({ id: id(), titulo: parte, aulas, aulaIds: [] });
      resumo.aulas += aulas;
      ultimo = { k, f, tema: t };
    }
  }

  // 4) dias sem aula
  for (const bloco of porTipo.folgas) for (const x of linhasDe(bloco)) {
    const ini = lerDataCelula(x.r.data, ano);
    if (!ini) { avisar(x, `não entendi a data "${txt(x.r.data)}". Use 24/12/2026.`); continue; }
    let fim = lerDataCelula(x.r.ate, Number(ini.slice(0, 4)));
    if (fim && fim < ini) fim = lerDataCelula(x.r.ate, Number(ini.slice(0, 4)) + 1) || '';
    const escola = ehTodas(x.r.escola) ? '' : txt(x.r.escola);
    const repete = sim(x.r.repete);
    if (folgas.some(f => f.inicio === ini && (f.fim || '') === (fim && fim !== ini ? fim : '') && chaveEscola(f.escola) === chaveEscola(escola))) { resumo.repetidos++; continue; }
    const fo = { id: id(), tipo: 'folga', inicio: ini, fim: fim && fim !== ini ? fim : '', escola, motivo: txt(x.r.motivo), repete };
    folgas.push(fo); novos.push(fo); resumo.folgas++;
  }

  for (const k of mudadas) {
    const f = frentes.get(k);
    delete f._comecaLido;
    f.temas.forEach(t => delete t._daPlanilha);
    f.temas = f.temas.filter(t => t.partes.length);
    novos.unshift(f);
  }
  const vazia = !novos.length;
  if (!reconhecidas) avisos.unshift('Não achei as abas da agenda (Horários, Planejamento, Dias sem aula ou Ano letivo) com a linha de títulos. Use o modelo da agenda do Kauê.');
  return { itens: novos, resumo, avisos, vazia, reconhecidas };
}

// ---------- o caminho de volta: a agenda em abas, no formato do modelo (e com as datas previstas) ----------
export function abasDaAgenda(ctx, { aulas = new Map(), frentes = null, gerado = '' } = {}) {
  const lista = frentes || ctx.frentes;
  const cab = l => l.map(v => ({ v, s: 2 }));
  const ordemFrente = (a, b) => nomeDaFrente(a).localeCompare(nomeDaFrente(b)) || (a.escola || '').localeCompare(b.escola || '');
  const frentesOrd = [...lista].sort(ordemFrente);
  const fPorId = new Map(ctx.frentes.map(f => [f.id, f]));
  const titulo = t => [{ v: t, s: 1 }];
  const rodape = gerado ? [[], [{ v: gerado, s: 6 }]] : [];

  const plan = [];
  const diario = [];
  for (const f of frentesOrd) {
    const { linhas } = planoPorParte(f, ctx);
    linhas.forEach((l, k) => {
      const nomesAulas = [...new Set(l.aulaIds.map(a => aulas.get(a)).filter(Boolean).map(a => a.titulo || 'Aula sem título'))].join('; ');
      plan.push([f.escola || '', f.turma || '', f.disciplina || '', l.tema, l.parte, { v: l.aulas, s: 0 }, k === 0 ? dataBR(f.inicio) : '', textoDoPeriodo(l), `${l.dadas} de ${l.aulas}`, nomesAulas]);
    });
  }
  for (const r of [...ctx.registros.values()].sort((a, b) => a.data.localeCompare(b.data))) {
    const f = fPorId.get(r.frenteId);
    if (!f || (!r.estado && !(r.resumos || []).some(x => x && (x.conteudo || x.atividade)))) continue;
    const h = ctx.horarios.find(x => x.id === r.horarioId);
    (r.resumos && r.resumos.length ? r.resumos : [{}]).forEach((x, i) => diario.push([dataBR(r.data), h ? h.inicio : '', f.escola || '', nomeDaFrente(f),
      r.estado === 'dada' ? 'Aula dada' : r.estado === 'sem-aula' ? `Não houve aula${r.motivo ? ': ' + r.motivo : ''}` : '', (x && x.conteudo) || '', (x && x.atividade) || '', i ? `horário ${i + 1}` : '']));
  }
  const nomeF = new Map(ctx.frentes.map(f => [f.id, f]));
  const hor = ctx.horarios.filter(h => !h.ate || h.ate >= ctx.hoje).map(h => { const f = nomeF.get(h.frenteId); return [DIAS[h.dia], h.inicio, h.fim, f.escola || '', f.turma || '', f.ano || '', f.disciplina || '', h.dupla ? 'Sim' : '']; });
  const fol = [...ctx.folgas].sort((a, b) => a.inicio.localeCompare(b.inicio)).map(f => [dataBR(f.inicio), f.fim ? dataBR(f.fim) : '', f.escola || 'Todas', f.motivo || '', f.repete ? 'Sim' : '']);
  const NOME_DIVISAO = { bimestres: 'Bimestres', trimestres: 'Trimestres', semestres: 'Semestres' };
  const esc = [...ctx.escolas.values()].filter(e => e.inicio && e.fim).map(e => [e.nome || '', dataBR(e.inicio), dataBR(e.fim), NOME_DIVISAO[e.divisao] || '']);
  return [
    { nome: 'Planejamento', paisagem: true, congelar: { x: 0, y: 4 }, larguras: [22, 12, 16, 30, 22, 10, 12, 26, 10, 28],
      linhas: [titulo('Planejamento'), [{ v: 'As colunas Datas previstas, Dadas e Aulas do Kauê são só para consulta: ao abrir esta planilha no Kauê, elas são ignoradas.', s: 6 }], [],
        cab([...COLUNAS.planejamento, 'Datas previstas', 'Dadas', 'Aulas do Kauê']), ...plan, ...rodape] },
    { nome: 'Horários', congelar: { x: 0, y: 4 }, larguras: [11, 8, 8, 22, 12, 10, 18, 11],
      linhas: [titulo('Horários'), [{ v: 'A grade da semana.', s: 6 }], [], cab(COLUNAS.horarios), ...hor, ...rodape] },
    { nome: 'Dias sem aula', congelar: { x: 0, y: 4 }, larguras: [12, 12, 22, 34, 14],
      linhas: [titulo('Dias sem aula'), [{ v: 'Os do professor e da escola. Os feriados nacionais o Kauê calcula sozinho.', s: 6 }], [], cab(COLUNAS.folgas), ...fol, ...rodape] },
    { nome: 'Ano letivo', congelar: { x: 0, y: 4 }, larguras: [24, 18, 18, 14],
      linhas: [titulo('Ano letivo'), [], [], cab(COLUNAS.ano), ...esc, ...rodape] },
    { nome: 'Diário', paisagem: true, congelar: { x: 0, y: 4 }, larguras: [12, 8, 20, 22, 22, 40, 30, 10],
      linhas: [titulo('Registros para o diário'), [{ v: 'Não escreva nomes de alunos no diário.', s: 6 }], [], cab(['Data', 'Horário', 'Escola', 'Turma e disciplina', 'Situação', 'Conteúdo', 'Atividade', '']), ...diario, ...rodape] },
  ];
}

// o planejamento resumido por parte (para o PDF e o Word): tema, parte, aulas e as datas previstas
export function planoPorParte(f, ctx) {
  const p = previsao(f, ctx);
  const linhas = [];
  for (const t of f.temas || []) for (const pa of t.partes || []) {
    const us = p.unidades.filter(u => u.parte === pa);
    const datas = us.map(u => p.datas.get(u.chave)).filter(Boolean).map(o => o.data);
    const dadas = us.filter(u => { const o = p.datas.get(u.chave); return o && ((o.registro && o.registro.estado === 'dada') || o.data < ctx.hoje); }).length;
    const jaAntes = us.filter(u => p.unidades.indexOf(u) < (Number(f.jaDadas) || 0)).length;
    linhas.push({ tema: t.titulo || '', parte: pa.titulo || '', aulas: us.length, de: datas[0] || '', ate: datas[datas.length - 1] || '', semData: us.length - datas.length - jaAntes, dadas: dadas + jaAntes,
      aulaIds: us.map(u => u.aulaId).filter(Boolean) });
  }
  return { linhas, previsao: p };
}
export const textoDoPeriodo = l => (!l.de ? 'sem data prevista' : l.de === l.ate ? dataBR(l.de) : `${dataBR(l.de)} a ${dataBR(l.ate)}`) + (l.de && l.semData ? ` (${l.semData} sem data)` : '');
export { tituloDaUnidade, unidadesDaFrente, ehData };
