// Kauê — lê planilhas no próprio aparelho: Excel (.xlsx), LibreOffice (.ods) e texto separado (.csv).
// Devolve as abas com as linhas e os valores de cada célula: texto, número, data (AAAA-MM-DD) ou hora (HH:MM).
// Sem bibliotecas e sem DOM: roda no navegador e no Node.
import { abrirZip } from './ler-documento.js';

// ---------- um leitor de XML bem pequeno: etiquetas, atributos e texto ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const desfazer = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e] ?? m));
export function arvoreXml(texto) {
  const raiz = { nome: '#raiz', attrs: {}, filhos: [] };
  const pilha = [raiz];
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(texto))) {
    const topo = pilha[pilha.length - 1];
    if (m[1] != null) topo.filhos.push(m[1]);
    else if (m[3]) {
      if (m[2]) { if (pilha.length > 1) pilha.pop(); continue; }
      const attrs = {};
      for (const a of m[4].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[a[1]] = desfazer(a[2] ?? a[3]);
      const el = { nome: m[3], attrs, filhos: [] };
      topo.filhos.push(el);
      if (!m[5]) pilha.push(el);
    } else if (m[6] != null) topo.filhos.push(desfazer(m[6]));
  }
  return raiz;
}
const local = n => n.replace(/^.*:/, '');
const els = (el, nome) => (el ? el.filhos.filter(f => typeof f !== 'string' && (f.nome === nome || local(f.nome) === nome)) : []);
const el1 = (el, nome) => els(el, nome)[0] || null;
const todosEls = (el, nome, out = []) => { if (el && typeof el !== 'string') for (const f of el.filhos) if (typeof f !== 'string') { if (f.nome === nome || local(f.nome) === nome) out.push(f); todosEls(f, nome, out); } return out; };
const textoDe = el => (typeof el === 'string' ? el : el ? el.filhos.map(textoDe).join('') : '');

// ---------- datas e horas em número (Excel conta os dias desde 30/12/1899) ----------
const pad = n => String(n).padStart(2, '0');
export const dataDoSerial = n => { const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n * 864e5)); return d.toISOString().slice(0, 10); };
export const horaDaFracao = n => { const min = Math.round((n - Math.floor(n)) * 1440) % 1440; return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`; };

// ---------- Excel ----------
const colunaDe = ref => { let n = 0; for (const c of ref.replace(/\d+/g, '')) n = n * 26 + (c.charCodeAt(0) - 64); return n - 1; };
const FORMATOS_DATA = new Set([14, 15, 16, 17, 22, 27, 30, 36, 50, 57]);
const FORMATOS_HORA = new Set([18, 19, 20, 21, 45, 46, 47]);

async function lerXlsx(zip) {
  const wb = arvoreXml(await zip.texto('xl/workbook.xml') || '');
  const rels = arvoreXml(await zip.texto('xl/_rels/workbook.xml.rels') || '');
  const alvo = new Map(todosEls(rels, 'Relationship').map(r => [r.attrs.Id, r.attrs.Target]));
  const ss = arvoreXml(await zip.texto('xl/sharedStrings.xml') || '');
  const textos = todosEls(ss, 'si').map(si => todosEls(si, 't').map(textoDe).join(''));
  // estilos: quais números são datas ou horas
  const st = arvoreXml(await zip.texto('xl/styles.xml') || '');
  const proprios = new Map(todosEls(st, 'numFmt').map(f => [Number(f.attrs.numFmtId), f.attrs.formatCode || '']));
  const xfs = els(el1(todosEls(st, 'styleSheet')[0], 'cellXfs'), 'xf').map(x => Number(x.attrs.numFmtId || 0));
  const jeito = s => {
    const id = xfs[Number(s) || 0] || 0;
    if (FORMATOS_DATA.has(id)) return 'data';
    if (FORMATOS_HORA.has(id)) return 'hora';
    const f = (proprios.get(id) || '').replace(/"[^"]*"|\[[^\]]*\]/g, '').toLowerCase();
    if (/[dy]/.test(f)) return 'data';
    if (/h|ss/.test(f)) return 'hora';
    return null;
  };
  const abas = [];
  for (const s of todosEls(wb, 'sheet')) {
    const rid = s.attrs['r:id'] || Object.entries(s.attrs).find(([k]) => /:id$/.test(k))?.[1];
    let caminho = alvo.get(rid) || '';
    caminho = caminho.startsWith('/') ? caminho.slice(1) : 'xl/' + caminho.replace(/^\.\//, '');
    const folha = arvoreXml(await zip.texto(caminho) || '');
    const linhas = [];
    for (const row of todosEls(folha, 'row')) {
      const r = Number(row.attrs.r || linhas.length + 1) - 1;
      const linha = [];
      for (const c of els(row, 'c')) {
        const k = c.attrs.r ? colunaDe(c.attrs.r) : linha.length;
        const v = textoDe(el1(c, 'v'));
        let valor;
        if (c.attrs.t === 's') valor = textos[Number(v)] ?? '';
        else if (c.attrs.t === 'inlineStr') valor = todosEls(c, 't').map(textoDe).join('');
        else if (c.attrs.t === 'str' || c.attrs.t === 'e') valor = v;
        else if (c.attrs.t === 'b') valor = v === '1' ? 'Sim' : 'Não';
        else if (v === '') valor = '';
        else {
          const n = Number(v), j = jeito(c.attrs.s);
          valor = j === 'data' && n >= 1 ? dataDoSerial(n) : j === 'hora' || (j === 'data' && n < 1) ? horaDaFracao(n) : n;
        }
        linha[k] = valor;
      }
      linhas[r] = Array.from(linha, x => x ?? '');
    }
    abas.push({ nome: s.attrs.name || `Aba ${abas.length + 1}`, linhas: Array.from(linhas, x => x || []) });
  }
  return abas;
}

// ---------- LibreOffice ----------
async function lerOds(zip) {
  const doc = arvoreXml(await zip.texto('content.xml') || '');
  const abas = [];
  for (const t of todosEls(doc, 'table')) {
    if (t.nome !== 'table:table') continue;
    const linhas = [];
    for (const row of todosEls(t, 'table-row')) {
      const linha = [];
      for (const c of row.filhos.filter(f => typeof f !== 'string' && /table-cell$/.test(f.nome))) {
        const rep = Math.min(Number(c.attrs['table:number-columns-repeated'] || 1), 64);
        const tipo = c.attrs['office:value-type'];
        let valor;
        if (tipo === 'date') valor = (c.attrs['office:date-value'] || '').slice(0, 10);
        else if (tipo === 'time') { const m = /PT(\d+)H(\d+)M/.exec(c.attrs['office:time-value'] || ''); valor = m ? `${pad(m[1] % 24)}:${pad(m[2])}` : ''; }
        else if (tipo === 'float' || tipo === 'percentage' || tipo === 'currency') valor = Number(c.attrs['office:value']);
        else if (tipo === 'boolean') valor = c.attrs['office:boolean-value'] === 'true' ? 'Sim' : 'Não';
        else valor = els(c, 'p').map(p => textoDe(p)).join('\n');
        for (let k = 0; k < rep; k++) linha.push(valor);
      }
      const rep = Math.min(Number(row.attrs['table:number-rows-repeated'] || 1), 500);
      for (let k = 0; k < rep; k++) linhas.push(linha);
    }
    abas.push({ nome: t.attrs['table:name'] || `Aba ${abas.length + 1}`, linhas });
  }
  return abas;
}

// ---------- texto separado (.csv) ----------
export function lerCsv(texto, nome = 'Planilha') {
  const t = texto.replace(/^﻿/, '');
  const primeira = t.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].map(s => [s, primeira.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const linhas = [];
  let linha = [], campo = '', aspas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (aspas) { if (c === '"' && t[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') aspas = false; else campo += c; continue; }
    if (c === '"' && campo === '') aspas = true;
    else if (c === sep) { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo !== '' || linha.length) { linha.push(campo); linhas.push(linha); }
  return [{ nome, linhas }];
}

// um arquivo (File ou { name, arrayBuffer() }) → { nome, abas }
export async function lerPlanilha(arquivo) {
  const nome = arquivo.name || 'planilha';
  const ext = (nome.split('.').pop() || '').toLowerCase();
  if (ext === 'xls') throw new Error('Este é o formato antigo do Excel (.xls). No Excel, use Arquivo › Salvar como › Pasta de Trabalho do Excel (.xlsx) e abra de novo.');
  const buffer = await arquivo.arrayBuffer();
  if (ext === 'csv' || ext === 'txt') return { nome, abas: lerCsv(new TextDecoder().decode(buffer), nome.replace(/\.\w+$/, '')) };
  const zip = await abrirZip(buffer);
  if (zip.nomes.includes('xl/workbook.xml')) return { nome, abas: await lerXlsx(zip) };
  if (zip.nomes.includes('content.xml')) return { nome, abas: await lerOds(zip) };
  throw new Error('Não reconheci esta planilha. Use o modelo da agenda salvo como .xlsx (Excel), .ods (LibreOffice) ou .csv.');
}
