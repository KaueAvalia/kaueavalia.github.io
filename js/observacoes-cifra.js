// Kauê — senha opcional das Observações: as anotações ficam cifradas (AES-GCM) no aparelho e na cópia de segurança.
// Uma chave de dados aleatória cifra as anotações; ela fica guardada duas vezes, trancada pela senha de 6 números
// e pelo código de recuperação. Sem a senha e sem o código, ninguém abre: nem o professor, nem quem fez o Kauê.
// Funciona no navegador e no Node 18+ (Web Crypto).
const cripto = globalThis.crypto;
const sutil = cripto.subtle;
const ITERACOES_SENHA = 600000;
const ITERACOES_CODIGO = 200000;
const LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // sem 0, 1, I, L, O e U, para não confundir ao copiar

const bytes = n => cripto.getRandomValues(new Uint8Array(n));
const paraB64 = u8 => { let s = ''; for (const b of u8) s += String.fromCharCode(b); return btoa(s); };
const deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const texto = new TextEncoder(), deTexto = new TextDecoder();

// ---------- regras ----------
// 6 números; cada número pode aparecer no máximo duas vezes (112345 vale; 111234 não)
export function problemaDaSenha(senha) {
  const s = String(senha ?? '');
  if (!/^\d{6}$/.test(s)) return 'A senha tem exatamente 6 números.';
  const conta = {};
  for (const d of s) conta[d] = (conta[d] || 0) + 1;
  if (Object.values(conta).some(n => n > 2)) return 'Cada número pode aparecer no máximo duas vezes (112345 vale; 111234 não).';
  return null;
}

// o lembrete não pode trazer a senha, nem com espaços ou pontos no meio
export function problemaDoLembrete(lembrete, senha) {
  const l = String(lembrete ?? '').trim();
  if (!l) return 'Escreva um lembrete: uma dica que só você entende.';
  if (l.length > 80) return 'O lembrete tem no máximo 80 letras.';
  if (senha && l.replace(/\D/g, '').includes(String(senha))) return 'O lembrete não pode ter a senha. Escreva uma dica, não a senha.';
  return null;
}

export const normalizarCodigo = c => String(c ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');

export function gerarCodigo() {
  const r = bytes(16);
  const c = [...r].map(b => LETRAS[b % LETRAS.length]).join('');
  return c.match(/.{4}/g).join('-');
}

// ---------- chaves ----------
async function chaveDe(segredo, sal, iteracoes) {
  const base = await sutil.importKey('raw', texto.encode(segredo), 'PBKDF2', false, ['deriveKey']);
  return sutil.deriveKey({ name: 'PBKDF2', salt: sal, iterations: iteracoes, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function trancar(chaveDados, segredo, iteracoes) {
  const sal = bytes(16), iv = bytes(12);
  const kek = await chaveDe(segredo, sal, iteracoes);
  const crua = new Uint8Array(await sutil.exportKey('raw', chaveDados));
  const ct = new Uint8Array(await sutil.encrypt({ name: 'AES-GCM', iv }, kek, crua));
  return { sal: paraB64(sal), iv: paraB64(iv), dados: paraB64(ct), iteracoes };
}

async function destrancar(cofre, segredo) {
  try {
    const kek = await chaveDe(segredo, deB64(cofre.sal), cofre.iteracoes);
    const crua = await sutil.decrypt({ name: 'AES-GCM', iv: deB64(cofre.iv) }, kek, deB64(cofre.dados));
    return await sutil.importKey('raw', crua, 'AES-GCM', true, ['encrypt', 'decrypt']);
  } catch (e) { return null; } // senha ou código errado
}

// Liga a proteção: devolve a configuração para guardar, a chave aberta (só na memória) e o código para o professor anotar.
export async function criarProtecao(senha, lembrete) {
  const p = problemaDaSenha(senha) || problemaDoLembrete(lembrete, senha);
  if (p) throw new Error(p);
  const chave = await sutil.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const codigo = gerarCodigo();
  const config = { versao: 1, id: paraB64(bytes(9)), lembrete: String(lembrete).trim(), criadaEm: new Date().toISOString(),
    pelaSenha: await trancar(chave, String(senha), ITERACOES_SENHA), peloCodigo: await trancar(chave, normalizarCodigo(codigo), ITERACOES_CODIGO) };
  return { config, chave, codigo };
}

export const abrirComSenha = (config, senha) => destrancar(config.pelaSenha, String(senha));
export const abrirComCodigo = (config, codigo) => destrancar(config.peloCodigo, normalizarCodigo(codigo));

// troca a senha (e o lembrete) sem mexer nas anotações: só a chave é trancada de novo
export async function trocarSenha(config, chave, novaSenha, lembrete) {
  const p = problemaDaSenha(novaSenha) || problemaDoLembrete(lembrete, novaSenha);
  if (p) throw new Error(p);
  return { ...config, lembrete: String(lembrete).trim(), pelaSenha: await trancar(chave, String(novaSenha), ITERACOES_SENHA) };
}

// um código novo (o antigo deixa de valer)
export async function novoCodigo(config, chave) {
  const codigo = gerarCodigo();
  return { config: { ...config, peloCodigo: await trancar(chave, normalizarCodigo(codigo), ITERACOES_CODIGO) }, codigo };
}

// ---------- anotações ----------
export async function cifrar(chave, obj) {
  const iv = bytes(12);
  const ct = new Uint8Array(await sutil.encrypt({ name: 'AES-GCM', iv }, chave, texto.encode(JSON.stringify(obj))));
  return { iv: paraB64(iv), dados: paraB64(ct) };
}

export async function decifrar(chave, cifra) {
  try {
    const pt = await sutil.decrypt({ name: 'AES-GCM', iv: deB64(cifra.iv) }, chave, deB64(cifra.dados));
    return JSON.parse(deTexto.decode(pt));
  } catch (e) { return null; }
}
