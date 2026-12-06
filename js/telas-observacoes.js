// Kauê — telas das Observações: anotações por aluno e da turma, ficha do conselho de classe e a senha opcional
import * as db from './db.js';
import { $, $$, esc, uid, num, baixar, nomeArquivo, aviso } from './util.js';
import { alunosEmOrdem } from './notas.js';
import { aparelho, dataHora } from './aparelho.js';
import { problemaDaSenha, problemaDoLembrete, criarProtecao, normalizarCodigo } from './observacoes-cifra.js';
import * as obs from './observacoes.js';

const tela = () => document.getElementById('tela');
const params = () => new URLSearchParams((location.hash.split('?')[1]) || '');
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const dataBR = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '');
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const normNome = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9º]+/g, ' ').trim();

// ---------- textos de orientação (os mesmos no app, no tutorial e no manual) ----------
export const COMO_ESCREVER = `<ul class="obs-regras">
  <li><b>Fatos, com a data:</b> o que aconteceu e o que foi feito. Ex.: "Entregou as atividades 1 e 2; ainda confunde frações equivalentes."</li>
  <li><b>Sem diagnóstico, laudo, remédio ou saúde:</b> isso fica com a família e com a equipe da escola, nos documentos próprios.</li>
  <li><b>Sem rótulos</b> como "preguiçoso" ou "problemático": descreva o que o aluno fez, não quem ele é.</li>
  <li><b>Escreva como se a família fosse ler:</b> pela Lei Geral de Proteção de Dados, ela pode pedir para ver o que a escola registra sobre o filho.</li></ul>`;
const ONDE_FICAM = 'As observações ficam só neste aparelho e na cópia de segurança que você baixar. Elas nunca vão para a IA nem para a internet, e quem fez o Kauê não tem acesso a elas.';

async function turmas() { return (await db.todos('turmas')).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR')); }
async function pegarTurma(id) {
  const t = await db.pegar('turmas', id);
  if (t) t.config = { ...(t.config || {}) };
  return t;
}

// ---------- abrir com a senha (quando estiver fechada) ----------
// devolve true se pode seguir; se não, desenha a tela de abrir e chama depois() quando abrir
async function garantirAberta(depois, voltar = '#/observacoes') {
  const e = await obs.estado();
  if (e.aberta) return true;
  telaAbrir(e, depois, voltar);
  return false;
}

function campoSenha(id, rotulo, extra = '') {
  return `<label class="rotulo" for="${id}">${rotulo}</label>
    <input class="campo-form senha-6" id="${id}" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" ${extra}>`;
}

function telaAbrir(e, depois, voltar) {
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Observações</p><h1>As observações estão fechadas</h1>
      <p class="meta">Digite a sua senha de 6 números para abrir. Elas ficam abertas até você fechar o app ou tocar em "Fechar as observações".</p></div></section>
    <div class="cartao form obs-abrir">
      ${campoSenha('senha', 'Senha')}
      <div class="acoes"><button class="botao principal" id="abrir">Abrir</button><a class="botao" href="${voltar}">Voltar</a></div>
      <p id="msg" class="alerta" role="alert"></p>
      <details id="esqueci"><summary>Esqueci a senha</summary>
        <p>O seu lembrete: <b class="obs-lembrete">${esc(e.lembrete || '(sem lembrete)')}</b></p>
        <p class="ajuda">Ainda não lembrou? Use o <b>código de recuperação</b> que você anotou quando ligou a senha (4 grupos de 4 letras e números).</p>
        <label class="rotulo" for="codigo">Código de recuperação</label>
        <input class="campo-form obs-codigo" id="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX">
        <div class="acoes"><button class="botao" id="usarCodigo">Abrir com o código</button></div>
      </details>
      <details><summary>Perdi a senha e o código</summary>
        <p>Sem a senha e sem o código, <b>ninguém consegue abrir as observações</b>: nem você, nem a escola, nem quem fez o Kauê. Elas ficam embaralhadas no aparelho, e não existe uma cópia aberta guardada em outro lugar.</p>
        <p>A única saída é <b>apagar todas as observações</b> e começar de novo, se quiser com uma senha nova. Provas, notas, aulas e agenda continuam como estão.</p>
        <p class="ajuda">Antes, procure o código com calma: no papel, na foto ou no arquivo onde você guardou. Se você tem uma cópia de segurança de antes de ligar a senha, as observações dela abrem sem senha.</p>
        <label class="rotulo" for="confirmaApagar">Para apagar, escreva APAGAR</label>
        <input class="campo-form curto" id="confirmaApagar" autocomplete="off">
        <div class="acoes"><button class="botao perigo" id="apagarTudo">Apagar todas as observações</button></div>
      </details>
    </div>`;
  const msg = $('#msg');
  const tentar = async (segredo, codigo) => {
    msg.textContent = 'Abrindo…';
    const r = await obs.abrir(segredo, { codigo });
    if (!r.ok) { msg.textContent = codigo ? 'Código errado. Confira as letras e os números.' : 'Senha errada. Tente de novo ou use "Esqueci a senha".'; if (!codigo) { $('#senha').value = ''; $('#senha').focus(); } return; }
    msg.textContent = '';
    if (r.presas) aviso(`${plural(r.presas, 'observação veio', 'observações vieram')} de outro aparelho com outra senha. Para abrir, use "Abrir as do outro aparelho", na turma.`, 'erro');
    if (codigo) { telaNovaSenhaDepoisDoCodigo(depois); return; }
    depois();
  };
  $('#senha').focus();
  $('#abrir').addEventListener('click', () => tentar($('#senha').value, false));
  $('#senha').addEventListener('keydown', ev => { if (ev.key === 'Enter') tentar($('#senha').value, false); });
  $('#senha').addEventListener('input', ev => { ev.target.value = ev.target.value.replace(/\D/g, '').slice(0, 6); if (ev.target.value.length === 6) tentar(ev.target.value, false); });
  $('#usarCodigo').addEventListener('click', () => tentar($('#codigo').value, true));
  $('#apagarTudo').addEventListener('click', async () => {
    if ($('#confirmaApagar').value.trim().toUpperCase() !== 'APAGAR') { aviso('Para apagar, escreva APAGAR no campo acima.', 'erro'); return; }
    if (!confirm('Apagar todas as observações deste aparelho? Não dá para desfazer.')) return;
    await obs.apagarTudoEComecarDeNovo();
    aviso('As observações foram apagadas. A senha foi desligada.');
    location.hash = '#/observacoes';
  });
}

// abriu com o código: a pessoa cria uma senha nova (o código continua valendo)
function telaNovaSenhaDepoisDoCodigo(depois) {
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Observações</p><h1>Crie uma senha nova</h1>
      <p class="meta">O código abriu as observações. Agora escolha uma senha nova e um lembrete. O seu código de recuperação continua o mesmo.</p></div></section>
    <div class="cartao form">${formSenha()}<div class="acoes"><button class="botao principal" id="salvarSenha">Salvar a senha nova</button></div><p id="msg" class="alerta" role="alert"></p></div>`;
  ligarFormSenha();
  $('#salvarSenha').addEventListener('click', async () => {
    const v = lerFormSenha(); if (!v) return;
    await obs.mudarSenha(v.senha, v.lembrete);
    aviso('Senha nova salva.');
    depois();
  });
}

function formSenha() {
  return `${campoSenha('senha1', 'Senha: 6 números')}
    <p class="ajuda">Cada número pode aparecer no máximo duas vezes (112345 vale; 111234 não). Evite datas de aniversário e sequências como 123456.</p>
    ${campoSenha('senha2', 'Repita a senha')}
    <label class="rotulo" for="lembrete">Lembrete</label>
    <input class="campo-form" id="lembrete" maxlength="80" autocomplete="off" placeholder="Ex.: o número da casa da minha avó, ao contrário">
    <p class="ajuda">Uma dica que só você entende. Ela aparece quando você tocar em "Esqueci a senha". Não escreva a senha.</p>`;
}
function ligarFormSenha() { $$('.senha-6').forEach(i => i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); })); }
function lerFormSenha() {
  const s1 = $('#senha1').value, s2 = $('#senha2').value, l = $('#lembrete').value;
  const p = problemaDaSenha(s1) || (s1 !== s2 ? 'As duas senhas não são iguais.' : null) || problemaDoLembrete(l, s1);
  if (p) { $('#msg').textContent = p; return null; }
  $('#msg').textContent = '';
  return { senha: s1, lembrete: l };
}

// ---------- página principal: para que servem, como escrever, a senha e as turmas ----------
export async function telaObservacoes() {
  const e = await obs.estado();
  const lista = await turmas();
  const contagens = await Promise.all(lista.map(t => obs.contar(t.id)));
  const senha = !e.protegida
    ? `<p><b>Senha: desligada.</b> Ela é opcional.</p>
       <p class="meta">Se outras pessoas usam este aparelho, ou se você leva a cópia de segurança para outro lugar, ligue a senha. Com ela, as observações ficam embaralhadas e só abrem com a sua senha de 6 números ou com o código de recuperação.</p>
       <div class="acoes"><a class="botao principal" href="#/observacoes/senha">Proteger com senha</a></div>`
    : e.aberta
      ? `<p><b>Senha: ligada.</b> As observações estão abertas agora.</p>
       <p class="meta">Elas ficam abertas até você fechar o app ou tocar em "Fechar as observações".</p>
       <div class="acoes"><button class="botao principal" id="fechar">Fechar as observações</button><button class="botao" id="trocar">Trocar a senha</button>
         <button class="botao" id="novoCodigo">Gerar um código novo</button><button class="botao sutil" id="desligar">Desligar a senha</button></div>`
      : `<p><b>Senha: ligada.</b> As observações estão fechadas.</p><div class="acoes"><a class="botao principal" href="#/observacoes/abrir">Abrir com a senha</a></div>`;
  tela().innerHTML = `<section class="cabeca"><div><h1>Observações</h1>
      <p class="meta">Anote o que você observa nas aulas: como cada aluno aprende, participa e convive, os avanços e o que foi combinado com a família. No conselho de classe, a ficha junta essas anotações com as notas do período.</p></div></section>
    <div class="lista">${lista.length ? lista.map((t, i) => `<a class="cartao item-turma" href="#/turma/${t.id}/observacoes"><div><h3>${esc(t.nome)}</h3>
        <p class="meta">${[t.disciplina, plural(contagens[i], 'observação', 'observações')].filter(Boolean).map(esc).join(' · ')}</p></div></a>`).join('')
      : `<div class="cartao vazio"><h2>Nenhuma turma ainda</h2><p>As observações ficam dentro de cada turma, com a lista de alunos. <a href="#/turma/nova">Cadastre a turma</a> primeiro.</p></div>`}</div>
    <div class="cartao"><h2>Como escrever</h2>${COMO_ESCREVER}</div>
    <div class="cartao obs-senha"><h2>Senha</h2>${senha}</div>
    <div class="cartao"><h2>Onde ficam</h2><p class="meta">${ONDE_FICAM}</p>
      <p class="meta">A cópia de segurança leva as observações: guarde o arquivo com cuidado e não mande em grupos.</p>
      <details><summary>Apagar as observações de um ano</summary>
        <p class="meta">No fim do ano letivo, quando não precisar mais delas, apague as observações daquele ano em todas as turmas.</p>
        <label class="rotulo" for="anoApagar">Ano</label><input class="campo-form curto" id="anoApagar" type="number" value="${new Date().getFullYear() - 1}">
        <div class="acoes"><button class="botao perigo" id="apagarAno">Apagar as observações deste ano</button></div></details></div>`;
  const f = $('#fechar');
  if (f) f.addEventListener('click', () => { obs.fechar(); aviso('Observações fechadas.'); telaObservacoes(); });
  const tr = $('#trocar');
  if (tr) tr.addEventListener('click', () => telaTrocarSenha());
  const nc = $('#novoCodigo');
  if (nc) nc.addEventListener('click', async () => {
    if (!confirm('Gerar um código de recuperação novo? O código antigo deixa de valer.')) return;
    mostrarCodigo(await obs.gerarNovoCodigo(), { titulo: 'O seu código novo', depois: () => telaObservacoes() });
  });
  const dl = $('#desligar');
  if (dl) dl.addEventListener('click', async () => {
    if (!confirm('Desligar a senha? As observações deixam de ficar embaralhadas e abrem sem senha neste aparelho e nas cópias de segurança que você baixar depois.')) return;
    try { await obs.desligarSenha(); } catch (e) { aviso(e.message, 'erro'); return; }
    aviso('Senha desligada.'); telaObservacoes();
  });
  $('#apagarAno').addEventListener('click', async () => {
    const ano = Number($('#anoApagar').value);
    if (!ano) return;
    if (!confirm(`Apagar as observações de ${ano}, em todas as turmas? Não dá para desfazer. Se quiser guardar, imprima antes a ficha do conselho de cada turma.`)) return;
    const n = await obs.apagarDoAno(ano);
    aviso(n ? `${plural(n, 'observação apagada', 'observações apagadas')}.` : `Não havia observações de ${ano}.`);
    telaObservacoes();
  });
}

export async function telaAbrirObservacoes() {
  if (await garantirAberta(() => { location.hash = '#/observacoes'; })) location.hash = '#/observacoes';
}

function telaTrocarSenha() {
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Observações</p><h1>Trocar a senha</h1><p class="meta">As observações continuam as mesmas. O código de recuperação também.</p></div></section>
    <div class="cartao form">${formSenha()}<div class="acoes"><button class="botao principal" id="salvarSenha">Salvar a senha nova</button><a class="botao" href="#/observacoes">Cancelar</a></div><p id="msg" class="alerta" role="alert"></p></div>`;
  ligarFormSenha();
  $('#salvarSenha').addEventListener('click', async () => {
    const v = lerFormSenha(); if (!v) return;
    await obs.mudarSenha(v.senha, v.lembrete); aviso('Senha nova salva.'); location.hash = '#/observacoes';
  });
}

// ---------- ligar a senha: leia antes, crie a senha, anote o código ----------
export async function telaLigarSenha() {
  const e = await obs.estado();
  if (e.protegida) { location.hash = '#/observacoes'; return; }
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Observações</p><h1>Proteger com senha</h1><p class="meta">A senha é opcional. Leia com atenção antes de ligar.</p></div></section>
    <div class="cartao obs-leia">
      <ol class="obs-regras">
        <li><b>A senha é opcional.</b> Sem ela, as observações continuam só no seu aparelho.</li>
        <li><b>Ela existe para proteger os seus alunos:</b> quem pegar o seu celular, ou a sua cópia de segurança, não consegue ler o que você escreveu sobre eles.</li>
        <li><b>Ninguém consegue recuperar a senha por você:</b> nem a escola, nem quem fez o Kauê. Nós não temos a sua senha nem as suas observações; elas nunca saem do seu aparelho.</li>
        <li><b>Por isso, você vai criar um lembrete e anotar um código de recuperação.</b> Guarde o código no papel, fora do celular, num lugar que você vai lembrar.</li>
        <li><b>Se esquecer a senha e perder o código, as observações não abrem mais.</b> A única saída será apagá-las e começar de novo. Provas, notas, aulas e agenda não são afetadas.</li>
        <li><b>A senha não substitui o bloqueio do celular.</b> Mantenha o bloqueio de tela ligado.</li>
      </ol>
      <label class="chave"><input type="checkbox" id="entendi"><span>Li e entendi. Quero ligar a senha.</span></label>
      <div class="acoes"><button class="botao principal" id="seguir" disabled>Continuar</button><a class="botao" href="#/observacoes">Agora não</a></div></div>`;
  $('#entendi').addEventListener('change', ev => { $('#seguir').disabled = !ev.target.checked; });
  $('#seguir').addEventListener('click', () => passoCriar());
}

function passoCriar() {
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Proteger com senha · passo 1 de 2</p><h1>Crie a senha e o lembrete</h1></div></section>
    <div class="cartao form">${formSenha()}<div class="acoes"><button class="botao principal" id="criar">Continuar</button><a class="botao" href="#/observacoes">Cancelar</a></div><p id="msg" class="alerta" role="alert"></p></div>`;
  ligarFormSenha();
  $('#senha1').focus();
  $('#criar').addEventListener('click', async () => {
    const v = lerFormSenha(); if (!v) return;
    $('#msg').textContent = 'Preparando…';
    const pronta = await criarProtecao(v.senha, v.lembrete);
    mostrarCodigo(pronta.codigo, { titulo: 'Anote o código de recuperação', passo: 'Proteger com senha · passo 2 de 2',
      depois: async () => { await obs.confirmarSenha(pronta.config, pronta.chave); aviso('Senha ligada. As observações agora ficam embaralhadas.'); location.hash = '#/observacoes'; } });
  });
}

// mostra o código uma vez; só segue depois que a pessoa digita de volta (para ter certeza de que anotou)
function mostrarCodigo(codigo, { titulo, passo = 'Observações', depois }) {
  tela().innerHTML = `<section class="cabeca nao-imprimir"><div><p class="sobre">${esc(passo)}</p><h1>${esc(titulo)}</h1>
      <p class="meta">Ele serve para abrir as observações se você esquecer a senha. <b>Ele aparece só desta vez.</b></p></div></section>
    <div class="cartao obs-cartao-codigo">
      <p class="so-imprimir"><b>Kauê · Observações · código de recuperação</b></p>
      <p class="obs-codigo-grande">${esc(codigo)}</p>
      <p class="meta">Anote no papel e guarde fora do celular. Quem tiver este código consegue abrir as suas observações: guarde-o com o mesmo cuidado de uma senha.</p>
      <p class="so-imprimir meta">Gerado em ${esc(dataHora(new Date().toISOString()))}.</p>
      <div class="acoes nao-imprimir"><button class="botao" id="imprimirCodigo">Imprimir o código</button></div></div>
    <div class="cartao form nao-imprimir"><label class="rotulo" for="confere">Para conferir, digite o código que você anotou</label>
      <input class="campo-form obs-codigo" id="confere" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX">
      <div class="acoes"><button class="botao principal" id="pronto">Conferir e terminar</button></div><p id="msg" class="alerta" role="alert"></p></div>`;
  $('#imprimirCodigo').addEventListener('click', () => window.print());
  $('#pronto').addEventListener('click', async () => {
    if (normalizarCodigo($('#confere').value) !== normalizarCodigo(codigo)) { $('#msg').textContent = 'O código digitado não confere. Copie de novo, com calma: são 4 grupos de 4 letras e números.'; return; }
    await depois();
  });
}

// ---------- observações de uma turma ----------
export async function telaObservacoesTurma(id) {
  const t = await pegarTurma(id);
  if (!t) { location.hash = '#/observacoes'; return; }
  if (!await garantirAberta(() => telaObservacoesTurma(id), `#/turma/${id}`)) return;
  const e = await obs.estado();
  const { notas, presas } = await obs.listar(t.id);
  const alunos = alunosEmOrdem(t, { incluirInativos: true });
  const nomeAluno = Object.fromEntries(alunos.map(a => [a.id, a.nome]));
  const pr = params();
  const filtro = { p: pr.get('p') || '', a: pr.get('a') || '', tipo: pr.get('tipo') || '', c: pr.get('c') === '1' };
  const visiveis = notas.filter(n => (!filtro.p || n.periodoId === filtro.p) && (!filtro.tipo || n.tipo === filtro.tipo) && (!filtro.c || n.conselho)
    && (!filtro.a || (filtro.a === 'turma' ? !(n.alunoIds || []).length : (n.alunoIds || []).includes(filtro.a))));
  const nomePeriodo = Object.fromEntries(t.periodos.map(p => [p.id, p.nome]));
  const opc = (v, rot, sel) => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(rot)}</option>`;
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/turma/${t.id}">${esc(t.nome)}</a>${t.disciplina ? ' · ' + esc(t.disciplina) : ''}</p><h1>Observações</h1>
      <p class="meta">${plural(notas.length, 'observação', 'observações')}${e.protegida ? ' · protegidas com senha' : ''}</p></div>
      <a class="botao principal" href="#/turma/${t.id}/observacao/nova${filtro.p ? '?p=' + esc(filtro.p) : ''}">+ Anotar</a></section>
    <div class="acoes"><a class="botao" href="#/turma/${t.id}/conselho${filtro.p ? '?p=' + esc(filtro.p) : ''}">Ficha do conselho de classe</a>
      ${e.protegida ? '<button class="botao sutil" id="fechar">Fechar as observações</button>' : ''}<a class="botao sutil" href="#/observacoes">Senha e orientações</a></div>
    ${presas ? `<div class="cartao com-erros obs-outras"><p><b>${plural(presas, 'observação não abriu', 'observações não abriram')}:</b> ${presas === 1 ? 'veio' : 'vieram'} de outro aparelho, que usa outra senha.</p>
      <details><summary>Abrir as do outro aparelho</summary>
        <p class="meta">Digite a senha (ou o código de recuperação) do aparelho de onde elas vieram. Depois, elas passam a abrir com a senha deste aparelho.</p>
        ${campoSenha('senhaOutro', 'Senha do outro aparelho')}
        <div class="acoes"><button class="botao principal" id="abrirOutro">Abrir</button></div>
        <label class="rotulo" for="codigoOutro">Ou o código de recuperação do outro aparelho</label>
        <input class="campo-form obs-codigo" id="codigoOutro" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX">
        <div class="acoes"><button class="botao" id="abrirOutroCodigo">Abrir com o código</button></div>
        <p id="msgOutro" class="alerta" role="alert"></p></details></div>` : ''}
    <div class="cartao obs-filtros">
      <label class="rotulo" for="fp">Período</label><select id="fp" class="campo-form">${opc('', 'Todos', filtro.p)}${t.periodos.map(p => opc(p.id, p.nome, filtro.p)).join('')}</select>
      <label class="rotulo" for="fa">Quem</label><select id="fa" class="campo-form">${opc('', 'Todos', filtro.a)}${opc('turma', 'A turma toda', filtro.a)}${alunos.map(a => opc(a.id, `${a.numero != null && a.numero !== '' ? a.numero + ' · ' : ''}${a.nome}`, filtro.a)).join('')}</select>
      <label class="rotulo" for="ft">Tipo</label><select id="ft" class="campo-form">${opc('', 'Todos', filtro.tipo)}${obs.TIPOS.map(([v, r]) => opc(v, r, filtro.tipo)).join('')}</select>
      <label class="chave inline"><input type="checkbox" id="fc" ${filtro.c ? 'checked' : ''}><span>Só as que vão para o conselho</span></label></div>
    <div class="lista obs-lista">${visiveis.length ? visiveis.map(n => `<article class="cartao obs-item">
        <div class="obs-topo"><span class="obs-data">${esc(dataBR(n.data))}</span>${n.periodoId && nomePeriodo[n.periodoId] ? `<span class="meta">${esc(nomePeriodo[n.periodoId])}</span>` : ''}
          <span class="etq-estado">${esc(obs.nomeDoTipo(n.tipo))}</span>${n.conselho ? '<span class="etq-estado pendente">Conselho</span>' : ''}</div>
        <h3>${(n.alunoIds || []).length ? (n.alunoIds || []).map(i => esc(nomeAluno[i] || 'Aluno que saiu da turma')).join(', ') : 'A turma toda'}</h3>
        <p class="obs-texto">${esc(n.texto).replace(/\n/g, '<br>')}</p>
        <div class="acoes"><a class="botao pequeno" href="#/turma/${t.id}/observacao/${esc(n.id)}">Editar</a></div></article>`).join('')
      : `<div class="cartao vazio"><h2>${notas.length ? 'Nada com esses filtros' : 'Nenhuma observação ainda'}</h2>
        <p>${notas.length ? 'Mude os filtros acima para ver as outras.' : 'Toque em "+ Anotar" depois da aula. Uma observação pode ser de um aluno, de vários ou da turma toda.'}</p></div>`}</div>`;
  const ir = () => {
    const q = new URLSearchParams();
    if ($('#fp').value) q.set('p', $('#fp').value);
    if ($('#fa').value) q.set('a', $('#fa').value);
    if ($('#ft').value) q.set('tipo', $('#ft').value);
    if ($('#fc').checked) q.set('c', '1');
    location.hash = `#/turma/${t.id}/observacoes${q.toString() ? '?' + q : ''}`;
  };
  ['#fp', '#fa', '#ft', '#fc'].forEach(s => $(s).addEventListener('change', ir));
  const outro = async (segredo, codigo) => {
    $('#msgOutro').textContent = 'Abrindo…';
    const r = await obs.abrirDeOutroAparelho(segredo, { codigo });
    if (!r.abertas) { $('#msgOutro').textContent = codigo ? 'Esse código não abriu. Confira as letras e os números.' : 'Essa senha não abriu. Confira se é a do outro aparelho.'; return; }
    aviso(`${plural(r.abertas, 'observação aberta', 'observações abertas')}. Agora ${r.abertas === 1 ? 'ela abre' : 'elas abrem'} com a senha deste aparelho.`);
    telaObservacoesTurma(id);
  };
  if ($('#abrirOutro')) {
    $$('.senha-6').forEach(i => i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, '').slice(0, 6); }));
    $('#abrirOutro').addEventListener('click', () => outro($('#senhaOutro').value, false));
    $('#abrirOutroCodigo').addEventListener('click', () => outro($('#codigoOutro').value, true));
  }
  const f = $('#fechar');
  if (f) f.addEventListener('click', () => { obs.fechar(); aviso('Observações fechadas.'); location.hash = `#/turma/${t.id}`; });
}

// ---------- anotar (nova ou editar) ----------
export async function telaObservacao(turmaId, obsId) {
  const t = await pegarTurma(turmaId);
  if (!t) { location.hash = '#/observacoes'; return; }
  if (!await garantirAberta(() => telaObservacao(turmaId, obsId), `#/turma/${turmaId}`)) return;
  const nova = !obsId || obsId === 'nova';
  const { notas } = await obs.listar(t.id);
  let n = nova ? null : notas.find(x => x.id === obsId);
  if (!nova && !n) { location.hash = `#/turma/${t.id}/observacoes`; return; }
  const pr = params();
  const ultimoPeriodo = notas[0] && notas[0].periodoId;
  if (nova) n = { id: uid(), turmaId: t.id, data: pr.get('data') || hojeISO(), periodoId: pr.get('p') || ultimoPeriodo || (t.periodos[0] && t.periodos[0].id) || '',
    alunoIds: pr.get('a') ? [pr.get('a')] : [], tipo: 'aprendizagem', conselho: false, texto: '' };
  const alunos = alunosEmOrdem(t);
  const todos = !(n.alunoIds || []).length;
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre"><a href="#/turma/${t.id}/observacoes">${esc(t.nome)} · Observações</a></p><h1>${nova ? 'Anotar' : 'Editar a observação'}</h1></div></section>
    <div class="cartao form obs-form">
      <div class="obs-linha"><div><label class="rotulo" for="data">Data</label><input class="campo-form" id="data" type="date" value="${esc(n.data)}"></div>
        <div><label class="rotulo" for="periodo">Período</label><select class="campo-form" id="periodo">${t.periodos.map(p => `<option value="${p.id}" ${p.id === n.periodoId ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></div></div>
      <span class="rotulo">Sobre quem</span>
      <div class="segmentos" id="quem"><button data-v="turma" class="${todos ? 'ativo' : ''}">A turma toda</button><button data-v="alunos" class="${todos ? '' : 'ativo'}">Alunos</button></div>
      <div id="listaAlunos" class="obs-alunos" ${todos ? 'hidden' : ''}>
        ${alunos.length ? alunos.map(a => `<label class="chave inline"><input type="checkbox" value="${a.id}" ${(n.alunoIds || []).includes(a.id) ? 'checked' : ''}><span>${a.numero != null && a.numero !== '' ? esc(a.numero) + ' · ' : ''}${esc(a.nome)}</span></label>`).join('')
          : `<p class="ajuda">A turma ainda não tem alunos. <a href="#/turma/${t.id}/alunos">Cadastre os alunos</a>, ou anote para a turma toda.</p>`}</div>
      <span class="rotulo">Tipo</span>
      <div class="obs-tipos" id="tipos">${obs.TIPOS.map(([v, r]) => `<button type="button" data-v="${v}" class="botao pequeno ${n.tipo === v ? 'principal' : ''}">${esc(r)}</button>`).join('')}</div>
      <label class="rotulo" for="texto">O que você observou</label>
      <textarea class="campo-form" id="texto" rows="5" maxlength="${obs.LIMITE_TEXTO}" placeholder="Ex.: Leu o texto em voz alta pela primeira vez e ajudou o colega da dupla. Combinamos de ler mais um capítulo em casa.">${esc(n.texto)}</textarea>
      <p class="meta pequeno" id="conta"></p>
      <div id="sensivel" class="cartao com-erros obs-sensivel" hidden></div>
      <label class="chave"><input type="checkbox" id="conselho" ${n.conselho ? 'checked' : ''}><span>Levar ao conselho de classe<small>A ficha do conselho mostra as observações marcadas aqui.</small></span></label>
      <details class="obs-como"><summary>Como escrever</summary>${COMO_ESCREVER}</details>
      <div class="acoes"><button class="botao principal" id="salvar">Salvar</button><a class="botao" href="#/turma/${t.id}/observacoes">Cancelar</a>
        ${nova ? '' : '<button class="botao perigo" id="apagar">Apagar</button>'}</div></div>`;
  let quem = todos ? 'turma' : 'alunos', tipo = n.tipo;
  $('#quem').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; quem = b.dataset.v;
    $$('#quem button').forEach(x => x.classList.toggle('ativo', x === b)); $('#listaAlunos').hidden = quem === 'turma'; });
  $('#tipos').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; tipo = b.dataset.v;
    $$('#tipos button').forEach(x => x.classList.toggle('principal', x === b)); });
  const conferir = () => {
    const txt = $('#texto').value;
    $('#conta').textContent = `${txt.length} de ${obs.LIMITE_TEXTO} letras`;
    const temas = obs.temasSensiveis(txt);
    const box = $('#sensivel');
    box.hidden = !temas.length;
    if (temas.length) box.innerHTML = `<p><b>Confira antes de salvar.</b> O texto parece falar de: ${esc(temas.join(', '))}.</p>
      <p class="meta">Diagnóstico, laudo, remédio e saúde não entram nas Observações: ficam com a família e com a equipe da escola. Rótulos também não: descreva o que o aluno fez. Se for um fato da aula, pode salvar.</p>`;
  };
  $('#texto').addEventListener('input', conferir); conferir();
  $('#salvar').addEventListener('click', async () => {
    const texto = $('#texto').value.trim();
    if (!texto) { aviso('Escreva o que você observou.', 'erro'); return; }
    const ids = quem === 'turma' ? [] : $$('#listaAlunos input:checked').map(i => i.value);
    if (quem === 'alunos' && !ids.length) { aviso('Marque pelo menos um aluno, ou escolha "A turma toda".', 'erro'); return; }
    try {
      await obs.salvar({ ...n, data: $('#data').value || hojeISO(), periodoId: $('#periodo').value, alunoIds: ids, tipo, conselho: $('#conselho').checked, texto });
    } catch (e) { aviso(e.message, 'erro'); return; }
    aviso('Observação salva.');
    location.hash = `#/turma/${t.id}/observacoes`;
  });
  const ap = $('#apagar');
  if (ap) ap.addEventListener('click', async () => {
    if (!confirm('Apagar esta observação? Não dá para desfazer.')) return;
    await obs.apagar(n.id); aviso('Observação apagada.'); location.hash = `#/turma/${t.id}/observacoes`;
  });
}

// vindo da Agenda ("Anotar observação"): acha a turma pelo nome; se não achar, pede para escolher
export async function telaAnotarDeFora() {
  const pr = params();
  const lista = await turmas();
  const nome = normNome(pr.get('turma'));
  const iguais = nome ? lista.filter(t => normNome(t.nome) === nome || normNome(t.nome).startsWith(nome + ' ') || nome.startsWith(normNome(t.nome) + ' ')) : [];
  const extra = pr.get('data') ? `?data=${encodeURIComponent(pr.get('data'))}` : '';
  if (iguais.length === 1) { location.replace(`#/turma/${iguais[0].id}/observacao/nova${extra}`); return; }
  tela().innerHTML = `<section class="cabeca"><div><p class="sobre">Observações</p><h1>Anotar: escolha a turma</h1>
      <p class="meta">As observações ficam na turma com a lista de alunos (em Turmas e notas).</p></div></section>
    <div class="lista">${lista.length ? lista.map(t => `<a class="cartao item-turma" href="#/turma/${t.id}/observacao/nova${extra}"><h3>${esc(t.nome)}</h3><p class="meta">${esc(t.disciplina || '')}</p></a>`).join('')
      : '<div class="cartao vazio"><h2>Nenhuma turma ainda</h2><p><a href="#/turma/nova">Cadastre a turma</a> com a lista de alunos para anotar.</p></div>'}</div>`;
}

// ---------- ficha do conselho de classe ----------
export async function telaConselho(id) {
  const t = await pegarTurma(id);
  if (!t) { location.hash = '#/observacoes'; return; }
  if (!await garantirAberta(() => telaConselho(id), `#/turma/${id}`)) return;
  const pr = params();
  const periodoId = pr.get('p') || (t.periodos[0] && t.periodos[0].id);
  const so = pr.get('so') === 'todas' ? 'todas' : 'conselho';
  const pct = Number(pr.get('m')) || (t.config && t.config.mediaPercentual) || 60;
  const { notas } = await obs.listar(t.id);
  const media = obs.mediaEmPontos(t, periodoId, pct);
  const f = obs.fichaDoConselho(t, notas, periodoId, { media, so });
  const escola = t.escolaId ? await db.pegar('escolas', t.escolaId) : null;
  const eu = await aparelho();
  const gerado = `Gerado pelo Kauê em ${dataHora(new Date().toISOString())}${eu.nome ? ' · ' + eu.nome : ''}`;
  const linhaObs = n => `<li><b>${esc(dataBR(n.data))}</b> · ${esc(obs.nomeDoTipo(n.tipo))}: ${esc(n.texto)}</li>`;
  const sub = [escola && escola.nome, t.disciplina, f.maximo ? `o período vale ${num(f.maximo)}` : null, media != null ? `média ${num(media)}` : null, f.mediaTurma != null ? `média da turma ${num(f.mediaTurma)}` : null].filter(Boolean);
  document.getElementById('css-paginas').textContent = '@page { size: A4; margin: 12mm; }';
  document.body.classList.add('modo-impressao');
  tela().innerHTML = `<div class="barra-impressao nao-imprimir"><a class="botao" href="#/turma/${t.id}/observacoes">‹ Voltar</a>
      <div class="barra-titulo"><b>Conselho de classe</b> · ${esc(t.nome)}</div>
      <button class="botao" id="word">Baixar em Word</button><button class="botao principal" id="imprimir">Imprimir ou salvar PDF</button></div>
    <div class="cartao nao-imprimir obs-conselho-opcoes">
      <label class="rotulo" for="per">Período</label><select class="campo-form" id="per">${t.periodos.map(p => `<option value="${p.id}" ${p.id === periodoId ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select>
      <label class="rotulo" for="pct">Média para destacar (em % do valor do período)</label><input class="campo-form curto" id="pct" type="number" min="1" max="100" value="${pct}">
      <div class="segmentos" id="so"><button data-v="conselho" class="${so === 'conselho' ? 'ativo' : ''}">Só as marcadas para o conselho</button><button data-v="todas" class="${so === 'todas' ? 'ativo' : ''}">Todas do período</button></div>
      <p class="ajuda">Esta ficha é um documento de trabalho para o conselho. Ela tem dados dos alunos: imprima ou mostre na reunião, sem mandar em grupos.</p></div>
    <div class="folhas"><section class="folha planilha-folha obs-folha">
      <h1>Conselho de classe – ${esc(t.nome)}${f.periodo ? ' – ' + esc(f.periodo.nome) : ''}</h1>
      <p class="sub">${sub.map(esc).join(' · ')}</p>
      ${f.destaques.length ? `<h2>Para conversar</h2><ul class="obs-destaques">${f.destaques.map(a => `<li><b>${esc(a.numero)} · ${esc(a.nome)}</b>: ${[a.abaixo && `abaixo da média (${num(a.total)})`, a.semNota && 'sem nota no período', a.faltas && plural(a.faltas, 'falta em avaliação', 'faltas em avaliações'), a.observacoes.length && plural(a.observacoes.length, 'observação', 'observações')].filter(Boolean).join('; ')}</li>`).join('')}</ul>` : '<p class="sub">Nenhum aluno abaixo da média, sem nota ou com observação para o conselho neste período.</p>'}
      <table class="planilha-impressa obs-tabela"><thead><tr><th style="width:9mm">Nº</th><th class="nome" style="width:46mm">Aluno</th><th style="width:15mm">Nota</th><th style="width:16mm">Faltas em avaliações</th><th class="nome">Observações</th></tr></thead>
        <tbody>${f.alunos.map(a => `<tr class="${a.abaixo || a.semNota ? 'obs-abaixo' : ''}"><td>${esc(a.numero)}</td><td class="nome">${esc(a.nome)}</td><td class="total">${a.total == null ? '—' : num(a.total)}</td><td>${a.faltas || ''}</td>
          <td class="nome">${a.observacoes.length ? `<ul class="obs-na-ficha">${a.observacoes.map(linhaObs).join('')}</ul>` : ''}</td></tr>`).join('')}</tbody></table>
      ${f.daTurma.length ? `<h2>Sobre a turma</h2><ul class="obs-na-ficha">${f.daTurma.map(linhaObs).join('')}</ul>` : ''}
      <p class="rodape-planilha">${esc(gerado)} · Documento de trabalho do professor para o conselho de classe. Contém dados de alunos: não compartilhe fora da escola.</p></section></div>`;
  const ir = (mud = {}) => {
    const q = new URLSearchParams({ p: $('#per').value, m: String(Number($('#pct').value) || 60), so: mud.so || so });
    location.hash = `#/turma/${t.id}/conselho?${q}`;
  };
  $('#per').addEventListener('change', () => ir());
  $('#pct').addEventListener('change', async () => { t.config.mediaPercentual = Math.min(100, Math.max(1, Number($('#pct').value) || 60));
    const cheia = await db.pegar('turmas', t.id); cheia.config = { ...(cheia.config || {}), mediaPercentual: t.config.mediaPercentual }; await db.guardar('turmas', cheia); ir(); });
  $('#so').addEventListener('click', ev => { const b = ev.target.closest('button'); if (b) ir({ so: b.dataset.v }); });
  $('#imprimir').addEventListener('click', () => window.print());
  $('#word').addEventListener('click', () => fichaWord(t, f, sub, gerado));
}

async function fichaWord(t, f, sub, gerado) {
  const { carregarDocx } = await import('./word.js');
  let d;
  try { d = await carregarDocx(); } catch (e) { aviso(e.message, 'erro'); return; }
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType, Footer } = d;
  const run = (txt, extra = {}) => new TextRun({ text: String(txt), font: 'Arial', size: 19, ...extra });
  const borda = { style: BorderStyle.SINGLE, size: 4, color: '999999' };
  const larg = [550, 2600, 800, 950, 5306];
  const cel = (filhos, l, fundo) => new TableCell({ width: { size: l, type: WidthType.DXA }, margins: { top: 50, bottom: 50, left: 90, right: 90 },
    ...(fundo ? { shading: { type: ShadingType.CLEAR, fill: fundo, color: 'auto' } } : {}), children: filhos });
  const p = (txt, extra = {}, para = {}) => new Paragraph({ ...para, children: [run(txt, extra)] });
  const obsPars = lista => lista.length ? lista.map(n => new Paragraph({ children: [run(`${dataBR(n.data)} · ${obs.nomeDoTipo(n.tipo)}: `, { bold: true }), run(n.texto)] })) : [p('')];
  const filhos = [p(`Conselho de classe – ${t.nome}${f.periodo ? ' – ' + f.periodo.nome : ''}`, { bold: true, size: 30 }, { spacing: { after: 60 } }), p(sub.join(' · '), { color: '545C63' }, { spacing: { after: 160 } })];
  if (f.destaques.length) {
    filhos.push(p('Para conversar', { bold: true, size: 24 }, { spacing: { before: 120, after: 60 } }));
    for (const a of f.destaques) filhos.push(p(`${a.numero} · ${a.nome}: ${[a.abaixo && `abaixo da média (${num(a.total)})`, a.semNota && 'sem nota no período', a.faltas && plural(a.faltas, 'falta em avaliação', 'faltas em avaliações'), a.observacoes.length && plural(a.observacoes.length, 'observação', 'observações')].filter(Boolean).join('; ')}`));
  }
  filhos.push(new Table({ width: { size: larg.reduce((s, x) => s + x, 0), type: WidthType.DXA }, columnWidths: larg,
    borders: { top: borda, bottom: borda, left: borda, right: borda, insideVertical: borda, insideHorizontal: borda },
    rows: [new TableRow({ tableHeader: true, children: ['Nº', 'Aluno', 'Nota', 'Faltas em avaliações', 'Observações'].map((h, k) => cel([p(h, { bold: true })], larg[k], 'F1EAD8')) }),
      ...f.alunos.map(a => new TableRow({ children: [cel([p(String(a.numero))], larg[0]), cel([p(a.nome)], larg[1]), cel([p(a.total == null ? '—' : num(a.total), { bold: true })], larg[2], a.abaixo || a.semNota ? 'F6DED7' : null),
        cel([p(a.faltas ? String(a.faltas) : '')], larg[3]), cel(obsPars(a.observacoes), larg[4])] }))] }));
  if (f.daTurma.length) { filhos.push(p('Sobre a turma', { bold: true, size: 24 }, { spacing: { before: 200, after: 60 } })); filhos.push(...obsPars(f.daTurma)); }
  filhos.push(p('Documento de trabalho do professor para o conselho de classe. Contém dados de alunos: não compartilhe fora da escola.', { size: 16, color: '545C63' }, { spacing: { before: 200 } }));
  const doc = new Document({ creator: 'Kauê', title: `Conselho de classe – ${t.nome}`,
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 850, bottom: 850, left: 850, right: 850 } } },
      footers: { default: new Footer({ children: [p(gerado, { size: 16, color: '555555' })] }) }, children: filhos }] });
  baixar(`conselho-${nomeArquivo(t.nome)}-${nomeArquivo(f.periodo ? f.periodo.nome : '')}.docx`, await Packer.toBlob(doc));
  aviso('Arquivo do Word baixado.');
}
