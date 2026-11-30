// Kauê — transforma o modelo preenchido no Word ou no LibreOffice (as linhas que ler-documento.js tirou do arquivo)
// no modelo do formulário, para o professor conferir e salvar. É tolerante: deduz o tipo da questão, aceita a certa
// marcada com "Certa: b", com * ou em negrito, lê um GABARITO no fim e ignora as questões deixadas em branco.
import { lerFormatoKaue } from './formato-kaue.js';
import { lerAula, lerApoios } from './formato-aula.js';
import { questaoVazia, provaVazia, aulaVazia, atividadeVazia, apostilaVazia, blocoVazio, slideVazio, diarioVazio, modeloDaProva, modeloDaAula, lerNumeroBR, MAX_ALTERNATIVAS } from './escrever-kaue.js';

const sa = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const LETRAS = 'abcde';
const limparLegenda = s => String(s || '').replace(/\s*(descri[çc][ãa]o gerada automaticamente|description automatically generated)\.?\s*$/i, '').trim();

// "Rótulo: valor" com um rótulo conhecido da lista
function rotulo(texto, conhecidos) {
  const m = texto.match(/^([^:]{1,45}?)\s*:\s*(.*)$/);
  if (!m) return null;
  const chave = sa(m[1]).replace(/[()*]/g, '').replace(/\s+/g, ' ').trim();
  for (const [nome, lista] of Object.entries(conhecidos)) if (lista.some(x => (x instanceof RegExp ? x.test(chave) : x === chave))) return { campo: nome, valor: m[2].trim() };
  return null;
}
const titulo = (texto, re) => { const m = texto.replace(/[*#]+/g, '').trim().match(re); return m; };

export function tipoDoTexto(t) {
  const s = sa(t);
  if (!s) return null;
  if (/multipla|objetiva|alternativ|teste\b/.test(s)) return 'multipla';
  if (/verdadeir|^v ?(ou|\/|e) ?f\b|certo ou errado/.test(s)) return 'vf';
  if (/assoc|relacion|ligue|coluna/.test(s)) return 'associe';
  if (/complet|lacuna/.test(s)) return 'complete';
  if (/pratic|criativ|desenh|produc/.test(s)) return 'pratica';
  if (/discurs|aberta|dissert|escrita|respost/.test(s)) return 'discursiva';
  return null;
}

// ======================================================================
// QUESTÃO (da prova) ou ATIVIDADE (da apostila)
// ======================================================================
const ROTULOS_Q = {
  tipo: ['tipo', 'tipo de questao', 'tipo da questao', 'tipo de atividade'],
  valor: ['valor', 'pontos', 'pontuacao da questao', 'vale'],
  enunciado: ['enunciado', 'pergunta', 'comando', 'questao', 'atividade'],
  certa: ['certa', 'resposta certa', 'alternativa certa', 'alternativa correta', 'correta', 'gabarito', 'resposta correta'],
  resposta: ['resposta esperada', 'resposta', 'o que se espera', 'expectativa de resposta'],
  aceitas: ['tambem vale', 'tambem valem', 'tambem aceito', 'aceitas', 'outras respostas'],
  criterios: ['criterios', 'criterios de correcao', 'criterio'],
  linhas: ['linhas', 'linhas para responder', 'espaco', 'espaco na folha'],
  adaptada: ['na adaptada', 'adaptada', 'na versao adaptada', 'versao adaptada'],
  pontuacao: ['pontuacao', 'correcao'],
  dificuldade: ['dificuldade', 'nivel'],
  fonte: ['fonte', 'origem'],
  bncc: ['bncc', 'habilidade', 'habilidade da bncc'],
  imagem: ['imagem', 'figura', 'foto'],
  revisar: ['revisar'],
  colunaA: ['coluna a', 'coluna 1', 'primeira coluna', 'coluna da esquerda'],
  colunaB: ['coluna b', 'coluna 2', 'segunda coluna', 'coluna da direita'],
};
const RE_ALT = /^(\*)?\s*(\()?\s*([a-eA-E])\s*([).])\s*(?:[-–]\s*)?(.*)$/;
const RE_VF = /^\(?\s*([VvFf])\s*\)\s*(?:[-–]\s*)?(.*)$/;
const RE_VF_VAZIO = /^\(\s*\)\s*(?:[-–]\s*)?(.+)$/;
const RE_COLB = /^\(\s*([a-eA-E]?)\s*\)\s*(?:[-–]\s*)?(.*)$/;
const RE_CRIT = /^[-•]?\s*(\d+(?:[.,]\d+)?)\s*(?:pontos?|pts?|pt)?\s*[:–-]\s*(.+)$/i;

function novaQuestaoBruta(numero, linha) {
  return { numero, linha, tipo: null, tipoEscrito: '', valor: null, enunciado: [], alternativas: [], vf: [], colA: [], colB: [], certa: null,
    resposta: [], aceitas: [], criterios: [], linhas: null, adaptada: '', pontuacao: '', dificuldade: '', fonte: '', bncc: '', imagens: [], revisar: false,
    campo: 'enunciado', sobras: [] };
}

// lê uma linha dentro de uma questão
function linhaDaQuestao(q, l, atividade) {
  const t = l.texto;
  if (q.campo === 'certa') {
    q.campo = null;
    const c = sa(t).match(/^\(?([a-e])\)?\.?$/);
    if (c) { q.certa = c[1]; return; }
    if (/^[vf](\s*[,;]?\s*[vf])+$/i.test(t.trim())) { q.certaVF = t.toUpperCase().match(/[VF]/g); return; }
  }
  // listas que continuam depois do rótulo
  if (q.campo === 'criterios') { const m = t.match(RE_CRIT); if (m) { q.criterios.push({ valor: lerNumeroBR(m[1]), texto: m[2].trim() }); return; } }
  if (q.campo === 'aceitas' && !rotulo(t, ROTULOS_Q) && !RE_ALT.test(t)) { q.aceitas.push(t.replace(/^[-•]\s*/, '')); return; }
  // V ou F
  let m;
  if ((q.tipo === 'vf' || !q.tipo || q.vf.length) && !q.colA.length && (m = t.match(RE_VF)) && (/^\(/.test(t) || /^[VF]\)/.test(t))) {
    q.vf.push({ texto: m[2].trim(), resposta: m[1].toUpperCase() }); q.campo = null; return;
  }
  if ((q.tipo === 'vf' || q.vf.length) && (m = t.match(RE_VF_VAZIO))) { q.vf.push({ texto: m[1].trim(), resposta: null }); q.campo = null; return; }
  // colunas e alternativas
  const associando = q.tipo === 'associe' || q.colA.length || q.campo === 'colunaA' || q.campo === 'colunaB';
  if ((m = t.match(RE_COLB)) && (associando || /^\(\s*\)/.test(t)) && (q.campo === 'colunaB' || q.colA.length || /^\(\s*\)/.test(t))) {
    q.colB.push({ texto: m[2].trim(), letra: m[1].toLowerCase() || null }); q.campo = 'colunaB'; return;
  }
  if ((m = t.match(RE_ALT))) {
    if (associando && !m[2]) { q.colA.push({ texto: m[5].trim(), letra: m[3].toLowerCase() }); q.campo = 'colunaA'; return; }
    if (!associando) { q.alternativas.push({ texto: m[5].trim(), letra: m[3].toLowerCase(), asterisco: !!m[1], negrito: l.negrito }); q.campo = null; return; }
  }
  const r = rotulo(t, ROTULOS_Q);
  if (r && !(r.campo === 'enunciado' && q.enunciado.length && r.campo === q.campo)) {
    const v = r.valor;
    switch (r.campo) {
      case 'tipo': q.tipoEscrito = v; q.tipo = tipoDoTexto(v) || q.tipo; q.campo = null; return;
      case 'valor': q.valor = lerNumeroBR(v.replace(/[^\d.,]/g, '')); q.campo = null; return;
      case 'enunciado': if (v) q.enunciado.push(v); q.campo = 'enunciado'; return;
      case 'certa': {
        const letra = sa(v).match(/^\(?([a-e])\b/);
        if (letra && (q.alternativas.length || q.tipo === 'multipla' || !q.tipo)) { q.certa = letra[1]; q.campo = null; return; }
        if (/^[vf](\s*[,;]?\s*[vf])+$/i.test(v.trim())) { q.certaVF = v.toUpperCase().match(/[VF]/g); q.campo = null; return; }
        if (v) { q.resposta.push(v); q.campo = 'resposta'; } else q.campo = 'certa';
        return;
      }
      case 'resposta': if (v) q.resposta.push(v); q.campo = 'resposta'; return;
      case 'aceitas': if (v) v.split(/\s*[;/]\s*/).filter(Boolean).forEach(x => q.aceitas.push(x)); q.campo = 'aceitas'; return;
      case 'criterios': { const c = v.match(RE_CRIT); if (c) q.criterios.push({ valor: lerNumeroBR(c[1]), texto: c[2].trim() }); q.campo = 'criterios'; return; }
      case 'linhas': { const n = parseInt(v, 10); q.linhas = Number.isFinite(n) ? n : null; q.campo = null; return; }
      case 'adaptada': q.adaptada = v; q.campo = null; return;
      case 'pontuacao': q.pontuacao = /intei|tudo|so se/.test(sa(v)) ? 'inteira' : /parc|cada/.test(sa(v)) ? 'parcial' : ''; q.campo = null; return;
      case 'dificuldade': { const s = sa(v); q.dificuldade = /facil/.test(s) ? 'facil' : /medi/.test(s) ? 'medio' : /dific/.test(s) ? 'dificil' : ''; q.campo = null; return; }
      case 'fonte': q.fonte = v; q.campo = null; return;
      case 'bncc': q.bncc = v; q.campo = null; return;
      case 'imagem': if (v) q.imagens.push({ arquivo: /\.(png|jpe?g|gif|webp)$/i.test(v) ? v : '[inserir]', legenda: /\.(png|jpe?g|gif|webp)$/i.test(v) ? '' : v }); q.campo = null; return;
      case 'revisar': q.revisar = /^s/i.test(v); q.campo = null; return;
      case 'colunaA': q.campo = 'colunaA'; if (!q.tipo) q.tipo = 'associe'; return;
      case 'colunaB': q.campo = 'colunaB'; if (!q.tipo) q.tipo = 'associe'; return;
    }
  }
  // texto livre
  if (q.campo === 'resposta') { q.resposta.push(t); return; }
  if (q.campo === 'enunciado' || (!q.alternativas.length && !q.vf.length && !q.colA.length && !q.colB.length)) { q.enunciado.push(t); q.campo = 'enunciado'; return; }
  q.sobras.push(t);
}

// de bruta para o modelo do formulário; devolve null se a questão ficou em branco
function finalizarQuestao(q, avisos, rotuloQ, atividade) {
  const enunciado = q.enunciado.join('\n').trim();
  const temItens = [...q.alternativas, ...q.vf, ...q.colA, ...q.colB].some(x => x.texto);
  if (!enunciado && !temItens && !q.resposta.join('').trim()) return null;   // ficou em branco no modelo
  let tipo = q.tipo;
  if (!tipo) tipo = q.colA.length || q.colB.length ? 'associe' : q.vf.length ? 'vf' : q.alternativas.filter(a => a.texto).length >= 2 ? 'multipla' : /\[\[.+?\]\]|\[[^\]]+\]/.test(enunciado) ? 'complete' : 'discursiva';
  if (tipo === 'pratica' && !atividade) tipo = 'discursiva';
  const m = tipo === 'pratica' ? atividadeVazia('pratica') : questaoVazia(tipo);
  m.valor = q.valor; m.dificuldade = q.dificuldade; m.fonte = q.fonte; m.bncc = q.bncc; m.revisar = q.revisar;
  m.imagens = q.imagens;
  let enun = enunciado;
  // alternativas escritas numa discursiva: voltam para o enunciado
  if (['discursiva', 'pratica', 'complete'].includes(tipo) && q.alternativas.length) enun += '\n' + q.alternativas.map(a => `${a.letra}) ${a.texto}`).join('\n');
  if (tipo === 'complete' && !/\[\[.+?\]\]/.test(enun) && /\[[^\]]+\]/.test(enun)) enun = enun.replace(/\[([^\]]+)\]/g, '[[$1]]');
  m.enunciado = enun.trim();
  if (q.sobras.length) avisos.push(`${rotuloQ}: ${q.sobras.length > 1 ? 'estas linhas ficaram' : 'esta linha ficou'} de fora, confira: "${q.sobras.map(s => s.slice(0, 60)).join('" · "')}"`);
  if (!m.enunciado) avisos.push(`${rotuloQ}: falta o enunciado.`);

  if (tipo === 'multipla') {
    if (!q.certa) { const c = sa(q.resposta.join(' ')).match(/^\(?([a-e])\)?\.?$/); if (c) q.certa = c[1]; }
    let alts = q.alternativas.filter(a => a.texto);
    if (alts.length > MAX_ALTERNATIVAS) { avisos.push(`${rotuloQ}: tem ${alts.length} alternativas; ficaram as 5 primeiras.`); alts = alts.slice(0, MAX_ALTERNATIVAS); }
    let k = q.certa ? alts.findIndex(a => a.letra === q.certa) : -1;
    if (k < 0 && q.certa && LETRAS.indexOf(q.certa) < alts.length) k = LETRAS.indexOf(q.certa);
    if (k < 0) k = alts.findIndex(a => a.asterisco);
    if (k < 0) { const neg = alts.filter(a => a.negrito); if (neg.length === 1 && alts.length > 1) k = alts.indexOf(neg[0]); }
    if (k < 0) avisos.push(`${rotuloQ}: não achei a alternativa certa. Marque no formulário.`);
    m.alternativas = alts.map((a, i) => ({ texto: a.texto, certa: i === k, fixa: false, manter: false }));
    if (!alts.length) m.alternativas = questaoVazia('multipla').alternativas.map(a => ({ ...a, certa: false }));
  }
  if (tipo === 'vf') {
    m.itensVF = q.vf.filter(v => v.texto).map((v, i) => ({ texto: v.texto, resposta: v.resposta || (q.certaVF && q.certaVF[i]) || 'V' }));
    const sem = q.vf.filter((v, i) => v.texto && !v.resposta && !(q.certaVF && q.certaVF[i])).length;
    if (sem) avisos.push(`${rotuloQ}: ${sem} ${sem > 1 ? 'afirmativas sem' : 'afirmativa sem'} V ou F. Confira no formulário.`);
  }
  if (tipo === 'associe') {
    const colA = q.colA.filter(a => a.texto).slice(0, MAX_ALTERNATIVAS);
    m.colunaA = colA.map(a => ({ texto: a.texto }));
    m.colunaB = q.colB.filter(b => b.texto).map(b => { const i = colA.findIndex(a => a.letra === b.letra); return { texto: b.texto, par: i >= 0 ? i : b.letra ? LETRAS.indexOf(b.letra) : null }; });
    if (m.colunaB.some(b => b.par == null || b.par >= m.colunaA.length)) { avisos.push(`${rotuloQ}: na coluna da direita, falta a letra certa de algum item.`); m.colunaB.forEach(b => { if (b.par != null && b.par >= m.colunaA.length) b.par = null; }); }
  }
  if (tipo === 'discursiva' || tipo === 'pratica') {
    m.resposta = q.resposta.join('\n').trim();
    m.aceitas = q.aceitas.filter(Boolean);
    m.criterios = q.criterios;
    if (q.linhas != null) m.linhas = q.linhas;
  }
  if (['vf', 'associe', 'complete'].includes(tipo) && q.pontuacao) m.pontuacao = q.pontuacao;
  if (!atividade && q.adaptada) {
    const s = sa(q.adaptada);
    if (/fora|exclu|nao entra|sem\b|tirar/.test(s)) m.adaptada.modo = 'excluir';
    else if (/igual|mesma/.test(s)) m.adaptada.modo = tipo === 'multipla' ? 'igual' : 'auto';
    else if (tipo === 'multipla' && /(manter|ficam?|deixar)\s+(.+)/.test(s)) {
      const letras = s.replace(/^.*?(manter|ficam?|deixar)\s+/, '').match(/\b[a-e]\b/g) || [];
      m.alternativas.forEach((a, i) => { a.manter = !a.certa && letras.includes(LETRAS[i]); });
      if (m.alternativas.some(a => a.manter)) m.adaptada.modo = 'manter';
    }
  }
  return m;
}

// GABARITO no fim (1-b, 2-c, 3: V F V…)
function lerGabarito(linhas) {
  const g = new Map();
  for (const t of linhas) for (const m of t.matchAll(/(\d{1,2})\s*[-–.:)=]\s*([a-eA-E](?![a-zA-Z])|(?:[VvFf][\s,;]*){2,})/g)) g.set(Number(m[1]), m[2].trim());
  return g;
}

// ======================================================================
// PROVA
// ======================================================================
const ROTULOS_PROVA = {
  titulo: ['titulo', 'titulo da prova', 'nome da prova'], disciplina: ['disciplina', 'materia', 'componente curricular', 'componente'],
  serie: ['ano', 'serie', 'ano ou serie', 'ano/serie', 'serie/ano', 'ano escolar'], turma: ['turma'], periodo: ['periodo', 'bimestre', 'trimestre', 'etapa'],
  tempo: ['tempo', 'duracao', 'tempo de prova'], valor_total: ['valor total', 'valor', 'total', 'valor da prova', 'nota maxima', 'pontos'],
  alternativas: ['alternativas', 'numero de alternativas'], instrucoes: ['instrucoes', 'orientacoes'], mensagem_final: ['mensagem final', 'mensagem', 'mensagem no fim'],
  escola: ['escola'], professor: ['professor', 'professora', 'professor a', 'professor(a)', 'docente'], pontuacao: ['pontuacao', 'correcao'],
};
const RE_DADOS = /^dados da prova\b/i;
const RE_QUESTAO = /^quest[aã]o\s*(\d+)?\s*(?:[:.)–-]\s*(.*))?$/i;
const RE_NUM_Q = /^(\d{1,2})\s*[.)–-]\s+(\S.*)$/;
const RE_TEXTO_BASE = /^texto[\s-]*base\b\s*\d*\s*[:–-]?\s*(.*)$/i;
const RE_SEM_TEXTO = /^sem texto[\s-]*base\b/i;
const RE_FIM_EXEMPLOS = /^fim d(os|o) exemplos?\b/i;
const RE_GABARITO = /^gabarito\s*:?\s*$/i;

function inicioDoConteudo(linhas, reDados) {
  const d = linhas.findIndex(l => reDados.test(l.texto));
  if (d >= 0) return d;
  const f = linhas.findIndex(l => RE_FIM_EXEMPLOS.test(l.texto));
  return f >= 0 ? f + 1 : 0;
}
const ehKaue = (linhas, cabeca) => linhas.some(l => l.texto.trim() === cabeca);

export function provaDoDocumento(doc) {
  const linhas = doc.linhas;
  const avisos = [...(doc.avisos || [])];
  const imagens = new Map();
  const guardar = im => { imagens.set(im.nome, im); return { arquivo: im.nome, legenda: limparLegenda(im.legenda) }; };
  // o texto já está no Formato Kauê (a resposta da IA colada no Word)
  if (ehKaue(linhas, '# PROVA')) {
    const res = lerFormatoKaue(linhas.map(l => l.texto).join('\n'));
    return { modelo: modeloDaProva(res), imagens, avisos: [...avisos, ...res.erros.map(e => e.msg)], questoes: res.questoes.length, formatoKaue: true };
  }
  const modelo = provaVazia();
  modelo.grupos = [{ bloco: null, questoes: [] }];
  const p = modelo.prova;
  Object.assign(p, { alternativas: '', valor_total: null });
  let estado = 'inicio', campoProva = null, bloco = null, q = null, n = 0, ultimoNum = 0;
  const brutas = [];
  const fecharQ = () => { if (q) { brutas.push({ q, grupo: modelo.grupos.length - 1 }); q = null; } };
  let gabaritoLinhas = null;
  for (const l of linhas.slice(inicioDoConteudo(linhas, RE_DADOS))) {
    const t = l.texto;
    if (gabaritoLinhas) { if (t) gabaritoLinhas.push(t); continue; }
    if (!t && !l.imagens.length) {
      if (q && (q.campo === 'enunciado' || q.campo === 'resposta') && (q.campo === 'enunciado' ? q.enunciado : q.resposta).length) (q.campo === 'enunciado' ? q.enunciado : q.resposta).push('');
      continue;
    }
    let m;
    if (RE_DADOS.test(t)) { fecharQ(); estado = 'prova'; continue; }
    if (RE_GABARITO.test(t.replace(/[*#]/g, ''))) { fecharQ(); gabaritoLinhas = []; continue; }
    if ((m = titulo(t, RE_TEXTO_BASE))) {
      fecharQ(); bloco = { titulo: m[1] || `Texto ${modelo.grupos.filter(g => g.bloco).length + 1}`, texto: '', textoAdaptada: '', imagens: [] };
      modelo.grupos.push({ bloco, questoes: [] }); estado = 'bloco'; campoProva = 'texto'; l.imagens.forEach(im => bloco.imagens.push(guardar(im))); continue;
    }
    if (RE_SEM_TEXTO.test(t)) { fecharQ(); bloco = null; modelo.grupos.push({ bloco: null, questoes: [] }); estado = 'questoes'; continue; }
    const mq = titulo(t, RE_QUESTAO);
    const mn = !mq && estado !== 'inicio' && t.match(RE_NUM_Q);
    if (mq || (mn && Number(mn[1]) === ultimoNum + 1 && (!q || q.alternativas.length || q.vf.length || q.colB.length || q.enunciado.length))) {
      fecharQ();
      n++; ultimoNum = mq ? Number(mq[1] || ultimoNum + 1) : Number(mn[1]);
      q = novaQuestaoBruta(ultimoNum, t);
      const resto = mq ? (mq[2] || '') : mn[2];
      if (resto && !tipoDoTexto(resto)) q.enunciado.push(resto); else if (resto) { q.tipo = tipoDoTexto(resto); q.tipoEscrito = resto; }
      estado = 'questao';
      l.imagens.forEach(im => q.imagens.push(guardar(im)));
      continue;
    }
    if (estado === 'questao' && q) {
      l.imagens.forEach(im => q.imagens.push(guardar(im)));
      if (t) linhaDaQuestao(q, l, false);
      continue;
    }
    if (estado === 'bloco' && bloco) {
      l.imagens.forEach(im => bloco.imagens.push(guardar(im)));
      if (!t) continue;
      const r = rotulo(t, { texto: ['texto'], adaptada: ['texto da adaptada', 'texto mais simples', 'texto para a adaptada', 'texto adaptado'], imagem: ['imagem', 'figura'] });
      if (r && r.campo === 'imagem') { if (r.valor) bloco.imagens.push({ arquivo: '[inserir]', legenda: r.valor }); continue; }
      if (r) { campoProva = r.campo === 'adaptada' ? 'textoAdaptada' : 'texto'; if (r.valor) bloco[campoProva] += (bloco[campoProva] ? '\n\n' : '') + r.valor; continue; }
      bloco[campoProva] += (bloco[campoProva] ? '\n\n' : '') + t;
      continue;
    }
    // dados da prova (ou antes de tudo, num documento sem o título DADOS DA PROVA)
    const r = rotulo(t, ROTULOS_PROVA);
    if (r) {
      campoProva = r.campo;
      if (r.campo === 'alternativas') p.alternativas = /e\b|5|cinco/i.test(r.valor) ? 'A-E' : /d\b|4|quatro/i.test(r.valor) ? 'A-D' : '';
      else if (r.campo === 'valor_total') p.valor_total = lerNumeroBR(r.valor.replace(/[^\d.,]/g, ''));
      else if (r.campo === 'pontuacao') p.pontuacao = /intei|tudo/.test(sa(r.valor)) ? 'inteira' : 'parcial';
      else p[r.campo] = r.valor;
      if (estado === 'inicio') estado = 'prova';
      continue;
    }
    if (estado === 'prova' && ['instrucoes', 'mensagem_final'].includes(campoProva)) { p[campoProva] += (p[campoProva] ? '\n' : '') + t; continue; }
  }
  fecharQ();
  // gabarito separado
  const gab = gabaritoLinhas ? lerGabarito(gabaritoLinhas) : new Map();
  let k = 0;
  for (const { q: b, grupo } of brutas) {
    const g = gab.get(b.numero);
    if (g && !b.certa) { if (/^[a-e]$/i.test(g)) b.certa = g.toLowerCase(); else b.certaVF = g.toUpperCase().match(/[VF]/g); }
    const mq = finalizarQuestao(b, avisos, `Questão ${b.numero || k + 1}`, false);
    if (mq) { modelo.grupos[grupo].questoes.push(mq); k++; }
  }
  // grupos vazios saem; o texto-base sem questões fica, com aviso
  modelo.grupos = modelo.grupos.filter(g => g.bloco || g.questoes.length);
  modelo.grupos.filter(g => g.bloco && !g.questoes.length).forEach(g => avisos.push(`O texto-base "${g.bloco.titulo}" ficou sem questões.`));
  for (let i = modelo.grupos.length - 1; i > 0; i--) if (!modelo.grupos[i].bloco && !modelo.grupos[i - 1].bloco) { modelo.grupos[i - 1].questoes.push(...modelo.grupos[i].questoes); modelo.grupos.splice(i, 1); }
  if (!modelo.grupos.length) modelo.grupos.push({ bloco: null, questoes: [] });
  if (!p.alternativas) {
    const max = Math.max(0, ...modelo.grupos.flatMap(g => g.questoes).filter(x => x.tipo === 'multipla').map(x => x.alternativas.length));
    p.alternativas = max === 5 ? 'A-E' : 'A-D';
  }
  if (p.valor_total == null && k) { const soma = modelo.grupos.flatMap(g => g.questoes).reduce((s, x) => s + (x.valor || 0), 0); p.valor_total = modelo.grupos.flatMap(g => g.questoes).every(x => x.valor != null) && soma ? soma : 10; }
  if (!p.titulo) avisos.push('Falta o título da prova.');
  return { modelo, imagens, avisos, questoes: k };
}

// ======================================================================
// AULA
// ======================================================================
const ROTULOS_AULA = {
  titulo: ['titulo', 'tema', 'titulo da aula'], disciplina: ['disciplina', 'materia', 'componente curricular', 'componente'], turma: ['turma', 'ano', 'serie', 'turma ou ano', 'ano ou serie'],
  duracao: [/^duracao/, 'tempo', 'tempo da aula'], escola: ['escola'], professor: ['professor', 'professora', 'professor a', 'professor(a)'],
  objetivo: ['objetivo', 'objetivos', 'objetivo da aula'], antes: ['o que precisam saber antes', 'antes', 'pre requisitos', 'conhecimentos previos', 'o que os alunos precisam saber antes'],
  materiais: ['materiais', 'material', 'materiais para separar'], bncc: ['bncc', 'habilidades', 'habilidades da bncc'],
};
const ROTULOS_BLOCO = {
  minutos: ['minutos', 'tempo', 'duracao'], resumo: ['resumo'], fazer: ['o que fazer', 'fazer', 'passos'], fala: ['fala', 'fala sugerida', 'o que dizer'],
  perguntas: ['perguntas', 'perguntas para a turma'], apoios: ['apoios', 'apoio'], slides: ['slides', 'slide'], tempoExtra: ['se sobrar ou faltar tempo', 'se sobrar tempo', 'se faltar tempo', 'plano b', 'tempo extra'],
};
const ROTULOS_APOSTILA = {
  titulo: ['titulo', 'titulo na folha'], aprender: ['o que vamos aprender', 'aprender', 'nesta aula'], apoios: ['apoios', 'apoio', 'para quem precisa de apoio em'], copias: ['copias', 'quantidade de copias'],
  mudou: ['o que mudou', 'mudou'], dicas: ['dicas', 'dicas de mediacao'], rotina: ['rotina', 'rotina visual'], sairam: ['atividades que sairam', 'sairam'],
};
const ROTULOS_SECAO = { texto: ['texto'], lembrar: ['para lembrar', 'lembrar', 'lembre-se'], imagem: ['imagem', 'figura'] };
const ROTULOS_SLIDE = { titulo: ['titulo'], texto: ['texto', 'itens', 'topicos'], notas: ['notas', 'notas do professor', 'o que dizer'], imagem: ['imagem', 'figura'] };
const ROTULOS_DIARIO = { conteudo: ['conteudo', 'conteudos', 'conteudo trabalhado'], atividade: ['atividade', 'atividades', 'atividade realizada'] };
const LISTAS = new Set(['materiais', 'bncc', 'fazer', 'perguntas', 'apoios', 'dicas', 'rotina', 'fontes']);

const RE_A = {
  dados: /^(dados da aula|aula)\s*:?\s*$/i, diario: /^(resumo (para o |do )?)?di[aá]rio\s*:?\s*$/i, horario: /^hor[aá]rio\s*(\d+)\s*:?\s*$/i,
  roteiro: /^roteiro( do professor)?\s*:?\s*$/i, bloco: /^bloco\s*\d*\s*[:–.-]?\s*(.*?)\s*(?:\((\d+)\s*min[^)]*\))?\s*$/i,
  verificacao: /^verifica[çc][ãa]o( da aprendizagem)?\s*:?\s*$/i, tarefa: /^tarefa( para casa)?\s*:?\s*$/i, extra: /^se sobrar ou faltar tempo\s*:?\s*$/i, fontes: /^fontes?\s*:?\s*$/i,
  apostila: /^apostila( da turma)?\s*:?\s*$/i, adaptada: /^(?:vers[ãa]o\s+)?adaptada\s*\d*\s*[:–-]\s*(.+)$/i, secao: /^se[çc][ãa]o\s*\d*\s*[:–.-]?\s*(.*)$/i,
  glossario: /^gloss[aá]rio\s*:?\s*$/i, atividade: /^atividade\s*(\d*)\s*[:.–-]?\s*(.*)$/i, slides: /^slides\s*:?\s*$/i, slide: /^slide\s*(\d*)\s*[:–.-]?\s*(.*)$/i,
};
const RE_PERG = t => { const m = t.match(/^(.*?)\s*\(\s*resposta(?:\s+esperada)?\s*:\s*(.*)\)\s*\.?$/i) || t.match(/^(.*?)\s+\|\s+(.*)$/) || t.match(/^(.*?\?)\s*resposta(?:\s+esperada)?\s*:\s*(.*)$/i); return m ? { texto: m[1].trim(), resposta: m[2].trim() } : { texto: t.trim(), resposta: '' }; };
const minutosDe = v => { const s = sa(v); const a = s.match(/(\d+)\s*aulas?\s*de\s*(\d+)/); if (a) return Number(a[1]) * Number(a[2]); const h = s.match(/(\d+)\s*h(?:ora)?s?\s*(?:e\s*)?(\d+)?/); if (h && !/min/.test(s.slice(0, s.indexOf('h')))) return Number(h[1]) * 60 + Number(h[2] || 0); const n = s.match(/(\d+)/); return n ? Number(n[1]) : null; };

export function aulaDoDocumento(doc) {
  const linhas = doc.linhas;
  const avisos = [...(doc.avisos || [])];
  const imagens = new Map();
  const guardar = im => { imagens.set(im.nome, im); return { arquivo: im.nome, legenda: limparLegenda(im.legenda) }; };
  if (ehKaue(linhas, '# AULA')) {
    const res = lerAula(linhas.map(l => l.texto).join('\n'));
    return { modelo: modeloDaAula(res), imagens, avisos: [...avisos, ...res.erros.map(e => e.msg)], formatoKaue: true };
  }
  const M = aulaVazia();
  M.roteiro = { blocos: [], verificacao: '', tarefa: '', tempoExtra: '', fontes: [] };
  M.apostilas = []; M.slides = []; M.diario = [];
  const a = M.aula; a.duracao = null;
  let parte = 'dados', alvo = a, rotulos = ROTULOS_AULA, campo = null, ap = null, ativ = null, ativN = 0;
  const fecharAtiv = () => { if (ativ) { const m = finalizarQuestao(ativ.q, avisos, `${ativ.ap.adaptada ? ativ.ap.nome + ', a' : 'A'}tividade ${ativ.n}`, true); if (m) ativ.ap.atividades.push(m); ativ = null; } };
  const abrir = (p, obj, rot) => { fecharAtiv(); parte = p; alvo = obj; rotulos = rot; campo = null; };
  const apostilaTurma = () => { let t = M.apostilas.find(x => !x.adaptada); if (!t) { t = apostilaVazia(false); M.apostilas.unshift(t); } return t; };
  const juntar = (obj, prop, t) => { obj[prop] = (obj[prop] ? obj[prop] + '\n' : '') + t; };

  for (const l of linhas.slice(inicioDoConteudo(linhas, RE_A.dados))) {
    const t0 = /^[-•]$/.test(l.texto) ? '' : l.texto;   // "- " vazio do modelo
    const t = t0.replace(/^[#*\s]+|\*+$/g, '').trim();
    if (!t0 && !l.imagens.length) { if (campo && !LISTAS.has(campo) && alvo && typeof alvo[campo] === 'string' && alvo[campo]) alvo[campo] += '\n'; continue; }
    let m;
    // títulos das partes
    if (RE_A.dados.test(t)) { abrir('dados', a, ROTULOS_AULA); continue; }
    if (RE_A.diario.test(t)) { abrir('diario', null, ROTULOS_DIARIO); continue; }
    if (parte === 'diario' && (m = t.match(RE_A.horario))) { const d = diarioVazio(); M.diario.push(d); abrir('diario', d, ROTULOS_DIARIO); continue; }
    if (RE_A.roteiro.test(t)) { abrir('roteiro', null, ROTULOS_BLOCO); continue; }
    if (RE_A.verificacao.test(t)) { abrir('roteiro-texto', M.roteiro, { verificacao: ['texto'] }); campo = 'verificacao'; continue; }
    if (RE_A.tarefa.test(t)) { abrir('roteiro-texto', M.roteiro, { tarefa: ['texto'] }); campo = 'tarefa'; continue; }
    if (RE_A.extra.test(t)) { abrir('roteiro-texto', M.roteiro, {}); campo = 'tempoExtra'; continue; }
    if (RE_A.fontes.test(t) && ['roteiro', 'bloco', 'roteiro-texto'].includes(parte)) { abrir('roteiro-texto', M.roteiro, {}); campo = 'fontes'; continue; }
    if (RE_A.apostila.test(t)) { ap = apostilaTurma(); abrir('apostila', ap, ROTULOS_APOSTILA); continue; }
    if ((m = t.match(RE_A.adaptada)) && !/:\s*$/.test(t0) && t.length < 80) { ap = apostilaVazia(true, m[1].trim()); M.apostilas.push(ap); abrir('apostila', ap, ROTULOS_APOSTILA); continue; }
    if (RE_A.slides.test(t)) { abrir('slides', null, ROTULOS_SLIDE); continue; }
    if (parte === 'roteiro' || parte === 'bloco' || parte === 'roteiro-texto') {
      if ((m = t.match(RE_A.bloco)) && /^bloco\b/i.test(t)) { const b = blocoVazio(); b.titulo = m[1].trim(); b.minutos = m[2] ? Number(m[2]) : null; M.roteiro.blocos.push(b); abrir('bloco', b, ROTULOS_BLOCO); continue; }
    }
    if (parte === 'apostila' || parte === 'secao' || parte === 'glossario' || parte === 'atividade') {
      if ((m = t.match(RE_A.secao)) && /^se[çc]/i.test(t)) { const s = { titulo: m[1].trim(), texto: '', lembrar: '', imagens: [] }; ap.secoes.push(s); abrir('secao', s, ROTULOS_SECAO); campo = 'texto'; l.imagens.forEach(im => s.imagens.push(guardar(im))); continue; }
      if (RE_A.glossario.test(t)) { abrir('glossario', ap, {}); continue; }
      if ((m = t.match(RE_A.atividade)) && /^atividade\b/i.test(t) && !rotulo(t0, ROTULOS_Q) && t.length < 60) {
        fecharAtiv(); ativN = ap.atividades.length + 1; parte = 'atividade'; alvo = null; campo = null;
        ativ = { ap, n: ativN, q: novaQuestaoBruta(m[1] ? Number(m[1]) : ativN, t) };
        if (m[2] && tipoDoTexto(m[2])) ativ.q.tipo = tipoDoTexto(m[2]); else if (m[2]) ativ.q.enunciado.push(m[2]);
        continue;
      }
    }
    if (parte === 'slides' || parte === 'slide') {
      if ((m = t.match(RE_A.slide)) && /^slide\b/i.test(t)) { const s = slideVazio(); s.titulo = m[2].trim(); M.slides.push(s); abrir('slide', s, ROTULOS_SLIDE); campo = 'texto'; l.imagens.forEach(im => s.imagens.push(guardar(im))); continue; }
    }

    // conteúdo da parte atual
    if (parte === 'atividade' && ativ) { l.imagens.forEach(im => ativ.q.imagens.push(guardar(im))); if (t0) linhaDaQuestao(ativ.q, l, true); continue; }
    if (l.imagens.length) {
      const destino = parte === 'secao' || parte === 'slide' ? alvo : null;
      if (destino) l.imagens.forEach(im => destino.imagens.push(guardar(im)));
      else avisos.push('Uma imagem fora de uma seção da apostila ou de um slide ficou de fora.');
      if (!t0) continue;
    }
    if (parte === 'glossario') { const g = t0.replace(/^[-•]\s*/, '').match(/^(.+?)\s*[:–—-]\s+(.*)$/); ap.glossario.push(g ? { termo: g[1].trim(), significado: g[2].trim() } : { termo: t0.replace(/^[-•]\s*/, ''), significado: '' }); continue; }
    if (parte === 'diario' && !alvo) { const d = diarioVazio(); M.diario.push(d); alvo = d; }
    const r = rotulos ? rotulo(t0, rotulos) : null;
    if (r && alvo) {
      campo = r.campo;
      const v = r.valor;
      if (parte === 'slide' && campo === 'imagem' || parte === 'secao' && campo === 'imagem') { if (v) alvo.imagens.push({ arquivo: '[inserir]', legenda: v }); campo = parte === 'slide' ? 'texto' : 'texto'; continue; }
      if (campo === 'duracao') { a.duracao = minutosDe(v); campo = null; continue; }
      if (campo === 'minutos') { alvo.minutos = minutosDe(v); campo = null; continue; }
      if (campo === 'copias') { const n = parseInt(v, 10); alvo.copias = Number.isFinite(n) ? n : null; campo = null; continue; }
      if (campo === 'apoios' && parte === 'apostila') { alvo.apoiosTexto = v; alvo.apoios = lerApoios(v); campo = null; continue; }
      if (campo === 'slides' && parte === 'bloco') { alvo.slides = v; campo = null; continue; }
      if (campo === 'perguntas') { alvo.perguntas = alvo.perguntas || []; if (v) alvo.perguntas.push(RE_PERG(v)); continue; }
      if (LISTAS.has(campo)) { alvo[campo] = alvo[campo] || []; if (v) alvo[campo].push(v.replace(/^[-•]\s*/, '')); continue; }
      if (['titulo', 'disciplina', 'turma', 'escola', 'professor'].includes(campo)) { alvo[campo] = v; campo = null; continue; }
      if (typeof alvo[campo] === 'string' && alvo[campo].trim()) juntar(alvo, campo, v); else alvo[campo] = v;
      continue;
    }
    if (!alvo) { if (parte !== 'roteiro' && parte !== 'slides') avisos.push(`Linha fora de uma parte da aula, ficou de fora: "${t0.slice(0, 60)}"`); continue; }
    if (parte === 'bloco' && !campo) campo = 'fazer';
    if (!campo) { if (parte === 'apostila') { campo = 'aprender'; } else if (parte === 'dados') { avisos.push(`Dados da aula: a linha "${t0.slice(0, 60)}" ficou de fora.`); continue; } else continue; }
    if (campo === 'perguntas') { alvo.perguntas.push(RE_PERG(t0.replace(/^[-•]\s*/, ''))); continue; }
    if (LISTAS.has(campo)) { alvo[campo] = alvo[campo] || []; alvo[campo].push(t0.replace(/^[-•]\s*/, '')); continue; }
    if (typeof alvo[campo] === 'string' || alvo[campo] == null) { juntar(alvo, campo, t0); continue; }
  }
  fecharAtiv();

  // poda: o que ficou em branco no modelo sai
  const limpo = s => String(s || '').trim();
  const itens = l => (l || []).map(x => (typeof x === 'string' ? x.trim() : x)).filter(x => (typeof x === 'string' ? x : x && x.texto));
  a.materiais = itens(a.materiais); a.bncc = itens(a.bncc); M.roteiro.fontes = itens(M.roteiro.fontes);
  M.roteiro.blocos.forEach(b => { b.fazer = itens(b.fazer); b.apoios = itens(b.apoios); b.perguntas = itens(b.perguntas); });
  M.apostilas.forEach(x => { x.dicas = itens(x.dicas); x.rotina = itens(x.rotina); });
  M.roteiro.blocos.forEach(b => { b.minutos = b.minutos ?? 0; ['fala', 'resumo', 'tempoExtra'].forEach(k => { b[k] = limpo(b[k]); }); });
  ['verificacao', 'tarefa', 'tempoExtra'].forEach(k => { M.roteiro[k] = limpo(M.roteiro[k]); });
  const temConteudo = b => b.fazer.length || b.fala || b.resumo || b.perguntas.length || b.apoios.length || b.tempoExtra;
  if (!M.roteiro.blocos.some(temConteudo) && !M.roteiro.verificacao && !M.roteiro.tarefa) M.roteiro.blocos = [];
  for (const x of M.apostilas) {
    x.secoes = x.secoes.filter(s => limpo(s.texto) || limpo(s.lembrar) || s.imagens.length).map(s => ({ ...s, texto: limpo(s.texto), lembrar: limpo(s.lembrar), titulo: s.titulo || 'Seção' }));
    x.glossario = x.glossario.filter(g => g.termo);
    ['aprender', 'mudou', 'sairam'].forEach(k => { x[k] = limpo(x[k]); });
  }
  M.apostilas = M.apostilas.filter(x => x.secoes.length || x.atividades.length || x.glossario.length);
  M.slides = M.slides.filter(s => s.titulo || limpo(s.texto) || s.imagens.length).map(s => ({ ...s, texto: limpo(s.texto), notas: limpo(s.notas) }));
  M.diario = M.diario.map(d => ({ conteudo: limpo(d.conteudo).replace(/\s*\n\s*/g, ' '), atividade: limpo(d.atividade).replace(/\s*\n\s*/g, ' ') })).filter(d => d.conteudo || d.atividade);
  a.objetivo = limpo(a.objetivo); a.antes = limpo(a.antes);
  if (a.duracao == null && M.roteiro.blocos.length) a.duracao = M.roteiro.blocos.reduce((s, b) => s + (b.minutos || 0), 0) || null;
  if (!a.titulo) avisos.push('Falta o título da aula.');
  if (!M.diario.length) M.diario.push(diarioVazio());
  return { modelo: M, imagens, avisos, partes: { blocos: M.roteiro.blocos.length, apostilas: M.apostilas.length, slides: M.slides.length, atividades: M.apostilas.reduce((s, x) => s + x.atividades.length, 0) } };
}
