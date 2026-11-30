// Kauê — lê no próprio aparelho, sem internet, um arquivo do Word (.docx), do LibreOffice (.odt) ou de texto (.txt).
// Devolve as linhas do documento na ordem, cada uma com o texto, se está toda em negrito e as imagens que ela traz.
// As letras e os números das listas automáticas (a), b), c)… e 1., 2.…) entram no texto, como o professor as vê.

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

// ---------- .zip (o .docx e o .odt são arquivos .zip) ----------
export async function abrirZip(buffer) {
  const u8 = new Uint8Array(buffer);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  let fim = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { fim = i; break; }
  if (fim < 0) throw new Error('Não consegui abrir este arquivo. Salve de novo no Word ou no LibreOffice e tente outra vez.');
  const total = dv.getUint16(fim + 10, true);
  let p = dv.getUint32(fim + 16, true);
  const entradas = new Map();
  const dec = new TextDecoder();
  for (let k = 0; k < total && p + 46 <= u8.length; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const metodo = dv.getUint16(p + 10, true), comp = dv.getUint32(p + 20, true);
    const tn = dv.getUint16(p + 28, true), te = dv.getUint16(p + 30, true), tc = dv.getUint16(p + 32, true), local = dv.getUint32(p + 42, true);
    entradas.set(dec.decode(u8.subarray(p + 46, p + 46 + tn)), { metodo, comp, local });
    p += 46 + tn + te + tc;
  }
  const ler = async nome => {
    const e = entradas.get(nome);
    if (!e) return null;
    const ini = e.local + 30 + dv.getUint16(e.local + 26, true) + dv.getUint16(e.local + 28, true);
    const dados = u8.subarray(ini, ini + e.comp);
    if (e.metodo === 0) return dados.slice();
    if (e.metodo === 8) {
      const s = new Blob([dados]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(s).arrayBuffer());
    }
    throw new Error('Este arquivo usa uma compressão que o Kauê não lê. Salve de novo no Word ou no LibreOffice.');
  };
  return { nomes: [...entradas.keys()], ler, texto: async nome => { const b = await ler(nome); return b ? dec.decode(b) : null; } };
}

const xml = s => (s ? new DOMParser().parseFromString(s, 'application/xml') : null);
const filhos = el => (el ? [...el.children] : []);
const TIPOS_IMAGEM = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
const extensao = n => (n.split('.').pop() || '').toLowerCase();

// número no estilo da lista: 1 → a, A, i, I…
function formatarNumero(n, fmt) {
  const letras = k => { let s = ''; k = Math.max(1, k); while (k > 0) { k--; s = String.fromCharCode(97 + (k % 26)) + s; k = Math.floor(k / 26); } return s; };
  const romano = k => { const v = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let s = ''; for (const [x, r] of v) while (k >= x) { s += r; k -= x; } return s; };
  switch (fmt) {
    case 'lowerLetter': case 'a': return letras(n);
    case 'upperLetter': case 'A': return letras(n).toUpperCase();
    case 'lowerRoman': case 'i': return romano(n);
    case 'upperRoman': case 'I': return romano(n).toUpperCase();
    case 'decimalZero': return String(n).padStart(2, '0');
    default: return String(n);
  }
}

// junta as peças de um parágrafo e corta nas quebras de linha
function montarLinhas(pecas, rotulo) {
  const linhas = [];
  let atual = { texto: rotulo || '', negritos: 0, letras: 0, imagens: [] };
  const fechar = () => { linhas.push(atual); atual = { texto: '', negritos: 0, letras: 0, imagens: [] }; };
  for (const p of pecas) {
    if (p.quebra) { fechar(); continue; }
    if (p.imagem) { atual.imagens.push(p.imagem); continue; }
    const partes = String(p.texto).split('\n');
    partes.forEach((t, k) => {
      if (k > 0) fechar();
      atual.texto += t;
      const n = t.replace(/\s/g, '').length;
      atual.letras += n; if (p.negrito) atual.negritos += n;
    });
  }
  fechar();
  return linhas.map(l => ({ texto: l.texto.replace(/ /g, ' ').replace(/[ \t]+/g, ' ').trim(), negrito: l.letras > 0 && l.negritos === l.letras, imagens: l.imagens }));
}

// ---------- Word (.docx) ----------
async function lerDocx(zip, avisos) {
  const doc = xml(await zip.texto('word/document.xml'));
  if (!doc) throw new Error('Este .docx não tem o texto do documento. Salve de novo no Word e tente outra vez.');
  const rels = new Map(filhos(xml(await zip.texto('word/_rels/document.xml.rels'))?.documentElement).map(r => [r.getAttribute('Id'), r.getAttribute('Target')]));

  // listas automáticas
  const numeracao = xml(await zip.texto('word/numbering.xml'));
  const abstratos = new Map(), nums = new Map();
  if (numeracao) {
    for (const a of numeracao.getElementsByTagNameNS(W, 'abstractNum')) {
      const niveis = new Map();
      for (const lvl of a.getElementsByTagNameNS(W, 'lvl')) {
        const v = (tag) => { const e = lvl.getElementsByTagNameNS(W, tag)[0]; return e ? e.getAttributeNS(W, 'val') ?? e.getAttribute('w:val') : null; };
        niveis.set(Number(lvl.getAttributeNS(W, 'ilvl') ?? lvl.getAttribute('w:ilvl')), { fmt: v('numFmt') || 'decimal', texto: v('lvlText') ?? '', inicio: Number(v('start') ?? 1) });
      }
      abstratos.set(a.getAttributeNS(W, 'abstractNumId') ?? a.getAttribute('w:abstractNumId'), niveis);
    }
    for (const n of numeracao.getElementsByTagNameNS(W, 'num')) {
      const abs = n.getElementsByTagNameNS(W, 'abstractNumId')[0];
      nums.set(n.getAttributeNS(W, 'numId') ?? n.getAttribute('w:numId'), abs ? abs.getAttributeNS(W, 'val') ?? abs.getAttribute('w:val') : null);
    }
  }
  // estilos de parágrafo que já trazem uma lista
  const estilos = xml(await zip.texto('word/styles.xml'));
  const listaDoEstilo = new Map();
  if (estilos) for (const st of estilos.getElementsByTagNameNS(W, 'style')) {
    const np = st.getElementsByTagNameNS(W, 'numPr')[0]; if (!np) continue;
    const id = np.getElementsByTagNameNS(W, 'numId')[0], il = np.getElementsByTagNameNS(W, 'ilvl')[0];
    listaDoEstilo.set(st.getAttributeNS(W, 'styleId') ?? st.getAttribute('w:styleId'), { numId: id ? id.getAttributeNS(W, 'val') : null, ilvl: il ? Number(il.getAttributeNS(W, 'val')) : 0 });
  }
  const contadores = new Map();
  const rotuloDaLista = (numId, ilvl) => {
    const niveis = abstratos.get(nums.get(numId));
    const nivel = niveis && niveis.get(ilvl);
    if (!numId || numId === '0' || !nivel) return '';
    const c = contadores.get(numId) || [];
    c[ilvl] = c[ilvl] == null ? nivel.inicio : c[ilvl] + 1;
    for (let k = ilvl + 1; k < 9; k++) c[k] = null;
    contadores.set(numId, c);
    if (nivel.fmt === 'bullet') return '- ';
    if (nivel.fmt === 'none') return '';
    const t = nivel.texto.replace(/%(\d)/g, (_, d) => { const k = Number(d) - 1; const nv = niveis.get(k) || nivel; return formatarNumero(c[k] ?? nv.inicio, nv.fmt); });
    return t ? t + ' ' : '';
  };

  const val = (el, tag) => { const e = el && [...el.children].find(x => x.localName === tag); return e ? (e.getAttributeNS(W, 'val') ?? e.getAttribute('w:val')) : undefined; };
  const negritoDe = rPr => { if (!rPr) return false; const b = [...rPr.children].find(x => x.localName === 'b'); if (!b) return false; const v = b.getAttributeNS(W, 'val') ?? b.getAttribute('w:val'); return !v || !['0', 'false', 'off'].includes(v); };
  let nImg = 0;
  const imagemDe = async (rid, alt) => {
    const alvo = rels.get(rid); if (!alvo) return null;
    const caminho = alvo.startsWith('/') ? alvo.slice(1) : 'word/' + alvo.replace(/^\.\//, '');
    const ext = extensao(caminho);
    if (!TIPOS_IMAGEM[ext]) { avisos.push(`Uma imagem está em formato ${ext.toUpperCase()}, que o Kauê não lê. Cole a imagem de novo como PNG ou JPG, ou anexe depois.`); return null; }
    const bytes = await zip.ler(caminho); if (!bytes) return null;
    nImg++;
    return { nome: caminho.split('/').pop(), blob: new Blob([bytes], { type: TIPOS_IMAGEM[ext] }), legenda: (alt || '').trim() };
  };

  const linhas = [];
  const paragrafo = async p => {
    const pPr = [...p.children].find(x => x.localName === 'pPr');
    let rotulo = '';
    const np = pPr && [...pPr.children].find(x => x.localName === 'numPr');
    if (np) rotulo = rotuloDaLista(val(np, 'numId'), Number(val(np, 'ilvl') || 0));
    else { const st = val(pPr, 'pStyle'); const l = st && listaDoEstilo.get(st); if (l) rotulo = rotuloDaLista(l.numId, l.ilvl); }
    const pecas = [];
    const percorrer = async el => {
      for (const c of el.children) {
        const n = c.localName;
        if (n === 'del' || n === 'pPr' || n === 'rPr' || n === 'instrText' || n === 'fldChar' || n === 'proofErr' || n === 'bookmarkStart' || n === 'bookmarkEnd') continue;
        if (n === 'r') {
          const neg = negritoDe([...c.children].find(x => x.localName === 'rPr'));
          for (const x of c.children) {
            const m = x.localName;
            if (m === 't') pecas.push({ texto: x.textContent, negrito: neg });
            else if (m === 'tab') pecas.push({ texto: ' ', negrito: neg });
            else if (m === 'br' || m === 'cr') { const tipo = x.getAttributeNS(W, 'type') ?? x.getAttribute('w:type'); if (tipo !== 'page') pecas.push({ quebra: true }); }
            else if (m === 'noBreakHyphen') pecas.push({ texto: '-', negrito: neg });
            else if (m === 'drawing' || m === 'pict' || m === 'object') {
              const blip = x.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main', 'blip')[0];
              const vml = x.getElementsByTagName('v:imagedata')[0];
              const rid = blip ? (blip.getAttributeNS(R, 'embed') || blip.getAttribute('r:embed')) : vml ? (vml.getAttributeNS(R, 'id') || vml.getAttribute('r:id')) : null;
              const pr = x.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', 'docPr')[0];
              const alt = pr ? (pr.getAttribute('descr') || pr.getAttribute('title') || '') : '';
              if (rid) { const im = await imagemDe(rid, /^(imagem|picture|image|figura)\s*\d*$/i.test(alt) ? '' : alt); if (im) pecas.push({ imagem: im }); }
            }
          }
          continue;
        }
        if (c.children.length) await percorrer(c);   // hiperlink, inserção, campo, caixa de conteúdo…
      }
    };
    await percorrer(p);
    linhas.push(...montarLinhas(pecas, rotulo));
  };
  const bloco = async el => {
    for (const c of el.children) {
      const n = c.localName;
      if (n === 'p') await paragrafo(c);
      else if (n === 'tbl') { for (const tr of c.children) if (tr.localName === 'tr') for (const tc of tr.children) if (tc.localName === 'tc') await bloco(tc); }
      else if (n === 'sdt') { const ct = [...c.children].find(x => x.localName === 'sdtContent'); if (ct) await bloco(ct); }
      else if (n === 'customXml' || n === 'smartTag') await bloco(c);
    }
  };
  const corpo = doc.getElementsByTagNameNS(W, 'body')[0];
  await bloco(corpo);
  return { linhas, imagens: nImg };
}

// ---------- LibreOffice (.odt) ----------
const TX = 'urn:oasis:names:tc:opendocument:xmlns:text:1.0';
const ST = 'urn:oasis:names:tc:opendocument:xmlns:style:1.0';
const FO = 'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0';
const XL = 'http://www.w3.org/1999/xlink';
const DR = 'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0';
const SVG = 'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0';

async function lerOdt(zip, avisos) {
  const doc = xml(await zip.texto('content.xml'));
  if (!doc) throw new Error('Este .odt não tem o texto do documento. Salve de novo no LibreOffice e tente outra vez.');
  const estilosDoc = xml(await zip.texto('styles.xml'));
  // estilos de texto em negrito e estilos de lista
  const negritos = new Set();
  const listas = new Map();
  const paiDe = new Map();
  for (const d of [doc, estilosDoc].filter(Boolean)) {
    for (const s of d.getElementsByTagNameNS(ST, 'style')) {
      const nome = s.getAttributeNS(ST, 'name');
      const pai = s.getAttributeNS(ST, 'parent-style-name'); if (pai) paiDe.set(nome, pai);
      const tp = [...s.children].find(x => x.localName === 'text-properties');
      if (tp && /bold|[6-9]00/.test(tp.getAttributeNS(FO, 'font-weight') || '')) negritos.add(nome);
    }
    for (const ls of d.getElementsByTagNameNS(TX, 'list-style')) {
      const niveis = [];
      for (const n of ls.children) {
        const k = Number(n.getAttributeNS(TX, 'level') || 1) - 1;
        if (n.localName === 'list-level-style-bullet') niveis[k] = { tipo: 'marcador' };
        else if (n.localName === 'list-level-style-number') niveis[k] = { tipo: 'numero', fmt: n.getAttributeNS(ST, 'num-format') || '1', antes: n.getAttributeNS(ST, 'num-prefix') || '', depois: n.getAttributeNS(ST, 'num-suffix') || '', inicio: Number(n.getAttributeNS(TX, 'start-value') || 1) };
        else niveis[k] = { tipo: 'nada' };
      }
      listas.set(ls.getAttributeNS(ST, 'name'), niveis);
    }
  }
  const ehNegrito = nome => { let n = nome, k = 0; while (n && k++ < 10) { if (negritos.has(n)) return true; n = paiDe.get(n); } return false; };
  let nImg = 0;
  const imagem = async frame => {
    const img = frame.getElementsByTagNameNS(DR, 'image')[0]; if (!img) return null;
    const href = img.getAttributeNS(XL, 'href') || ''; if (!href || /^https?:/.test(href)) return null;
    const ext = extensao(href);
    if (!TIPOS_IMAGEM[ext]) { avisos.push(`Uma imagem está em formato ${ext.toUpperCase()}, que o Kauê não lê. Cole a imagem de novo como PNG ou JPG, ou anexe depois.`); return null; }
    const bytes = await zip.ler(href.replace(/^\.\//, '')); if (!bytes) return null;
    const alt = (frame.getElementsByTagNameNS(SVG, 'desc')[0] || frame.getElementsByTagNameNS(SVG, 'title')[0] || {}).textContent || '';
    nImg++;
    return { nome: href.split('/').pop(), blob: new Blob([bytes], { type: TIPOS_IMAGEM[ext] }), legenda: alt.trim() };
  };
  const linhas = [];
  const paragrafo = async (p, rotulo = '') => {
    const pecas = [];
    const percorrer = async (el, neg) => {
      for (const c of el.childNodes) {
        if (c.nodeType === 3) { pecas.push({ texto: c.nodeValue, negrito: neg }); continue; }
        if (c.nodeType !== 1) continue;
        const n = c.localName;
        if (n === 's') pecas.push({ texto: ' '.repeat(Number(c.getAttributeNS(TX, 'c') || 1)), negrito: neg });
        else if (n === 'tab') pecas.push({ texto: ' ', negrito: neg });
        else if (n === 'line-break') pecas.push({ quebra: true });
        else if (n === 'span' || n === 'a' || n === 'ruby' || n === 'ruby-base') await percorrer(c, neg || ehNegrito(c.getAttributeNS(TX, 'style-name')));
        else if (n === 'frame') { const im = await imagem(c); if (im) pecas.push({ imagem: im }); }
        else if (n === 'note' || n === 'annotation' || n === 'bookmark' || n === 'soft-page-break') continue;
        else if (c.childNodes.length) await percorrer(c, neg);
      }
    };
    await percorrer(p, ehNegrito(p.getAttributeNS(TX, 'style-name')));
    linhas.push(...montarLinhas(pecas, rotulo));
  };
  const ultimo = new Map();   // numeração que continua de uma lista para a outra
  const lista = async (el, nivel, estilo) => {
    estilo = el.getAttributeNS(TX, 'style-name') || estilo;
    const niveis = listas.get(estilo) || [];
    const def = niveis[nivel] || { tipo: nivel === 0 ? 'marcador' : 'nada' };
    const chave = `${estilo}|${nivel}`;
    let n = el.getAttributeNS(TX, 'continue-numbering') === 'true' && ultimo.has(chave) ? ultimo.get(chave) : (def.inicio || 1) - 1;
    for (const item of el.children) {
      if (item.localName !== 'list-item' && item.localName !== 'list-header') continue;
      const inicio = item.getAttributeNS(TX, 'start-value');
      if (inicio) n = Number(inicio) - 1;
      n++;
      let rotulo = def.tipo === 'marcador' ? '- ' : def.tipo === 'numero' ? `${def.antes}${formatarNumero(n, def.fmt)}${def.depois} ` : '';
      for (const c of item.children) {
        if (c.localName === 'p' || c.localName === 'h') { await paragrafo(c, rotulo); rotulo = ''; }
        else if (c.localName === 'list') await lista(c, nivel + 1, estilo);
      }
    }
    ultimo.set(chave, n);
  };
  const bloco = async el => {
    for (const c of el.children) {
      const n = c.localName;
      if (n === 'p' || n === 'h') await paragrafo(c);
      else if (n === 'list') await lista(c, 0, null);
      else if (n === 'table' || n === 'table-row' || n === 'table-cell' || n === 'section' || n === 'table-rows' || n === 'table-header-rows') await bloco(c);
      else if (n === 'frame') { const im = await imagem(c); if (im) linhas.push({ texto: '', negrito: false, imagens: [im] }); }
    }
  };
  const texto = doc.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0', 'text')[0];
  await bloco(texto);
  return { linhas, imagens: nImg };
}

// ---------- entrada ----------
export async function lerDocumento(arquivo) {
  const nome = arquivo.name || 'arquivo';
  const ext = extensao(nome);
  const avisos = [];
  if (ext === 'doc') throw new Error('Este arquivo é do Word antigo (.doc). No Word, use Arquivo › Salvar como › Documento do Word (.docx) e abra o arquivo novo.');
  if (ext === 'pdf') throw new Error('O Kauê não lê PDF. Abra o modelo no Word ou no LibreOffice e salve como .docx ou .odt.');
  if (ext === 'txt' || ext === 'md' || /^text\//.test(arquivo.type || '')) {
    const t = await arquivo.text();
    return { nome, linhas: t.replace(/\r\n?/g, '\n').split('\n').map(l => ({ texto: l.replace(/ /g, ' ').trim(), negrito: false, imagens: [] })), imagens: 0, avisos };
  }
  const zip = await abrirZip(await arquivo.arrayBuffer());
  let r;
  if (zip.nomes.includes('word/document.xml')) r = await lerDocx(zip, avisos);
  else if (zip.nomes.includes('content.xml')) r = await lerOdt(zip, avisos);
  else throw new Error('Não reconheci este arquivo. Use o modelo do Kauê salvo como .docx (Word) ou .odt (LibreOffice).');
  return { nome, linhas: r.linhas, imagens: r.imagens, avisos };
}
