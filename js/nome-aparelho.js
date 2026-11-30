// Kauê — o nome deste aparelho só é pedido quando ele passa a importar:
// na primeira cópia de segurança ou quando algo é enviado para outro aparelho.
import { aparelho, nomearAparelho, SUGESTOES_DE_NOME } from './aparelho.js';
import { esc, aviso } from './util.js';

// devolve true quando o aparelho já tem nome (ou acabou de ganhar um); false se o professor deixou para depois.
// Quem escolhe "Agora não" não é perguntado de novo até fechar o Kauê; a cópia sai do mesmo jeito.
export async function garantirNomeAparelho() {
  const eu = await aparelho();
  if (eu.nome) return true;
  try { if (sessionStorage.getItem('kaue-nome-depois')) return false; } catch (e) { /* segue */ }
  return new Promise(resolve => {
    const fundo = document.createElement('div');
    fundo.className = 'termos-aviso nao-imprimir';
    fundo.innerHTML = `<div class="caixa" role="dialog" aria-modal="true" aria-labelledby="nome-titulo">
      <h2 id="nome-titulo">Dê um nome a este aparelho</h2>
      <p>Assim, quando você usar o Kauê no computador e no celular, cada cópia e cada nota mostra de onde veio. Você só faz isso uma vez.</p>
      <input id="nomeNovo" class="campo-form" maxlength="40" placeholder="Ex.: Meu celular, PC da escola" aria-label="Nome deste aparelho">
      <p class="sugestoes">${SUGESTOES_DE_NOME.map(n => `<button class="botao pequeno sutil" type="button" data-sug="${esc(n)}">${esc(n)}</button>`).join('')}</p>
      <div class="acoes"><button class="botao" type="button" id="nomeCancelar">Agora não</button><button class="botao principal" type="button" id="nomeSalvar">Salvar e continuar</button></div></div>`;
    document.body.appendChild(fundo);
    const campo = fundo.querySelector('#nomeNovo');
    campo.focus();
    const fechar = ok => { fundo.remove(); resolve(ok); };
    fundo.querySelectorAll('[data-sug]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.sug; campo.focus(); }));
    const depois = () => { try { sessionStorage.setItem('kaue-nome-depois', '1'); } catch (e) { /* segue */ } fechar(false); };
    const salvar = async () => {
      if (!campo.value.trim()) { aviso('Escreva um nome, ou toque numa sugestão.', 'erro'); campo.focus(); return; }
      const a = await nomearAparelho(campo.value);
      aviso(`Este aparelho agora se chama "${a.nome}".`);
      fechar(true);
    };
    fundo.querySelector('#nomeSalvar').addEventListener('click', salvar);
    campo.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); salvar(); } if (e.key === 'Escape') depois(); });
    fundo.querySelector('#nomeCancelar').addEventListener('click', depois);
  });
}
