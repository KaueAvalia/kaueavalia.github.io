// Kauê — Agenda: datas, feriados nacionais e a distribuição do planejamento nos horários.
// Só funções puras (sem banco e sem tela): rodam no navegador e nos testes do Node.
//
// Itens da agenda (todos na loja "agenda", cada um com { id, tipo, alterado }):
//   frente     — uma turma e disciplina: { escola, turma, ano, disciplina, inicio, jaDadas, resumoPor, temas: [{ id, titulo, partes: [{ id, titulo, aulas, aulaIds }] }] }
//   horario    — { frenteId, dia (1 = segunda … 6 = sábado), inicio 'HH:MM', fim 'HH:MM', dupla (junto com o anterior), desde, ate }
//   folga      — dia sem aula do professor: { inicio, fim, escola ('' = todas), motivo, repete (todo ano) }
//   diaLetivo  — feriado em que a escola tem aula: { data, escola ('' = todas) }
//   escola     — ano letivo da escola: { nome, inicio, fim, divisao, periodos: [{ nome, inicio, fim }] }
//   registro   — o que aconteceu num horário: { data, horarioId, frenteId, estado ('dada' | 'sem-aula' | ''), unidade, motivo, resumos: [{ conteudo, atividade }] }
// Um item apagado vira { id, tipo, apagado: true, alterado }, para a exclusão valer também na junção com outro aparelho.

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const DIAS_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const DIVISOES = { bimestres: ['1º bimestre', 4], trimestres: ['1º trimestre', 3], semestres: ['1º semestre', 2] };

const pad = n => String(n).padStart(2, '0');
const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
export const chaveEscola = nome => semAcento(nome || '').toLowerCase().replace(/\s+/g, ' ').trim();

// ---------- datas (texto AAAA-MM-DD, contadas ao meio-dia em UTC para o fuso não mudar o dia) ----------
const D = s => new Date(s + 'T12:00:00Z');
export const isoDe = d => d.toISOString().slice(0, 10);
export const hojeISO = (agora = new Date()) => `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}`;
export const ehData = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(D(s)) && isoDe(D(s)) === s;
export const somarDias = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return isoDe(d); };
export const diaDaSemana = s => D(s).getUTCDay();
export const segundaDaSemana = s => somarDias(s, -((diaDaSemana(s) + 6) % 7));
export const diasEntre = (a, b) => Math.round((D(b) - D(a)) / 864e5);
export const dataBR = s => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
export const diaMesBR = s => (s ? `${s.slice(8, 10)}/${s.slice(5, 7)}` : '');
export const dataPorExtenso = s => `${DIAS[diaDaSemana(s)].toLowerCase()}, ${Number(s.slice(8, 10))} de ${MESES[Number(s.slice(5, 7)) - 1]}`;
export const minutos = h => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ''); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
export const hora = min => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;

// data escrita de vários jeitos (24/12/2026, 24/12/26, 2026-12-24, 24/12 com o ano dado) → AAAA-MM-DD ou ''
export function lerData(texto, anoPadrao = null) {
  const s = String(texto ?? '').trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) { const r = `${m[1]}-${pad(m[2])}-${pad(m[3])}`; return ehData(r) ? r : ''; }
  m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/.exec(s);
  if (!m) return '';
  let ano = m[3] ? Number(m[3]) : anoPadrao;
  if (!ano) return '';
  if (ano < 100) ano += 2000;
  const r = `${ano}-${pad(m[2])}-${pad(m[1])}`;
  return ehData(r) ? r : '';
}

// ---------- feriados nacionais ----------
// Páscoa pelo calendário gregoriano (algoritmo de Meeus/Jones/Butcher)
export function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return `${ano}-${pad(mes)}-${pad(dia)}`;
}

// Os 10 feriados nacionais (9 de data fixa e a Paixão de Cristo) e, como "provavelmente sem aula", o Carnaval e o Corpus Christi,
// que são pontos facultativos. Lista conferida em novembro de 2026; confira de novo a cada ano.
const FIXOS = [['01-01', 'Confraternização Universal'], ['04-21', 'Tiradentes'], ['05-01', 'Dia do Trabalho'], ['09-07', 'Independência do Brasil'],
  ['10-12', 'Nossa Senhora Aparecida'], ['11-02', 'Finados'], ['11-15', 'Proclamação da República'],
  ['11-20', 'Dia Nacional de Zumbi e da Consciência Negra', 2024], ['12-25', 'Natal']];
const cacheFeriados = new Map();
export function feriadosNacionais(ano) {
  if (cacheFeriados.has(ano)) return cacheFeriados.get(ano);
  const p = pascoa(ano);
  const lista = FIXOS.filter(([, , desde]) => !desde || ano >= desde).map(([md, nome]) => ({ data: `${ano}-${md}`, nome, provavel: false }));
  lista.push({ data: somarDias(p, -2), nome: 'Paixão de Cristo', provavel: false });
  lista.push({ data: somarDias(p, -48), nome: 'Carnaval', provavel: true }, { data: somarDias(p, -47), nome: 'Carnaval', provavel: true });
  lista.push({ data: somarDias(p, 60), nome: 'Corpus Christi', provavel: true });
  lista.sort((x, y) => x.data.localeCompare(y.data));
  cacheFeriados.set(ano, lista);
  return lista;
}
export const feriadoEm = data => feriadosNacionais(Number(data.slice(0, 4))).find(f => f.data === data) || null;

// ---------- organizar os itens ----------
const porInicio = (a, b) => (minutos(a.inicio) ?? 0) - (minutos(b.inicio) ?? 0) || String(a.id).localeCompare(String(b.id));

export function organizar(itens, { hoje = hojeISO() } = {}) {
  const vivos = (itens || []).filter(i => i && !i.apagado);
  const por = t => vivos.filter(i => i.tipo === t);
  const frentes = por('frente');
  const ids = new Set(frentes.map(f => f.id));
  const horarios = por('horario').filter(h => ids.has(h.frenteId) && h.dia >= 1 && h.dia <= 6).sort((a, b) => a.dia - b.dia || porInicio(a, b));
  const escolas = new Map();
  for (const e of por('escola')) escolas.set(chaveEscola(e.nome), e);
  // horários de cada turma e disciplina, por dia da semana; e todos os horários de cada dia, para saber o que vem antes do quê
  const grade = new Map(frentes.map(f => [f.id, [[], [], [], [], [], [], []]]));
  const porDia = [[], [], [], [], [], [], []];
  for (const h of horarios) { grade.get(h.frenteId)[h.dia].push(h); porDia[h.dia].push(h); }
  return { hoje, frentes, horarios, grade, porDia, escolas, folgas: por('folga'), diasLetivos: por('diaLetivo'), registros: new Map(por('registro').map(r => [r.id, r])) };
}

export const nomeDaFrente = f => [f.turma || 'Turma sem nome', f.disciplina].filter(Boolean).join(' · ');
export const horarioAtivo = (h, data) => (!h.desde || data >= h.desde) && (!h.ate || data <= h.ate);
export const idDoRegistro = (data, horarioId) => `reg:${data}:${horarioId}`;

// um dia sem aula do professor cobre a data? (com "repete todo ano", vale o dia e o mês, a partir do ano em que foi criado)
export function folgaCobre(f, data) {
  const ini = f.inicio, fim = f.fim && f.fim >= f.inicio ? f.fim : f.inicio;
  if (!ini) return false;
  if (!f.repete) return data >= ini && data <= fim;
  if (data.slice(0, 4) < ini.slice(0, 4)) return false;
  if (data < ini) return false;
  if (diasEntre(ini, fim) >= 365) return true; // um ano ou mais: o ano todo
  const md = data.slice(5), a = ini.slice(5), b = fim.slice(5);
  return fim.slice(0, 4) === ini.slice(0, 4) ? md >= a && md <= b : md >= a || md <= b; // de dezembro a janeiro: vira o ano
}
const daEscola = (item, chave) => !item.escola || chaveEscola(item.escola) === chave;

// por que não há aula nesta data, nesta escola? (null = há aula)
export function motivoSemAula(data, chave, ctx) {
  for (const f of ctx.folgas) if (daEscola(f, chave) && folgaCobre(f, data)) return { tipo: 'folga', motivo: f.motivo || 'Dia sem aula', item: f };
  const fe = feriadoEm(data);
  if (fe && !ctx.diasLetivos.some(x => x.data === data && daEscola(x, chave))) return { tipo: fe.provavel ? 'provavel' : 'feriado', motivo: fe.nome, feriado: fe };
  return null;
}
export function foraDoAnoLetivo(data, chave, ctx) {
  const cal = ctx.escolas.get(chave);
  return !!(cal && ((cal.inicio && data < cal.inicio) || (cal.fim && data > cal.fim)));
}
export function periodoEm(data, chave, ctx) {
  const cal = ctx.escolas.get(chave);
  return (cal && (cal.periodos || []).find(p => p.inicio && p.fim && data >= p.inicio && data <= p.fim)) || null;
}

// os períodos (bimestres, trimestres, semestres) divididos por igual entre o início e o fim do ano letivo
export function periodosIguais(inicio, fim, divisao) {
  const d = DIVISOES[divisao];
  if (!d || !ehData(inicio) || !ehData(fim) || fim <= inicio) return [];
  const n = d[1], total = diasEntre(inicio, fim) + 1, nome = d[0].replace('1º ', '');
  const out = [];
  let ini = inicio;
  for (let k = 1; k <= n; k++) {
    const fimK = k === n ? fim : somarDias(inicio, Math.round((total * k) / n) - 1);
    out.push({ nome: `${k}º ${nome}`, inicio: ini, fim: fimK });
    ini = somarDias(fimK, 1);
  }
  return out;
}

// ---------- planejamento ----------
// cada aula do planejamento, em ordem: tema → parte → aula 1, 2, 3…
export function unidadesDaFrente(f) {
  const out = [];
  (f.temas || []).forEach((t, ti) => (t.partes || []).forEach((p, pi) => {
    const n = Math.max(0, Math.min(200, Math.round(Number(p.aulas) || 0)));
    for (let k = 1; k <= n; k++) out.push({ chave: `${t.id}|${p.id}|${k}`, tema: t, parte: p, n: k, de: n, aulaId: (p.aulaIds || [])[k - 1] || null, ti, pi });
  }));
  return out;
}
export const tituloDaUnidade = u => (u ? [u.tema.titulo || 'Tema sem nome', u.parte.titulo].filter(Boolean).join(' – ') : '');
export const contaDaUnidade = u => (u ? (u.de > 1 ? `aula ${u.n} de ${u.de}` : 'aula única') : '');
// o resumo que o Kauê sugere quando não há outro: o tema e a parte
export const resumoSugerido = u => ({ conteudo: tituloDaUnidade(u).replace(' – ', ': ').slice(0, 250), atividade: '' });

// os horários de uma turma e disciplina num dia, juntando as aulas duplas
// (a dupla só junta quando o horário logo antes, no dia, é da mesma turma e disciplina)
export function aulasDoDia(frente, data, ctx) {
  const dia = diaDaSemana(data);
  if (dia < 1 || dia > 6 || !(ctx.grade.get(frente.id) || [])[dia].length) return [];
  const doDia = ctx.porDia[dia].filter(h => horarioAtivo(h, data));
  const grupos = [];
  doDia.forEach((h, i) => {
    if (h.frenteId !== frente.id) return;
    const ant = doDia[i - 1], ultimo = grupos[grupos.length - 1];
    if (h.dupla && ant && ultimo && ultimo[ultimo.length - 1] === ant) ultimo.push(h); else grupos.push([h]);
  });
  return grupos;
}

// Distribui as aulas do planejamento nos horários, em ordem, do início até a data "ate".
// Feriado, dia sem aula e "não houve aula" não gastam aula: o resto passa para o próximo horário.
// "Aula dada" fixa a aula daquele horário, e o planejamento continua da seguinte.
export function distribuir(frente, ctx, ate) {
  const unidades = unidadesDaFrente(frente);
  const chave = chaveEscola(frente.escola);
  const cal = ctx.escolas.get(chave);
  let data = frente.inicio || (cal && cal.inicio) || ctx.hoje;
  if (cal && cal.inicio && data < cal.inicio) data = cal.inicio;
  let cursor = Math.max(0, Math.min(unidades.length, Math.round(Number(frente.jaDadas) || 0)));
  const out = [];
  if (!ehData(data) || !ehData(ate)) return { ocorrencias: out, unidades, cursor };
  for (let i = 0; data <= ate && i < 1200; i++, data = somarDias(data, 1)) {
    if (cal && cal.fim && data > cal.fim) break;
    const grupos = aulasDoDia(frente, data, ctx);
    if (!grupos.length) continue;
    const sem = motivoSemAula(data, chave, ctx);
    for (const slots of grupos) {
      const id = idDoRegistro(data, slots[0].id);
      const registro = ctx.registros.get(id) || null;
      const oc = { id, data, frente, slots, inicio: slots[0].inicio, fim: slots[slots.length - 1].fim, registro, semAula: null, unidade: null, fixa: false };
      const estado = registro && registro.estado;
      if (estado === 'sem-aula') oc.semAula = { tipo: 'registro', motivo: (registro.motivo || '').trim() || 'Não houve aula' };
      else if (sem && estado !== 'dada') oc.semAula = sem;
      else {
        const fixa = estado === 'dada' && registro.unidade ? unidades.findIndex(u => u.chave === registro.unidade) : -1;
        if (fixa >= 0) { oc.unidade = unidades[fixa]; oc.fixa = true; cursor = fixa + 1; }
        else if (cursor < unidades.length) oc.unidade = unidades[cursor++];
      }
      out.push(oc);
    }
  }
  return { ocorrencias: out, unidades, cursor };
}

// todas as aulas de um dia (de todas as turmas e disciplinas), em ordem de horário
export function aulasDaData(ctx, data) {
  return ctx.frentes.flatMap(f => distribuir(f, ctx, data).ocorrencias.filter(o => o.data === data))
    .sort((a, b) => porInicio(a, b) || nomeDaFrente(a.frente).localeCompare(nomeDaFrente(b.frente)));
}
// as aulas de vários dias de uma vez (uma distribuição por turma e disciplina, até o último dia)
export function aulasDoPeriodo(ctx, de, ate) {
  const mapa = new Map();
  for (let d = de; d <= ate; d = somarDias(d, 1)) mapa.set(d, []);
  for (const f of ctx.frentes) for (const o of distribuir(f, ctx, ate).ocorrencias) if (mapa.has(o.data)) mapa.get(o.data).push(o);
  for (const lista of mapa.values()) lista.sort((a, b) => porInicio(a, b) || nomeDaFrente(a.frente).localeCompare(nomeDaFrente(b.frente)));
  return mapa;
}

// a previsão do planejamento inteiro: a data de cada aula, até o fim do ano letivo (ou um ano à frente)
export function previsao(frente, ctx) {
  const cal = ctx.escolas.get(chaveEscola(frente.escola));
  const base = frente.inicio && frente.inicio > ctx.hoje ? frente.inicio : ctx.hoje;
  const ate = cal && cal.fim && cal.fim >= base ? cal.fim : somarDias(base, 365);
  const { ocorrencias, unidades } = distribuir(frente, ctx, ate);
  const datas = new Map();
  for (const o of ocorrencias) if (o.unidade && !datas.has(o.unidade.chave)) datas.set(o.unidade.chave, o);
  const jaDadas = Math.max(0, Math.round(Number(frente.jaDadas) || 0));
  const dadas = ocorrencias.filter(o => o.unidade && (o.data < ctx.hoje || (o.registro && o.registro.estado === 'dada'))).length + Math.min(jaDadas, unidades.length);
  const ultima = [...datas.values()].pop() || null;
  const semData = unidades.filter((u, k) => k >= jaDadas && !datas.has(u.chave)).length;
  const horariosPorSemana = (ctx.grade.get(frente.id) || []).reduce((s, l) => s + l.filter(h => !h.dupla && horarioAtivo(h, ctx.hoje)).length, 0);
  return { unidades, datas, total: unidades.length, dadas: Math.min(dadas, unidades.length), ultima, semData, ate, temFimDoAno: !!(cal && cal.fim), horariosPorSemana };
}

// as aulas seguintes de uma turma e disciplina, a partir de uma data (para "Próximas aulas")
export function proximas(frente, ctx, de, quantas = 3) {
  const { ocorrencias } = distribuir(frente, ctx, somarDias(de, 120));
  return ocorrencias.filter(o => o.data >= de && !o.semAula).slice(0, quantas);
}
