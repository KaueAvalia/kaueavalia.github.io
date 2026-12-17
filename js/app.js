// Kauê — app: telas, navegação e ligação entre as partes
import { lerFormatoKaue } from './formato-kaue.js';
import { provaPedeAdaptada, LETRAS_VERSAO } from './versoes.js';
import { configPadrao, assinatura, carregarProva, montarTudo, mapaDeArquivos, professorPadrao, salvarProva, proximoNumero } from './provas-dados.js';
import { provaHTML, partesDaProva, gabaritoHTML, cssPaginas, chaveImagem, FONTES_PROVA, textoHTML } from './render-prova.js';
import { diagramar, textoDoEncaixe, avisoDoEncaixe } from './diagramar.js';
import * as db from './db.js';
import { backupCompleto, backupDaProva, lerBackup, restaurar, resumoEmLinhas } from './backup.js';
import { telaTurmas, telaTurmaForm, telaTurma, telaAlunos, telaAvaliacao, telaCorrigirEscolha, telaCorrigirProva, telaCorrigirLista, telaCorrigir, telaImprimirTurma } from './telas-turmas.js';
import { telaAulas, telaAulaTexto, telaAula, telaImprimirAula, telaSlides } from './telas-aulas.js';
import { telaNova, telaProvaFormulario, telaAulaFormulario } from './telas-formulario.js';
import { telaAgenda, telaSemana, telaHorarios, telaPlanejamento, telaPlano, telaCalendario, telaPlanilhaAgenda, telaColarPlanejamento, telaImprimirAgenda, cartaoHoje } from './telas-agenda.js';
import { telaAjuda, botaoComoFazer } from './ajuda.js';
import { montarOpiniao, enviarPendentes } from './opiniao.js';
import { garantirNomeAparelho } from './nome-aparelho.js';
import { aparelho, carimbo, nomearAparelho, descreverCarimbo, dataHora, sufixoArquivo, SUGESTOES_DE_NOME } from './aparelho.js';
import { conferirFiguras, pictogramaHTML } from './banco-imagens.js';
import { $, $$, esc, uid, num, dataCurta, NOMES_TIPO, baixar, nomeArquivo, medirImagem, prepararImagem, aviso, AVISO_APOIO, AVISO_IMPRIMIR, CHAVE_FIGURAS_PB, ligarChaveFigurasPB } from './util.js';

const VERSAO_APP = '1.12.2';
// mude a data quando os termos mudarem: o aviso de primeiro uso aparece de novo em todos os aparelhos
const VERSAO_TERMOS = '2026-12-05';
const tela = () => document.getElementById('tela');
let urlsAbertas = [];
const liberarUrls = () => { urlsAbertas.forEach(u => URL.revokeObjectURL(u)); urlsAbertas = []; };
const urlDe = blob => { const u = URL.createObjectURL(blob); urlsAbertas.push(u); return u; };

// todas as imagens que a prova cita, na ordem em que aparecem
function imagensCitadas(res) {
  const lista = [];
  const add = (img, onde) => {
    const chave = chaveImagem(img);
    const ja = lista.find(x => x.chave === chave);
    if (ja) { ja.onde.push(onde); return; }
    lista.push({ chave, arquivo: img.arquivo, legenda: img.legenda, inserir: img.arquivo === '[inserir]', onde: [onde] });
  };
  res.blocos.forEach(b => b.imagens.forEach(i => add(i, `bloco "${b.titulo}"`)));
  res.questoes.forEach((q, k) => {
    q.imagens.forEach(i => add(i, `questão ${k + 1}`));
    if (q.adaptadaQuestao) q.adaptadaQuestao.imagens.forEach(i => add(i, `questão ${k + 1} (adaptada)`));
  });
  if (res.prova.imagem_final) add({ arquivo: res.prova.imagem_final.split('|')[0].trim(), legenda: 'Imagem final' }, 'mensagem final');
  return lista;
}

// ---------- navegação ----------
const rotas = [
  [/^#?\/?$/, telaInicio],
  [/^#\/provas$/, telaProvas],
  [/^#\/mais$/, telaMais],
  [/^#\/baixar$/, telaBaixar],
  [/^#\/novidades$/, telaNovidades],
  [/^#\/banco$/, () => import('./telas-banco.js').then(m => m.telaBanco())],
  [/^#\/corrigir$/, telaCorrigirEscolha],
  [/^#\/nova$/, () => telaNova('prova')],
  [/^#\/nova\/colar$/, () => telaTexto(null)],
  [/^#\/nova\/formulario$/, () => telaProvaFormulario(null)],
  [/^#\/prova\/([^/]+)$/, m => telaProva(m[1])],
  [/^#\/prova\/([^/]+)\/corrigir$/, m => telaCorrigirProva(m[1])],
  [/^#\/prova\/([^/]+)\/texto$/, m => telaTexto(m[1])],
  [/^#\/prova\/([^/]+)\/formulario$/, m => telaProvaFormulario(m[1])],
  [/^#\/imprimir\/([^/]+)\/([^/]+)$/, m => telaImprimir(m[1], m[2])],
  [/^#\/escolas$/, telaEscolas],
  [/^#\/escola\/([^/]+)$/, m => telaEscola(m[1])],
  [/^#\/backup$/, telaBackup],
  [/^#\/instrucoes$/, telaInstrucoes],
  [/^#\/opiniao$/, telaOpiniao],
  [/^#\/aulas$/, telaAulas],
  [/^#\/aula\/nova$/, () => telaNova('aula')],
  [/^#\/aula\/nova\/colar$/, () => telaAulaTexto(null)],
  [/^#\/aula\/nova\/formulario(\?.*)?$/, () => telaAulaFormulario(null)],
  [/^#\/aula\/([^/?]+)\/formulario(\?.*)?$/, m => telaAulaFormulario(m[1])],
  [/^#\/aula\/([^/?]+)\/texto(\?.*)?$/, m => telaAulaTexto(m[1])],
  [/^#\/aula\/([^/?]+)\/imprimir\/([^/?]+)$/, m => telaImprimirAula(m[1], m[2])],
  [/^#\/aula\/([^/?]+)\/slides$/, m => telaSlides(m[1])],
  [/^#\/aula\/([^/?]+)$/, m => telaAula(m[1])],
  [/^#\/agenda(\?.*)?$/, telaAgenda],
  [/^#\/agenda\/semana(\?.*)?$/, telaSemana],
  [/^#\/agenda\/horarios$/, telaHorarios],
  [/^#\/agenda\/planejamento$/, telaPlanejamento],
  [/^#\/agenda\/plano\/([^/?]+)$/, m => telaPlano(m[1])],
  [/^#\/agenda\/calendario(\?.*)?$/, telaCalendario],
  [/^#\/agenda\/planilha$/, telaPlanilhaAgenda],
  [/^#\/agenda\/colar$/, telaColarPlanejamento],
  [/^#\/agenda\/imprimir(\?.*)?$/, telaImprimirAgenda],
  [/^#\/turmas$/, telaTurmas],
  [/^#\/turma\/nova$/, () => telaTurmaForm(null)],
  [/^#\/turma\/([^/?]+)\/editar$/, m => telaTurmaForm(m[1])],
  [/^#\/turma\/([^/?]+)\/alunos$/, m => telaAlunos(m[1])],
  [/^#\/turma\/([^/?]+)\/imprimir$/, m => telaImprimirTurma(m[1])],
  [/^#\/turma\/([^/?]+)\/observacoes(\?.*)?$/, m => import('./telas-observacoes.js').then(o => o.telaObservacoesTurma(m[1]))],
  [/^#\/turma\/([^/?]+)\/observacao\/([^/?]+)(\?.*)?$/, m => import('./telas-observacoes.js').then(o => o.telaObservacao(m[1], m[2]))],
  [/^#\/turma\/([^/?]+)\/conselho(\?.*)?$/, m => import('./telas-observacoes.js').then(o => o.telaConselho(m[1]))],
  [/^#\/observacoes$/, () => import('./telas-observacoes.js').then(o => o.telaObservacoes())],
  [/^#\/observacoes\/senha$/, () => import('./telas-observacoes.js').then(o => o.telaLigarSenha())],
  [/^#\/observacoes\/abrir$/, () => import('./telas-observacoes.js').then(o => o.telaAbrirObservacoes())],
  [/^#\/observacoes\/anotar(\?.*)?$/, () => import('./telas-observacoes.js').then(o => o.telaAnotarDeFora())],
  [/^#\/turma\/([^/?]+)\/avaliacao\/([^/?]+)(\?.*)?$/, m => telaAvaliacao(m[1], m[2])],
  [/^#\/turma\/([^/?]+)\/corrigir\/([^/?]+)\/([^/?]+)$/, m => telaCorrigir(m[1], m[2], m[3])],
  [/^#\/turma\/([^/?]+)\/corrigir\/([^/?]+)$/, m => telaCorrigirLista(m[1], m[2])],
  [/^#\/turma\/([^/?]+)(\?.*)?$/, m => telaTurma(m[1])],
];

async function navegar() {
  liberarUrls();
  // troca o elemento da tela para não acumular ouvintes de uma tela na outra
  const velha = tela(); const nova = velha.cloneNode(false); velha.replaceWith(nova);
  document.body.classList.remove('modo-impressao', 'modo-slides');
  // um erro diz respeito à tela de onde ele veio: some ao trocar de tela (os avisos de "salvo" continuam)
  document.querySelectorAll('#avisos .aviso-flutuante.erro').forEach(el => el.remove());
  document.getElementById('css-paginas').textContent = '';
  const h = location.hash || '#/';
  for (const [re, fn] of rotas) {
    const m = h.match(re);
    if (m) {
      try { await fn(m); botaoComoFazer(h); } catch (e) { console.error(e); tela().innerHTML = `<div class="cartao erro-geral"><h2>Algo deu errado</h2><p>${esc(e.message)}</p><a class="botao" href="#/">Voltar ao início</a></div>`; }
      const secao = /^#\/(escola|backup|instrucoes|opiniao|mais|baixar|novidades)/.test(h) ? '#/mais' : /^#\/(turma|corrigir)/.test(h) ? '#/turmas'
        : h.startsWith('#/aula') ? '#/aulas' : h.startsWith('#/agenda') ? '#/agenda' : /^#\/(provas$|prova\/|nova(\/|$)|imprimir\/)/.test(h) ? '#/provas' : '#/';
      $$('.topo nav a').forEach(a => a.classList.toggle('ativo', a.getAttribute('href') === secao));
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = '#/';
}

// ---------- início ----------
// ícones dos atalhos do Início (traço em palha, destaque em urucum)
const _ic = (corpo) => `<svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
const _u = 'stroke="#E06A4F"';
const ICONES_INICIO = {
  prova: _ic(`<path d="M8 4h11l6 6v18H8z"/><path d="M19 4v6h6"/><path d="M12 15h6M12 20h4"/><path ${_u} d="M22 18v8M18 22h8"/>`),
  aula: _ic(`<rect x="4" y="5" width="24" height="15" rx="1.5"/><path d="M16 20v4M11 28l5-4 5 4"/><path ${_u} d="M9 15l4-4 3 3 5-5"/>`),
  corrigir: _ic(`<path d="M8 4h16v24H8z"/><path d="M12 10h8M12 15h5"/><path ${_u} d="M12 22l3 3 6-7"/>`),
  turmas: _ic(`<circle cx="11" cy="10" r="4"/><path d="M4 26c0-5 3-8 7-8s7 3 7 8"/><circle cx="22" cy="11" r="3.2"/><path d="M19 18.5c1-.4 2-.5 3-.5 3.5 0 6 2.6 6 7"/><path ${_u} d="M22 26h6"/>`),
  agenda: _ic(`<rect x="4" y="7" width="24" height="21" rx="2"/><path d="M4 13h24M10 4v6M22 4v6"/><path ${_u} d="M10 19h3M16 19h3M10 24h3"/>`),
  banco: _ic(`<rect x="5" y="3" width="22" height="26" rx="3"/><circle cx="16" cy="13" r="6"/><path d="M13.5 14.5c1.4 1.4 3.6 1.4 5 0"/><path ${_u} d="M11 24h10"/>`),
};

async function telaInicio() {
  const [provas, aulas, turmas, escolas] = await Promise.all(['provas', 'aulas', 'turmas', 'escolas'].map(l => db.todos(l)));
  const hoje = await cartaoHoje();
  const ultimoBackup = await db.config('ultimoBackup');
  const escondido = await db.config('comeceAquiEscondido');
  const passos = [
    { feito: escolas.length > 0, titulo: 'Cadastre a sua escola', texto: 'O nome e o logo vão no cabeçalho das provas.', acao: '<a href="#/escola/nova">Cadastrar a escola</a>' },
    { feito: provas.length + aulas.length > 0, titulo: 'Monte uma prova ou uma aula', texto: 'Do jeito que preferir: com a IA (o Assistente Kauê), no Word (o modelo) ou no formulário daqui. Sem IA, funciona sem internet.',
      acao: '<a href="#/nova">Nova prova</a> · <a href="#/aula/nova">Nova aula</a>' },
    { feito: turmas.length > 0, titulo: 'Cadastre a turma', texto: 'Cole a lista de alunos. A correção pelo código lança as notas na planilha sozinha.', acao: '<a href="#/turma/nova">Cadastrar a turma</a>' },
  ];
  const comece = !escondido && passos.some(p => !p.feito) ? `<div class="cartao comece-aqui"><div class="comece-topo"><h2>Comece aqui</h2><button class="botao pequeno sutil" id="esconderComece">Esconder</button></div>
      <p class="ajuda">Cada parte funciona sozinha: use só o que precisar.</p>
      <ol class="passos-comece">${passos.map(p => `<li class="${p.feito ? 'feito' : ''}"><b>${p.titulo}</b>${p.feito ? ' <span class="ok-passo">feito</span>' : ''}<p>${p.texto}</p>${p.feito ? '' : `<p class="acao-passo">${p.acao}</p>`}</li>`).join('')}</ol></div>` : '';
  const atalho = (href, titulo, texto, icone, classe = '') => `<a class="atalho ${classe}" href="${href}"><i class="atalho-icone" aria-hidden="true">${ICONES_INICIO[icone]}</i><b>${titulo}</b><span>${texto}</span></a>`;
  const recentes = [
    ...provas.map(p => ({ em: p.atualizadaEm || '', href: `#/prova/${p.id}`, tipo: 'Prova', nome: p.titulo || 'Prova sem título', quando: p.alterada || p.atualizadaEm })),
    ...aulas.map(a => ({ em: a.atualizadaEm || '', href: `#/aula/${a.id}`, tipo: 'Aula', nome: a.titulo || 'Aula sem título', quando: a.alterada || a.atualizadaEm })),
    ...turmas.map(t => ({ em: t.atualizadaEm || '', href: `#/turma/${t.id}`, tipo: 'Turma', nome: t.nome, quando: t.alterada || t.atualizadaEm })),
  ].sort((x, y) => y.em.localeCompare(x.em)).slice(0, 4);
  const temDados = provas.length + aulas.length + turmas.length > 0;
  const iphone = iphoneSemInstalar()
    ? `<div class="cartao lembrete aviso-iphone"><b>No iPhone, instale o Kauê na Tela de Início.</b> Aberto pelo Safari, ele pode perder os dados se ficar vários dias sem ser aberto. Instalado, fica protegido. <a href="#/instrucoes" data-ir="t-instalar">Como instalar</a></div>` : '';
  const atualizado = versaoNova()
    ? `<div class="cartao dica aviso-versao"><b>O Kauê foi atualizado para a versão ${VERSAO_APP}.</b> <a href="#/novidades">Ver o que mudou</a></div>` : '';
  const lembrete = temDados && (!ultimoBackup || Date.now() - new Date(ultimoBackup) > 7 * 864e5)
    ? `<div class="cartao lembrete"><b>Faça uma cópia de segurança.</b> Tudo fica só neste aparelho${ultimoBackup ? `, e a última cópia é de ${esc(dataCurta(ultimoBackup))}` : ''}. <a href="#/backup">Guardar uma cópia</a></div>` : '';
  tela().innerHTML = `
    <section class="cabeca"><h1>O que vamos fazer hoje?</h1></section>
    ${iphone}
    ${atualizado}
    ${comece}
    ${hoje}
    <div class="atalhos">
      ${atalho('#/nova', 'Nova prova', 'Com a IA, no Word ou no formulário. O Kauê faz as versões, o gabarito e as folhas.', 'prova')}
      ${atalho('#/aula/nova', 'Nova aula', 'Com a IA, no Word ou no formulário: roteiro, apostila, adaptadas, slides e o resumo para o diário.', 'aula')}
      ${atalho('#/corrigir', 'Corrigir provas', 'Digite o código da folha do aluno e marque as respostas.', 'corrigir')}
      ${atalho('#/turmas', 'Turmas e notas', 'A planilha de cada turma, por trimestre ou bimestre.', 'turmas')}
      ${hoje ? '' : atalho('#/agenda', 'Agenda', 'Os horários, o planejamento de cada turma e o resumo para o diário.', 'agenda', 'agenda')}
      ${atalho('#/banco', 'Pictogramas', 'O banco de imagens: as figuras e os personagens do apoio visual, para provas e aulas.', 'banco', 'banco')}
    </div>
    ${lembrete}
    ${recentes.length ? `<h2 class="titulo-secao">Continue de onde parou</h2><div class="lista recentes">${recentes.map(r => `<a class="cartao prova-item" href="${r.href}">
      <div class="prova-num">${r.tipo}</div><div><h3>${esc(r.nome)}</h3><p class="meta pequeno">Alterada em ${esc(descreverCarimbo(r.quando))}</p></div></a>`).join('')}</div>` : ''}
    <p class="ajuda rodape-inicio aviso-apoio">${esc(AVISO_APOIO)}</p>
    <p class="ajuda rodape-inicio">Está testando o Kauê? <a href="#/opiniao">Conte o que achou</a> · <a href="#/instrucoes">Ajuda</a> · <a href="../termos.html">Termos de uso e privacidade</a></p>`;
  $$('[data-ir]').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('kaue-ir', a.dataset.ir)));
  const esc2 = $('#esconderComece');
  if (esc2) esc2.addEventListener('click', async () => { await db.definirConfig('comeceAquiEscondido', true); aviso('Pronto. Os passos continuam na Ajuda.'); telaInicio(); });
}

// ---------- provas ----------
async function telaProvas() {
  const provas = (await db.todos('provas')).sort((a, b) => (b.atualizadaEm || '').localeCompare(a.atualizadaEm || ''));
  const escolas = await db.todos('escolas');
  const lista = provas.map(p => `<a class="cartao prova-item" href="#/prova/${p.id}">
      <div class="prova-num">Nº ${String(p.numero).padStart(3, '0')}</div>
      <div><h3>${esc(p.titulo || 'Prova sem título')}</h3>
      <p class="meta">${[p.disciplina, p.turma || p.serie].filter(Boolean).map(esc).join(' · ')}${p.questoes ? ` · ${p.questoes} questões` : ''}</p>
      <p class="meta pequeno">Alterada em ${esc(descreverCarimbo(p.alterada || p.atualizadaEm))}${p.impressaEm ? ' · impressa' : ''}</p></div></a>`).join('');
  tela().innerHTML = `
    <section class="cabeca"><h1>Suas provas</h1><a class="botao principal grande" href="#/nova">+ Nova prova</a></section>
    ${!escolas.length ? `<div class="cartao dica"><b>Dica:</b> cadastre a sua escola para a prova sair com o cabeçalho certo. <a href="#/escola/nova">Cadastrar a escola</a></div>` : ''}
    ${provas.length ? `<div class="lista">${lista}</div>` : `<div class="cartao vazio"><img src="../img/apple-touch-icon.png" alt="" width="64" height="64">
      <h2>Nenhuma prova ainda</h2><p>Monte a prova com o <a href="../downloads/Assistente-Kaue-Prova.pdf">Assistente Kauê – Prova</a> no Claude, no ChatGPT ou no Gemini e cole a resposta aqui. Sem IA: escreva as questões no formulário ou abra o <a href="#/baixar">modelo do Word</a> preenchido.</p>
      <a class="botao principal" href="#/nova">Montar a primeira prova</a></div>`}`;
}

// ---------- modelos e assistentes para baixar (ficam guardados no aparelho) ----------
function telaBaixar() {
  const arq = (href, titulo, texto) => `<a class="cartao item-mais" href="../downloads/${href}" download><h3>${titulo}</h3><p class="meta">${texto}</p></a>`;
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Modelos e Assistentes</h1>
      <p class="meta">Ficam guardados no aparelho: baixam mesmo sem internet. Uso livre e gratuito, mantendo os créditos.</p></div></section>
    <h2 class="titulo-secao">Para ler</h2>
    <div class="lista lista-mais">
      <a class="cartao item-mais" href="../downloads/Manual-do-Kaue.pdf" target="_blank" rel="noopener"><h3>Manual do Kauê (PDF)</h3><p class="meta">O guia completo, com as telas, para ler ou imprimir. É um arquivo grande (cerca de 9 MB): baixe com internet, de preferência no Wi-Fi.</p></a>
    </div>
    <h2 class="titulo-secao">Para preencher sem IA, no Word ou no Excel</h2>
    <div class="lista lista-mais">
      ${arq('Modelo-de-Prova-Kaue.docx', 'Modelo de prova (.docx)', 'Abre no Word, no LibreOffice e no Google Docs. Depois, abra o arquivo em Nova prova › Abrir do Word.')}
      ${arq('Modelo-de-Aula-Kaue.docx', 'Modelo de aula (.docx)', 'Roteiro, apostila, slides e o resumo para o diário. Depois, abra em Nova aula › Abrir do Word.')}
      ${arq('Modelo-de-Agenda-Kaue.xlsx', 'Modelo de agenda (.xlsx)', 'Horários, planejamento, dias sem aula e ano letivo. Abre no Excel, no LibreOffice e no Google Planilhas. Depois, abra em Agenda › Planilha.')}
    </div>
    <h2 class="titulo-secao">Apoio visual</h2>
    <div class="lista lista-mais">
      ${arq('Catalogo-do-Banco-de-Imagens-Kaue.pdf', 'Catálogo do banco de imagens (PDF)', 'As figuras com a palavra de cada uma, para consultar ou imprimir. No app, abra em Mais › Banco de imagens.')}
    </div>
    <h2 class="titulo-secao">Para montar com a IA</h2>
    <div class="lista lista-mais">
      ${arq('Assistente-Kaue-Prova.pdf', 'Assistente Kauê – Prova (PDF)', 'Anexe numa conversa nova no Claude, no ChatGPT ou no Gemini e responda às perguntas. Depois, cole a resposta em Nova prova › Colar a resposta da IA.')}
      ${arq('Assistente-Kaue-Aula.pdf', 'Assistente Kauê – Aula (PDF)', 'Roteiro, apostila, adaptadas com figuras, slides e o resumo para o diário. Depois, cole as partes em Nova aula › Colar a resposta da IA.')}
      ${arq('Assistente-Kaue-Planejamento.pdf', 'Assistente Kauê – Planejamento (PDF)', 'Os temas, as partes e o número de aulas do período. Depois, cole em Agenda › Planejamento › Colar da IA.')}
    </div>
    <p class="ajuda">Os três são o mesmo Assistente Kauê, um arquivo para cada trabalho, para caber nas versões gratuitas das IAs. Use um por conversa. Prefere colar em vez de anexar? Baixe o texto: ${['prova', 'aula', 'planejamento'].map(t => `<a href="../downloads/assistente-kaue-${t}.txt" download>${t}</a>`).join(', ')}.</p>
    <p class="ajuda">A IA não entra no aparelho: a conversa com ela acontece no site da IA e precisa de internet. O resto do Kauê funciona sem conexão.</p>
    <p class="ajuda aviso-apoio">${esc(AVISO_APOIO)}</p>`;
}

// ---------- iPhone: o Safari pode apagar os dados de sites pouco abertos; instalado na Tela de Início, não ----------
function iphoneSemInstalar() {
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let instalado = navigator.standalone === true;
  try { instalado = instalado || matchMedia('(display-mode: standalone)').matches; } catch (e) { /* sem suporte */ }
  return ios && !instalado;
}

// ---------- novidades: o que mudou em cada versão ----------
const NOVIDADES = [
  ['1.12.2', '16/12/2026', ['Corrigir direto da prova: abra a prova em Provas e toque em Corrigir. Escolha a turma, e o Kauê só aceita os códigos daquela prova, abrindo o gabarito da versão certa.', 'Início com ícones em cada atalho e um atalho novo, Pictogramas, que abre o banco de imagens.', 'O site ganhou um rodapé novo, com os links e os contatos organizados em colunas.']],
  ['1.12.1', '06/12/2026', ['Banco de imagens maior: 222 figuras. Chegaram contorne, apresente, explique e compare; vá para a diretoria, volte para a sala, vá para a quadra, pegue o material, brinque e estude; estojo e canetinhas; biscoito, salgado, limão e batata; elefante, leão, tigre e cobra; raiz quadrada, potência, losango e pentágono; tio, tia, primo e prima; legenda; enjoado, envergonhado, ansioso e esgotado; cinza e grafite; mar, montanha, raio, neve, ilha, floresta, deserto e lago; semana, mês e ano.', 'Disciplinas novas no banco: Biologia, Química, Física, Espanhol, Literatura, Sociologia, Filosofia e Geometria. Ciências ganhou um microscópio; o frasco ficou com Química.', 'Dois personagens novos para as cenas de quadrinho: Noah e Malu, adolescentes. Agora são 12.', 'O Assistente Kauê – Prova e o Assistente Kauê – Aula trazem a lista nova de figuras e personagens.']],
  ['1.12.0', '05/12/2026', ['Assistente Kauê: um nome, três arquivos (Prova, Aula e Planejamento), menores para caber nos planos gratuitos do ChatGPT e do Gemini. Um leva ao outro: o planejamento entrega um resumo para a aula, e a aula, um resumo para a prova. Baixe em Mais › Modelos e Assistentes.', 'Agenda › Planejamento › Colar da IA: cole o planejamento que o Assistente Kauê – Planejamento montou, e cada aula ganha a sua data, pulando os feriados.', 'Observações: anote o que você observa de cada aluno ou da turma, com a data e o tipo. A ficha do conselho de classe sai pronta, com as notas do período, para imprimir ou baixar em Word. Fica na turma, em Mais › Observações e na Agenda, depois de Aula dada.', 'Senha das Observações, se você quiser: 6 números, com lembrete e código de recuperação. Ninguém consegue recuperar a senha por você, por isso leia as orientações antes de ligar.', 'Ajuda por tarefa: em Mais › Ajuda, escolha o que quer fazer e veja o passo a passo. As telas principais ganharam o botão Como fazer?.', 'Vídeos curtos, de menos de um minuto e só com legendas, na página Como usar do site: um para cada parte do Kauê.', 'Termos de uso na versão 5: incluem as Observações e a senha. Nada sai do seu aparelho.']],
  ['1.11.0', '01/12/2026', ['Apoio visual: um banco com 168 figuras desenhadas para o Kauê. Escreva [PICTOGRAMA: palavra] no texto da prova ou da aula e a figura sai com a palavra embaixo.', 'Cenas de quadrinho com 10 personagens: uma linha "fala: Davi feliz | texto" ou "pensa: Cléo pensando | texto" vira um balão.', 'Mais › Banco de imagens, para procurar as figuras e copiar a marcação; no formulário, o botão + Figura do banco.', 'Na impressão com figuras, a chave Figuras em preto e branco, para fotocópia. No Word, as figuras e as cenas também saem.', 'Termos de uso na versão 4: incluem as figuras e os personagens do banco de imagens e dizem como podem ser usados. Nada mudou no uso dos dados.']],
  ['1.10.3', '01/12/2026', ['O PDF das notas sai com cada período numa página, e o resumo do ano na última.', 'No iPhone, o Início avisa quando o Kauê está aberto no Safari sem estar instalado na Tela de Início.', 'Esta página de novidades, em Mais.', 'Na Ajuda, as cinco opções de arredondamento e o caminho do Word nos atalhos do Início.']],
  ['1.10.2', '30/11/2026', ['Termos de uso na versão 3: dizem onde ficam o site e o formulário de opinião e explicam que o Kauê monta as provas e as aulas, mas não cria o conteúdo. Nada mudou no uso dos dados.']],
  ['1.10.1', '29/11/2026', ['No celular, a tela Dias sem aula cabe na largura, mesmo com duas escolas.']],
  ['1.10.0', '29/11/2026', ['Agenda: os horários da semana, o planejamento de cada turma, os dias sem aula e o resumo pronto para o diário.', 'Modelo de agenda para o Excel, o LibreOffice e o Google Planilhas.']],
  ['1.9.0', '29/11/2026', ['Abrir do Word: modelos de prova e de aula para o Word, o LibreOffice e o Google Docs.', 'Com isso, o Kauê passa a funcionar 100% sem internet. A IA é opcional.']],
  ['1.8.0', '29/11/2026', ['Formulários para montar a prova e a aula sem IA.', 'O resumo para o diário nas aulas.']],
  ['1.7.0', '29/11/2026', ['Marca nova, o Início com o Comece aqui e os atalhos, e Corrigir provas numa tela só.', 'Cópias de segurança mais simples e o nome do aparelho.']],
  ['Até 1.6', '', ['Provas com versões e código, correção pelo celular, turmas, notas e aulas com roteiro, apostila e slides.']],
];
function versaoNova() {
  try {
    const vista = localStorage.getItem('kaue-versao-vista');
    if (!vista) { localStorage.setItem('kaue-versao-vista', VERSAO_APP); return false; }
    return vista !== VERSAO_APP;
  } catch (e) { return false; }
}
function telaNovidades() {
  try { localStorage.setItem('kaue-versao-vista', VERSAO_APP); } catch (e) { /* sem armazenamento */ }
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Novidades</h1>
      <p class="meta">O que mudou em cada versão. Você está na versão ${VERSAO_APP}.</p></div></section>
    ${NOVIDADES.map(([v, data, itens]) => `<div class="cartao novidade"><h2>Versão ${esc(v)}${data ? ` <small class="meta">${esc(data)}</small>` : ''}</h2>
      <ul>${itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
    <p class="ajuda">O Kauê se atualiza sozinho quando abre com internet. Quando aparecer o aviso de versão nova, feche e abra o app.</p>`;
}

// ---------- mais: escolas, cópias, ajuda, opinião, termos, este aparelho ----------
async function telaMais() {
  const eu = await aparelho();
  const item = (href, titulo, texto, fora) => `<a class="cartao item-mais" href="${href}"${fora ? ' target="_blank" rel="noopener"' : ''}><h3>${titulo}</h3><p class="meta">${texto}</p></a>`;
  tela().innerHTML = `<section class="cabeca"><h1>Mais</h1></section>
    <div class="lista lista-mais">
      ${item('#/observacoes', 'Observações', 'Anotações sobre os alunos e a turma, para o conselho de classe. Senha opcional.')}
      ${item('#/escolas', 'Escolas', 'O nome, o logo e o cabeçalho de cada escola, para as provas.')}
      ${item('#/backup', 'Cópias de segurança', 'Guarde uma cópia de tudo, abra uma cópia ou leve os dados para outro aparelho.')}
      ${item('#/instrucoes', 'Ajuda', 'O passo a passo de cada tarefa e o tutorial completo, com fotos. Abre mesmo sem internet.')}
      ${item('#/baixar', 'Modelos e Assistentes', 'Os modelos para o Word e os Assistentes para a IA. Baixam mesmo sem internet.')}
      ${item('#/banco', 'Banco de imagens', 'As figuras e os personagens do Apoio visual, para provas e aulas adaptadas.')}
      ${item('#/novidades', 'Novidades', 'O que mudou em cada versão do Kauê.')}
      ${item('#/opiniao', 'Dar opinião', 'Conte o que ajudou, o que travou e o que faltou.')}
      ${item('../termos.html', 'Termos de uso e privacidade', 'O que o Kauê faz com os seus dados (nada sai do aparelho) e as regras de uso.', true)}
    </div>
    <div id="aparelho">${cartaoNomeAparelho(eu.nome)}</div>
    <div class="cartao"><h2>Sobre o Kauê</h2>
      <p class="meta">Versão ${VERSAO_APP} · gratuito e em fase de testes · criado por Gustavo Valentino.</p>
      <p class="meta">Depois da primeira abertura, use 100% sem internet: monta (no formulário ou pelo Word), imprime, corrige e lança notas. A IA é opcional; só a conversa com ela precisa de conexão.</p>
      <p class="aviso-apoio">${esc(AVISO_APOIO)}</p></div>`;
  ligarNomeAparelho(() => telaMais());
}

// ---------- nome deste aparelho ----------
function cartaoNomeAparelho(atual = '') {
  return `<div class="cartao nome-aparelho"><h2>${atual ? 'Este aparelho' : 'Dê um nome a este aparelho'}</h2>
    <p>Cada prova, nota e cópia vai mostrar em qual aparelho e a que horas foi feito. Assim, quando você usar o computador e o celular, sabe de onde veio cada coisa.</p>
    <div class="linha-codigo"><input id="nomeAparelho" class="campo-form" maxlength="40" value="${esc(atual)}" placeholder="Ex.: PC do Gustavo, Telefone 1, PC da escola" aria-label="Nome deste aparelho">
      <button class="botao principal" id="salvarAparelho">Salvar</button></div>
    <p class="sugestoes">${SUGESTOES_DE_NOME.map(n => `<button class="botao pequeno sutil" data-sugestao="${esc(n)}">${esc(n)}</button>`).join('')}</p>
    <p class="ajuda">O nome fica só neste aparelho. Use um nome diferente em cada um.</p></div>`;
}
function ligarNomeAparelho(depois) {
  const campo = $('#nomeAparelho'); if (!campo) return;
  $$('[data-sugestao]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.sugestao; campo.focus(); }));
  const salvar = async () => {
    if (!campo.value.trim()) { aviso('Escreva um nome para este aparelho.', 'erro'); campo.focus(); return; }
    const a = await nomearAparelho(campo.value);
    aviso(`Este aparelho agora se chama "${a.nome}".`);
    depois && depois();
  };
  $('#salvarAparelho').addEventListener('click', salvar);
  campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); salvar(); } });
}

// ---------- colar / editar o texto da prova ----------
async function telaTexto(id) {
  const existente = id ? await db.pegar('provas', id) : null;
  tela().innerHTML = `
    <section class="cabeca"><div>${existente ? '' : '<p class="sobre"><a href="#/nova">‹ Nova prova</a></p>'}<h1>${existente ? 'Editar o texto da prova' : 'Colar uma prova'}</h1></div></section>
    <div class="cartao">
      <label for="texto" class="rotulo">Cole aqui a resposta da IA</label>
      <p class="ajuda">Pode colar a resposta inteira: o Kauê lê só o que está dentro do bloco de código.${existente ? '' : ' Ainda não montou a prova? Baixe o <a href="../downloads/Assistente-Kaue-Prova.pdf">Assistente Kauê – Prova</a>, anexe numa conversa nova no Claude, no ChatGPT ou no Gemini e responda às perguntas.'}</p>
      <textarea id="texto" class="texto-prova" spellcheck="false" placeholder="# PROVA&#10;titulo: Prova de Artes – 3º trimestre&#10;...">${esc(existente ? existente.texto : '')}</textarea>
      <div class="acoes"><button class="botao principal" id="ler">Ler a prova</button>
        ${existente ? `<a class="botao" href="#/prova/${id}">Cancelar</a>` : `<a class="botao" href="#/nova">Cancelar</a>`}</div>
    </div>
    <div id="resultado"></div>`;
  const ta = $('#texto');
  const ler = () => mostrarLeitura(ta, existente);
  $('#ler').addEventListener('click', ler);
  if (existente) ler();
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

// Apoio visual: quantas figuras do banco e cenas a prova (ou a aula) usa, e o que ficou de fora do banco
export function resumoFiguras(texto) {
  const f = conferirFiguras(texto);
  const itens = [];
  if (f.figuras.length || f.cenas) itens.push(`<li>Apoio visual: ${[f.figuras.length && `${f.figuras.length} ${f.figuras.length > 1 ? 'figuras' : 'figura'} do banco`, f.cenas && `${f.cenas} ${f.cenas > 1 ? 'cenas' : 'cena'} de quadrinho`].filter(Boolean).join(' e ')}</li>`);
  if (f.fora.length) itens.push(`<li class="alerta">Fora do banco de imagens (sai um quadro para colar a figura): ${f.fora.map(esc).join(', ')}. Veja as palavras em Mais › Banco de imagens.</li>`);
  if (f.semPersonagem.length) itens.push(`<li class="alerta">Personagem que não é da turma do Kauê (o balão sai sem desenho): ${f.semPersonagem.map(esc).join(', ')}.</li>`);
  return itens.join('');
}

function mostrarLeitura(ta, existente) {
  const res = lerFormatoKaue(ta.value);
  const r = res.resumo || {};
  const p = res.prova;
  const PLURAL = { multipla: ['múltipla escolha', 'múltipla escolha'], vf: ['verdadeiro ou falso', 'verdadeiro ou falso'], associe: ['associar colunas', 'associar colunas'],
    complete: ['completar lacunas', 'completar lacunas'], discursiva: ['discursiva', 'discursivas'] };
  const tipos = Object.entries(r.porTipo || {}).map(([t, n]) => `${n} ${PLURAL[t] ? PLURAL[t][n > 1 ? 1 : 0] : t}`).join(', ');
  const itemMsg = (e, cls) => `<li class="${cls}"><button class="linha" data-linha="${e.linha}">linha ${e.linha}</button> ${esc(e.msg)}</li>`;
  const ok = !res.erros.length && res.questoes.length;
  const somaOk = p.valor_total == null || Math.abs(r.somaValores - p.valor_total) < 0.011;
  $('#resultado').innerHTML = `
    <div class="cartao ${ok ? 'tudo-certo' : 'com-erros'}">
      <h2>${ok ? (res.avisos.length ? 'Prova lida, com avisos' : 'Prova lida sem erros') : 'A prova tem erros para corrigir'}</h2>
      ${res.questoes.length ? `<p><b>${esc(p.titulo || 'Sem título')}</b>${p.disciplina ? ' · ' + esc(p.disciplina) : ''}${p.serie ? ' · ' + esc(p.turma || p.serie) : ''}</p>
      <ul class="resumo">
        <li>${r.questoes} questões: ${tipos}</li>
        ${r.blocos ? `<li>${r.blocos} bloco${r.blocos > 1 ? 's' : ''} com texto-base</li>` : ''}
        <li class="${somaOk ? '' : 'alerta'}">Soma dos valores: ${num(r.somaValores)}${p.valor_total != null ? ` de ${num(p.valor_total)}` : ''}</li>
        ${r.imagens && r.imagens.length ? `<li>${r.imagens.length} ${r.imagens.length > 1 ? 'imagens' : 'imagem'} para anexar depois</li>` : ''}
        ${resumoFiguras(ta.value)}
        ${provaPedeAdaptada(res) ? `<li>Versão adaptada: ${r.naAdaptada} questões</li>` : ''}
        ${r.paraRevisar && r.paraRevisar.length ? `<li class="alerta">Para revisar: questão ${r.paraRevisar.join(', ')}</li>` : ''}
      </ul>` : ''}
      ${res.erros.length ? `<h3>Erros (${res.erros.length})</h3><ul class="msgs">${res.erros.map(e => itemMsg(e, 'erro')).join('')}</ul>` : ''}
      ${res.avisos.length ? `<h3>Avisos (${res.avisos.length})</h3><ul class="msgs">${res.avisos.map(e => itemMsg(e, 'avisoi')).join('')}</ul>` : ''}
      ${!ok ? '<p class="ajuda">Corrija no texto acima (toque em "linha" para ir até o ponto) e leia de novo. Se preferir, peça à IA para corrigir e cole a resposta nova.</p>' : ''}
      ${ok ? `<div class="acoes"><button class="botao principal" id="salvar">${existente ? 'Salvar as alterações' : 'Continuar'}</button></div>` : ''}
      ${ok && existente && existente.impressaEm ? '<p class="ajuda alerta">Esta prova já foi impressa. Se você mudar as questões, as versões impressas deixam de bater com o gabarito novo.</p>' : ''}
    </div>
    ${ok ? `<div class="cartao"><h2>Prévia das questões</h2><div class="previa">${previaQuestoes(res)}</div></div>` : ''}`;
  $$('#resultado .linha').forEach(b => b.addEventListener('click', () => irParaLinha(ta, Number(b.dataset.linha))));
  const salvar = $('#salvar');
  if (salvar) salvar.addEventListener('click', async () => {
    salvar.disabled = true;
    const id = await salvarProva(ta.value, res, existente);
    location.hash = `#/prova/${id}`;
  });
}

// na prévia, as figuras do banco aparecem também nas alternativas e itens
const comFiguras = t => esc(t).replace(/\[PICTOGRAMA:\s*([^\]]+)\]/gi, (_, w) => pictogramaHTML(w));
function previaQuestoes(res) {
  return res.questoes.map((q, k) => {
    let extra = '';
    if (q.tipo === 'multipla') extra = `<ol class="mini">${q.alternativas.map(a => `<li class="${a.certa ? 'certa' : ''}">${a.letra}) ${comFiguras(a.texto)}</li>`).join('')}</ol>`;
    if (q.tipo === 'vf') extra = `<ol class="mini">${q.itensVF.map(v => `<li><b>${v.resposta}</b> ${comFiguras(v.texto)}</li>`).join('')}</ol>`;
    if (q.tipo === 'associe') extra = `<ol class="mini">${q.colunaB.map(b => `<li><b>(${b.resposta})</b> ${comFiguras(b.texto)}</li>`).join('')}</ol>`;
    if (q.tipo === 'discursiva') extra = `<p class="mini"><b>Resposta esperada:</b> ${esc(q.resposta)}</p>`;
    return `<div class="pq"><span class="pq-n">${k + 1}</span><div><span class="etq">${NOMES_TIPO[q.tipo] || ''}${q.valor != null ? ' · ' + num(q.valor) + ' pt' : ''}${q.revisar ? ' · <b class="alerta">revisar</b>' : ''}</span>
      ${textoHTML(q.enunciado, { lacunas: false })}${extra}</div></div>`;
  }).join('');
}

// ---------- uma prova: escola, imagens, versões, impressão ----------
async function telaProva(id) {
  liberarUrls();
  const dados = await carregarProva(id);
  if (!dados) { location.hash = '#/provas'; return; }
  const { prova, res } = dados;
  const escolas = await db.todos('escolas');
  const imgs = imagensCitadas(res);
  const arquivos = await mapaDeArquivos(prova, dados.escola);
  const montadas = montarTudo(prova, res);
  const c = prova.config;
  const mudou = prova.impressao && prova.impressao.assinatura !== assinatura(prova);
  const temMultipla = res.questoes.some(q => q.tipo === 'multipla');

  const linhaImg = i => {
    const a = arquivos.get(i.chave);
    return `<li class="img-item">${a ? `<img src="${urlDe(a.blob)}" alt="">` : `<div class="img-falta">${i.inserir ? 'inserir' : 'falta'}</div>`}
      <div><b>${esc(i.inserir ? (i.legenda || 'Imagem a inserir') : i.arquivo)}</b><br><span class="meta">${esc(i.inserir ? 'sem arquivo no material' : i.legenda || '')} · ${esc(i.onde.join(', '))}</span></div>
      <label class="botao pequeno">${a ? 'Trocar' : 'Anexar'}<input type="file" accept="image/*" data-chave="${esc(i.chave)}" hidden></label>
      ${a ? `<button class="botao pequeno sutil" data-tirar="${esc(i.chave)}">Tirar</button>` : ''}</li>`;
  };
  const opcao = (nome, rotulo, marcado, ajuda = '') => `<label class="chave"><input type="checkbox" data-cfg="${nome}" ${marcado ? 'checked' : ''}><span>${rotulo}${ajuda ? `<small>${ajuda}</small>` : ''}</span></label>`;
  const versoesLinhas = montadas.map(m => {
    const resumo = m.questoes.filter(q => q.tipo === 'multipla').map(q => q.gabarito).join('').toUpperCase();
    const qual = m.adaptada ? 'adaptada' : m.letra;
    return `<tr><td><b>${m.adaptada ? 'Adaptada' : m.letra}</b></td><td class="codigo">${m.codigo}</td><td class="gab-mini">${resumo || '—'}</td>
      <td class="acoes-linha"><a class="botao pequeno" href="#/imprimir/${prova.id}/${qual}">PDF</a> <button class="botao pequeno" data-word="${qual}">Word</button></td></tr>`;
  }).join('');

  tela().innerHTML = `
    <section class="cabeca"><div><p class="sobre">Prova nº ${String(prova.numero).padStart(3, '0')}</p><h1>${esc(prova.titulo || 'Prova')}</h1>
      <p class="meta">${[res.prova.disciplina, res.prova.turma || res.prova.serie, res.prova.periodo].filter(Boolean).map(esc).join(' · ')} · ${res.questoes.length} questões · ${num(res.resumo.somaValores)} pontos</p>
      <p class="meta pequeno carimbo">${prova.criada || prova.criadaEm ? `Criada em ${esc(descreverCarimbo(prova.criada || prova.criadaEm))}` : ''}${prova.alterada && (!prova.criada || prova.alterada.em !== prova.criada.em) ? ` · Alterada em ${esc(descreverCarimbo(prova.alterada))}` : ''}${prova.impressao && prova.impressao.aparelho ? ` · Impressa em ${esc(descreverCarimbo(prova.impressao.aparelho))}` : ''}</p></div>
      <a class="botao principal" href="#/prova/${prova.id}/corrigir">Corrigir</a></section>
    ${res.erros.length ? `<div class="cartao com-erros"><b>O texto desta prova tem erros.</b> <a href="#/prova/${id}/texto">Corrigir</a></div>` : ''}
    ${mudou ? `<div class="cartao lembrete"><b>A prova mudou depois da impressão de ${dataCurta(prova.impressao.em)}.</b> As folhas já impressas não batem com as versões de agora. Imprima de novo.</div>` : ''}

    <div class="grade-cartoes">
    <div class="cartao"><h2>1. Escola e cabeçalho</h2>
      <select id="escola" class="campo-form"><option value="">Sem escola (cabeçalho simples)</option>${escolas.map(e => `<option value="${e.id}" ${e.id === prova.escolaId ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}</select>
      <p class="ajuda"><a href="#/escola/nova?voltar=${prova.id}">Cadastrar uma escola</a>${prova.escolaId ? ` · <a href="#/escola/${prova.escolaId}?voltar=${prova.id}">Editar o cabeçalho</a>` : ''}</p></div>

    <div class="cartao"><h2>2. Imagens</h2>
      ${imgs.length ? `<ul class="imgs">${imgs.map(linhaImg).join('')}</ul><p class="ajuda">Imagem que faltar sai como um quadro com a descrição, para você colar depois.</p>` : '<p class="ajuda">Esta prova não usa imagens.</p>'}</div>
    </div>

    <div class="cartao"><h2>3. Versões</h2>
      <div class="linha-form"><span class="rotulo">Quantas versões</span><div class="segmentos" id="quantas">${[1, 2, 3, 4].map(n => `<button data-n="${n}" class="${c.versoes === n ? 'ativo' : ''}">${n === 1 ? 'Só A' : 'A–' + LETRAS_VERSAO[n - 1]}</button>`).join('')}</div></div>
      ${opcao('embaralharAlternativas', 'Embaralhar as alternativas', c.embaralharAlternativas, 'A versão A fica como foi escrita; B, C e D mudam a ordem.')}
      ${opcao('embaralharQuestoes', 'Embaralhar a ordem das questões', c.embaralharQuestoes, 'Só dentro de cada bloco; o texto-base continua antes das suas questões.')}
      ${opcao('adaptada', 'Versão adaptada', c.adaptada, 'Uma coluna, letra maior e menos alternativas.')}
      ${c.adaptada && temMultipla ? `<div class="linha-form recuo"><span class="rotulo">Alternativas na adaptada</span><div class="segmentos" id="altAdapt">${[2, 3].map(n => `<button data-n="${n}" class="${c.adaptadaAlternativas === n ? 'ativo' : ''}">${n}</button>`).join('')}</div></div>
        <p class="ajuda recuo">Vale para as questões sem regra própria. Quando a prova diz "manter a, e", a regra da prova vale.</p>` : ''}
    </div>

    <div class="cartao"><h2>4. Aparência</h2>
      <div class="linha-form"><span class="rotulo">Colunas</span><div class="segmentos" id="colunas">${[1, 2].map(n => `<button data-n="${n}" class="${c.colunas === n ? 'ativo' : ''}">${n}</button>`).join('')}</div></div>
      <div class="linha-form"><span class="rotulo">Fonte</span><select id="fonte" class="campo-form curto">${Object.entries(FONTES_PROVA).map(([k, f]) => `<option value="${k}" ${c.fonte === k ? 'selected' : ''}>${f.nome}</option>`).join('')}</select></div>
      <div class="linha-form"><span class="rotulo">Tamanho da letra</span><div class="segmentos" id="tamanho">${[10, 10.5, 11, 12].map(n => `<button data-n="${n}" class="${c.tamanho === n ? 'ativo' : ''}">${num(n)}</button>`).join('')}</div></div>
      ${opcao('mostrarValor', 'Mostrar o valor de cada questão', c.mostrarValor)}
      ${temMultipla ? opcao('grade', 'Gabarito para o aluno marcar (grade com bolinhas)', c.grade) : ''}
    </div>

    <div class="cartao destaque"><h2>5. Imprimir</h2>
      <table class="tabela-versoes"><thead><tr><th>Versão</th><th>Código</th><th>Gabarito</th><th></th></tr></thead><tbody>${versoesLinhas}</tbody></table>
      <div class="acoes">
        <a class="botao principal" href="#/imprimir/${prova.id}/todas">Todas as versões em PDF</a>
        <a class="botao" href="#/imprimir/${prova.id}/gabarito">Gabarito em PDF</a>
        <button class="botao" data-word="gabarito">Gabarito em Word</button>
      </div>
      <p class="ajuda">O código vai impresso em cada folha. Na correção, você digita o código e o Kauê sabe qual gabarito usar.</p>
    </div>

    <div class="cartao destaque-corrigir"><h2>6. Corrigir</h2>
      <p>Depois de aplicar a prova: escolha a turma, digite o código de cada folha e marque as respostas. O Kauê só aceita os códigos desta prova (${montadas.map(m => m.codigo).join(', ')}).</p>
      <div class="acoes"><a class="botao principal" href="#/prova/${prova.id}/corrigir">Corrigir esta prova</a></div>
    </div>

    <div class="cartao"><h2>Mais</h2><div class="acoes">
      <a class="botao" href="#/prova/${prova.id}/formulario">Editar no formulário</a>
      <a class="botao" href="#/prova/${prova.id}/texto">Editar o texto</a>
      <button class="botao" id="exportar">Enviar para outro aparelho</button>
      <button class="botao" id="duplicar">Duplicar</button>
      <button class="botao perigo" id="excluir">Excluir</button></div>
      <p class="ajuda">"Enviar para outro aparelho" baixa um arquivo com esta prova, a escola e as imagens. No outro aparelho, abra o Kauê em Mais › Cópias de segurança › Abrir uma cópia.</p></div>`;

  // escola
  $('#escola').addEventListener('change', async e => { prova.escolaId = e.target.value || null; await salvarCfg(prova); telaProva(id); });
  // imagens
  $$('input[type=file][data-chave]').forEach(inp => inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    const blob = await prepararImagem(f);
    const { largura, altura } = await medirImagem(blob);
    await db.guardar('arquivos', { id: `${prova.id}::${inp.dataset.chave}`, dono: prova.id, chave: inp.dataset.chave, nome: f.name, tipo: blob.type || f.type, blob, largura, altura });
    await salvarCfg(prova); aviso('Imagem anexada.'); telaProva(id);
  }));
  $$('[data-tirar]').forEach(b => b.addEventListener('click', async () => { await db.apagar('arquivos', `${prova.id}::${b.dataset.tirar}`); await salvarCfg(prova); telaProva(id); }));
  // configurações
  $$('[data-cfg]').forEach(inp => inp.addEventListener('change', async () => { prova.config[inp.dataset.cfg] = inp.checked; await salvarCfg(prova); telaProva(id); }));
  const segmento = (sel, chave) => { const el = $(sel); if (el) el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; prova.config[chave] = Number(b.dataset.n); await salvarCfg(prova); telaProva(id); }); };
  segmento('#quantas', 'versoes'); segmento('#altAdapt', 'adaptadaAlternativas'); segmento('#colunas', 'colunas'); segmento('#tamanho', 'tamanho');
  $('#fonte').addEventListener('change', async e => { prova.config.fonte = e.target.value; await salvarCfg(prova); });
  // Word
  $$('[data-word]').forEach(b => b.addEventListener('click', () => exportarWord(prova.id, b.dataset.word, b)));
  // mais
  $('#exportar').addEventListener('click', async () => {
    await garantirNomeAparelho();
    const dadosBk = await backupDaProva(prova.id);
    baixar(`kaue-prova-${String(prova.numero).padStart(3, '0')}-${nomeArquivo(prova.titulo)}-${await sufixoArquivo()}.json`, new Blob([JSON.stringify(dadosBk)], { type: 'application/json' }));
  });
  $('#duplicar').addEventListener('click', async () => {
    const cb = await carimbo();
    const nova = { ...prova, id: uid(), numero: await proximoNumero(), criadaEm: cb.em, criada: cb, atualizadaEm: cb.em, alterada: cb,
      titulo: prova.titulo + ' (cópia)', impressao: null, impressaEm: null };
    nova.texto = prova.texto;
    await db.guardar('provas', nova);
    for (const a of await db.arquivosDe(prova.id)) await db.guardar('arquivos', { ...a, id: `${nova.id}::${a.chave}`, dono: nova.id });
    aviso('Prova duplicada, com número novo.'); location.hash = `#/prova/${nova.id}`;
  });
  $('#excluir').addEventListener('click', async () => {
    if (!confirm(`Excluir a prova nº ${prova.numero} (${prova.titulo})? As imagens dela também saem deste aparelho. Não dá para desfazer.`)) return;
    await db.apagarArquivosDe(prova.id); await db.apagar('provas', prova.id); await db.apagar('config', `rascunho:prova:${prova.id}`);
    aviso('Prova excluída.'); location.hash = '#/provas';
  });
  botaoComoFazer(location.hash);
}

async function salvarCfg(prova) {
  const cb = await carimbo();
  prova.atualizadaEm = cb.em; prova.alterada = cb;
  await db.guardar('provas', prova);
}

// marca a impressão: guarda os gabaritos como foram impressos (a correção vai usar esta cópia)
async function registrarImpressao(prova, montadas) {
  const atual = await db.pegar('provas', prova.id);
  atual.impressaEm = atual.impressaEm || new Date().toISOString();
  atual.impressao = { em: new Date().toISOString(), aparelho: await carimbo(), assinatura: assinatura({ ...atual, config: prova.config }),
    versoes: montadas.map(m => ({ versao: m.versao, letra: m.letra, codigo: m.codigo, total: m.total, adaptada: m.adaptada, gabarito: m.gabarito })) };
  await db.guardar('provas', atual);
}

// ---------- visualizar e imprimir ----------
async function telaImprimir(id, qual) {
  const dados = await carregarProva(id);
  if (!dados) { location.hash = '#/provas'; return; }
  const { prova, res, escola } = dados;
  const montadas = montarTudo(prova, res);
  const arquivos = await mapaDeArquivos(prova, escola);
  const urls = new Map([...arquivos].map(([k, a]) => [k, urlDe(a.blob)]));
  const opcoes = prova.config;
  const info = { professor: await professorPadrao(escola) };
  let escolhidas = montadas, html = '';
  if (qual === 'gabarito') html = gabaritoHTML({ prova: res.prova, montadas });
  else if (qual !== 'todas') escolhidas = montadas.filter(m => (qual === 'adaptada' ? m.adaptada : m.letra === qual && !m.adaptada));
  const rotulo = qual === 'gabarito' ? 'Gabarito' : qual === 'todas' ? 'Todas as versões' : qual === 'adaptada' ? 'Versão adaptada' : `Versão ${qual}`;
  document.getElementById('css-paginas').textContent = cssPaginas(montadas, res.prova, { gerado: await textoGerado() });
  document.body.classList.add('modo-impressao');
  const fonte = (FONTES_PROVA[opcoes.fonte] || FONTES_PROVA.atkinson).css;
  tela().innerHTML = `
    <div class="barra-impressao nao-imprimir">
      <a class="botao" href="#/prova/${id}">‹ Voltar</a>
      <div class="barra-titulo"><b>${esc(res.prova.titulo || 'Prova')}</b> · ${rotulo}</div>
      <button class="botao principal" id="imprimir" ${qual === 'gabarito' ? '' : 'disabled'}>Imprimir ou salvar PDF</button>
    </div>
    <p class="dica-impressao nao-imprimir" id="encaixe">${qual === 'gabarito' ? 'Na janela de impressão, escolha <b>Salvar como PDF</b> ou a sua impressora.' : 'Encaixando as questões nas folhas…'}</p>
    <p class="dica-impressao nao-imprimir apoio-impressao">${esc(AVISO_IMPRIMIR)}</p>
    ${CHAVE_FIGURAS_PB}
    <div class="folhas" id="folhas" style="--fonte-prova:${fonte};--tam:${opcoes.tamanho || 10}pt">${html}</div>`;
  if (qual !== 'gabarito') {
    const versoes = escolhidas.map(m => partesDaProva({ prova: res.prova, montada: m, escola, urls, opcoes, info }));
    const resumo = await diagramar($('#folhas'), versoes, { tamanho: opcoes.tamanho || 10 });
    if (!$('#encaixe')) return;   // saiu da tela enquanto encaixava
    const aviso = avisoDoEncaixe(resumo);
    $('#encaixe').innerHTML = `<b>${esc(textoDoEncaixe(resumo))}.</b> As folhas já vêm no tamanho certo: na janela de impressão, deixe a escala em <b>100%</b> (ou Padrão) e escolha <b>Salvar como PDF</b> ou a sua impressora.`
      + (aviso ? `<span class="aviso-encaixe">${esc(aviso)}</span>` : '');
    $('#imprimir').disabled = false;
  }
  ligarChaveFigurasPB();
  document.title = `${res.prova.titulo || 'Prova'} – ${rotulo}`;
  $('#imprimir').addEventListener('click', async () => {
    if (qual !== 'gabarito') await registrarImpressao(prova, montadas);
    window.print();
  });
  window.addEventListener('hashchange', () => { document.title = 'Kauê'; }, { once: true });
}

async function exportarWord(id, qual, botao) {
  const textoAntes = botao ? botao.textContent : '';
  if (botao) { botao.disabled = true; botao.textContent = 'Gerando…'; }
  try {
    const { provaDocx, gabaritoDocx } = await import('./word.js');
    const { prova, res, escola } = await carregarProva(id);
    const montadas = montarTudo(prova, res);
    const base = `${String(prova.numero).padStart(3, '0')}-${nomeArquivo(res.prova.titulo)}`;
    if (qual === 'gabarito') {
      baixar(`gabarito-${base}.docx`, await gabaritoDocx({ prova: res.prova, montadas, gerado: await textoGerado() }));
    } else {
      const m = montadas.find(x => (qual === 'adaptada' ? x.adaptada : x.letra === qual && !x.adaptada));
      const arquivos = await mapaDeArquivos(prova, escola);
      const blob = await provaDocx({ prova: res.prova, montada: m, escola, arquivos, opcoes: prova.config, info: { professor: await professorPadrao(escola) } });
      baixar(`prova-${base}-${qual === 'adaptada' ? 'adaptada' : 'versao-' + qual}.docx`, blob);
      await registrarImpressao(prova, montadas);
    }
  } catch (e) { console.error(e); aviso('Não consegui gerar o Word: ' + e.message, 'erro'); }
  finally { if (botao) { botao.disabled = false; botao.textContent = textoAntes; } }
}

// "Gerado em 25/11/2026 às 08:12 · PC do Gustavo"
async function textoGerado() {
  const a = await aparelho();
  return `Gerado em ${dataHora(new Date().toISOString())}${a.nome ? ' · ' + a.nome : ''}`;
}

// ---------- escolas ----------
async function telaEscolas() {
  const escolas = await db.todos('escolas');
  const modos = { campos: 'Campos', imagem: 'Imagem da escola', branco: 'Em branco' };
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Escolas</h1></div><a class="botao principal" href="#/escola/nova">+ Nova escola</a></section>
    ${escolas.length ? `<div class="lista">${escolas.map(e => `<a class="cartao prova-item" href="#/escola/${e.id}"><div><h3>${esc(e.nome)}</h3><p class="meta">Cabeçalho: ${modos[e.modo] || 'Campos'}${e.alterada ? ` · alterada em ${esc(descreverCarimbo(e.alterada))}` : ''}</p></div></a>`).join('')}</div>`
      : '<div class="cartao vazio"><h2>Nenhuma escola</h2><p>Cada escola guarda o seu cabeçalho: o nome e a logo, uma imagem pronta ou um espaço em branco.</p></div>'}`;
}

const escolaPadrao = () => ({ id: uid(), nome: '', modo: 'campos', professor: '', alturaBranco: 35, camposNaImagem: true, camposNoBranco: false,
  areaTitulo: { ativa: false, x: 24, y: 27, w: 59, h: 47 }, campos: { professor: true, serie: true, data: true, nota: true, nome: true, numero: true }, extra: { rotulo: '', valor: '' } });

async function telaEscola(idParam) {
  const voltar = new URLSearchParams(location.hash.split('?')[1] || '').get('voltar');
  const id = idParam.split('?')[0];
  const nova = id === 'nova';
  const escola = nova ? escolaPadrao() : { ...escolaPadrao(), ...(await db.pegar('escolas', id)) };
  if (!nova && !escola.nome) { location.hash = '#/escolas'; return; }
  const arqs = new Map((await db.arquivosDe(escola.id)).map(a => [a.chave, a]));
  const pendentes = new Map(); // imagens escolhidas e ainda não salvas
  const professorCfg = await db.config('professor', '');
  if (nova && !escola.professor) escola.professor = professorCfg;

  const campo = (k, rot) => `<label class="chave inline"><input type="checkbox" data-campo="${k}" ${escola.campos[k] !== false ? 'checked' : ''}><span>${rot}</span></label>`;
  tela().innerHTML = `
    <section class="cabeca"><h1>${nova ? 'Nova escola' : esc(escola.nome)}</h1></section>
    <div class="cartao form">
      <label class="rotulo" for="nome">Nome da escola</label><input id="nome" class="campo-form" value="${esc(escola.nome)}" placeholder="Escola Municipal Exemplo">
      <label class="rotulo" for="prof">Professor(a) no cabeçalho</label><input id="prof" class="campo-form" value="${esc(escola.professor || '')}" placeholder="Seu nome, como deve sair na prova">
      <p class="ajuda">Se a prova trouxer o campo "professor", vale o da prova.</p>
      <span class="rotulo">Tipo de cabeçalho</span>
      <div class="modos">
        ${[['campos', 'Campos', 'Nome e logo da escola, título e quadros para preencher'], ['imagem', 'Imagem da escola', 'A faixa pronta da escola, com o título por cima ou abaixo'], ['branco', 'Em branco', 'Um espaço vazio no topo, para papel timbrado ou carimbo']]
          .map(([v, t, d]) => `<label class="modo"><input type="radio" name="modo" value="${v}" ${escola.modo === v ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}
      </div>
      <div id="op-campos" class="sub-op">
        <label class="rotulo">Logo da escola (opcional)</label>
        <label class="botao pequeno">${arqs.get('escola:logo') ? 'Trocar a logo' : 'Escolher a logo'}<input type="file" accept="image/*" data-img="escola:logo" hidden></label>
        ${arqs.get('escola:logo') ? '<button class="botao pequeno sutil" data-tirar="escola:logo">Tirar</button>' : ''}
      </div>
      <div id="op-imagem" class="sub-op">
        <label class="rotulo">Imagem do cabeçalho</label>
        <p class="ajuda">A faixa da escola, de preferência larga (como 1800 × 280 pixels).</p>
        <label class="botao pequeno">${arqs.get('escola:cabecalho') ? 'Trocar a imagem' : 'Escolher a imagem'}<input type="file" accept="image/*" data-img="escola:cabecalho" hidden></label>
        <label class="chave"><input type="checkbox" id="tituloSobre" ${escola.areaTitulo.ativa ? 'checked' : ''}><span>Escrever o título dentro da imagem<small>Ajuste a área abaixo para cair no espaço livre da faixa.</small></span></label>
        <div id="area" class="area-titulo">${['x:Da esquerda', 'y:Do topo', 'w:Largura', 'h:Altura'].map(s => { const [k, r] = s.split(':');
          return `<label>${r} <input type="range" min="0" max="100" value="${escola.areaTitulo[k]}" data-area="${k}"><output>${escola.areaTitulo[k]}%</output></label>`; }).join('')}</div>
        <label class="chave"><input type="checkbox" id="camposNaImagem" ${escola.camposNaImagem !== false ? 'checked' : ''}><span>Mostrar os campos abaixo da imagem</span></label>
      </div>
      <div id="op-branco" class="sub-op">
        <label class="rotulo" for="alturaBranco">Altura do espaço em branco (mm)</label><input id="alturaBranco" type="number" min="10" max="80" class="campo-form curto" value="${escola.alturaBranco}">
        <label class="chave"><input type="checkbox" id="camposNoBranco" ${escola.camposNoBranco ? 'checked' : ''}><span>Mostrar os campos abaixo do espaço</span></label>
      </div>
      <span class="rotulo">Campos do cabeçalho</span>
      <div class="campos-lista">${campo('professor', 'Professor(a)')}${campo('serie', 'Turma')}${campo('data', 'Data')}${campo('nota', 'Nota')}${campo('nome', 'Nome do aluno')}${campo('numero', 'Nº')}</div>
      <div class="extra"><label>Campo a mais <input id="extraRot" class="campo-form" value="${esc(escola.extra.rotulo)}" placeholder="Ex.: Unidade"></label>
        <label>Valor <input id="extraVal" class="campo-form" value="${esc(escola.extra.valor)}" placeholder="Ex.: Centro"></label></div>
      <div class="acoes"><button class="botao principal" id="salvar">Salvar</button>
        <a class="botao" href="${voltar ? '#/prova/' + voltar : '#/escolas'}">Cancelar</a>
        ${nova ? '' : '<button class="botao perigo" id="excluir">Excluir escola</button>'}</div>
    </div>
    <div class="cartao"><h2>Prévia do cabeçalho</h2><div class="previa-cab folhas" id="previaCab"></div></div>`;

  const ler = () => {
    escola.nome = $('#nome').value.trim();
    escola.professor = $('#prof').value.trim();
    escola.modo = ($('input[name=modo]:checked') || {}).value || 'campos';
    escola.areaTitulo.ativa = $('#tituloSobre').checked;
    $$('[data-area]').forEach(r => { escola.areaTitulo[r.dataset.area] = Number(r.value); r.nextElementSibling.textContent = r.value + '%'; });
    escola.camposNaImagem = $('#camposNaImagem').checked;
    escola.alturaBranco = Number($('#alturaBranco').value) || 35;
    escola.camposNoBranco = $('#camposNoBranco').checked;
    $$('[data-campo]').forEach(cb => { escola.campos[cb.dataset.campo] = cb.checked; });
    escola.extra = { rotulo: $('#extraRot').value.trim(), valor: $('#extraVal').value.trim() };
  };
  const atualizar = () => {
    ler();
    ['campos', 'imagem', 'branco'].forEach(m => { $(`#op-${m}`).hidden = escola.modo !== m; });
    $('#area').hidden = !escola.areaTitulo.ativa;
    const urls = new Map();
    for (const k of ['escola:logo', 'escola:cabecalho']) {
      const b = pendentes.get(k) || (arqs.get(k) && arqs.get(k).blob);
      if (b) urls.set(k, urlDe(b));
    }
    const exemplo = { titulo: 'Prova de Artes – 3º trimestre', disciplina: 'Artes', serie: '6º ano', tempo: '50 minutos' };
    const montada = { versao: 1, letra: 'A', codigo: '00118', adaptada: false, itens: [], questoes: [], total: 10 };
    const html = provaHTML({ prova: exemplo, montada, escola, urls, opcoes: { grade: false }, info: { professor: escola.professor } });
    $('#previaCab').innerHTML = html;
  };
  tela().addEventListener('input', atualizar);
  tela().addEventListener('change', atualizar);
  $$('input[data-img]').forEach(inp => inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    pendentes.set(inp.dataset.img, await prepararImagem(f, 2400));
    inp.parentElement.firstChild.textContent = 'Imagem escolhida ✓ ';
    atualizar();
  }));
  $$('[data-tirar]').forEach(b => b.addEventListener('click', () => { pendentes.set(b.dataset.tirar, null); arqs.delete(b.dataset.tirar); b.remove(); atualizar(); }));
  $('#salvar').addEventListener('click', async () => {
    ler();
    if (!escola.nome) { aviso('Escreva o nome da escola.', 'erro'); $('#nome').focus(); return; }
    const cb = await carimbo();
    if (!escola.criada) escola.criada = cb;
    escola.alterada = cb; escola.atualizadaEm = cb.em;
    await db.guardar('escolas', escola);
    for (const [chave, blob] of pendentes) {
      const idArq = `${escola.id}::${chave}`;
      if (!blob) { await db.apagar('arquivos', idArq); continue; }
      const { largura, altura } = await medirImagem(blob);
      await db.guardar('arquivos', { id: idArq, dono: escola.id, chave, nome: chave, tipo: blob.type, blob, largura, altura });
    }
    if (escola.professor && !professorCfg) await db.definirConfig('professor', escola.professor);
    if (voltar) { const p = await db.pegar('provas', voltar); if (p && !p.escolaId) { p.escolaId = escola.id; await salvarCfg(p); } }
    aviso('Escola salva.');
    location.hash = voltar ? `#/prova/${voltar}` : '#/escolas';
  });
  const exc = $('#excluir');
  if (exc) exc.addEventListener('click', async () => {
    if (!confirm(`Excluir a escola ${escola.nome}? As provas continuam, com cabeçalho simples.`)) return;
    await db.apagarArquivosDe(escola.id); await db.apagar('escolas', escola.id);
    for (const p of await db.todos('provas')) if (p.escolaId === escola.id) { p.escolaId = null; await db.guardar('provas', p); }
    location.hash = '#/escolas';
  });
  atualizar();
}

// ---------- cópias de segurança ----------
async function telaBackup() {
  const ultimo = await db.config('ultimoBackup');
  const eu = await aparelho();
  const persistente = navigator.storage && navigator.storage.persisted ? await navigator.storage.persisted() : false;
  let uso = '';
  try { const e = await navigator.storage.estimate(); uso = `${(e.usage / 1048576).toFixed(1).replace('.', ',')} MB usados`; } catch (e) { /* sem suporte */ }
  tela().innerHTML = `
    <section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Cópias de segurança</h1></div><a class="botao" href="#/instrucoes" data-ir="t-aparelhos">Guia completo</a></section>
    <div class="cartao"><h2>Guardar uma cópia de tudo</h2>
      <p>As provas, aulas, turmas, notas, observações, a agenda, as escolas e as imagens ficam só neste aparelho, neste navegador. A cópia é um arquivo com tudo, para guardar no Drive ou levar para outro aparelho.</p>
      <p class="ajuda">A cópia leva as observações sobre os alunos: guarde o arquivo com cuidado e não mande em grupos. Com a senha das Observações ligada, elas vão embaralhadas e só abrem com a sua senha ou o código de recuperação.</p>
      <p class="ajuda">O arquivo termina em <b>.json</b>, um formato que só o Kauê precisa ler. Não abra para editar. O nome dele diz de qual aparelho e de que hora ele é, como <code>kaue-backup-${esc(nomeArquivo(eu.nome || 'meu-celular'))}-2026-11-25-0812.json</code>.</p>
      <p class="meta">${ultimo ? 'Última cópia: ' + dataHora(ultimo) : 'Nenhuma cópia feita ainda.'}${uso ? ' · ' + uso : ''}${persistente ? ' · armazenamento protegido' : ''}</p>
      <div class="acoes"><button class="botao principal" id="baixar">Guardar uma cópia de tudo</button></div></div>
    <div class="cartao"><h2>Abrir uma cópia</h2>
      <p>Abra uma cópia de tudo, ou o arquivo de uma prova, aula, turma ou da agenda que veio de outro aparelho. Antes de mudar qualquer coisa, o Kauê mostra o que vai acontecer.</p>
      <ul class="lista-ajuda">
        <li><b>Nada daqui é apagado.</b> O que está neste aparelho e não está no arquivo continua igual.</li>
        <li><b>Notas:</b> o Kauê junta aluno por aluno. Se a mesma nota foi lançada nos dois aparelhos, fica a mais recente.</li>
        <li><b>Provas, aulas e escolas:</b> fica a versão alterada por último.</li>
        <li><b>Agenda:</b> item por item (horário, tema, dia sem aula, resumo), fica o que foi mudado por último.</li>
        <li><b>Observações:</b> uma por uma, fica a alterada por último. Com a senha ligada, elas chegam trancadas.</li>
      </ul>
      <label class="botao">Abrir uma cópia<input type="file" id="arquivo" accept=".json,application/json" hidden></label>
      <div id="resultadoRest"></div></div>
    <p class="meta">${eu.nome ? `Este aparelho se chama <b>${esc(eu.nome)}</b>. <a href="#/mais">Trocar o nome</a>` : 'Este aparelho ainda não tem nome. O Kauê pede na primeira cópia.'}</p>`;
  $$('[data-ir]').forEach(a => a.addEventListener('click', () => sessionStorage.setItem('kaue-ir', a.dataset.ir)));
  $('#baixar').addEventListener('click', async () => {
    await garantirNomeAparelho();
    const dados = await backupCompleto();
    baixar(`kaue-backup-${await sufixoArquivo()}.json`, new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    await db.definirConfig('ultimoBackup', new Date().toISOString());
    aviso('Cópia baixada. Guarde o arquivo no Drive, no e-mail ou na conversa com você mesmo.');
    telaBackup();
  });
  const lista = linhas => `<ul class="resumo-restaurar">${linhas.map(l => `<li class="${l.tipo}">${esc(l.texto)}</li>`).join('')}</ul>`;
  $('#arquivo').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    const caixa = $('#resultadoRest');
    try {
      const dados = lerBackup(await f.text());
      const previa = await restaurar(dados, { simular: true });
      caixa.innerHTML = `<div class="previa-restaurar"><h3>${esc(f.name)}</h3>${lista(await resumoEmLinhas(previa))}
        <div class="acoes"><button class="botao principal" id="confirmarRest">Restaurar e juntar</button><button class="botao" id="cancelarRest">Cancelar</button></div></div>`;
      $('#cancelarRest').addEventListener('click', () => { caixa.innerHTML = ''; e.target.value = ''; });
      $('#confirmarRest').addEventListener('click', async () => {
        $('#confirmarRest').disabled = true;
        const r = await restaurar(dados, { incluirConfig: dados.tipo === 'completo' });
        await db.pedirArmazenamentoPersistente();
        caixa.innerHTML = `<div class="previa-restaurar feito"><h3>Pronto</h3>${lista((await resumoEmLinhas(r)).filter(l => l.tipo !== 'origem'))}
          <p class="ajuda">Confira as turmas e provas. Se este aparelho vai continuar o trabalho, envie de volta depois.</p></div>`;
        e.target.value = '';
      });
    } catch (err) { caixa.innerHTML = ''; aviso(err.message, 'erro'); }
  });
}

// ---------- ajuda (o mesmo tutorial do portal, guardado no app para funcionar sem internet) ----------
// a Ajuda (Por tarefa e Tutorial completo) e o botão Como fazer? ficam em ajuda.js
function telaInstrucoes() { telaAjuda(); }

// ---------- opinião ----------
async function telaOpiniao() {
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/mais">‹ Mais</a></p><h1>Sua opinião</h1></div></section>
    <p class="intro-opiniao">Conte o que ajudou, o que travou e o que faltou. Comentário, sugestão, crítica ou elogio: tudo ajuda, e você não precisa se identificar.</p>
    <div class="cartao" id="caixa-opiniao"></div>`;
  montarOpiniao($('#caixa-opiniao'), { origem: 'app', versao: VERSAO_APP, termos: '../termos.html#opiniao' });
}

// ---------- aviso de primeiro uso: resumo dos termos, uma vez por aparelho ----------
function termosAceitos() { try { return localStorage.getItem('kaue-termos') === VERSAO_TERMOS; } catch { return false; } }
function avisoTermos() {
  if (termosAceitos() || document.querySelector('.termos-aviso')) return;
  let antes = null; try { antes = localStorage.getItem('kaue-termos'); } catch { /* sem armazenamento */ }
  const fundo = document.createElement('div');
  fundo.className = 'termos-aviso nao-imprimir';
  fundo.innerHTML = `<div class="caixa" role="dialog" aria-modal="true" aria-labelledby="termos-titulo">
    <h2 id="termos-titulo">${antes ? 'Os termos foram atualizados' : 'Antes de começar'}</h2>
    ${antes ? `<p class="o-que-mudou"><b>O que mudou:</b> entraram as Observações, para o conselho de classe, e a senha opcional delas. As observações também ficam só neste aparelho, e ninguém consegue recuperar a senha por você.</p>` : ''}
    <ul>
      <li><b>O Kauê é gratuito e está em fase de testes.</b> Pode ter erros.</li>
      <li><b>É uma ferramenta de apoio.</b> Ele ajuda a montar, imprimir, corrigir e organizar, mas o conteúdo, as notas, os registros e os resultados são de responsabilidade de quem usa. Revise sempre antes de usar.</li>
      <li><b>Suas provas, aulas, turmas, notas e observações ficam só neste aparelho.</b> Nada vai para um servidor do Kauê. Guarde uma cópia de segurança com frequência.</li>
      <li><b>Dados dos alunos:</b> registre o nome, o número e, nas observações, só fatos da vida escolar. Não registre laudos, diagnósticos, saúde nem o motivo da prova adaptada.</li>
    </ul>
    <div class="acoes"><a href="../termos.html" target="_blank" rel="noopener">Ler os termos completos</a><button class="botao principal grande" type="button">Li e concordo</button></div></div>`;
  document.body.appendChild(fundo);
  const botao = fundo.querySelector('button');
  botao.focus();
  botao.addEventListener('click', () => {
    try { localStorage.setItem('kaue-termos', VERSAO_TERMOS); localStorage.setItem('kaue-termos-em', new Date().toISOString()); } catch { /* sem armazenamento: o aviso volta na próxima vez */ }
    fundo.remove();
  });
}

// ---------- início do app ----------
window.addEventListener('hashchange', navegar);
window.addEventListener('DOMContentLoaded', () => {
  navegar();
  avisoTermos();
  enviarPendentes();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { scope: new URL('../', import.meta.url).pathname }).then(reg => {
      reg.addEventListener('updatefound', () => {
        const nova = reg.installing;
        nova && nova.addEventListener('statechange', () => {
          if (nova.state === 'installed' && navigator.serviceWorker.controller) aviso('Há uma versão nova do Kauê. Feche e abra o app para usar.');
        });
      });
    }).catch(() => {});
  }
});
