// Kauê — utilidades
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const uid = () => (crypto.randomUUID ? crypto.randomUUID()
  : 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

export const num = v => (v == null ? '' : String(Math.round(v * 100) / 100).replace('.', ','));
export const pontos = v => `${num(v)} ${Math.abs(v - 1) < 1e-9 ? 'ponto' : 'pontos'}`;
export const pontosQuestao = v => (v == null ? '' : `${Number.isInteger(v) ? v + ',0' : num(v)} ${v <= 1 ? 'ponto' : 'pontos'}`);

export const dataCurta = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export const NOMES_TIPO = {
  multipla: 'Múltipla escolha', vf: 'Verdadeiro ou falso', associe: 'Associar colunas',
  complete: 'Completar lacunas', discursiva: 'Discursiva',
};

export function baixar(nome, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const nomeArquivo = s => String(s || 'prova').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 60) || 'prova';

export function blobParaBase64(blob) {
  return new Promise((ok, falha) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1]);
    r.onerror = () => falha(r.error);
    r.readAsDataURL(blob);
  });
}
export function base64ParaBlob(b64, tipo) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: tipo || 'application/octet-stream' });
}

// tamanho de uma imagem, em pixels
export function medirImagem(blob) {
  return new Promise(ok => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => { ok({ largura: img.naturalWidth, altura: img.naturalHeight }); URL.revokeObjectURL(url); };
    img.onerror = () => { ok({ largura: 800, altura: 600 }); URL.revokeObjectURL(url); };
    img.src = url;
  });
}

// reduz fotos muito grandes antes de guardar (economiza espaço e deixa a impressão leve)
export async function prepararImagem(arquivo, maxLado = 2000) {
  if (!/^image\/(jpeg|png|webp)$/.test(arquivo.type)) return arquivo;
  const { largura, altura } = await medirImagem(arquivo);
  if (Math.max(largura, altura) <= maxLado) return arquivo;
  const escala = maxLado / Math.max(largura, altura);
  const bmp = await createImageBitmap(arquivo);
  const c = document.createElement('canvas');
  c.width = Math.round(largura * escala); c.height = Math.round(altura * escala);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const tipo = arquivo.type === 'image/png' ? 'image/png' : 'image/jpeg';
  return new Promise(ok => c.toBlob(b => ok(b || arquivo), tipo, 0.9));
}

// um aviso por vez: o novo substitui o anterior. Erros ficam mais tempo na tela.
let tempoAviso = [];
export function aviso(msg, tipo = 'ok') {
  let caixa = document.getElementById('avisos');
  if (!caixa) { caixa = document.createElement('div'); caixa.id = 'avisos'; caixa.setAttribute('aria-live', 'polite'); document.body.appendChild(caixa); }
  tempoAviso.forEach(clearTimeout);
  caixa.textContent = '';
  const el = document.createElement('div');
  el.className = `aviso-flutuante ${tipo}`;
  el.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');
  el.textContent = msg;
  el.addEventListener('click', () => el.remove());
  caixa.appendChild(el);
  const dura = tipo === 'erro' ? 6000 : 3000;
  tempoAviso = [setTimeout(() => el.classList.add('saindo'), dura), setTimeout(() => el.remove(), dura + 450)];
}

// o Kauê é ferramenta de apoio: a responsabilidade pelo conteúdo, pelas notas e pelos registros é de quem usa
export const AVISO_APOIO = 'O Kauê é uma ferramenta de apoio. O conteúdo, as notas, os registros e os resultados são de responsabilidade de quem usa: revise sempre antes de imprimir, apresentar ou entregar.';
export const AVISO_IMPRIMIR = 'Revise antes de imprimir: o Kauê monta as folhas, mas o conteúdo e o gabarito são de responsabilidade de quem usa.';
export const AVISO_NOTAS = 'Confira antes de entregar: o Kauê calcula a partir do que foi lançado, e as notas e os resultados são de responsabilidade de quem usa.';

// Apoio visual: na impressão com figuras do banco, a chave "preto e branco" clareia as figuras para a fotocópia
export const CHAVE_FIGURAS_PB = '<label class="chave inline nao-imprimir chave-pb" id="chavePB" hidden><input type="checkbox" id="figurasPB"><span>Figuras em preto e branco, para fotocópia</span></label>';
export function ligarChaveFigurasPB() {
  const folhas = document.getElementById('folhas'), chave = document.getElementById('chavePB'), caixa = document.getElementById('figurasPB');
  if (!folhas || !chave || !caixa || !folhas.querySelector('.picto-kaue, .cena-kaue')) return;
  chave.hidden = false;
  let ligada = false;
  try { ligada = localStorage.getItem('kaue-figuras-pb') === '1'; } catch (e) { /* sem armazenamento */ }
  caixa.checked = ligada;
  folhas.classList.toggle('figuras-pb', ligada);
  caixa.addEventListener('change', () => {
    folhas.classList.toggle('figuras-pb', caixa.checked);
    try { localStorage.setItem('kaue-figuras-pb', caixa.checked ? '1' : '0'); } catch (e) { /* sem armazenamento */ }
  });
}
