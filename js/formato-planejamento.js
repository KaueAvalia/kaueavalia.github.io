// Kauê — leitor do Formato Kauê – Planejamento
// Lê o planejamento que o Assistente Kauê entrega num bloco de código (temas, partes e número de aulas de uma turma
// e disciplina) e o transforma numa aba "Planejamento", igual à do modelo da agenda. Assim a entrada na agenda
// usa o mesmo caminho da planilha: junta com o que já existe e não repete tema.
// Funciona no navegador e no Node (módulo ES, sem dependências além da agenda).
import { COLUNAS } from './agenda-planilha.js';
import { chaveEscola, lerData } from './agenda-calendario.js';

const semAcento = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const norm = s => semAcento(s).toLowerCase().replace(/[^a-z0-9º°ª]+/g, ' ').trim();
const limpa = s => String(s ?? '').replace(/\*\*|__/g, '').replace(/\s+/g, ' ').trim();

export const LIMITES = { tema: 120, parte: 80, turma: 40, disciplina: 60, escola: 80 };

const RE = {
  plano: /^#\s*PLANEJAMENTO\b\s*:?\s*(.*)$/i,
  tema: /^#{2,3}\s*TEMA\b\s*\d*\s*[:–.-]?\s*(.*)$/i,
  outroTitulo: /^#{1,4}\s+\S/,
  campo: /^([A-Za-zÀ-ÿ_ ()º]{2,24}?)\s*:\s?(.*)$/,
  item: /^\s*(?:[-•*]|\d+[.)])\s+(.*)$/,
  conversa: /^(posso seguir|responda ok|copie o bloco|cole no kau)/i,
};

// "Pigmentos e técnicas | 2", "Pigmentos e técnicas (2 aulas)", "Pigmentos e técnicas – 2 aulas", "Pigmentos: 2"
export function lerParte(t) {
  const s = limpa(t);
  let m = /^(.*?)\s*\|\s*(\d{1,3})\s*(?:aulas?)?\s*$/i.exec(s)
    || /^(.*?)\s*\(\s*(\d{1,3})\s*aulas?\s*\)\s*$/i.exec(s)
    || /^(.*?)\s*[–—:-]\s*(\d{1,3})\s*aulas?\s*$/i.exec(s)
    || /^(.*?)\s*:\s*(\d{1,3})\s*$/.exec(s);
  if (m) return { titulo: m[1].replace(/[\s|:–—-]+$/, '').trim(), aulas: Number(m[2]) };
  return { titulo: s, aulas: null };
}

const CAMPOS_PLANO = {
  escola: 'escola', colegio: 'escola', turma: 'turmas', turmas: 'turmas', classe: 'turmas', disciplina: 'disciplina', materia: 'disciplina',
  componente: 'disciplina', componente_curricular: 'disciplina', comeca: 'comeca', comeca_em: 'comeca', inicio: 'comeca', a_partir_de: 'comeca',
  ano: 'ano', serie: 'ano',
};
const CAMPOS_TEMA = { aulas: 'aulas', n_de_aulas: 'aulas', numero_de_aulas: 'aulas', partes: 'partes', parte: 'parte' };
const chave = s => norm(s).replace(/\s+/g, '_');

// só o que está dentro dos blocos de código (```), com o número da linha original; sem blocos, o texto todo
function linhasUteis(texto) {
  const todas = String(texto ?? '').replace(/\r\n?/g, '\n').split('\n');
  const temBloco = todas.some(l => /^\s*```/.test(l));
  if (!temBloco) return todas.map((t, i) => ({ t, n: i + 1 }));
  const out = [];
  let dentro = false;
  todas.forEach((t, i) => {
    if (/^\s*```/.test(t)) { dentro = !dentro; return; }
    if (dentro) out.push({ t, n: i + 1 });
  });
  return out;
}

const listaDeTurmas = v => limpa(v).split(/\s*[;,]\s*|\s+e\s+(?=\d)/).map(s => s.trim()).filter(Boolean);
const corta = (s, max, nome, n, avisos) => {
  if (s.length <= max) return s;
  avisos.push({ n, texto: `${nome} com mais de ${max} letras foi encurtado: "${s.slice(0, 40)}…".` });
  return s.slice(0, max).trim();
};

// Lê o texto colado: { planos: [{ escola, turmas, disciplina, ano, comeca, n, temas: [{ titulo, n, partes: [{ titulo, aulas, n }] }] }], erros, avisos }
// erros e avisos trazem o número da linha do texto colado (n).
export function lerPlanejamento(texto, { hoje = new Date().toISOString().slice(0, 10) } = {}) {
  const linhas = linhasUteis(texto);
  const planos = [], erros = [], avisos = [];
  let plano = null, tema = null, lista = null;
  const anoPadrao = Number(hoje.slice(0, 4));

  const fecharTema = () => { tema = null; lista = null; };
  for (const { t, n } of linhas) {
    const linha = t.replace(/\s+$/, '');
    const s = linha.trim();
    if (!s || RE.conversa.test(s)) continue;
    let m;
    if ((m = RE.plano.exec(s))) {
      fecharTema();
      plano = { escola: '', turmas: [], disciplina: '', ano: '', comeca: '', n, temas: [] };
      planos.push(plano);
      continue;
    }
    if (!plano) continue; // conversa da IA antes do bloco
    if ((m = RE.tema.exec(s))) {
      lista = null;
      const titulo = corta(limpa(m[1]), LIMITES.tema, 'Tema', n, avisos);
      tema = { titulo, n, partes: [], aulas: null };
      if (!titulo) erros.push({ n, texto: 'Tema sem nome. Escreva depois de "## TEMA:".' });
      plano.temas.push(tema);
      continue;
    }
    if (RE.outroTitulo.test(s)) { lista = null; continue; }
    if ((m = RE.item.exec(linha))) {
      if (tema && (lista === 'partes' || lista === null)) {
        const p = lerParte(m[1]);
        tema.partes.push({ titulo: corta(p.titulo, LIMITES.parte, 'Parte', n, avisos), aulas: p.aulas, n });
        continue;
      }
      if (!tema && lista === 'turmas') { plano.turmas.push(...listaDeTurmas(m[1])); continue; }
      continue;
    }
    if ((m = RE.campo.exec(s))) {
      const k = chave(m[1]);
      const v = limpa(m[2]);
      if (tema && CAMPOS_TEMA[k]) {
        const c = CAMPOS_TEMA[k];
        if (c === 'aulas') { const a = Number(String(v).replace(/[^\d]/g, '')); tema.aulas = a > 0 ? Math.min(200, a) : null; lista = null; }
        else if (c === 'partes') { lista = 'partes'; if (v) { const p = lerParte(v); tema.partes.push({ ...p, n }); } }
        else if (c === 'parte') { const p = lerParte(v); tema.partes.push({ titulo: corta(p.titulo, LIMITES.parte, 'Parte', n, avisos), aulas: p.aulas, n }); }
        continue;
      }
      if (!tema && CAMPOS_PLANO[k]) {
        const c = CAMPOS_PLANO[k];
        if (c === 'turmas') { lista = 'turmas'; if (v) plano.turmas.push(...listaDeTurmas(v)); }
        else if (c === 'comeca') {
          lista = null;
          if (v && !/^(nao\b|sem data|a definir|-+$)/i.test(semAcento(v))) {
            const d = lerData(v, anoPadrao);
            if (d) plano.comeca = d; else avisos.push({ n, texto: `Não entendi a data "${v}". Use 03/02/2027. O planejamento começa na data da turma.` });
          }
        } else { lista = null; plano[c] = v; }
        continue;
      }
      // campo que a agenda não guarda (objetivo, BNCC…): fica de fora sem atrapalhar
      if (tema) lista = 'outro';
      continue;
    }
    // texto solto dentro de um tema: continuação de um campo que a agenda não guarda
  }

  if (!planos.length) erros.push({ n: 0, texto: 'Não achei o planejamento. Ele começa com a linha "# PLANEJAMENTO", dentro do bloco de código que a IA entregou.' });
  for (const p of planos) {
    p.turmas = [...new Set(p.turmas.map(t => corta(t, LIMITES.turma, 'Turma', p.n, avisos)))];
    p.disciplina = corta(p.disciplina, LIMITES.disciplina, 'Disciplina', p.n, avisos);
    p.escola = corta(p.escola, LIMITES.escola, 'Escola', p.n, avisos);
    if (!p.turmas.length && !p.disciplina) erros.push({ n: p.n, texto: 'Falta a turma (ou a disciplina), logo abaixo de "# PLANEJAMENTO".' });
    if (!p.turmas.length && p.disciplina) avisos.push({ n: p.n, texto: 'Sem a turma: o planejamento entra só com a disciplina.' });
    if (!p.temas.length) erros.push({ n: p.n, texto: 'O planejamento não tem nenhum tema. Cada tema começa com "## TEMA: nome".' });
    for (const t of p.temas) {
      if (!t.partes.length) {
        if (!t.aulas) avisos.push({ n: t.n, texto: `Sem o número de aulas; contei 1 aula para "${t.titulo}".` });
        t.partes.push({ titulo: '', aulas: t.aulas || 1, n: t.n });
      }
      for (const pa of t.partes) if (!pa.aulas) {
        avisos.push({ n: pa.n, texto: `Sem o número de aulas; contei 1 aula para "${pa.titulo || t.titulo}".` });
        pa.aulas = 1;
      }
    }
  }
  return { planos, erros, avisos };
}

// A escola que vale para a turma e disciplina: a que já está na agenda com esse nome; ou, quando só uma turma
// e disciplina combina (em qualquer escola), a dela, para não criar outra igual com o nome da escola escrito diferente.
function escolaNaAgenda(escola, turma, disciplina, existentes) {
  const iguais = existentes.filter(i => i.tipo === 'frente' && !i.apagado && norm(i.turma) === norm(turma) && norm(i.disciplina) === norm(disciplina));
  if (iguais.some(i => chaveEscola(i.escola) === chaveEscola(escola))) return escola;
  return iguais.length === 1 ? iguais[0].escola || '' : escola;
}

// Os planos viram uma aba "Planejamento". A linha de cada parte fica no lugar da linha do texto colado, para um aviso
// da agenda dizer a linha certa do texto; as cópias para outras turmas ficam depois de "limite".
export function abaDoPlanejamento(planos, existentes = []) {
  const linhas = [[...COLUNAS.planejamento]];
  const maior = Math.max(1, ...planos.flatMap(p => p.temas.flatMap(t => t.partes.map(pa => pa.n))));
  const limite = maior + 1;
  let extra = limite;
  for (const p of planos) {
    const turmas = p.turmas.length ? p.turmas : [''];
    turmas.forEach((turma, ti) => {
      const escola = escolaNaAgenda(p.escola, turma, p.disciplina, existentes);
      let primeira = true;
      for (const t of p.temas) for (const pa of t.partes) {
        const comeca = primeira && p.comeca ? `${p.comeca.slice(8, 10)}/${p.comeca.slice(5, 7)}/${p.comeca.slice(0, 4)}` : '';
        primeira = false;
        const k = ti === 0 && pa.n > 1 && !linhas[pa.n - 1] ? pa.n - 1 : extra++;
        linhas[k] = [escola, turma, p.disciplina, t.titulo, pa.titulo, pa.aulas, comeca];
      }
    });
  }
  for (let i = 0; i < linhas.length; i++) if (!linhas[i]) linhas[i] = [];
  return { aba: { nome: 'Planejamento', linhas }, limite };
}

// "Planejamento, linha 12: ..." (vindo da agenda) → "Linha 12: ..."; as linhas das cópias para outras turmas ficam sem número
export const avisoDoTexto = (a, limite = Infinity) => a.replace(/^Planejamento, linha (\d+):\s*/, (_, n) => (Number(n) >= limite ? '' : `Linha ${n}: `));
