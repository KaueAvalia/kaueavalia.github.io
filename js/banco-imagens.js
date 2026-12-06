// Kauê — banco de imagens do Apoio visual: pictogramas, personagens e balões, desenhados do zero para o Kauê.
// Arquivo gerado por ferramentas/montar_banco.py a partir de apoio-visual/banco. Não edite aqui.

// ===== desenhos.js =====
// Kauê · Apoio visual · desenhos do banco de imagens (pictogramas, personagens e balões)
// Todos desenhados do zero para o Kauê. Cada figura é um SVG gerado por código: leve e offline.
const J = '#16202A', P = '#F1EAD8', U = '#C4462D', UC = '#E0603F', M = '#2B6C4E', C = '#545C63';
const S = `stroke="${J}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
const svg = (body, vb = '0 0 120 120') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
let uid = 0;

function estrela(cx, cy, R, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' ';
  }
  return d + 'Z';
}
const lapisH = (x, y, s = 1, cor = U) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M20 -12 H82 V12 H20 Z" fill="${cor}" ${S}/>
  <path d="M20 -4 H82 M20 4 H82" stroke="#A8381F" stroke-width="2.5"/>
  <path d="M0 0 L20 -12 L20 12 Z" fill="${P}" ${S}/>
  <path d="M0 0 L7 -4.2 L7 4.2 Z" fill="${J}"/>
  <rect x="82" y="-12" width="9" height="24" fill="#B9C0C6" ${S}/>
  <rect x="91" y="-12" width="13" height="24" rx="5" fill="#E9B7AE" ${S}/></g>`;
const maca = (x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M60 40 Q58 26 64 16" fill="none" ${S}/>
  <path d="M64 27 Q80 12 94 21 Q80 35 64 27 Z" fill="#5E9A7B" ${S}/>
  <path d="M60 40 C40 26 16 36 18 62 C20 88 40 106 52 104 C56 103 58 100 60 100 C62 100 64 103 68 104 C80 106 100 88 102 62 C104 36 80 26 60 40 Z" fill="${UC}" ${S}/>
  <ellipse cx="38" cy="56" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(20 38 56)"/></g>`;

const PICTOS = {
  leia: `<path d="M14 52 Q37 44 60 54 Q83 44 106 52 L106 104 Q83 96 60 106 Q37 96 14 104 Z" fill="${P}" ${S}/>
    <path d="M60 54 V106" fill="none" ${S}/>
    <path d="M24 67 Q37 63 50 67 M24 79 Q37 75 50 79 M24 91 Q37 87 50 91 M70 67 Q83 63 96 67 M70 79 Q83 75 96 79 M70 91 Q83 87 96 91" stroke="${C}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M36 26 Q60 6 84 26 Q60 46 36 26 Z" fill="#fff" ${S}/><circle cx="60" cy="26" r="8" fill="${J}"/>`,
  escreva: `<path d="M12 104 H108" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M14 92 q6 -14 12 0 t12 0 t12 0 t10 -2" fill="none" stroke="${J}" stroke-width="4.5" stroke-linecap="round"/>
    <g transform="translate(62 90) rotate(-55)">${lapisH(0, 0, 0.82).replace(/^<g transform="translate\(0 0\) scale\(0.82\)">/, '<g transform="scale(0.82)">')}</g>`,
  circule: `<path d="${estrela(60, 60, 24, 11)}" fill="${P}" ${S}/>
    <path d="M60 17 A46 42 0 1 1 29 28" fill="none" stroke="${U}" stroke-width="7" stroke-linecap="round"/>
    <path d="M37 20 L32 37 L19 25 Z" fill="${U}" stroke="${U}" stroke-width="3" stroke-linejoin="round"/>`,
  'marque X': `<rect x="26" y="26" width="68" height="68" rx="10" fill="#fff" ${S}/>
    <path d="M42 42 L78 78 M78 42 L42 78" stroke="${U}" stroke-width="9" stroke-linecap="round"/>`,
  ligue: `<circle cx="24" cy="32" r="13" fill="#A9CDB9" ${S}/>
    <rect x="11" y="74" width="26" height="26" rx="4" fill="${P}" ${S}/>
    <rect x="83" y="19" width="26" height="26" rx="4" fill="${P}" ${S}/>
    <circle cx="96" cy="87" r="13" fill="#A9CDB9" ${S}/>
    <path d="M40 34 C66 38 58 84 80 86" fill="none" stroke="${U}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="40" cy="34" r="5" fill="${U}"/><circle cx="80" cy="86" r="5" fill="${U}"/>`,
  pinte: (() => { const id = 'cp' + (++uid); return `<defs><clipPath id="${id}"><path d="M52 104 C14 80 8 58 22 44 C34 32 48 38 52 50 C56 38 70 32 82 44 C96 58 90 80 52 104 Z"/></clipPath></defs>
    <path d="M52 104 C14 80 8 58 22 44 C34 32 48 38 52 50 C56 38 70 32 82 44 C96 58 90 80 52 104 Z" fill="#fff"/>
    <g clip-path="url(#${id})"><path d="M8 52 L44 38 L10 70 L52 54 L18 88 L60 70 L34 104" fill="none" stroke="${UC}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>
    <path d="M52 104 C14 80 8 58 22 44 C34 32 48 38 52 50 C56 38 70 32 82 44 C96 58 90 80 52 104 Z" fill="none" ${S}/>
    <g transform="translate(66 50) rotate(-52)"><path d="M0 0 L12 -9 H58 V9 H12 Z" fill="${UC}" ${S}/><rect x="26" y="-9" width="16" height="18" fill="${P}" ${S}/></g>`; })(),
  conte: `<text x="28" y="44" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="26" fill="${J}">1</text>
    <text x="60" y="44" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="26" fill="${J}">2</text>
    <text x="92" y="44" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="26" fill="${J}">3</text>
    <circle cx="28" cy="78" r="13" fill="${UC}" ${S}/><circle cx="60" cy="78" r="13" fill="${UC}" ${S}/><circle cx="92" cy="78" r="13" fill="${UC}" ${S}/>
    <path d="M18 104 H102" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>`,
  recorte: `<path d="M8 100 H112" stroke="${J}" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/>
    <path d="M33 38 L100 72 M33 64 L100 30" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M33 38 L100 72 M33 64 L100 30" stroke="#C9D0D6" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="22" cy="32" r="12" fill="${U}" ${S}/><circle cx="22" cy="70" r="12" fill="${U}" ${S}/>
    <circle cx="22" cy="32" r="4.5" fill="#fff"/><circle cx="22" cy="70" r="4.5" fill="#fff"/>
    <circle cx="66" cy="51" r="4.5" fill="${J}"/>`,
  'maçã': maca(),
  'lápis': lapisH(8, 60),
  livro: `<rect x="38" y="22" width="62" height="88" rx="5" fill="#fff" ${S}/>
    <path d="M90 30 V102 M46 102 H90" stroke="${C}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="24" y="12" width="64" height="88" rx="6" fill="${M}" ${S}/>
    <path d="M35 12 V100" stroke="${J}" stroke-width="4"/>
    <rect x="47" y="32" width="31" height="12" rx="3" fill="${P}" stroke="${J}" stroke-width="3.5"/>`,
  casa: `<rect x="26" y="56" width="68" height="48" fill="${P}" ${S}/>
    <path d="M14 60 L60 20 L106 60 Z" fill="${U}" ${S}/>
    <rect x="52" y="74" width="18" height="30" fill="${M}" ${S}/>
    <rect x="32" y="66" width="14" height="14" fill="#CFE3EE" stroke="${J}" stroke-width="3.5"/>
    <rect x="76" y="66" width="12" height="14" fill="#CFE3EE" stroke="${J}" stroke-width="3.5"/>`,
  escola: `<path d="M60 30 V8" ${S}/><path d="M60 9 L82 14 L60 20 Z" fill="${U}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="10" y="52" width="100" height="52" fill="${P}" ${S}/>
    <rect x="42" y="30" width="36" height="74" fill="#FBF8F1" ${S}/>
    <circle cx="60" cy="48" r="10" fill="#fff" stroke="${J}" stroke-width="3.5"/><path d="M60 48 V41 M60 48 L65 51" stroke="${J}" stroke-width="3" stroke-linecap="round"/>
    <rect x="52" y="80" width="16" height="24" fill="${M}" ${S}/>
    <rect x="18" y="62" width="14" height="12" fill="#CFE3EE" stroke="${J}" stroke-width="3"/><rect x="18" y="82" width="14" height="12" fill="#CFE3EE" stroke="${J}" stroke-width="3"/>
    <rect x="88" y="62" width="14" height="12" fill="#CFE3EE" stroke="${J}" stroke-width="3"/><rect x="88" y="82" width="14" height="12" fill="#CFE3EE" stroke="${J}" stroke-width="3"/>`,
  'água': `<path d="M37 50 L83 50 L77 104 L43 104 Z" fill="#9CC7E0"/>
    <path d="M37 50 Q48 45 60 50 T83 50" fill="none" stroke="#5E95B8" stroke-width="3"/>
    <path d="M32 20 L88 20 L78 106 L42 106 Z" fill="none" ${S}/>
    <path d="M44 30 L48 92" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
  'relógio': `<circle cx="60" cy="62" r="44" fill="#fff" ${S}/>
    <path d="M60 24 V31 M60 93 V100 M22 62 H29 M91 62 H98" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M60 62 V36" stroke="${J}" stroke-width="6" stroke-linecap="round"/><path d="M60 62 L80 72" stroke="${U}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="60" cy="62" r="5" fill="${J}"/>`,
  chuva: `<path d="M30 70 C12 70 12 46 30 46 C30 28 54 22 64 36 C72 24 96 28 94 46 C110 46 110 70 94 70 Z" fill="#E3E7EA" ${S}/>
    <path d="M38 82 Q32 92 38 96 Q44 92 38 82 Z M60 86 Q54 96 60 100 Q66 96 60 86 Z M82 82 Q76 92 82 96 Q88 92 82 82 Z" fill="#9CC7E0" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`,
};
const picto = nome => svg(PICTOS[nome]);

// ---------- personagens (busto 200 x 224, estilo infantil de traço grosso) ----------
// Tons de pele pensados para a impressão em preto e branco: pele negra num marrom médio, que contrasta com o cabelo
// e o contorno pretos; pele indígena mais avermelhada que a parda.
const PELE = { negra: ['#9B6443', '#A36C4C', '#956042'], parda: ['#C99A72', '#C4926A'], indigena: '#C2704A', branca: ['#F4CDB0', '#F6D5BE', '#F3D7BE', '#F1C7A5'] };
const TURMA = {
  'Prof. Gael':  { papel: 'professor', grupo: 'prof', idade: 'idoso', pele: PELE.branca[3], cabelo: '#B4ACA4', estilo: 'calvo', roupa: '#545C63', camisa: P, oculos: true, bigode: '#D9D3CC', rugas: true, testa: true },
  'Prof.ª Jade': { papel: 'professora', grupo: 'prof', idade: 'jovem', pele: PELE.negra[1], cabelo: '#17110F', estilo: 'longoLiso', roupa: '#8C2F3A', brinco: true },
  Ruby: { papel: 'aluna da EJA', grupo: 'eja', idade: 'idoso', pele: PELE.negra[2], cabelo: '#CFCAC4', estilo: 'afro', roupa: '#B5527A', gordinho: true, brinco: true, rugas: true, sulcos: true },
  Eric: { papel: 'aluno da EJA', grupo: 'eja', idade: 'jovem', pele: PELE.parda[1], cabelo: '#1E1714', estilo: 'curto', roupa: '#4F6D7A', magro: true, oculos: true, barba: true },
  Davi: { papel: 'aluno', grupo: 'aluno', idade: 'aluno', pele: PELE.negra[0], cabelo: '#1E1714', estilo: 'afro', roupa: M },
  Alex: { papel: 'aluno', grupo: 'aluno', idade: 'aluno', pele: PELE.branca[0], cabelo: '#DDB062', estilo: 'topete', roupa: '#5E8FC2', gordinho: true },
  Igor: { papel: 'aluno, adolescente', grupo: 'aluno', idade: 'adolescente', pele: PELE.parda[0], cabelo: '#1E1714', estilo: 'espetado', roupa: '#2F4A6D' },
  'Laís': { papel: 'aluna', grupo: 'aluno', idade: 'aluno', pele: PELE.branca[1], cabelo: '#C9562C', estilo: 'longoLado', roupa: '#3E8F84', oculos: true, sardas: true },
  'Cléo': { papel: 'aluna, criança', grupo: 'aluno', idade: 'crianca', pele: PELE.indigena, cabelo: '#15110F', estilo: 'longoFranja', roupa: U },
  Olga: { papel: 'aluna, adolescente', grupo: 'aluno', idade: 'adolescente', pele: PELE.branca[2], cabelo: '#15110F', estilo: 'rabo', roupa: '#8E77B5' },
  Noah: { papel: 'aluno, adolescente', grupo: 'aluno', idade: 'adolescente', pele: PELE.branca[3], cabelo: '#6B5444', estilo: 'raspado', roupa: '#D9822B' },
  Malu: { papel: 'aluna, adolescente', grupo: 'aluno', idade: 'adolescente', pele: PELE.branca[0], cabelo: '#E8C46A', estilo: 'chanel', roupa: '#E58FA6' },
};
const escura = p => parseInt(p.pele.slice(1, 3), 16) < 0xB0;
const nuvem = (pts, cor, borda = true) => {
  const comBorda = borda ? pts.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${cor}" ${S}/>`).join('') : '';
  return comBorda + pts.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r - 2.6}" fill="${cor}"/>`).join('');
};
const IDADES = {
  crianca:     { cy: 98, rx: 57, ry: 53, ey: 106, ex: [78, 122], s: 1.08, my: 130, ny: 119, corpo: 'crianca' },
  aluno:       { cy: 96, rx: 58, ry: 55, ey: 104, ex: [77, 123], s: 1, my: 129, ny: 117, corpo: 'aluno' },
  adolescente: { cy: 92, rx: 54, ry: 57, ey: 99, ex: [79, 121], s: 0.95, my: 126, ny: 113, corpo: 'adolescente' },
  jovem:       { cy: 88, rx: 51, ry: 56, ey: 94, ex: [81, 119], s: 0.95, my: 121, ny: 108, corpo: 'adulto' },
  idoso:       { cy: 88, rx: 50, ry: 56, ey: 93, ex: [82, 118], s: 0.88, my: 124, ny: 107, corpo: 'adulto' },
};
function geo(p) {
  const g = { ...IDADES[p.idade], ex: [...IDADES[p.idade].ex] };
  if (p.gordinho) g.rx += 6;
  if (p.magro) { g.rx -= 4; g.ex = [g.ex[0] + 1, g.ex[1] - 1]; }
  g.orelha = [100 - g.rx + 1, 100 + g.rx - 1, g.ey + 2];
  // o cabelo é desenhado para a cabeça do aluno (cy 96, rx 58, ry 55) e ajustado a cada rosto
  g.ajuste = `translate(100 ${g.cy}) scale(${(g.rx / 58).toFixed(3)} ${(g.ry / 55).toFixed(3)}) translate(-100 -96)`;
  return g;
}
const ajustado = (g, d) => d ? `<g transform="${g.ajuste}">${d}</g>` : '';
const LONGO_ATRAS = c => `<path d="M42 100 C36 58 64 30 100 30 C136 30 164 58 158 100 C164 140 170 182 158 206 C148 200 140 200 130 202 L130 169 L70 169 L70 202 C60 200 52 200 42 206 C30 182 36 140 42 100 Z" fill="${c}" ${S}/>`;
function cabeloAtras(p) {
  const c = p.cabelo;
  switch (p.estilo) {
    case 'afro': {
      const pts = [];
      for (let a = 160; a <= 380; a += 14) { const t = a * Math.PI / 180; pts.push([100 + 62 * Math.cos(t), 84 + 50 * Math.sin(t), 23]); }
      pts.push([100, 52, 40]);
      return nuvem(pts, c);
    }
    case 'longoLado': case 'longoFranja': case 'longoLiso': return LONGO_ATRAS(c);
    case 'rabo': return `<path d="M128 46 C172 34 194 92 180 146 C175 166 160 176 150 166 C166 126 164 84 130 66 Z" fill="${c}" ${S}/>`;
    // chanel: corte reto na altura do queixo
    case 'chanel': return `<path d="M42 100 C36 58 64 30 100 30 C136 30 164 58 158 100 C160 118 160 134 160 148 Q146 154 132 150 L132 128 L68 128 L68 150 Q54 154 40 148 C40 134 40 118 42 100 Z" fill="${c}" ${S}/>`;
    default: return '';
  }
}
function cabeloFrente(p) {
  const c = p.cabelo;
  switch (p.estilo) {
    case 'afro': return `<path d="M43 100 C40 58 66 38 100 38 C134 38 160 58 157 100 C150 80 130 66 100 66 C70 66 50 80 43 100 Z" fill="${c}"/><path d="M43 100 C50 80 70 66 100 66 C130 66 150 80 157 100" fill="none" ${S}/>`;
    case 'topete': return `<path d="M43 104 C38 58 64 36 100 36 C136 36 162 58 157 104 C152 86 142 74 130 68 C118 78 88 80 66 70 C56 78 48 90 43 104 Z" fill="${c}" ${S}/>
      <path d="M92 40 Q98 18 120 24 Q108 30 108 42 Z" fill="${c}" ${S}/>
      <path d="M78 52 Q96 46 112 54" fill="none" stroke="#B98A3E" stroke-width="3" stroke-linecap="round"/>`;
    case 'espetado': return `<path d="M43 104 C38 58 64 36 100 36 C136 36 162 58 157 104 L150 84 L142 92 L136 72 L124 80 L116 64 L106 76 L96 62 L86 76 L76 66 L68 82 L58 74 L52 90 Z" fill="${c}" ${S}/>`;
    case 'curto': return `<path d="M44 98 C40 56 66 38 100 38 C134 38 160 56 156 98 C152 80 140 70 128 66 C110 72 90 72 72 66 C60 70 50 82 44 98 Z" fill="${c}" ${S}/>`;
    case 'longoLado': return `<path d="M44 100 C42 56 68 36 100 36 C132 36 158 56 156 100 C148 76 130 62 114 60 C102 74 76 82 56 80 C51 86 47 92 44 100 Z" fill="${c}" ${S}/>`;
    case 'longoLiso': return `<path d="M44 100 C42 56 68 36 100 36 C132 36 158 56 156 100 C150 74 130 56 106 54 C98 70 74 80 56 82 C51 87 47 93 44 100 Z" fill="${c}" ${S}/>`;
    case 'longoFranja': return `<path d="M43 100 C40 56 66 36 100 36 C134 36 160 56 157 100 L150 100 C150 88 148 82 145 77 L55 77 C52 82 50 88 50 100 Z" fill="${c}" ${S}/>`;
    case 'rabo': return `<path d="M44 102 C40 56 66 35 100 35 C134 35 160 56 156 102 C152 80 138 62 118 58 C96 55 72 64 58 80 C52 87 47 94 44 102 Z" fill="${c}" ${S}/>
      <rect x="130" y="44" width="16" height="22" rx="6" fill="${U}" stroke="${J}" stroke-width="4" transform="rotate(-28 138 55)"/>`;
    // raspado: cabelo bem curtinho, colado na cabeça, com a pele aparecendo
    case 'raspado': return `<path d="M45 94 C42 56 66 40 100 40 C134 40 158 56 155 94 C150 76 132 66 100 66 C68 66 50 76 45 94 Z" fill="${c}" fill-opacity=".8"/>
      <path d="M45 94 C42 56 66 40 100 40 C134 40 158 56 155 94" fill="none" ${S}/>
      <path d="M56 66 l2 -2 M70 56 l2 -2 M86 50 l2 -2 M104 49 l2 -2 M120 53 l2 -2 M136 60 l2 -2 M148 72 l2 -2 M64 74 l2 -2 M96 58 l2 -2 M128 64 l2 -2" stroke="${J}" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
    case 'chanel': return `<path d="M44 102 C42 56 68 36 100 36 C132 36 158 56 156 102 C150 78 132 62 112 58 C100 72 76 80 56 82 C51 88 47 94 44 102 Z" fill="${c}" ${S}/>
      <path d="M104 44 Q96 56 82 64 M124 52 Q134 62 144 80" fill="none" stroke="#C9A24A" stroke-width="3" stroke-linecap="round"/>
      <rect x="130" y="62" width="16" height="7" rx="3" fill="${U}" stroke="${J}" stroke-width="3" transform="rotate(30 138 65)"/>`;
    case 'calvo': return `<path d="M45 96 C43 80 48 70 56 64 C54 78 56 92 62 106 C54 108 48 104 45 96 Z M155 96 C157 80 152 70 144 64 C146 78 144 92 138 106 C146 108 152 104 155 96 Z" fill="${c}" ${S}/>
      <path d="M70 54 Q84 44 98 43" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/>`;
    default: return '';
  }
}
let SIMPLES = false;
function olho(x, y, s = 1, dx = 0, dy = 0) {
  if (SIMPLES) s *= 1.12;
  return `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${8 * s}" ry="${10.5 * s}" fill="${J}"/>`
    + `<circle cx="${x + dx + 2.6 * s}" cy="${y + dy - 4 * s}" r="${3.4 * s}" fill="#fff"/>` + (SIMPLES ? '' : `<circle cx="${x + dx - 2.8 * s}" cy="${y + dy + 3.8 * s}" r="${1.6 * s}" fill="#fff"/>`);
}
function barba(p, g) {
  if (!p.barba) return '';
  const pt = a => { const t = a * Math.PI / 180; return [(100 + g.rx * Math.cos(t)).toFixed(1), (g.cy + g.ry * Math.sin(t)).toFixed(1)]; };
  const [lx, ly] = pt(168), [rx_, ry_] = pt(12);
  return `<path d="M${lx} ${ly} A${g.rx} ${g.ry} 0 0 0 ${rx_} ${ry_} L${100 + g.rx * 0.62} ${g.my - 6} Q100 ${g.my + 24} ${100 - g.rx * 0.62} ${g.my - 6} Z" fill="${p.cabelo}" ${S}/>`;
}
function rosto(p, g, expr) {
  const [xl, xr] = g.ex, y = g.ey, m = g.my, s = g.s;
  const sob = d => `<path d="${d}" fill="none" stroke="${J}" stroke-width="4.5" stroke-linecap="round"/>`;
  const boca = (d, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${J}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sb = y - 18 * s;
  const corBochecha = escura(p) ? '#B4463C' : '#F07F6B', op = escura(p) ? 0.36 : 0.42;
  const bochecha = `<ellipse cx="${xl - 7}" cy="${y + 15}" rx="9" ry="5.5" fill="${corBochecha}" opacity="${op}"/><ellipse cx="${xr + 7}" cy="${y + 15}" rx="9" ry="5.5" fill="${corBochecha}" opacity="${op}"/>`;
  const sardas = p.sardas && !SIMPLES ? [[-14, 13], [-8, 17], [-2, 12]].flatMap(([dx, dy]) => [[xl + dx, y + dy], [xr - dx, y + dy]])
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.8" fill="#B8693F"/>`).join('') : '';
  let olhos, sobr, b;
  switch (expr) {
    case 'feliz':
      olhos = [xl, xr].map(x => `<path d="M${x - 9 * s} ${y + 2} Q${x} ${y - 10 * s} ${x + 9 * s} ${y + 2}" fill="none" stroke="${J}" stroke-width="4.5" stroke-linecap="round"/>`).join('');
      sobr = sob(`M${xl - 9} ${sb - 2} Q${xl} ${sb - 7} ${xl + 9} ${sb - 3} M${xr - 9} ${sb - 3} Q${xr} ${sb - 7} ${xr + 9} ${sb - 2}`);
      b = boca(`M${100 - 13} ${m - 4} Q100 ${m + 16} ${100 + 13} ${m - 4} Z`, '#8E3A2C') + `<path d="M${100 - 6} ${m + 6} Q100 ${m + 1} ${100 + 6} ${m + 6} Q100 ${m + 9} ${100 - 6} ${m + 6} Z" fill="#E98A80"/>`;
      break;
    case 'triste':
      olhos = olho(xl, y + 1, s) + olho(xr, y + 1, s) + `<path d="M${xr + 9} ${y + 9} Q${xr + 4} ${y + 18} ${xr + 9} ${y + 21} Q${xr + 14} ${y + 18} ${xr + 9} ${y + 9} Z" fill="#9CC7E0" stroke="${J}" stroke-width="2.5"/>`;
      sobr = sob(`M${xl - 9} ${sb + 3} L${xl + 8} ${sb - 3} M${xr - 8} ${sb - 3} L${xr + 9} ${sb + 3}`);
      b = boca(`M${100 - 9} ${m + 6} Q100 ${m - 3} ${100 + 9} ${m + 6}`);
      break;
    case 'pensando':
      olhos = olho(xl, y, 0.9 * s, 3, -3) + olho(xr, y, 0.9 * s, 3, -3);
      sobr = sob(`M${xl - 9} ${sb + 1} L${xl + 8} ${sb + 1} M${xr - 8} ${sb - 3} Q${xr} ${sb - 9} ${xr + 9} ${sb - 4}`);
      b = boca(`M${100 - 5} ${m + 2} Q${100 + 4} ${m - 2} ${100 + 11} ${m + 1}`);
      break;
    case 'surpreso':
      olhos = olho(xl, y, 1.15 * s) + olho(xr, y, 1.15 * s);
      sobr = sob(`M${xl - 9} ${sb - 5} Q${xl} ${sb - 11} ${xl + 9} ${sb - 6} M${xr - 9} ${sb - 6} Q${xr} ${sb - 11} ${xr + 9} ${sb - 5}`);
      b = `<ellipse cx="100" cy="${m + 2}" rx="6.5" ry="8.5" fill="#8E3A2C" stroke="${J}" stroke-width="4"/>`;
      break;
    case 'bravo':
      olhos = olho(xl, y + 2, 0.9 * s) + olho(xr, y + 2, 0.9 * s);
      sobr = sob(`M${xl - 10} ${sb - 2} L${xl + 9} ${sb + 6} M${xr - 9} ${sb + 6} L${xr + 10} ${sb - 2}`);
      b = boca(`M${100 - 10} ${m + 5} Q100 ${m - 2} ${100 + 10} ${m + 5}`);
      break;
    default:
      olhos = olho(xl, y, s) + olho(xr, y, s);
      sobr = sob(`M${xl - 8} ${sb} Q${xl} ${sb - 4} ${xl + 8} ${sb} M${xr - 8} ${sb} Q${xr} ${sb - 4} ${xr + 8} ${sb}`);
      b = boca(`M${100 - 9} ${m} Q100 ${m + 8} ${100 + 9} ${m}`);
  }
  const fino = d => `<path d="${d}" fill="none" stroke="${J}" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`;
  const rugas = p.rugas && !SIMPLES ? fino(`M${xl - 15} ${y - 2} l-6 -3 M${xl - 15} ${y + 4} l-6 3 M${xr + 15} ${y - 2} l6 -3 M${xr + 15} ${y + 4} l6 3`) : '';
  const testa = p.testa && !SIMPLES ? fino(`M84 ${g.cy - 34} Q100 ${g.cy - 38} 116 ${g.cy - 34} M88 ${g.cy - 26} Q100 ${g.cy - 29} 112 ${g.cy - 26}`) : '';
  const sulcos = p.sulcos && !SIMPLES ? fino(`M88 ${g.ny + 4} Q81 ${m - 2} 86 ${m + 8} M112 ${g.ny + 4} Q119 ${m - 2} 114 ${m + 8}`) : '';
  const nariz = `<path d="M96 ${g.ny} Q100 ${g.ny + 4} 104 ${g.ny}" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>`;
  const n = g.ny;
  const bigode = p.bigode ? `<path d="M100 ${n + 5} C90 ${n + 1} 78 ${n + 5} 76 ${n + 13} C86 ${n + 14} 94 ${n + 11} 100 ${n + 9} C106 ${n + 11} 114 ${n + 14} 124 ${n + 13} C122 ${n + 5} 110 ${n + 1} 100 ${n + 5} Z" fill="${p.bigode}" ${S} stroke-width="4"/>`
    : p.barba ? `<path d="M86 ${n + 9} Q100 ${n + 3} 114 ${n + 9} Q100 ${n + 12} 86 ${n + 9} Z" fill="${p.cabelo}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>` : '';
  return bochecha + sardas + testa + rugas + sulcos + olhos + sobr + nariz + b + bigode;
}
function oculos(p, g) {
  if (!p.oculos) return '';
  const [xl, xr] = g.ex, y = g.ey;
  if (p.idade === 'jovem' || p.idade === 'idoso') return `<rect x="${xl - 15}" y="${y - 12}" width="30" height="25" rx="10" fill="#fff" fill-opacity=".18" stroke="${J}" stroke-width="4"/><rect x="${xr - 15}" y="${y - 12}" width="30" height="25" rx="10" fill="#fff" fill-opacity=".18" stroke="${J}" stroke-width="4"/><path d="M${xl + 15} ${y - 1} Q100 ${y - 5} ${xr - 15} ${y - 1}" fill="none" stroke="${J}" stroke-width="4"/>`;
  return `<circle cx="${xl}" cy="${y}" r="16" fill="#fff" fill-opacity=".18" stroke="${J}" stroke-width="4"/><circle cx="${xr}" cy="${y}" r="16" fill="#fff" fill-opacity=".18" stroke="${J}" stroke-width="4"/><path d="M${xl + 16} ${y - 2} Q100 ${y - 7} ${xr - 16} ${y - 2}" fill="none" stroke="${J}" stroke-width="4"/>`;
}
const CORPOS = {
  crianca:     { pesc: [91, 138, 18, 32], tronco: 'M48 226 C48 190 72 170 100 170 C128 170 152 190 152 226 Z', gola: 'M87 172 Q100 185 113 172' },
  aluno:       { pesc: [90, 140, 20, 30], tronco: 'M40 226 C40 184 68 164 100 164 C132 164 160 184 160 226 Z', gola: 'M85 166 Q100 181 115 166',
                 gordo: 'M28 226 C28 180 62 160 100 160 C138 160 172 180 172 226 Z' },
  adolescente: { pesc: [90, 134, 20, 34], tronco: 'M36 226 C36 182 66 162 100 162 C134 162 164 182 164 226 Z', gola: 'M85 164 Q100 179 115 164' },
  adulto:      { pesc: [89, 128, 22, 40], tronco: 'M26 226 C26 184 58 162 100 162 C142 162 174 184 174 226 Z', gola: 'M80 163 Q100 186 120 163',
                 gordo: 'M12 226 C12 178 52 156 100 156 C148 156 188 178 188 226 Z', magro: 'M36 226 C36 186 64 164 100 164 C136 164 164 186 164 226 Z' },
};
function corpo(p, g) {
  const c = CORPOS[g.corpo], [x, y, w, h] = c.pesc;
  const tronco = `<path d="${(p.gordinho && c.gordo) || (p.magro && c.magro) || c.tronco}" fill="${p.roupa}" ${S}/>`;
  const gola = p.camisa
    ? `<path d="M82 163 L100 200 L118 163 Z" fill="${p.camisa}" ${S}/><path d="M82 163 L92 182 L78 178 Z M118 163 L108 182 L122 178 Z" fill="#fff" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`
    : `<path d="${c.gola}" fill="${p.pele}" ${S}/>`;
  return { tronco, pesc: `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${p.pele}" ${S}/>` + gola };
}
function personagem(nome, expr = 'neutro', simples = false) {
  SIMPLES = simples;
  const p = TURMA[nome], g = geo(p), c = corpo(p, g);
  const orelhas = `<ellipse cx="${g.orelha[0]}" cy="${g.orelha[2]}" rx="9" ry="12" fill="${p.pele}" ${S}/><ellipse cx="${g.orelha[1]}" cy="${g.orelha[2]}" rx="9" ry="12" fill="${p.pele}" ${S}/>`;
  const brinco = p.brinco ? `<circle cx="${g.orelha[0]}" cy="${g.orelha[2] + 15}" r="5" fill="${P}" stroke="${J}" stroke-width="3"/><circle cx="${g.orelha[1]}" cy="${g.orelha[2] + 15}" r="5" fill="${P}" stroke="${J}" stroke-width="3"/>` : '';
  const cabeca = `<ellipse cx="100" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="${p.pele}" ${S}/>`;
  const atras = ajustado(g, cabeloAtras(p));
  return (p.estilo === 'rabo' ? atras : '') + c.tronco + (p.estilo !== 'rabo' ? atras : '') + c.pesc
    + orelhas + brinco + cabeca + barba(p, g) + ajustado(g, cabeloFrente(p)) + rosto(p, g, expr) + oculos(p, g);
}
const busto = (nome, expr, simples) => svg(personagem(nome, expr, simples), '0 0 200 226');

// ---------- balões ----------
const txt = (x, y, linhas, tam = 22, peso = 700, anc = 'middle') => linhas.map((l, i) =>
  `<text x="${x}" y="${y + i * tam * 1.25}" text-anchor="${anc}" font-family="Atkinson Hyperlegible Next" font-weight="${peso}" font-size="${tam}" fill="${J}">${l}</text>`).join('');
function balaoFala(x, y, w, h, bx, by, linhas, tam = 22) {
  const r = 22, tx = Math.min(Math.max(bx, x + 30), x + w - 60);
  const d = `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${tx + 34} L${bx} ${by} L${tx + 8} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
  const total = linhas.length * tam * 1.25;
  return `<path d="${d}" fill="#fff" ${S}/>` + txt(x + w / 2, y + h / 2 - total / 2 + tam * 0.95, linhas, tam);
}
function balaoPensa(x, y, w, h, bx, by, linhas, tam = 22) {
  // nuvem: bolinhas em volta de uma elipse, todas dentro da caixa (x, y, w, h)
  const cx = x + w / 2, cy = y + h / 2, rb = Math.min(w, h) * 0.17;
  const a = w / 2 - rb - 3, b = h / 2 - rb - 3;
  const perim = 2 * Math.PI * Math.sqrt((a * a + b * b) / 2);
  const n = Math.max(8, Math.ceil(perim / (1.25 * rb)));
  const pts = [];
  for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI; pts.push([cx + a * Math.cos(t), cy + b * Math.sin(t), rb]); }
  const miolo = `<ellipse cx="${cx}" cy="${cy}" rx="${a + 1}" ry="${b + 1}" fill="#fff"/>`;
  // rastro: três bolinhas que saem da borda da nuvem e vão diminuindo até a cabeça (bx, by)
  const ang = Math.atan2((by - cy) / b, (bx - cx) / a);
  const ex = cx + (a + rb) * Math.cos(ang), ey = cy + (b + rb) * Math.sin(ang);
  const rastro = [[0.22, 9], [0.55, 6.5], [0.85, 4.5]].map(([f, r]) =>
    `<circle cx="${(ex + (bx - ex) * f).toFixed(1)}" cy="${(ey + (by - ey) * f).toFixed(1)}" r="${r}" fill="#fff" stroke="${J}" stroke-width="4"/>`).join('');
  const total = linhas.length * tam * 1.25;
  return rastro + nuvem(pts, '#fff') + miolo + txt(cx, cy - total / 2 + tam * 0.95, linhas, tam);
}
const narracao = (x, y, w, h, linhas, tam = 21) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${P}" ${S}/>` + txt(x + 16, y + h / 2 + tam * 0.35 - (linhas.length - 1) * tam * 0.62, linhas, tam, 600, 'start');

// ---------- a questão com apoio visual ----------
function questaoVisual() {
  const cmd = n => `<div>${picto(n)}${n}</div>`;
  const cena = `<svg viewBox="0 0 760 330">
      <g transform="translate(22 100) scale(0.98)">${personagem('Davi', 'feliz')}</g>
      <g transform="translate(540 100) scale(0.98)">${personagem('Cléo', 'pensando')}</g>
      ${balaoFala(170, 16, 300, 112, 150, 150, ['Eu tinha 5 lápis.', 'Dei 2 para a Cléo.'], 24)}
      ${balaoPensa(318, 150, 250, 150, 598, 168, ['Quantos lápis', 'ficaram com', 'o Davi?'], 22).replace(/^/, '')}
    </svg>`;
  return `<div class="comandos"><span class="num">3.</span>${cmd('leia')}${cmd('conte')}${cmd('marque X')}</div>
    <div class="cena">${cena}</div>
    <div class="alts"><span><i class="cx"></i>2</span><span><i class="cx"></i>3</span><span><i class="cx"></i>7</span></div>`;
}

// ===== pictos-comandos.js =====
// Kauê · Apoio visual · lote 1: comandos de atividade (os 8 primeiros estão em desenhos.js)
const PELE_NEUTRA = '#D9A07A';
const lapisDiag = (x, y, ang, s) => `<g transform="translate(${x} ${y}) rotate(${ang})">${lapisH(0, 0, s)}</g>`;
const linhaC = d => `<path d="${d}" stroke="${C}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;

Object.assign(PICTOS, {
  copie: `<rect x="6" y="34" width="40" height="62" rx="5" fill="#fff" ${S}/>
    ${linhaC('M14 50 H38 M14 62 H38 M14 74 H32')}
    <path d="M52 64 H66" stroke="${U}" stroke-width="5" stroke-linecap="round"/><path d="M61 57 L68 64 L61 71" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="72" y="34" width="40" height="62" rx="5" fill="#fff" ${S}/>
    <path d="M80 50 H104 M80 62 H92" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>
    ${lapisDiag(93, 63, -68, 0.42)}`,

  complete: `<rect x="4" y="54" width="28" height="16" rx="8" fill="${C}"/>
    <rect x="38" y="40" width="44" height="44" rx="7" fill="#FFF1EC" stroke="${U}" stroke-width="5" stroke-dasharray="8 6"/>
    <rect x="88" y="54" width="28" height="16" rx="8" fill="${C}"/>
    ${lapisDiag(72, 56, -55, 0.4)}`,

  responda: `<rect x="16" y="10" width="72" height="98" rx="6" fill="#fff" ${S}/>
    <text x="52" y="48" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="36" fill="${U}">?</text>
    ${linhaC('M28 70 H76 M28 88 H76')}
    <path d="M28 66 q5 -9 10 0 t10 0" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    ${lapisDiag(50, 67, -45, 0.48)}`,

  sublinhe: `<rect x="8" y="28" width="44" height="14" rx="7" fill="${C}"/><rect x="58" y="28" width="54" height="14" rx="7" fill="${C}"/>
    <rect x="8" y="56" width="30" height="14" rx="7" fill="${C}"/><rect x="44" y="56" width="68" height="14" rx="7" fill="${J}"/>
    <path d="M44 84 H112" stroke="${U}" stroke-width="7" stroke-linecap="round"/>`,

  numere: [24, 60, 96].map((c, i) => `<rect x="8" y="${c - 14}" width="28" height="28" rx="5" fill="#fff" ${S}/>
    <text x="22" y="${c + 8}" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="22" fill="${U}">${i + 1}</text>
    <path d="M44 ${c} H54" stroke="${C}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="2 5"/>`).join('')
    + `<circle cx="84" cy="24" r="14" fill="${UC}" ${S}/><rect x="70" y="46" width="28" height="28" rx="3" fill="#A9CDB9" ${S}/><path d="M84 82 L100 110 L68 110 Z" fill="${P}" ${S}/>`,

  desenhe: `${linhaC('M10 106 H80')}
    <path d="M44 104 V66" stroke="${M}" stroke-width="5" stroke-linecap="round"/>
    <path d="M44 88 Q30 84 28 74 Q40 74 44 86" fill="#A9CDB9" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    ${[[44, 38], [31.6, 47], [36.4, 62], [51.6, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${J}" stroke-width="4"/>`).join('')}
    <circle cx="56.4" cy="47" r="9" fill="none" stroke="${U}" stroke-width="4" stroke-dasharray="5 4"/>
    <circle cx="44" cy="51" r="7" fill="${UC}" stroke="${J}" stroke-width="3.5"/>
    ${lapisDiag(64, 45, -52, 0.5)}`,

  cole: `<path d="M10 80 L78 66 L94 100 L26 114 Z" fill="${P}" ${S}/>
    <path d="M36 96 Q52 92 64 78" fill="none" stroke="#D3DEE6" stroke-width="11" stroke-linecap="round"/>
    <g transform="translate(70 70) rotate(28)">
      <rect x="-13" y="-62" width="26" height="54" rx="6" fill="${U}" ${S}/>
      <rect x="-13" y="-44" width="26" height="13" fill="#fff" stroke="${J}" stroke-width="3"/>
      <rect x="-10" y="-10" width="20" height="11" rx="3" fill="#fff" ${S}/></g>`,

  calcule: `<rect x="12" y="12" width="96" height="96" rx="14" fill="${P}" ${S}/>
    <path d="M60 22 V98 M22 60 H98" stroke="${J}" stroke-width="3" opacity=".3"/>
    <path d="M36 26 V50 M24 38 H48" stroke="${U}" stroke-width="6" stroke-linecap="round"/>
    <path d="M72 38 H96" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <path d="M27 73 L45 91 M45 73 L27 91" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <path d="M72 82 H96" stroke="${U}" stroke-width="6" stroke-linecap="round"/><circle cx="84" cy="71" r="4" fill="${U}"/><circle cx="84" cy="93" r="4" fill="${U}"/>`,

  observe: `<path d="M74 74 L104 104" stroke="${J}" stroke-width="15" stroke-linecap="round"/>
    <path d="M76 76 L102 102" stroke="${U}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="33" fill="#E6F0F6" ${S}/>
    <path d="M28 50 Q50 31 72 50 Q50 69 28 50 Z" fill="#fff" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="50" cy="50" r="10" fill="${M}"/><circle cx="50" cy="50" r="5" fill="${J}"/><circle cx="53" cy="46" r="2.5" fill="#fff"/>`,

  'ouça': `<path d="M30 42 Q22 56 30 70" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round"/>
    <path d="M17 32 Q4 56 17 80" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round"/>
    <path d="M72 16 C50 16 40 34 42 52 C44 68 56 70 58 82 C60 96 70 104 80 98 C90 92 88 82 94 74 C106 60 104 36 96 26 C90 19 82 16 72 16 Z" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M66 40 C70 30 86 30 88 44 C90 56 78 58 76 66 C74 72 78 76 74 82" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/>`,

  fale: `<path d="M12 60 C22 40 40 38 48 44 C56 38 74 40 84 60 C74 84 22 84 12 60 Z" fill="${UC}" ${S}/>
    <path d="M22 60 C36 53 60 53 74 60 C60 72 36 72 22 60 Z" fill="#5A2A22" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M28 58 C40 54 56 54 68 58 L67 61 C56 58 40 58 29 61 Z" fill="#fff"/>
    <path d="M94 46 Q102 60 94 74" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <path d="M104 36 Q116 60 104 84" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round"/>`,

  pense: `${nuvem([[74, 30, 14], [90, 22, 15], [106, 30, 12], [104, 46, 12], [88, 50, 13], [72, 44, 12]], '#fff')}
    <ellipse cx="89" cy="36" rx="17" ry="12" fill="#fff"/>
    <circle cx="58" cy="62" r="5" fill="#fff" stroke="${J}" stroke-width="3.5"/><circle cx="50" cy="70" r="3.5" fill="#fff" stroke="${J}" stroke-width="3"/>
    <circle cx="36" cy="86" r="24" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M12 84 C10 62 26 56 36 56 C48 56 62 62 60 84 C54 72 44 68 36 68 C28 68 18 72 12 84 Z" fill="${J}" ${S}/>
    <circle cx="33" cy="86" r="3.5" fill="${J}"/><circle cx="47" cy="86" r="3.5" fill="${J}"/><circle cx="34.5" cy="84.5" r="1.2" fill="#fff"/><circle cx="48.5" cy="84.5" r="1.2" fill="#fff"/>
    <path d="M34 98 Q40 101 46 98" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>`,
});

// ===== pictos-lote2.js =====
// Kauê · Apoio visual · lote 2: rotina da sala, escola e materiais, acessibilidade
// Membros com contorno: traço grosso em jenipapo por fora e a cor por dentro.
const membro = (d, cor, w = 9) => `<path d="${d}" fill="none" stroke="${J}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const AZUL = '#5E8FC2', AZUL_ESC = '#2F4A6D', CEU = '#CFE3EE', MADEIRA = '#C8925A', LARANJA = '#E8862A', AMARELO = '#F2C230';

// pessoa de frente (cabeça em 0..24, pés em ~92), centrada em x
function pessoaF(x, y, s = 1, o = {}) {
  const { roupa = M, pele = PELE_NEUTRA, calca = AZUL_ESC, cabelo = J, braco = 'baixo' } = o;
  const bracoD = braco === 'cima' ? 'M12 32 L22 2' : 'M12 32 L17 56';
  return `<g transform="translate(${x} ${y}) scale(${s})">
    ${membro('M-6 60 V88', calca)}${membro('M6 60 V88', calca)}
    ${membro('M-12 32 L-17 56', roupa)}${membro(bracoD, roupa)}
    ${braco === 'cima' ? `<circle cx="23" cy="0" r="5.5" fill="${pele}" stroke="${J}" stroke-width="4"/>` : ''}
    <rect x="-14" y="26" width="28" height="36" rx="10" fill="${roupa}" ${S}/>
    <circle cx="0" cy="12" r="13" fill="${pele}" ${S}/>
    <path d="M-13 11 C-13 -1 -6 -3 0 -3 C6 -3 13 -1 13 11 C8 5 -8 5 -13 11 Z" fill="${cabelo}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>
  </g>`;
}
const selo = (x, y, n) => `<circle cx="${x}" cy="${y}" r="13" fill="${U}" ${S}/><text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="20" fill="#fff">${n}</text>`;
const seta = (d, cor = U) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const tesoura = (dx = 0, dy = 0) => `<g transform="translate(${dx} ${dy})">
    <path d="M33 38 L100 72 M33 64 L100 30" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M33 38 L100 72 M33 64 L100 30" stroke="#C9D0D6" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="22" cy="32" r="12" fill="${U}" ${S}/><circle cx="22" cy="70" r="12" fill="${U}" ${S}/>
    <circle cx="22" cy="32" r="4.5" fill="#fff"/><circle cx="22" cy="70" r="4.5" fill="#fff"/><circle cx="66" cy="51" r="4.5" fill="${J}"/></g>`;
const lapisCor = (cor, listra) => lapisH(0, 0, 0.8, cor).replace(/#E9B7AE/g, cor).replace(/#A8381F/g, listra).replace('L7 4.2 Z" fill="#16202A"', `L7 4.2 Z" fill="${cor}"`);
const mochila = (extra = '') => `<path d="M42 40 Q60 22 78 40" fill="none" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <rect x="26" y="38" width="68" height="72" rx="16" fill="${U}" ${S}/>
    <path d="M26 58 Q60 50 94 58" fill="none" stroke="${J}" stroke-width="4"/>
    ${extra}
    <rect x="40" y="74" width="40" height="26" rx="7" fill="#A8381F" ${S}/>
    <path d="M48 82 H72" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/>`;

const SILENCIO_B = `<path d="M18 22 H90 Q100 22 100 32 V70 Q100 80 90 80 H52 L34 98 L36 80 H18 Q8 80 8 70 V32 Q8 22 18 22 Z" fill="#fff" ${S}/>
    <path d="M28 44 H80 M28 58 H66" stroke="${C}" stroke-width="5" stroke-linecap="round"/>
    <path d="M14 106 L104 14" stroke="#fff" stroke-width="16" stroke-linecap="round"/>
    <path d="M14 106 L104 14" stroke="${U}" stroke-width="9" stroke-linecap="round"/>`;
Object.assign(PICTOS, {
  // ---------- rotina da sala ----------
  entre: `<rect x="44" y="12" width="60" height="98" rx="3" fill="${CEU}" ${S}/>
    <path d="M44 12 L24 22 L24 104 L44 110 Z" fill="${M}" ${S}/><circle cx="38" cy="64" r="3.5" fill="${P}"/>
    ${seta('M6 70 H86')}${seta('M74 58 L88 70 L74 82')}`,

  sente: `<path d="M34 72 H78 M76 72 V36 M40 72 V106 M74 72 V106" fill="none" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    ${membro('M58 70 L36 72 L34 102', AZUL_ESC)}
    ${membro('M56 46 L42 66', M)}
    <rect x="46" y="38" width="24" height="36" rx="10" fill="${M}" ${S}/>
    <circle cx="58" cy="26" r="13" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M45 25 C45 13 52 11 58 11 C64 11 71 13 71 25 C66 19 50 19 45 25 Z" fill="${J}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`,

  'levante a mão': pessoaF(54, 18, 1, { braco: 'cima', roupa: M }),

  'silêncio': SILENCIO_B,

  'preste atenção': `<rect x="56" y="12" width="58" height="42" rx="4" fill="${M}" ${S}/>
    <path d="M66 26 H100 M66 38 H90" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M44 70 L64 52 M50 78 L70 58" stroke="${U}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="4 5"/>
    <circle cx="32" cy="86" r="24" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M8 84 C6 62 22 56 32 56 C44 56 58 62 56 84 C50 72 40 68 32 68 C24 68 14 72 8 84 Z" fill="${J}" ${S}/>
    ${olho(25, 86, 0.55, 2, -2)}${olho(40, 86, 0.55, 2, -2)}`,

  espere: `<rect x="28" y="10" width="64" height="11" rx="4" fill="${MADEIRA}" ${S}/><rect x="28" y="99" width="64" height="11" rx="4" fill="${MADEIRA}" ${S}/>
    <path d="M38 21 C38 46 56 52 56 60 C56 68 38 74 38 99 H82 C82 74 64 68 64 60 C64 52 82 46 82 21 Z" fill="#EAF3F8" ${S}/>
    <path d="M44 32 C48 44 56 50 60 54 C64 50 72 44 76 32 Z" fill="#E3B66E"/>
    <path d="M60 56 V90" stroke="#E3B66E" stroke-width="3"/>
    <path d="M44 97 Q60 76 76 97 Z" fill="#E3B66E"/>
    <path d="M38 21 C38 46 56 52 56 60 C56 68 38 74 38 99 H82 C82 74 64 68 64 60 C64 52 82 46 82 21 Z" fill="none" ${S}/>`,

  sozinho: pessoaF(56, 18, 1, { roupa: M }) + selo(96, 26, 1),
  'em dupla': pessoaF(38, 24, 0.9, { roupa: M }) + pessoaF(76, 24, 0.9, { roupa: AZUL, pele: '#9B6443' }) + selo(104, 22, 2),
  'em grupo': pessoaF(30, 30, 0.8, { roupa: AZUL, pele: '#F1C7A5', cabelo: '#C9562C' }) + pessoaF(90, 30, 0.8, { roupa: '#8E77B5', pele: '#C2704A' })
    + pessoaF(60, 22, 0.86, { roupa: M, pele: '#9B6443' }),

  'guarde o material': mochila(`<ellipse cx="60" cy="44" rx="20" ry="5" fill="${J}"/>`)
    + `<g transform="translate(60 44) rotate(-90)">${lapisH(0, 0, 0.5)}</g>` + seta('M86 6 V30') + seta('M79 22 L86 31 L93 22'),

  'beba água': `<rect x="40" y="10" width="24" height="12" rx="4" fill="${M}" ${S}/>
    <path d="M60 10 Q66 2 78 6" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 22 H68 V104 Q68 110 62 110 H42 Q36 110 36 104 Z" fill="#fff"/>
    <path d="M36 46 H68 V104 Q68 110 62 110 H42 Q36 110 36 104 Z" fill="#9CC7E0"/>
    <path d="M36 22 H68 V104 Q68 110 62 110 H42 Q36 110 36 104 Z" fill="none" ${S}/>
    <path d="M44 54 V98" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <path d="M92 40 Q82 56 92 62 Q102 56 92 40 Z" fill="#9CC7E0" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`,

  banheiro: `<rect x="66" y="14" width="34" height="44" rx="5" fill="#fff" ${S}/><rect x="76" y="22" width="14" height="6" rx="3" fill="${C}"/>
    <path d="M22 58 H100 V64 C100 82 86 90 72 92 L76 108 H46 L50 92 C36 90 22 82 22 64 Z" fill="#fff" ${S}/>
    <path d="M22 58 H100" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M36 70 C40 80 52 84 64 84" fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,

  recreio: `<circle cx="60" cy="58" r="42" fill="#fff" ${S}/>
    <path d="M60 16 C44 32 44 84 60 100 C76 84 76 32 60 16 Z" fill="${U}"/>
    <path d="M18 58 C34 44 86 44 102 58 C86 72 34 72 18 58 Z" fill="${AZUL}" opacity=".9"/>
    <path d="M60 16 C44 32 44 84 60 100 M60 16 C76 32 76 84 60 100 M18 58 C34 44 86 44 102 58 M18 58 C34 72 86 72 102 58" fill="none" stroke="${J}" stroke-width="3.5"/>
    <circle cx="60" cy="58" r="42" fill="none" ${S}/>
    <ellipse cx="60" cy="108" rx="30" ry="5" fill="${C}" opacity=".25"/>`,

  'vá para casa': `<rect x="58" y="58" width="50" height="44" fill="${P}" ${S}/><path d="M50 62 L83 30 L116 62 Z" fill="${U}" ${S}/>
    <rect x="76" y="74" width="14" height="28" fill="${M}" ${S}/>
    ${seta('M8 96 C14 64 30 52 52 54')}${seta('M42 44 L54 54 L42 64')}`,

  // ---------- escola e materiais ----------
  'sala de aula': `<rect x="14" y="10" width="92" height="40" rx="3" fill="${M}" ${S}/>
    <text x="60" y="38" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="20" fill="${P}">A B C</text>
    ${[[14, 64], [66, 64], [14, 92], [66, 92]].map(([x, y]) => `<rect x="${x}" y="${y}" width="40" height="12" rx="3" fill="${MADEIRA}" ${S}/><path d="M${x + 6} ${y + 12} V${y + 22} M${x + 34} ${y + 12} V${y + 22}" stroke="${J}" stroke-width="4" stroke-linecap="round"/>`).join('')}`,

  quadro: `<rect x="8" y="16" width="104" height="74" rx="5" fill="${MADEIRA}" ${S}/>
    <rect x="16" y="24" width="88" height="58" rx="2" fill="${M}" stroke="${J}" stroke-width="3.5"/>
    <text x="60" y="52" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="20" fill="${P}">1 + 2 = 3</text>
    <path d="M28 66 H70" stroke="${P}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M24 90 H96" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <rect x="76" y="84" width="18" height="8" rx="2" fill="#fff" stroke="${J}" stroke-width="3"/>`,

  mesa: `<path d="M24 56 V104 M96 56 V104" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M24 56 V104 M96 56 V104" stroke="#9AA3AB" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="28" y="66" width="64" height="12" rx="3" fill="${C}" ${S}/>
    <rect x="12" y="44" width="96" height="14" rx="4" fill="${MADEIRA}" ${S}/>`,

  cadeira: `<path d="M38 70 V106 M74 70 V106 M74 70 V22" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M38 70 V106 M74 70 V106 M74 70 V22" stroke="#9AA3AB" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="66" y="16" width="20" height="40" rx="5" fill="${MADEIRA}" ${S}/>
    <rect x="26" y="62" width="58" height="12" rx="4" fill="${MADEIRA}" ${S}/>`,

  mochila: mochila(),

  caderno: `<rect x="28" y="12" width="70" height="96" rx="6" fill="${AZUL}" ${S}/>
    <rect x="46" y="32" width="40" height="18" rx="3" fill="#fff" stroke="${J}" stroke-width="3.5"/>
    <path d="M52 40 H80" stroke="${C}" stroke-width="3" stroke-linecap="round"/>
    ${[22, 36, 50, 64, 78, 92].map(y => `<path d="M34 ${y - 4} C22 ${y - 4} 22 ${y + 4} 34 ${y + 4}" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/>`).join('')}`,

  borracha: `<g transform="translate(60 60) rotate(-24)">
    <path d="M-42 -18 H0 V18 H-42 Q-48 18 -48 12 V-12 Q-48 -18 -42 -18 Z" fill="#F4B6B0"/>
    <path d="M0 -18 H42 Q48 -18 48 -12 V12 Q48 18 42 18 H0 Z" fill="${AZUL}"/>
    <rect x="-48" y="-18" width="96" height="36" rx="7" fill="none" ${S}/><path d="M0 -18 V18" stroke="${J}" stroke-width="4"/></g>
    <path d="M24 98 l6 -2 M36 104 l5 1 M18 108 l4 -3" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>`,

  apontador: `${lapisH(62, 60, 0.55)}
    <rect x="18" y="38" width="52" height="44" rx="8" fill="${U}" ${S}/>
    <circle cx="58" cy="60" r="10" fill="${J}"/><circle cx="58" cy="60" r="5" fill="#5A2A22"/>
    <rect x="26" y="44" width="22" height="9" rx="2" fill="#C9D0D6" stroke="${J}" stroke-width="3"/>
    <path d="M22 98 q6 -8 12 0 q6 -8 12 0" fill="none" stroke="${MADEIRA}" stroke-width="4" stroke-linecap="round"/>`,

  'régua': `<g transform="translate(60 60) rotate(-32)">
    <rect x="-56" y="-13" width="112" height="26" rx="3" fill="${AMARELO}" ${S}/>
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${-48 + i * 9.6} -13 V${i % 5 === 0 ? -1 : -6}" stroke="${J}" stroke-width="2.8" stroke-linecap="round"/>`).join('')}
    <text x="-48" y="9" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="9" fill="${J}">0</text>
    <text x="0" y="9" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="9" fill="${J}">5</text>
    <text x="48" y="9" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="9" fill="${J}">10</text></g>`,

  tesoura: tesoura(0, 9),

  cola: `<path d="M50 12 L60 4 L70 12 L74 34 H46 Z" fill="${LARANJA}" ${S}/>
    <path d="M40 34 H80 L84 44 V104 Q84 110 78 110 H42 Q36 110 36 104 V44 Z" fill="#fff" ${S}/>
    <rect x="36" y="58" width="48" height="30" fill="${U}" stroke="${J}" stroke-width="4"/>
    <text x="60" y="79" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="15" fill="#fff">COLA</text>`,

  'lápis de cor': [[30, 14, 90, '#C4462D', '#A8381F'], [50, 22, 90, AZUL, '#3E6E9E'], [70, 14, 90, '#3F9A5E', '#2B6C4E'], [90, 22, 90, AMARELO, '#C99A1E']]
    .map(([x, y, ang, cor, listra]) => `<g transform="translate(${x} ${y}) rotate(${ang})">${lapisCor(cor, listra)}</g>`).join(''),

  computador: `<rect x="20" y="18" width="80" height="56" rx="6" fill="${J}" ${S}/>
    <rect x="28" y="26" width="64" height="40" rx="2" fill="${CEU}"/>
    <path d="M36 38 H72 M36 48 H62" stroke="${AZUL}" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 80 H112 L102 96 H18 Z" fill="${C}" ${S}/><path d="M50 86 H70" stroke="${P}" stroke-width="3" stroke-linecap="round"/>`,

  // ---------- acessibilidade ----------
  'cadeira de rodas': `<circle cx="52" cy="82" r="25" fill="none" stroke="${J}" stroke-width="7"/><circle cx="52" cy="82" r="25" fill="none" stroke="#9AA3AB" stroke-width="2"/>
    <circle cx="52" cy="82" r="5" fill="${J}"/>
    <circle cx="96" cy="102" r="7" fill="#fff" stroke="${J}" stroke-width="4"/>
    <path d="M40 66 H78 L94 96" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${membro('M56 62 L80 62 L86 90', AZUL_ESC)}
    ${membro('M52 40 L70 52', M)}
    <rect x="40" y="30" width="24" height="36" rx="10" fill="${M}" ${S}/>
    <circle cx="52" cy="18" r="12" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M40 17 C40 6 46 4 52 4 C58 4 64 6 64 17 C60 11 44 11 40 17 Z" fill="${J}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`,

  Libras: `<path d="M30 76 Q20 60 30 44" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round"/>
    <path d="M90 76 Q100 60 90 44" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round"/>
    <path d="M46 108 V72 C46 66 44 60 42 54 L36 40 C34 34 40 30 44 34 L52 48 V22 C52 16 60 16 60 22 V44 V16 C60 10 68 10 68 16 V44 V20 C68 14 76 14 76 20 V46 V28 C76 22 84 22 84 28 V74 C84 92 76 100 74 108 Z" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M60 44 V54 M68 44 V54 M76 46 V54" stroke="${J}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`,

  braile: `<rect x="10" y="26" width="100" height="70" rx="8" fill="${P}" ${S}/>
    ${[[28, 0], [62, 1]].map(([x0, cel]) => [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]].map(([c, r], i) => {
      const cheio = cel === 0 ? [0, 1, 3].includes(i) : [0, 3, 4].includes(i);
      return `<circle cx="${x0 + c * 16}" cy="${44 + r * 16}" r="5.5" fill="${cheio ? J : 'none'}" stroke="${cheio ? J : '#B3AC9D'}" stroke-width="${cheio ? 0 : 2}"/>`;
    }).join('')).join('')}
    <path d="M96 4 C88 4 84 10 84 18 V40 C84 46 88 48 92 48 C98 48 102 44 102 38 V12 C102 8 100 4 96 4 Z" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M88 40 Q93 44 98 40" fill="none" stroke="${J}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>`,
});

// ===== pictos-lote3.js =====
// Kauê · Apoio visual · lote 3: pessoas e família, emoções, formas e sinais, cores
const CINZA_CAB = '#C9C5C0';

// pessoa de frente com mais opções: cabelo comprido, coque, óculos, barba, bengala e braços ajustáveis
function pessoaG(x, y, s = 1, o = {}) {
  const { roupa = M, pele = PELE_NEUTRA, calca = AZUL_ESC, cabelo = J, estilo = 'curto', oculos = false, barba = false, bengala = false,
    bE = 'M-12 32 L-17 56', bD = 'M12 32 L17 56' } = o;
  const atras = estilo === 'longo' ? `<path d="M-15 12 C-17 -6 -6 -5 0 -5 C6 -5 17 -6 15 12 L16 34 Q0 38 -16 34 Z" fill="${cabelo}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`
    : estilo === 'coque' ? `<circle cx="0" cy="-6" r="7" fill="${cabelo}" stroke="${J}" stroke-width="4"/>` : '';
  const cap = `<path d="M-13 11 C-13 -1 -6 -3 0 -3 C6 -3 13 -1 13 11 C8 5 -8 5 -13 11 Z" fill="${cabelo}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`;
  const oc = oculos ? `<circle cx="-5.5" cy="14" r="4.5" fill="#fff" fill-opacity=".3" stroke="${J}" stroke-width="2.5"/><circle cx="5.5" cy="14" r="4.5" fill="#fff" fill-opacity=".3" stroke="${J}" stroke-width="2.5"/><path d="M-1 14 H1" stroke="${J}" stroke-width="2.5"/>` : '';
  const bb = barba ? `<path d="M-10 18 C-10 28 -5 27 0 27 C5 27 10 28 10 18 C6 22 -6 22 -10 18 Z" fill="${cabelo}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>` : '';
  const bg = bengala ? `<path d="M24 58 V90 M24 58 Q24 50 30 50" fill="none" stroke="${MADEIRA}" stroke-width="5" stroke-linecap="round"/>` : '';
  return `<g transform="translate(${x} ${y}) scale(${s})">${atras}
    ${membro('M-6 60 V88', calca)}${membro('M6 60 V88', calca)}
    ${membro(bE, roupa)}${membro(bD, roupa)}${bg}
    <rect x="-14" y="26" width="28" height="36" rx="10" fill="${roupa}" ${S}/>
    <circle cx="0" cy="12" r="13" fill="${pele}" ${S}/>${cap}${bb}${oc}
  </g>`;
}
// adulto à esquerda segurando a mão de uma criança à direita
const comCrianca = (adulto, crianca = {}) => pessoaG(44, 16, 1, { ...adulto, bD: 'M12 32 L24 56' })
  + pessoaG(86, 52, 0.6, { roupa: AZUL, calca: AZUL_ESC, ...crianca, bE: 'M-12 32 L-29 37' });
const coracao = (x, y, r = 1) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0 10 C-14 0 -14 -12 -6 -12 C-2 -12 0 -9 0 -7 C0 -9 2 -12 6 -12 C14 -12 14 0 0 10 Z" fill="${UC}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`;

// rostos das emoções
const rostoBase = `<circle cx="60" cy="60" r="46" fill="${PELE_NEUTRA}" ${S}/>`;
const tr = (d, w = 4.5) => `<path d="${d}" fill="none" stroke="${J}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const olhoP = (x, y, r = 6) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${J}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.45}" r="${r * 0.38}" fill="#fff"/>`;

// mancha de tinta das cores
const MANCHA = 'M60 16 C76 14 80 28 92 28 C106 28 110 46 102 54 C96 60 106 74 98 86 C90 98 76 92 68 100 C60 108 44 104 40 94 C36 84 22 88 16 76 C10 64 22 56 20 46 C18 32 34 30 42 28 C48 26 50 17 60 16 Z';
const mancha = (cor, brilho = '#fff') => `<path d="${MANCHA}" fill="${cor}" ${S}/>
  <circle cx="104" cy="98" r="6" fill="${cor}" stroke="${J}" stroke-width="4"/><circle cx="16" cy="24" r="5" fill="${cor}" stroke="${J}" stroke-width="4"/>
  <ellipse cx="44" cy="44" rx="9" ry="6" fill="${brilho}" opacity=".55" transform="rotate(-30 44 44)"/>`;

const sinal = (d, cor = U) => membro(d, cor, 12);
const forma = d => `<path d="${d}" ${S} fill="FILL"/>`;

Object.assign(PICTOS, {
  // ---------- pessoas e família ----------
  'família': pessoaG(30, 18, 0.82, { estilo: 'longo', roupa: U, cabelo: '#2A1D17' })
    + pessoaG(64, 16, 0.86, { roupa: M, barba: true, cabelo: '#2A1D17' })
    + pessoaG(92, 50, 0.56, { roupa: AZUL, cabelo: '#2A1D17' })
    + pessoaG(108, 58, 0.48, { estilo: 'longo', roupa: '#8E77B5', cabelo: '#2A1D17' }),
  'mãe': comCrianca({ estilo: 'longo', roupa: U, cabelo: '#2A1D17' }),
  pai: comCrianca({ roupa: M, barba: true, cabelo: '#2A1D17' }),
  'avó': comCrianca({ estilo: 'coque', roupa: '#8E77B5', cabelo: CINZA_CAB, oculos: true }),
  'avô': comCrianca({ roupa: '#6B7F3A', cabelo: CINZA_CAB, oculos: true, barba: true }),
  'irmãos': pessoaG(42, 22, 0.9, { roupa: M, pele: '#C99A72' }) + pessoaG(82, 42, 0.68, { estilo: 'longo', roupa: U, pele: '#C99A72', cabelo: '#2A1D17' }),
  amigos: pessoaG(38, 26, 0.84, { roupa: AZUL, pele: '#9B6443', bD: 'M12 32 L24 52' })
    + pessoaG(82, 26, 0.84, { estilo: 'longo', roupa: '#8E77B5', pele: '#F1C7A5', cabelo: '#C9562C', bE: 'M-12 32 L-28 52' }) + coracao(60, 18, 1.1),
  'bebê': `<path d="M30 76 C30 62 44 56 60 56 C76 56 90 62 90 76 V102 Q90 112 80 112 H40 Q30 112 30 102 Z" fill="${CEU}" ${S}/>
    <path d="M38 80 Q60 90 82 80" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>
    <circle cx="60" cy="44" r="30" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M56 15 Q60 6 68 12 Q62 12 62 18" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    ${tr('M44 42 Q49 46 54 42 M66 42 Q71 46 76 42', 4)}
    <circle cx="42" cy="52" r="5" fill="${UC}" opacity=".35"/><circle cx="78" cy="52" r="5" fill="${UC}" opacity=".35"/>
    <ellipse cx="60" cy="58" rx="10" ry="7" fill="${AZUL}" stroke="${J}" stroke-width="3.5"/><circle cx="60" cy="58" r="3" fill="#fff" stroke="${J}" stroke-width="2.5"/>`,

  // ---------- emoções ----------
  feliz: rostoBase + tr('M36 50 Q44 40 52 50 M68 50 Q76 40 84 50') + `<path d="M38 70 Q60 98 82 70 Z" fill="#8E3A2C" stroke="${J}" stroke-width="4.5" stroke-linejoin="round"/><path d="M50 84 Q60 78 70 84 Q60 90 50 84 Z" fill="#E98A80"/>`
    + `<circle cx="34" cy="68" r="7" fill="${UC}" opacity=".35"/><circle cx="86" cy="68" r="7" fill="${UC}" opacity=".35"/>`,
  triste: rostoBase + tr('M34 40 L50 34 M70 34 L86 40') + olhoP(44, 54) + olhoP(76, 54) + tr('M44 88 Q60 74 76 88')
    + `<path d="M80 64 Q74 76 80 80 Q86 76 80 64 Z" fill="#9CC7E0" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>`,
  bravo: rostoBase + tr('M32 36 L52 46 M68 46 L88 36', 5) + olhoP(44, 56) + olhoP(76, 56) + tr('M44 86 Q60 76 76 86')
    + `<path d="M92 26 l6 -6 M98 32 l8 -2 M88 20 l2 -8" stroke="${U}" stroke-width="4" stroke-linecap="round"/>`,
  'com medo': rostoBase + tr('M34 38 Q42 30 50 36 M70 36 Q78 30 86 38') + `<circle cx="44" cy="54" r="10" fill="#fff" stroke="${J}" stroke-width="4"/><circle cx="44" cy="54" r="3.5" fill="${J}"/><circle cx="76" cy="54" r="10" fill="#fff" stroke="${J}" stroke-width="4"/><circle cx="76" cy="54" r="3.5" fill="${J}"/>`
    + tr('M42 86 Q47 80 52 86 Q57 92 62 86 Q67 80 72 86 Q76 90 78 86', 4)
    + `<path d="M92 30 Q86 42 92 46 Q98 42 92 30 Z" fill="#9CC7E0" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>`,
  surpreso: rostoBase + tr('M34 34 Q42 26 50 32 M70 32 Q78 26 86 34') + olhoP(44, 52, 7) + olhoP(76, 52, 7) + `<ellipse cx="60" cy="84" rx="9" ry="12" fill="#8E3A2C" stroke="${J}" stroke-width="4.5"/>`,
  calmo: rostoBase + tr('M35 54 Q43 60 51 54 M69 54 Q77 60 85 54') + tr('M46 80 Q60 88 74 80')
    + `<circle cx="34" cy="68" r="6" fill="${UC}" opacity=".3"/><circle cx="86" cy="68" r="6" fill="${UC}" opacity=".3"/>`,
  cansado: rostoBase + `<path d="M35 52 H53 Q53 60 44 60 Q35 60 35 52 Z M67 52 H85 Q85 60 76 60 Q67 60 67 52 Z" fill="${J}"/>`
    + tr('M34 52 H54 M66 52 H86', 4) + tr('M38 66 Q44 70 50 66 M70 66 Q76 70 82 66', 3) + `<ellipse cx="60" cy="88" rx="8" ry="6" fill="#8E3A2C" stroke="${J}" stroke-width="4"/>`,
  'com dúvida': `<circle cx="54" cy="62" r="44" fill="${PELE_NEUTRA}" ${S}/>` + tr('M30 44 L46 44 M62 38 Q70 30 78 36') + olhoP(40, 56) + olhoP(70, 56) + tr('M44 86 Q56 80 70 86')
    + `<text x="104" y="44" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="40" fill="${U}" stroke="${J}" stroke-width="2.5">?</text>`,

  // ---------- formas e sinais ----------
  'círculo': `<circle cx="60" cy="60" r="44" fill="${UC}" ${S}/>`,
  quadrado: `<rect x="18" y="18" width="84" height="84" rx="4" fill="#A9CDB9" ${S}/>`,
  'triângulo': `<path d="M60 14 L108 100 H12 Z" fill="${P}" ${S}/>`,
  'retângulo': `<rect x="8" y="32" width="104" height="56" rx="4" fill="${CEU}" ${S}/>`,
  mais: sinal('M60 22 V98 M22 60 H98'),
  menos: sinal('M22 60 H98', AZUL),
  vezes: sinal('M30 30 L90 90 M90 30 L30 90', M),
  dividir: sinal('M24 60 H96', '#8E77B5') + `<circle cx="60" cy="30" r="10" fill="#8E77B5" ${S}/><circle cx="60" cy="90" r="10" fill="#8E77B5" ${S}/>`,
  igual: sinal('M24 44 H96 M24 76 H96', '#3F9A5E'),
  'maior que': `<rect x="4" y="30" width="44" height="60" rx="5" fill="${UC}" ${S}/>${tr('M58 46 L74 60 L58 74', 7)}<rect x="88" y="58" width="22" height="32" rx="4" fill="${UC}" ${S}/>`,
  'menor que': `<rect x="10" y="58" width="22" height="32" rx="4" fill="${UC}" ${S}/>${tr('M62 46 L46 60 L62 74', 7)}<rect x="72" y="30" width="44" height="60" rx="5" fill="${UC}" ${S}/>`,
  metade: `<path d="M60 16 A44 44 0 0 0 60 104 Z" fill="${UC}"/><circle cx="60" cy="60" r="44" fill="none" ${S}/><path d="M60 12 V108" stroke="${J}" stroke-width="5" stroke-dasharray="7 6" stroke-linecap="round"/>`,

  // ---------- cores ----------
  vermelho: mancha('#D6362B'),
  azul: mancha('#2F6FC0'),
  amarelo: mancha('#F2C230'),
  verde: mancha('#3F9A5E'),
  'laranja (cor)': mancha('#E8862A'),
  roxo: mancha('#8A4FB5'),
  rosa: mancha('#EF8FB4'),
  marrom: mancha('#8B5A3C'),
  preto: mancha('#1E1E1E', '#fff'),
  branco: mancha('#FFFFFF', '#E4DED0'),
});

// ===== pictos-lote4.js =====
// Kauê · Apoio visual · lote 4: alimentos, animais, natureza e clima
const VERDE = '#3F9A5E', VERDE_CL = '#7CC08F', MARROM = '#8B5A3C', ROSA = '#F4A7B5', ROXO = '#8A4FB5';
const f = (d, cor, extra = '') => `<path d="${d}" fill="${cor}" ${S} ${extra}/>`;
const folhinha = (x, y, ang = -30, s = 1) => `<path transform="translate(${x} ${y}) rotate(${ang}) scale(${s})" d="M0 0 Q12 -12 26 -4 Q14 10 0 0 Z" fill="${VERDE_CL}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`;
const termometro = (cor, topo) => `<rect x="48" y="10" width="24" height="80" rx="12" fill="#fff" ${S}/>
  <rect x="55" y="${topo}" width="10" height="${92 - topo}" rx="5" fill="${cor}"/>
  <circle cx="60" cy="94" r="17" fill="${cor}" ${S}/>
  <path d="M76 24 H84 M76 38 H82 M76 52 H84 M76 66 H82" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>`;
const floco = (x, y, r = 14) => `<g transform="translate(${x} ${y})" stroke="${AZUL}" stroke-width="4.5" stroke-linecap="round">${[0, 60, 120].map(a => `<path transform="rotate(${a})" d="M0 -${r} V${r} M-5 -${r - 5} L0 -${r - 9} L5 -${r - 5} M-5 ${r - 5} L0 ${r - 9} L5 ${r - 5}"/>`).join('')}</g>`;
const solzinho = (x, y, r = 14) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -${r + 5} V-${r + 11}" stroke="${J}" stroke-width="4" stroke-linecap="round"/>`).join('')}<circle r="${r}" fill="${AMARELO}" ${S}/></g>`;

Object.assign(PICTOS, {
  // ---------- alimentos ----------
  banana: `<path d="M26 28 L20 14" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    ${f('M20 34 C24 72 56 98 98 92 C103 91 105 86 100 83 C64 80 40 60 33 30 C31 24 21 26 20 34 Z', AMARELO)}
    <path d="M30 46 C38 68 58 82 86 86" fill="none" stroke="#C99A1E" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M99 83 C104 85 104 90 99 92" fill="${MARROM}" stroke="${J}" stroke-width="3"/>`,
  laranja: `<circle cx="60" cy="66" r="42" fill="${LARANJA}" ${S}/>
    <path d="M60 24 Q58 16 62 10" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round"/>${folhinha(62, 18, -20, 1)}
    <ellipse cx="44" cy="50" rx="8" ry="12" fill="#fff" opacity=".35" transform="rotate(30 44 50)"/>
    ${[[70, 60], [80, 76], [62, 86], [48, 76], [76, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#C26A16"/>`).join('')}`,
  uva: `<path d="M60 30 V12" stroke="${MARROM}" stroke-width="6" stroke-linecap="round"/>${folhinha(62, 16, -10, 1.1)}
    ${[[36, 40], [60, 38], [84, 40], [48, 62], [72, 62], [60, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${ROXO}" ${S}/><circle cx="${x - 4}" cy="${y - 4}" r="3.5" fill="#fff" opacity=".5"/>`).join('')}`,
  'pão': `<g transform="rotate(-14 60 64)"><ellipse cx="60" cy="64" rx="48" ry="27" fill="#D9A15A" ${S}/>
    <path d="M20 60 C40 44 80 44 100 60" fill="none" stroke="#F1D29B" stroke-width="7" stroke-linecap="round"/>
    <path d="M20 60 C40 44 80 44 100 60" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`,
  'arroz e feijão': `<ellipse cx="60" cy="72" rx="54" ry="32" fill="#fff" ${S}/><ellipse cx="60" cy="72" rx="40" ry="22" fill="none" stroke="${C}" stroke-width="3" opacity=".4"/>
    ${f('M20 72 C20 52 38 44 56 48 C64 50 66 64 62 78 C50 88 26 86 20 72 Z', '#FBF8F1')}
    ${[[30, 62], [40, 56], [48, 66], [34, 74], [52, 58], [44, 78]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="2" fill="${C}" opacity=".5" transform="rotate(25 ${x} ${y})"/>`).join('')}
    ${f('M60 76 C58 60 70 50 84 52 C98 54 102 68 96 80 C88 92 66 90 60 76 Z', '#6B3A22')}
    ${[[72, 62], [84, 60], [90, 72], [76, 76], [68, 70], [84, 84]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" fill="#A0603A" transform="rotate(-20 ${x} ${y})"/>`).join('')}`,
  leite: `${f('M34 42 L46 20 H74 L86 42 Z', '#fff')}<rect x="44" y="12" width="32" height="10" rx="2" fill="#fff" ${S}/>
    <rect x="34" y="42" width="52" height="68" rx="3" fill="#fff" ${S}/>
    <rect x="34" y="58" width="52" height="34" fill="${AZUL}" stroke="${J}" stroke-width="4"/>
    <path d="M60 64 Q50 78 60 84 Q70 78 60 64 Z" fill="#fff" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>`,
  ovo: `${f('M60 18 C82 16 104 32 102 56 C100 78 106 98 80 102 C60 106 46 98 28 98 C10 96 12 74 20 60 C28 46 34 20 60 18 Z', '#fff')}
    <circle cx="60" cy="60" r="20" fill="${AMARELO}" ${S}/><ellipse cx="54" cy="53" rx="6" ry="4" fill="#fff" opacity=".6"/>`,
  suco: `<path d="M38 46 L82 46 L76 106 L44 106 Z" fill="${LARANJA}"/>
    <path d="M70 46 L84 8" stroke="${U}" stroke-width="7" stroke-linecap="round"/>
    <path d="M32 24 L88 24 L78 108 L42 108 Z" fill="none" ${S}/>
    <path d="M38 46 Q50 41 60 46 T82 46" fill="none" stroke="#C26A16" stroke-width="3"/>
    <path d="M78 26 A16 16 0 0 1 108 26 Z" fill="${LARANJA}" ${S}/><path d="M93 26 V14 M93 26 L84 16 M93 26 L102 16" stroke="${J}" stroke-width="2.5" opacity=".5"/>
    <path d="M46 34 L50 96" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
  bolo: `<path d="M12 106 H108" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <rect x="20" y="62" width="80" height="42" rx="6" fill="#E9B7AE" ${S}/>
    ${f('M20 70 V66 Q20 58 28 58 H92 Q100 58 100 66 V70 Q94 78 88 70 Q82 80 74 70 Q66 80 58 70 Q50 80 42 70 Q34 80 28 70 Q24 76 20 70 Z', '#fff')}
    <path d="M20 88 H100" stroke="${U}" stroke-width="4"/>
    <rect x="55" y="30" width="10" height="28" rx="3" fill="${AZUL}" ${S}/>
    <path d="M60 8 Q70 20 60 28 Q50 20 60 8 Z" fill="${LARANJA}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/><path d="M60 16 Q64 22 60 25 Q56 22 60 16 Z" fill="${AMARELO}"/>`,
  cenoura: `${folhinha(84, 34, -70, 1.1)}${folhinha(88, 36, -25, 1.1)}${folhinha(86, 38, 15, 1)}
    ${f('M26 100 C22 96 24 90 28 86 L76 38 C82 32 94 38 88 48 L40 98 C36 102 30 102 26 100 Z', LARANJA)}
    <path d="M44 74 L52 80 M56 60 L64 66 M68 48 L74 52" stroke="#C26A16" stroke-width="3.5" stroke-linecap="round"/>`,

  // ---------- animais ----------
  cachorro: `${f('M26 40 C14 44 12 74 24 84 C32 90 36 74 36 60 Z', MARROM)}${f('M94 40 C106 44 108 74 96 84 C88 90 84 74 84 60 Z', MARROM)}
    <ellipse cx="60" cy="60" rx="34" ry="36" fill="${MADEIRA}" ${S}/>
    <ellipse cx="60" cy="80" rx="20" ry="15" fill="#F3E3C8" ${S}/>
    ${olhoP(46, 56, 5)}${olhoP(74, 56, 5)}
    <ellipse cx="60" cy="72" rx="8" ry="6" fill="${J}"/>
    <path d="M60 78 V84 M52 84 Q60 90 68 84" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M58 87 Q60 96 64 88" fill="${ROSA}" stroke="${J}" stroke-width="2.5"/>`,
  gato: `${f('M28 42 L30 12 L54 30 Z', '#E39B4E')}${f('M92 42 L90 12 L66 30 Z', '#E39B4E')}
    <path d="M34 36 L34 22 L46 31 Z M86 36 L86 22 L74 31 Z" fill="${ROSA}"/>
    <ellipse cx="60" cy="64" rx="40" ry="38" fill="#E39B4E" ${S}/>
    <path d="M50 30 L52 40 M60 28 V40 M70 30 L68 40" stroke="#B96A22" stroke-width="4" stroke-linecap="round"/>
    ${olhoP(46, 62, 5.5)}${olhoP(74, 62, 5.5)}
    <path d="M55 76 H65 L60 82 Z" fill="${ROSA}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 82 Q54 90 48 86 M60 82 Q66 90 72 86" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 70 L38 74 M16 82 L38 80 M106 70 L82 74 M104 82 L82 80" stroke="${J}" stroke-width="3" stroke-linecap="round"/>`,
  'pássaro': `<path d="M50 96 V108 M62 96 V108 M46 108 H54 M58 108 H66" stroke="${LARANJA}" stroke-width="4" stroke-linecap="round"/>
    ${f('M96 60 L116 46 L112 66 Z', AZUL)}
    <ellipse cx="62" cy="66" rx="38" ry="32" fill="${AZUL}" ${S}/>
    <circle cx="40" cy="44" r="22" fill="${AZUL}" ${S}/><ellipse cx="62" cy="66" rx="30" ry="24" fill="${AZUL}"/>
    ${f('M54 62 Q76 50 92 66 Q76 84 54 62 Z', '#3E6E9E')}
    <ellipse cx="48" cy="80" rx="16" ry="10" fill="#BFD6EE"/>
    ${f('M20 42 L6 48 L20 52 Z', LARANJA)}${olhoP(34, 40, 4.5)}`,
  peixe: `${f('M86 60 L112 38 L108 60 L112 82 Z', LARANJA)}
    <ellipse cx="54" cy="60" rx="44" ry="30" fill="${LARANJA}" ${S}/>
    ${f('M48 32 Q60 16 76 34 Z', '#E36F2A')}${f('M50 88 Q60 100 70 86 Z', '#E36F2A')}
    <path d="M62 44 Q70 60 62 76 M74 46 Q82 60 74 74" fill="none" stroke="#C26A16" stroke-width="3.5" stroke-linecap="round"/>
    ${olhoP(30, 54, 6)}<path d="M14 66 Q20 70 26 66" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>`,
  cavalo: `<path d="M94 58 Q110 66 104 94" fill="none" stroke="#4A2E1F" stroke-width="9" stroke-linecap="round"/>
    ${[44, 56, 76, 88].map(x => `<rect x="${x - 5}" y="68" width="10" height="40" rx="4" fill="${MARROM}" ${S}/>`).join('')}
    <ellipse cx="66" cy="64" rx="32" ry="19" fill="${MARROM}" ${S}/>
    ${f('M38 68 L28 30 L52 22 L62 56 Z', MARROM)}
    ${f('M12 36 C10 24 22 14 36 14 C46 14 54 20 52 30 L48 40 C42 48 22 50 15 46 C11 44 11 40 12 36 Z', MARROM)}
    <ellipse cx="17" cy="41" rx="8" ry="6" fill="#6E4430"/><circle cx="14" cy="40" r="1.8" fill="${J}"/>
    ${f('M38 17 L42 4 L49 17 Z', MARROM)}
    <path d="M46 14 Q60 30 62 58" fill="none" stroke="#4A2E1F" stroke-width="9" stroke-linecap="round"/>
    ${olhoP(32, 26, 4)}`,
  vaca: `${f('M30 30 Q22 18 26 10 Q34 18 38 26 Z', '#F1E3C6')}${f('M90 30 Q98 18 94 10 Q86 18 82 26 Z', '#F1E3C6')}
    <ellipse cx="18" cy="44" rx="14" ry="7" fill="#fff" ${S} transform="rotate(-15 18 44)"/><ellipse cx="102" cy="44" rx="14" ry="7" fill="#fff" ${S} transform="rotate(15 102 44)"/>
    <rect x="28" y="24" width="64" height="70" rx="30" fill="#fff" ${S}/>
    <path d="M36 34 C44 30 50 40 44 48 C38 52 32 44 36 34 Z M74 54 C82 50 88 58 84 66 C78 70 72 62 74 54 Z" fill="${J}"/>
    ${olhoP(46, 54, 5)}${olhoP(74, 54, 5)}
    <ellipse cx="60" cy="88" rx="30" ry="20" fill="${ROSA}" ${S}/>
    <ellipse cx="50" cy="88" rx="4" ry="6" fill="#B5506A"/><ellipse cx="70" cy="88" rx="4" ry="6" fill="#B5506A"/>`,
  galinha: `<path d="M54 96 V110 M66 96 V110 M48 110 H56 M62 110 H70" stroke="${LARANJA}" stroke-width="4" stroke-linecap="round"/>
    ${f('M88 52 Q112 36 108 66 Q104 80 90 76 Z', '#fff')}
    <ellipse cx="62" cy="70" rx="34" ry="28" fill="#fff" ${S}/>
    <circle cx="40" cy="42" r="18" fill="#fff" ${S}/><ellipse cx="62" cy="70" rx="26" ry="21" fill="#fff"/>
    ${f('M30 26 Q32 14 40 20 Q44 10 50 22 Q56 18 52 30 Z', '#D6362B')}
    ${f('M22 42 L8 48 L22 52 Z', LARANJA)}${f('M24 54 Q20 64 28 64 Q30 58 28 54 Z', '#D6362B')}
    ${olhoP(36, 40, 4)}<path d="M54 66 Q70 60 80 74" fill="none" stroke="${C}" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`,
  porco: `${f('M30 36 L28 12 L52 28 Z', '#F2A0AE')}${f('M90 36 L92 12 L68 28 Z', '#F2A0AE')}
    <ellipse cx="60" cy="64" rx="42" ry="38" fill="${ROSA}" ${S}/>
    ${olhoP(44, 54, 5)}${olhoP(76, 54, 5)}
    <ellipse cx="60" cy="78" rx="20" ry="14" fill="#F2A0AE" ${S}/>
    <ellipse cx="53" cy="78" rx="4" ry="6" fill="#B5506A"/><ellipse cx="67" cy="78" rx="4" ry="6" fill="#B5506A"/>
    <circle cx="32" cy="74" r="6" fill="#E27B8F" opacity=".5"/><circle cx="88" cy="74" r="6" fill="#E27B8F" opacity=".5"/>`,
  borboleta: `${f('M58 56 C44 20 10 14 12 40 C14 58 36 62 58 58 Z', '#8E77B5')}${f('M62 56 C76 20 110 14 108 40 C106 58 84 62 62 58 Z', '#8E77B5')}
    ${f('M58 62 C40 64 24 76 32 96 C40 106 56 90 58 66 Z', ROSA)}${f('M62 62 C80 64 96 76 88 96 C80 106 64 90 62 66 Z', ROSA)}
    <circle cx="34" cy="38" r="7" fill="${AMARELO}" stroke="${J}" stroke-width="3"/><circle cx="86" cy="38" r="7" fill="${AMARELO}" stroke="${J}" stroke-width="3"/>
    <rect x="54" y="34" width="12" height="62" rx="6" fill="${J}"/>
    <path d="M58 36 Q52 18 44 14 M62 36 Q68 18 76 14" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="44" cy="14" r="3.5" fill="${J}"/><circle cx="76" cy="14" r="3.5" fill="${J}"/>`,
  abelha: `<ellipse cx="46" cy="34" rx="18" ry="24" fill="#EAF3F8" ${S} transform="rotate(-20 46 34)"/><ellipse cx="72" cy="32" rx="16" ry="22" fill="#EAF3F8" ${S} transform="rotate(20 72 32)"/>
    <ellipse cx="60" cy="70" rx="42" ry="30" fill="${AMARELO}" ${S}/>
    <path d="M52 42 Q46 70 52 98 M70 41 Q64 70 70 99" fill="none" stroke="${J}" stroke-width="10"/>
    ${f('M101 68 L114 72 L101 76 Z', J)}
    <circle cx="28" cy="66" r="16" fill="${AMARELO}" ${S}/>${olhoP(24, 62, 4.5)}
    <path d="M22 76 Q28 80 34 76" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round"/>
    <path d="M22 52 Q16 40 10 38 M32 50 Q32 38 28 32" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>`,
  formiga: `<path d="M44 66 L30 92 L22 94 M54 68 L52 96 L46 100 M64 66 L76 92 L84 94 M46 60 L28 46 L20 50 M56 58 L58 40 L52 34 M64 60 L80 44 L88 46" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="88" cy="62" rx="24" ry="18" fill="#8B2E1F" ${S}/>
    <ellipse cx="56" cy="62" rx="14" ry="11" fill="#8B2E1F" ${S}/>
    <circle cx="28" cy="58" r="15" fill="#8B2E1F" ${S}/>
    <path d="M22 46 Q16 30 8 28 M30 44 Q30 28 26 22" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>
    ${olhoP(22, 56, 4)}`,
  'onça': `${f('M24 46 L26 14 L50 30 Z', '#E3A043')}${f('M96 46 L94 14 L70 30 Z', '#E3A043')}
    <path d="M30 36 L31 24 L42 31 Z M90 36 L89 24 L78 31 Z" fill="#7A4A1E"/>
    <ellipse cx="60" cy="64" rx="44" ry="40" fill="#E3A043" ${S}/>
    ${[[40, 36], [60, 30], [80, 36], [50, 46], [70, 46], [26, 58], [94, 58], [30, 80], [90, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${J}" stroke-width="3" stroke-dasharray="7 4"/><circle cx="${x}" cy="${y}" r="2" fill="#B86A1E"/>`).join('')}
    <ellipse cx="60" cy="84" rx="21" ry="15" fill="#FBF1DE" ${S}/>
    ${olhoP(44, 60, 5)}${olhoP(76, 60, 5)}
    <path d="M52 74 H68 L60 82 Z" fill="#9C4A3A" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 82 Q54 91 47 87 M60 82 Q66 91 73 87" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 76 L36 80 M10 90 L36 86 M112 76 L84 80 M110 90 L84 86" stroke="${J}" stroke-width="2.8" stroke-linecap="round"/>`,

  // ---------- natureza e clima ----------
  sol: `${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} 60 60)" d="M60 8 V22" stroke="${LARANJA}" stroke-width="8" stroke-linecap="round"/>`).join('')}
    <circle cx="60" cy="60" r="30" fill="${AMARELO}" ${S}/><ellipse cx="50" cy="50" rx="7" ry="5" fill="#fff" opacity=".45" transform="rotate(-30 50 50)"/>`,
  lua: `${f('M72 12 C40 14 22 40 24 64 C26 92 54 112 82 104 C62 98 48 80 48 58 C48 36 58 20 72 12 Z', '#F4E3A1')}
    ${f(estrela(92, 34, 11, 5), AMARELO)}${f(estrela(98, 76, 7, 3), AMARELO)}`,
  estrela: f(estrela(60, 62, 50, 22), AMARELO) + `<ellipse cx="50" cy="52" rx="7" ry="4" fill="#fff" opacity=".5" transform="rotate(-30 50 52)"/>`,
  nuvem: `${f('M28 86 C8 86 8 56 28 56 C28 30 58 22 70 40 C80 26 108 32 106 56 C120 58 120 86 102 86 Z', '#fff')}
    <path d="M40 74 Q60 80 82 74" fill="none" stroke="${C}" stroke-width="3" stroke-linecap="round" opacity=".35"/>`,
  vento: `<path d="M10 46 H70 C84 46 86 26 74 24 C66 22 62 30 66 36" fill="none" stroke="${AZUL}" stroke-width="7" stroke-linecap="round"/>
    <path d="M10 66 H90 C106 66 108 88 94 90 C86 92 82 84 86 78" fill="none" stroke="${AZUL}" stroke-width="7" stroke-linecap="round"/>
    <path d="M22 86 H56" fill="none" stroke="${AZUL}" stroke-width="7" stroke-linecap="round"/>
    ${folhinha(92, 40, -40, 0.9)}${folhinha(36, 100, 20, 0.8)}`,
  calor: termometro('#D6362B', 22) + solzinho(26, 30, 13),
  frio: termometro(AZUL, 70) + floco(24, 34, 15),
  'árvore': `<rect x="52" y="70" width="16" height="40" rx="3" fill="${MARROM}" ${S}/>
    ${nuvem([[36, 56, 20], [50, 34, 22], [74, 32, 22], [88, 54, 20], [62, 64, 22]], VERDE)}
    <circle cx="62" cy="48" r="20" fill="${VERDE}"/><path d="M44 46 Q50 40 56 44" fill="none" stroke="${VERDE_CL}" stroke-width="4" stroke-linecap="round"/>`,
  flor: `<path d="M60 64 V110" stroke="${VERDE}" stroke-width="6" stroke-linecap="round"/>${folhinha(60, 92, -30, 1.2)}${folhinha(60, 98, -150, 1.1)}
    ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="60" cy="24" rx="13" ry="17" fill="${ROSA}" ${S} transform="rotate(${a} 60 44)"/>`).join('')}
    <circle cx="60" cy="44" r="12" fill="${AMARELO}" ${S}/>`,
  folha: `${f('M18 102 C10 50 50 14 106 14 C108 70 70 108 18 102 Z', VERDE_CL)}
    <path d="M18 102 L88 32 M44 76 L36 54 M56 64 L54 42 M68 52 L70 34 M44 76 L66 78 M56 64 L78 66 M68 52 L88 52" fill="none" stroke="${VERDE}" stroke-width="3.5" stroke-linecap="round"/>`,
  rio: `<rect x="8" y="8" width="104" height="104" rx="10" fill="${VERDE_CL}" ${S}/>
    <path d="M48 8 C40 30 70 40 62 60 C54 80 30 86 40 112 H70 C64 92 84 80 90 62 C98 40 74 28 80 8 Z" fill="#9CC7E0" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M58 26 q5 -4 10 0 M64 64 q5 -4 10 0 M52 92 q5 -4 10 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="8" y="8" width="104" height="104" rx="10" fill="none" ${S}/>
    <circle cx="24" cy="34" r="9" fill="${VERDE}" ${S}/><circle cx="98" cy="90" r="9" fill="${VERDE}" ${S}/>`,
});

// ===== pictos-lote5.js =====
// Kauê · Apoio visual · lote 5: lugares e transporte, corpo e cuidados, horas e dias, disciplinas
const CINZA_RUA = '#7D858C', NOITE = '#1F2F4D', AREIA = '#F1D9A8', CEU_TARDE = '#F6C9A0';
// cena num quadro de cantos redondos (lugares, dia e noite)
function cena(fundo, conteudo) {
  const id = 'cena' + (++uid);
  return `<defs><clipPath id="${id}"><rect x="8" y="8" width="104" height="104" rx="10"/></clipPath></defs>
    <g clip-path="url(#${id})"><rect x="8" y="8" width="104" height="104" fill="${fundo}"/>${conteudo}</g>
    <rect x="8" y="8" width="104" height="104" rx="10" fill="none" ${S}/>`;
}
const roda = (x, y, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${J}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#C9D0D6"/>`;
const gotas = pts => pts.map(([x, y, s = 1]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8 Q-6 2 0 5 Q6 2 0 -8 Z" fill="#9CC7E0" stroke="${J}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
const bolhas = pts => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".6" stroke="${AZUL}" stroke-width="2.5"/>`).join('');
const fraco = d => `<path d="${d}" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round" opacity=".3"/>`;
function miniCal(x, y, ativo) {
  const w = ativo ? 38 : 30, h = ativo ? 44 : 36, cor = ativo ? U : '#B3AC9D', borda = ativo ? J : '#8A8F94';
  return `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="5" fill="#fff" stroke="${borda}" stroke-width="${ativo ? 5 : 3.5}"/>
    <path d="M${x - w / 2 + 2.5} ${y - h / 2 + 12} H${x + w / 2 - 2.5}" stroke="${cor}" stroke-width="${ativo ? 9 : 7}"/>
    <path d="M${x - w / 2 + 2.5} ${y - h / 2 + 7} V${y - h / 2 + 4} M${x + w / 2 - 2.5} ${y - h / 2 + 7} V${y - h / 2 + 4}" stroke="${borda}"/>
    ${ativo ? `<circle cx="${x}" cy="${y + 7}" r="8" fill="none" stroke="${U}" stroke-width="4"/>` : `<path d="M${x - 8} ${y + 4} H${x + 8} M${x - 8} ${y + 11} H${x + 4}" stroke="#B3AC9D" stroke-width="3" stroke-linecap="round"/>`}`;
}

Object.assign(PICTOS, {
  // ---------- lugares e transporte ----------
  rua: cena(VERDE_CL, `<path d="M28 112 L52 8 H68 L92 112 Z" fill="${CINZA_RUA}"/>
    <path d="M28 112 L52 8 M92 112 L68 8" stroke="${P}" stroke-width="5"/>
    <path d="M60 18 V28 M60 42 V56 M60 72 V94" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="20" cy="44" r="9" fill="${VERDE}" ${S}/><circle cx="100" cy="70" r="10" fill="${VERDE}" ${S}/>`),
  cidade: `<path d="M6 110 H114" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    ${[[10, 48, 26, 62, P], [38, 20, 30, 90, '#9AA3AB'], [70, 38, 22, 72, UC], [94, 58, 20, 52, CEU]].map(([x, y, w, h, c]) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${S}/>` + Array.from({ length: Math.floor((h - 14) / 14) }, (_, i) =>
        `<rect x="${x + 6}" y="${y + 8 + i * 14}" width="${Math.max(5, (w - 18) / 2)}" height="6" fill="#fff" opacity=".8"/><rect x="${x + w - 6 - Math.max(5, (w - 18) / 2)}" y="${y + 8 + i * 14}" width="${Math.max(5, (w - 18) / 2)}" height="6" fill="#fff" opacity=".8"/>`).join('')).join('')}`,
  campo: cena(CEU, `${solzinho(90, 30, 11)}
    <path d="M8 82 Q40 52 84 78 L84 112 H8 Z" fill="${VERDE_CL}" ${S}/>
    <path d="M36 112 V86 Q78 58 114 74 V112 Z" fill="${VERDE}" ${S}/>
    <path d="M14 92 V108 M28 92 V108 M42 92 V108 M10 97 H46 M10 104 H46" stroke="${MADEIRA}" stroke-width="4" stroke-linecap="round"/>`),
  praia: cena(CEU, `${solzinho(26, 28, 10)}
    <path d="M8 70 Q20 64 32 70 T56 70 T80 70 T104 70 T128 70 V90 H8 Z" fill="#5FA8D3"/>
    <path d="M8 88 Q40 80 70 86 T120 84 V112 H8 Z" fill="${AREIA}"/>
    <path d="M78 104 L88 40" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M58 46 Q88 14 116 46 Z" fill="${U}" ${S}/><path d="M78 40 Q88 22 96 42" fill="#fff" stroke="${J}" stroke-width="3"/>`),
  hospital: `<rect x="16" y="40" width="88" height="70" fill="#fff" ${S}/>
    <rect x="42" y="12" width="36" height="32" rx="6" fill="${AZUL}" ${S}/>
    <text x="60" y="37" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="26" fill="#fff">H</text>
    ${[[24, 52], [44, 52], [64, 52], [84, 52], [24, 72], [84, 72]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" fill="${CEU}" stroke="${J}" stroke-width="3"/>`).join('')}
    <rect x="48" y="80" width="24" height="30" fill="${CEU}" stroke="${J}" stroke-width="4"/><path d="M60 80 V110" stroke="${J}" stroke-width="3"/>`,
  mercado: `<path d="M6 22 H18 L30 72 H94" fill="none" stroke="${J}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="48" cy="34" r="12" fill="${UC}" ${S}/><rect x="62" y="14" width="14" height="30" rx="4" fill="${AZUL}" ${S}/><ellipse cx="90" cy="38" rx="14" ry="9" fill="#D9A15A" ${S}/>
    <path d="M20 40 H106 L96 72 H30 Z" fill="#fff" ${S}/>
    <path d="M44 40 L46 72 M66 40 L66 72 M88 40 L84 72 M24 56 H101" stroke="${J}" stroke-width="3" opacity=".5"/>
    <path d="M30 72 L34 86 H94" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    ${roda(40, 98, 8)}${roda(88, 98, 8)}`,
  parque: `<path d="M6 110 H114" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 110 L40 30 M44 110 L58 30" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <path d="M31 90 H49 M34 72 H52 M37 54 H55 M40 38 H57" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M56 26 H66 C82 48 86 88 112 98 L106 110 C76 98 72 60 56 38 Z" fill="${UC}" ${S}/>
    <rect x="36" y="22" width="30" height="8" rx="3" fill="${AZUL}" ${S}/>`,
  'ônibus': `<path d="M6 104 H114" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <rect x="6" y="26" width="108" height="64" rx="10" fill="${AZUL}" ${S}/>
    ${[12, 32, 52, 72].map(x => `<rect x="${x}" y="36" width="16" height="20" rx="3" fill="${CEU}" stroke="${J}" stroke-width="3.5"/>`).join('')}
    <rect x="92" y="36" width="16" height="40" rx="3" fill="${CEU}" stroke="${J}" stroke-width="3.5"/>
    <path d="M6 66 H90" stroke="${P}" stroke-width="5"/>
    <circle cx="108" cy="82" r="3.5" fill="${AMARELO}"/>${roda(30, 92)}${roda(90, 92)}`,
  carro: `<path d="M6 100 H114" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 84 V68 Q8 60 18 58 L32 56 L46 36 Q49 32 55 32 H78 Q84 32 88 38 L100 56 L108 58 Q114 60 114 68 V84 Z" fill="#D6362B" ${S}/>
    <path d="M50 40 H64 V56 H38 Z M70 40 H79 Q82 40 84 43 L92 56 H70 Z" fill="${CEU}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M54 66 H62" stroke="${J}" stroke-width="3" stroke-linecap="round"/><circle cx="110" cy="66" r="3" fill="${AMARELO}"/>
    ${roda(32, 86)}${roda(90, 86)}`,
  bicicleta: `<circle cx="28" cy="80" r="22" fill="none" stroke="${J}" stroke-width="5"/><circle cx="92" cy="80" r="22" fill="none" stroke="${J}" stroke-width="5"/>
    <circle cx="28" cy="80" r="4" fill="${J}"/><circle cx="92" cy="80" r="4" fill="${J}"/>
    <path d="M28 80 L50 50 H82 L92 80 M50 50 L60 80 L82 50 M28 80 H60" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M50 50 L46 40 M40 38 H56 M82 50 L78 36 L88 32" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="60" cy="80" r="6" fill="#fff" stroke="${J}" stroke-width="3.5"/>`,
  barco: `<path d="M8 104 Q20 98 32 104 T56 104 T80 104 T104 104 T128 104 V116 H8 Z" fill="#5FA8D3"/>
    <path d="M60 80 V14" stroke="${J}" stroke-width="4" stroke-linecap="round"/>
    <path d="M63 18 L63 72 L100 72 Z" fill="#fff" ${S}/><path d="M57 26 L57 72 L28 72 Z" fill="${UC}" ${S}/>
    <path d="M60 14 L74 18 L60 22" fill="${U}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 78 H108 L94 100 H26 Z" fill="${MADEIRA}" ${S}/><path d="M22 88 H98" stroke="#8B5A3C" stroke-width="3"/>`,

  // ---------- corpo e cuidados ----------
  'cabeça': `<path d="M26 116 C26 98 40 90 60 90 C80 90 94 98 94 116 Z" fill="${AZUL}" ${S}/>
    <rect x="50" y="76" width="20" height="18" fill="${PELE_NEUTRA}" ${S}/>
    <ellipse cx="22" cy="54" rx="7" ry="10" fill="${PELE_NEUTRA}" ${S}/><ellipse cx="98" cy="54" rx="7" ry="10" fill="${PELE_NEUTRA}" ${S}/>
    <circle cx="60" cy="50" r="38" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M22 50 C20 22 40 10 60 10 C80 10 100 22 98 50 C90 34 76 28 60 28 C44 28 30 34 22 50 Z" fill="${J}" ${S}/>
    ${olhoP(46, 54, 5)}${olhoP(74, 54, 5)}${tr('M50 72 Q60 78 70 72', 4)}`,
  olho: `<path d="M28 26 Q60 10 92 26" fill="none" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <path d="M10 64 Q60 18 110 64 Q60 106 10 64 Z" fill="#fff" ${S}/>
    <circle cx="60" cy="64" r="21" fill="${MARROM}" ${S}/><circle cx="60" cy="64" r="9" fill="${J}"/><circle cx="66" cy="57" r="4.5" fill="#fff"/>
    <path d="M24 46 L18 38 M40 36 L36 27 M60 32 V22 M80 36 L84 27 M96 46 L102 38" stroke="${J}" stroke-width="4" stroke-linecap="round"/>`,
  orelha: `<g transform="translate(-12 4)"><path d="M72 16 C50 16 40 34 42 52 C44 68 56 70 58 82 C60 96 70 104 80 98 C90 92 88 82 94 74 C106 60 104 36 96 26 C90 19 82 16 72 16 Z" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M66 40 C70 30 86 30 88 44 C90 56 78 58 76 66 C74 72 78 76 74 82" fill="none" stroke="${J}" stroke-width="4" stroke-linecap="round"/></g>`,
  nariz: `<circle cx="60" cy="60" r="48" fill="${PELE_NEUTRA}" ${S}/>
    ${fraco('M32 44 Q40 40 48 44 M72 44 Q80 40 88 44 M46 96 Q60 101 74 96')}
    <path d="M60 32 C56 52 40 62 40 74 C40 84 50 87 60 82 C70 87 80 84 80 74 C80 62 64 52 60 32 Z" fill="#E8B18C" stroke="${J}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="52" cy="77" rx="4.5" ry="3" fill="${J}"/><ellipse cx="68" cy="77" rx="4.5" ry="3" fill="${J}"/>
    <path d="M56 44 Q54 56 50 62" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`,
  boca: `<path d="M10 60 C24 36 46 36 60 44 C74 36 96 36 110 60 C96 90 24 90 10 60 Z" fill="${UC}" ${S}/>
    <path d="M22 60 C40 53 80 53 98 60 C82 76 38 76 22 60 Z" fill="#5A2A22" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M30 58 C46 54 74 54 90 58 L88 62 C74 59 46 59 32 62 Z" fill="#fff"/>
    <ellipse cx="40" cy="46" rx="8" ry="3" fill="#fff" opacity=".4" transform="rotate(-15 40 46)"/>`,
  'mão': `<path d="M46 108 V72 C46 66 44 60 42 54 L36 40 C34 34 40 30 44 34 L52 48 V22 C52 16 60 16 60 22 V44 V16 C60 10 68 10 68 16 V44 V20 C68 14 76 14 76 20 V46 V28 C76 22 84 22 84 28 V74 C84 92 76 100 74 108 Z" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M60 44 V54 M68 44 V54 M76 46 V54" stroke="${J}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`,
  'pé': `<path d="M54 110 C36 110 32 92 36 76 C40 60 38 50 46 42 C56 34 76 38 80 52 C84 66 78 80 78 94 C78 104 70 110 54 110 Z" fill="${PELE_NEUTRA}" ${S}/>
    ${[[46, 26, 10], [62, 20, 8], [75, 23, 7], [85, 30, 6], [92, 40, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${PELE_NEUTRA}" ${S}/>`).join('')}`,
  'lave as mãos': `<path d="M14 22 H58 Q66 22 66 30 V38" fill="none" stroke="#9AA3AB" stroke-width="12" stroke-linecap="round"/>
    <path d="M14 22 H58 Q66 22 66 30 V38" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round" opacity=".5"/>
    <rect x="26" y="8" width="16" height="8" rx="3" fill="${AZUL}" ${S}/>
    ${gotas([[66, 50], [62, 60, .8], [70, 62, .8]])}
    <g transform="rotate(-20 52 88)"><rect x="24" y="72" width="52" height="28" rx="14" fill="${PELE_NEUTRA}" ${S}/></g>
    <g transform="rotate(20 70 88)"><rect x="44" y="72" width="52" height="28" rx="14" fill="${PELE_NEUTRA}" ${S}/></g>
    ${bolhas([[26, 70, 7], [96, 68, 6], [86, 54, 4], [34, 56, 4], [60, 104, 6]])}`,
  'escove os dentes': `<g transform="translate(66 52) rotate(-38)">
      <rect x="-14" y="-8" width="80" height="16" rx="8" fill="${AZUL}" ${S}/>
      <rect x="-46" y="-10" width="34" height="14" rx="4" fill="#fff" ${S}/>
      <path d="M-42 -10 V-20 M-34 -10 V-20 M-26 -10 V-20 M-18 -10 V-20" stroke="${AZUL}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-44 -22 Q-30 -34 -16 -22 Z" fill="#fff" stroke="${AZUL}" stroke-width="3"/></g>
    <path d="M14 82 C14 70 22 66 32 70 C38 66 48 70 48 82 C48 94 44 108 40 108 C36 108 36 96 31 96 C26 96 26 108 22 108 C18 108 14 94 14 82 Z" fill="#fff" ${S}/>
    <path d="M52 70 L58 64 M56 80 H64" stroke="${AZUL}" stroke-width="3.5" stroke-linecap="round"/>`,
  'tome banho': `<path d="M94 8 V24 Q94 32 86 32 H74" fill="none" stroke="#9AA3AB" stroke-width="9" stroke-linecap="round"/>
    <path d="M58 32 H90 L84 46 H64 Z" fill="#C9D0D6" ${S}/>
    ${gotas([[60, 62], [74, 58], [88, 62], [54, 80], [68, 76], [82, 80], [96, 78], [62, 96], [76, 94], [90, 98]])}
    ${bolhas([[24, 60, 9], [30, 86, 12], [16, 100, 6], [40, 104, 5]])}`,
  dormir: `<path d="M8 74 V108 M112 86 V108" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <rect x="8" y="82" width="104" height="16" rx="3" fill="${MADEIRA}" ${S}/>
    <rect x="12" y="64" width="30" height="18" rx="8" fill="#fff" ${S}/>
    <circle cx="30" cy="62" r="15" fill="${PELE_NEUTRA}" ${S}/><path d="M16 58 C16 48 24 46 30 46 C38 46 44 50 44 58 C38 52 22 52 16 58 Z" fill="${J}" ${S}/>
    ${tr('M24 64 Q28 67 32 64', 3)}
    <path d="M40 70 Q60 56 108 66 V82 H40 Z" fill="${AZUL}" ${S}/>
    <text x="70" y="40" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="22" fill="${AZUL}" stroke="${J}" stroke-width="1.5">Z</text>
    <text x="88" y="26" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="16" fill="${AZUL}" stroke="${J}" stroke-width="1.2">z</text>`,
  comer: `<circle cx="60" cy="62" r="34" fill="#fff" ${S}/><circle cx="60" cy="62" r="22" fill="none" stroke="${C}" stroke-width="3" opacity=".4"/>
    <path d="M14 20 V44 M8 20 V36 Q8 44 14 44 Q20 44 20 36 V20 M14 44 V104" fill="none" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="106" cy="34" rx="8" ry="13" fill="#C9D0D6" ${S}/><path d="M106 47 V104" stroke="${J}" stroke-width="5" stroke-linecap="round"/>`,

  // ---------- horas e dias ----------
  'calendário': `<rect x="14" y="20" width="92" height="88" rx="8" fill="#fff" ${S}/>
    <path d="M16 46 V30 Q16 22 24 22 H96 Q104 22 104 30 V46 Z" fill="${U}"/><path d="M14 46 H106" stroke="${J}" stroke-width="5"/>
    <rect x="32" y="10" width="8" height="20" rx="4" fill="${J}"/><rect x="80" y="10" width="8" height="20" rx="4" fill="${J}"/>
    ${[0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => `<rect x="${24 + c * 20}" y="${54 + r * 16}" width="12" height="9" rx="2" fill="${r === 1 && c === 2 ? U : '#D9D3C4'}"/>`)).join('')}`,
  dia: cena(CEU, `${solzinho(42, 44, 18)}${f('M58 92 C46 92 46 74 58 74 C58 60 78 56 84 68 C90 60 106 64 104 76 C114 76 114 92 104 92 Z', '#fff')}`),
  noite: cena(NOITE, `${f('M66 22 C44 26 34 46 38 64 C42 84 64 96 84 88 C66 82 56 66 58 50 C60 36 66 28 66 22 Z', '#F4E3A1')}
    ${f(estrela(90, 36, 9, 4), AMARELO)}${f(estrela(28, 90, 7, 3), AMARELO)}${f(estrela(96, 92, 6, 2.6), AMARELO)}`),
  'manhã': cena(CEU, `<path d="M8 84 H112 V112 H8 Z" fill="${VERDE_CL}"/>
    ${Array.from({ length: 5 }, (_, i) => `<path transform="rotate(${-60 + i * 30} 60 84)" d="M60 50 V40" stroke="${LARANJA}" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <path d="M36 84 A24 24 0 0 1 84 84 Z" fill="${AMARELO}" ${S}/><path d="M8 84 H112" stroke="${J}" stroke-width="5"/>
    ${seta('M60 30 V14')}${seta('M52 21 L60 13 L68 21')}`),
  tarde: cena(CEU_TARDE, `<path d="M8 84 H112 V112 H8 Z" fill="${VERDE}"/>
    <circle cx="80" cy="66" r="20" fill="${LARANJA}" ${S}/><path d="M8 84 H112" stroke="${J}" stroke-width="5"/>
    <path d="M8 84 H112 V112 H8 Z" fill="${VERDE}"/><path d="M8 84 H112" stroke="${J}" stroke-width="5"/>
    ${seta('M34 24 V44')}${seta('M26 37 L34 45 L42 37')}`),
  ontem: miniCal(22, 66, true) + miniCal(60, 66, false) + miniCal(98, 66, false) + seta('M58 28 Q40 16 26 30') + seta('M22 22 L25 32 L35 30'),
  hoje: miniCal(22, 66, false) + miniCal(60, 66, true) + miniCal(98, 66, false) + seta('M60 14 V32') + seta('M52 25 L60 33 L68 25'),
  'amanhã': miniCal(22, 66, false) + miniCal(60, 66, false) + miniCal(98, 66, true) + seta('M62 28 Q80 16 94 30') + seta('M98 22 L95 32 L85 30'),

  // ---------- disciplinas ----------
  'Português': `<path d="M10 30 Q35 22 60 32 Q85 22 110 30 L110 98 Q85 90 60 100 Q35 90 10 98 Z" fill="${P}" ${S}/>
    <path d="M60 32 V100" fill="none" ${S}/>
    <text x="35" y="78" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="38" fill="${U}">A</text>
    <text x="85" y="78" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="38" fill="${AZUL}">a</text>`,
  'Matemática': `<rect x="10" y="14" width="100" height="92" rx="12" fill="${P}" ${S}/>
    <text x="60" y="58" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="34" fill="${J}">1 2 3</text>
    <path d="M22 82 H38 M30 74 V90" stroke="${U}" stroke-width="5" stroke-linecap="round"/><path d="M52 82 H68" stroke="${AZUL}" stroke-width="5" stroke-linecap="round"/>
    <path d="M82 76 H98 M82 88 H98" stroke="${VERDE}" stroke-width="5" stroke-linecap="round"/>`,
  'Ciências': `${bolhas([[66, 22, 5], [56, 10, 3.5], [74, 8, 3]])}
    <path d="M50 70 H70 L92 100 Q96 108 88 108 H32 Q24 108 28 100 Z" fill="${VERDE_CL}"/>
    <path d="M50 30 V52 L28 100 Q24 108 32 108 H88 Q96 108 92 100 L70 52 V30" fill="none" ${S}/>
    <path d="M44 30 H76" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 70 H70" stroke="${J}" stroke-width="3" opacity=".5"/>${bolhas([[50, 90, 4], [66, 84, 5], [76, 96, 3.5]])}`,
  'História': `<rect x="24" y="24" width="68" height="74" fill="${P}" ${S}/>
    <rect x="16" y="16" width="84" height="14" rx="7" fill="#E8DCC0" ${S}/><rect x="16" y="92" width="84" height="14" rx="7" fill="#E8DCC0" ${S}/>
    <path d="M34 44 H82 M34 56 H82 M34 68 H70 M34 80 H76" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M110 18 Q92 30 84 62 L80 72 L88 64 Q104 40 110 18 Z" fill="#fff" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`,
  Geografia: `<path d="M60 92 V106 M38 108 H82" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <path d="M22 52 A40 40 0 0 0 98 70" fill="none" stroke="${MADEIRA}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="60" cy="52" r="36" fill="#5FA8D3" ${S}/>
    <path d="M44 24 C52 22 58 30 56 38 C54 46 62 50 58 60 C54 70 50 82 44 80 C40 70 42 60 36 54 C30 48 34 30 44 24 Z" fill="${VERDE_CL}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M70 30 C80 28 90 36 88 46 C84 54 76 48 72 54 C68 46 64 36 70 30 Z" fill="${VERDE_CL}" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="60" cy="52" r="36" fill="none" ${S}/>`,
  Artes: `<path d="M60 14 C90 14 112 34 108 60 C104 82 84 76 80 86 C76 98 90 106 70 108 C36 110 10 88 12 60 C14 32 34 14 60 14 Z" fill="#E9C79A" ${S}/>
    <ellipse cx="74" cy="92" rx="7" ry="6" fill="#fff" stroke="${J}" stroke-width="3.5"/>
    ${[[36, 42, '#D6362B'], [56, 32, AMARELO], [78, 38, AZUL], [92, 56, VERDE], [30, 66, ROXO]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="${J}" stroke-width="3.5"/>`).join('')}
    <g transform="translate(64 78) rotate(-40)"><rect x="0" y="-4" width="52" height="8" rx="4" fill="${MADEIRA}" stroke="${J}" stroke-width="3.5"/><path d="M0 -6 Q-16 0 0 6 Z" fill="${U}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/></g>`,
  'Educação Física': `<path d="M8 70 H24 M4 82 H20 M10 94 H24" stroke="${C}" stroke-width="4" stroke-linecap="round"/>
    ${membro('M54 66 L38 84 L22 86', AZUL_ESC)}${membro('M58 66 L74 82 L68 106', AZUL_ESC)}
    ${membro('M60 42 L44 50 L38 64', U)}
    <path d="M52 36 L66 38 L62 68 L50 66 Z" fill="${U}" stroke="${J}" stroke-width="5" stroke-linejoin="round"/>
    ${membro('M62 42 L80 52 L92 42', U)}
    <circle cx="68" cy="22" r="13" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M55 20 C55 8 62 6 68 6 C74 6 81 8 81 20 C76 14 60 14 55 20 Z" fill="${J}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="100" cy="100" r="12" fill="${LARANJA}" ${S}/><path d="M88 100 H112 M100 88 V112" stroke="${J}" stroke-width="2.5"/>`,
  'Inglês': `<path d="M18 18 H102 Q112 18 112 28 V72 Q112 82 102 82 H54 L34 104 L36 82 H18 Q8 82 8 72 V28 Q8 18 18 18 Z" fill="#fff" ${S}/>
    <text x="60" y="60" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="28" fill="${AZUL}">Hello!</text>`,
});

// ===== pictos-lote6.js =====
// Kauê · Apoio visual · lote 6 (06/12/2026): comandos, rotina, materiais, família, legenda, emoções, cores, natureza,
// semana, mês e ano, disciplinas do ensino médio. Ciências ganha um microscópio; o frasco vai para Química.
const VIDRO = '#E6F0F6', CINZA_CL = '#C9D0D6', AREIA_ESC = '#E2B86E', ONDA = '#5FA8D3', ONDA_ESC = '#3D7FB0';
const txt6 = (x, y, t, tam, cor = J, peso = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="${peso}" font-size="${tam}" fill="${cor}">${t}</text>`;
const lampada = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  ${[-60, -30, 0, 30, 60].map(a => `<path transform="rotate(${a})" d="M0 -27 V-34" stroke="${LARANJA}" stroke-width="4" stroke-linecap="round"/>`).join('')}
  <path d="M-14 6 C-24 -4 -22 -22 0 -22 C22 -22 24 -4 14 6 C10 10 9 13 9 16 H-9 C-9 13 -10 10 -14 6 Z" fill="${AMARELO}" ${S}/>
  <rect x="-9" y="16" width="18" height="10" rx="3" fill="${CINZA_CL}" stroke="${J}" stroke-width="4"/>
  <path d="M-5 -8 Q0 -14 5 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/></g>`;
// marcador (canetinha) de pé, com a ponta para cima
const canetinha = (x, y, ang, cor) => `<g transform="translate(${x} ${y}) rotate(${ang})">
  <path d="M-4 -46 L4 -46 L6 -38 H-6 Z" fill="${cor}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
  <rect x="-9" y="-38" width="18" height="10" rx="2" fill="#fff" stroke="${J}" stroke-width="4"/>
  <rect x="-9" y="-28" width="18" height="52" rx="4" fill="#fff" stroke="${J}" stroke-width="4.5"/>
  <rect x="-9" y="-8" width="18" height="14" fill="${cor}" stroke="${J}" stroke-width="3"/>
  <rect x="-10" y="22" width="20" height="16" rx="5" fill="${cor}" stroke="${J}" stroke-width="4.5"/></g>`;
// paisagem num quadro: céu, chão e o que vier por cima
const onda = (y, cor, amp = 6) => `<path d="M0 ${y} Q10 ${y - amp} 20 ${y} T40 ${y} T60 ${y} T80 ${y} T100 ${y} T120 ${y} V120 H0 Z" fill="${cor}"/>`;
const pinheiro = (x, y, s = 1, cor = VERDE) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="30" width="8" height="14" fill="${MARROM}" stroke="${J}" stroke-width="4"/>
  <path d="M0 -34 L18 -6 H10 L22 14 H12 L26 34 H-26 L-12 14 H-22 L-10 -6 H-18 Z" fill="${cor}" stroke="${J}" stroke-width="4.5" stroke-linejoin="round"/></g>`;
const copa = (x, y, r, cor = VERDE) => `<rect x="${x - 4}" y="${y + r - 6}" width="8" height="${r}" fill="${MARROM}" stroke="${J}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" stroke="${J}" stroke-width="4.5"/>`;
const bateria = (x, y) => `<rect x="${x}" y="${y}" width="30" height="16" rx="3" fill="#fff" stroke="${J}" stroke-width="3.5"/><rect x="${x + 30}" y="${y + 5}" width="4" height="6" rx="1" fill="${J}"/><rect x="${x + 4}" y="${y + 4}" width="6" height="8" rx="1" fill="#D6362B"/>`;
const gota = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 Q-7 2 0 6 Q7 2 0 -9 Z" fill="#9CC7E0" stroke="${J}" stroke-width="2.6" stroke-linejoin="round"/>`;
// criança sozinha, para primo e prima (cabeça em 0..24)
const crianca1 = o => pessoaG(60, 26, 0.95, o);

const QUIMICA_FRASCO = PICTOS['Ciências'];

Object.assign(PICTOS, {
  // ---------- comandos ----------
  contorne: `<path d="M60 102 C20 76 12 52 26 36 C38 22 56 28 60 42 C64 28 82 22 94 36 C108 52 100 76 60 102 Z" fill="${P}"/>
    <path d="M60 102 C20 76 12 52 26 36 C38 22 56 28 60 42 C64 28 82 22 94 36 C108 52 100 76 60 102 Z" fill="none" stroke="${C}" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round"/>
    <path d="M60 102 C20 76 12 52 26 36 C38 22 56 28 60 42" fill="none" stroke="${U}" stroke-width="7" stroke-linecap="round"/>
    ${lapisDiag(60, 42, -48, 0.42)}`,
  apresente: `<path d="M66 108 L78 66 M104 108 L92 66 M85 66 V108" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <rect x="56" y="12" width="58" height="56" rx="4" fill="#fff" ${S}/>
    <rect x="66" y="42" width="10" height="18" fill="${AZUL}" stroke="${J}" stroke-width="3"/><rect x="80" y="32" width="10" height="28" fill="${U}" stroke="${J}" stroke-width="3"/><rect x="94" y="22" width="10" height="38" fill="${VERDE}" stroke="${J}" stroke-width="3"/>
    ${pessoaF(28, 26, 0.92, { roupa: '#8E77B5', braco: 'cima' })}`,
  explique: `<path d="M44 14 H104 Q114 14 114 24 V64 Q114 74 104 74 H66 L50 92 L52 74 H44 Q34 74 34 64 V24 Q34 14 44 14 Z" fill="#fff" ${S}/>
    ${lampada(74, 46, 0.95)}
    <circle cx="28" cy="92" r="22" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M6 90 C4 70 18 64 28 64 C40 64 52 70 50 90 C44 78 36 74 28 74 C20 74 12 78 6 90 Z" fill="${J}" ${S}/>
    <circle cx="24" cy="93" r="3.2" fill="${J}"/><circle cx="37" cy="93" r="3.2" fill="${J}"/>
    <path d="M25 102 Q31 108 38 102 Z" fill="#8E3A2C" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>`,
  compare: `<path d="M60 26 V100 M40 106 H80" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <path d="M18 36 H102" stroke="${J}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="26" r="7" fill="${U}" ${S}/>
    <path d="M24 36 L10 70 M24 36 L38 70 M96 36 L82 70 M96 36 L110 70" stroke="${J}" stroke-width="3" opacity=".6"/>
    <path d="M6 70 H42 Q38 82 24 82 Q10 82 6 70 Z" fill="${CINZA_CL}" stroke="${J}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M78 70 H114 Q110 82 96 82 Q82 82 78 70 Z" fill="${CINZA_CL}" stroke="${J}" stroke-width="4.5" stroke-linejoin="round"/>
    <circle cx="24" cy="58" r="11" fill="${UC}" stroke="${J}" stroke-width="4"/>
    <rect x="86" y="50" width="20" height="20" rx="3" fill="#A9CDB9" stroke="${J}" stroke-width="4"/>`,

  // ---------- rotina da sala ----------
  'vá para a diretoria': `<rect x="56" y="26" width="52" height="84" rx="3" fill="${MADEIRA}" ${S}/>
    <rect x="64" y="36" width="36" height="28" rx="2" fill="none" stroke="#8B5A3C" stroke-width="3"/><rect x="64" y="70" width="36" height="30" rx="2" fill="none" stroke="#8B5A3C" stroke-width="3"/>
    <circle cx="98" cy="68" r="4" fill="${P}" stroke="${J}" stroke-width="2.5"/>
    <rect x="52" y="6" width="60" height="16" rx="4" fill="#fff" stroke="${J}" stroke-width="4"/>${txt6(82, 18.5, 'DIREÇÃO', 11)}
    ${seta('M6 78 H46')}${seta('M36 68 L47 78 L36 88')}`,
  'volte para a sala': `<rect x="10" y="28" width="52" height="82" rx="3" fill="${CEU}" ${S}/>
    <path d="M62 28 L80 36 V104 L62 110 Z" fill="${M}" ${S}/>
    <rect x="12" y="6" width="48" height="18" rx="3" fill="${M}" stroke="${J}" stroke-width="4"/>${txt6(36, 19.5, 'A B C', 11, P)}
    ${seta('M108 104 V62 Q108 46 92 46 H40')}${seta('M51 35 L39 46 L51 57')}`,
  'vá para a quadra': `<rect x="34" y="16" width="80" height="90" rx="4" fill="#4E9A6A" ${S}/>
    <path d="M40 61 H108 M74 22 V100" stroke="#fff" stroke-width="3"/><circle cx="74" cy="61" r="12" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M58 22 V34 H90 V22 M58 100 V88 H90 V100" fill="none" stroke="#fff" stroke-width="3"/>
    <circle cx="92" cy="80" r="10" fill="${LARANJA}" stroke="${J}" stroke-width="4"/><path d="M82 80 H102 M92 70 V90" stroke="${J}" stroke-width="2"/>
    ${seta('M4 61 H30')}${seta('M21 51 L31 61 L21 71')}`,
  'pegue o material': mochila(`<ellipse cx="60" cy="44" rx="20" ry="5" fill="${J}"/>`)
    + `<g transform="translate(60 12) rotate(90)">${lapisH(0, 0, 0.5)}</g>` + seta('M90 30 V6') + seta('M83 13 L90 5 L97 13'),

  // ---------- escola e materiais ----------
  estojo: `${lapisDiag(24, 14, 62, 0.46)}<g transform="translate(46 8) rotate(78) scale(0.46)">${lapisH(0, 0, 1, AZUL).replace(/^<g transform="translate\(0 0\) scale\(1\)">/, '<g>')}</g>
    <path d="M8 54 Q8 44 18 44 H102 Q112 44 112 54 V90 Q112 102 100 102 H20 Q8 102 8 90 Z" fill="${M}" ${S}/>
    <path d="M14 56 H104" stroke="${J}" stroke-width="3" stroke-dasharray="3 3"/><path d="M14 56 H104" stroke="${CINZA_CL}" stroke-width="1.5"/>
    <path d="M104 56 L110 70" stroke="${J}" stroke-width="4" stroke-linecap="round"/><rect x="104" y="66" width="10" height="14" rx="3" fill="${CINZA_CL}" stroke="${J}" stroke-width="3"/>
    <rect x="36" y="70" width="48" height="20" rx="5" fill="${P}" stroke="${J}" stroke-width="3.5"/><path d="M44 80 H76" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`,
  canetinhas: canetinha(24, 64, -14, '#D6362B') + canetinha(48, 60, -5, AZUL) + canetinha(72, 60, 5, VERDE) + canetinha(96, 64, 14, ROXO),

  // ---------- pessoas e família ----------
  tio: comCrianca({ roupa: LARANJA, pele: '#C99A72', cabelo: '#2A1D17' }, { roupa: VERDE, pele: '#C99A72' })
    + `<path d="M30 21 C30 9 36 7 44 7 C52 7 58 9 58 21 Z" fill="${AZUL}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/><path d="M55 20 H69" stroke="${J}" stroke-width="4.5" stroke-linecap="round"/>`,
  tia: comCrianca({ estilo: 'longo', roupa: VERDE, pele: '#9B6443', cabelo: '#1E1714', oculos: true }, { roupa: AZUL, pele: '#9B6443', estilo: 'longo', cabelo: '#1E1714' }),
  primo: crianca1({ roupa: AZUL, pele: '#F1C7A5', cabelo: '#8B5A3C', bD: 'M12 32 L24 10' })
    + `<path d="M47 32 C47 20 53 18 60 18 C67 18 73 20 73 32 Z" fill="${U}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/><path d="M70 31 H83" stroke="${J}" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="83" cy="35" r="5.5" fill="#F1C7A5" stroke="${J}" stroke-width="3.5"/>`,
  prima: crianca1({ estilo: 'longo', roupa: ROSA, pele: '#C2704A', cabelo: '#15110F', bE: 'M-12 32 L-24 10' })
    + `<path d="M64 22 L74 16 L74 28 Z M64 22 L54 16 L54 28 Z" fill="${U}" stroke="${J}" stroke-width="3" stroke-linejoin="round" transform="translate(12 6)"/>
    <circle cx="37" cy="35" r="5.5" fill="#C2704A" stroke="${J}" stroke-width="3.5"/>`,

  // ---------- acessibilidade ----------
  legenda: `<rect x="8" y="14" width="104" height="76" rx="8" fill="${J}" ${S}/>
    <rect x="15" y="21" width="90" height="62" rx="3" fill="${CEU}"/>
    <circle cx="60" cy="42" r="12" fill="${PELE_NEUTRA}" stroke="${J}" stroke-width="3.5"/><path d="M38 72 C38 58 48 54 60 54 C72 54 82 58 82 72 Z" fill="${M}" stroke="${J}" stroke-width="3.5"/>
    <rect x="22" y="64" width="76" height="16" rx="3" fill="${J}" opacity=".9"/><path d="M28 72 H66 M72 72 H92" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M44 90 L40 104 H80 L76 90" fill="${C}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="80" y="94" width="34" height="22" rx="5" fill="#fff" stroke="${J}" stroke-width="4"/>${txt6(97, 110, 'CC', 14)}`,

  // ---------- emoções ----------
  enjoado: `<circle cx="60" cy="60" r="46" fill="#BFD9A8" ${S}/><path d="M18 74 Q60 112 102 74 Q100 100 60 106 Q20 100 18 74 Z" fill="#8FBF7A" opacity=".7"/>
    <circle cx="60" cy="60" r="46" fill="none" ${S}/>
    ${tr('M34 50 Q42 56 50 50 M70 50 Q78 56 86 50')}${tr('M34 40 L50 44 M70 44 L86 40', 4)}
    ${tr('M42 84 Q47 78 52 84 Q57 90 62 84 Q67 78 72 84 Q76 89 78 85', 4)}
    ${gota(92, 34, 1.1)}`,
  envergonhado: rostoBase + tr('M34 40 Q42 34 50 38 M70 38 Q78 34 86 40', 4)
    + olhoP(44, 58, 5) + olhoP(76, 58, 5)
    + `<ellipse cx="34" cy="72" rx="12" ry="7" fill="${UC}" opacity=".6"/><ellipse cx="86" cy="72" rx="12" ry="7" fill="${UC}" opacity=".6"/>`
    + tr('M28 68 l-4 8 M36 68 l-4 8 M84 68 l-4 8 M92 68 l-4 8', 2.6)
    + tr('M50 86 Q55 82 60 86 Q65 90 70 86', 4),
  ansioso: rostoBase + tr('M34 42 L50 36 M70 36 L86 42', 4.5)
    + olhoP(44, 54, 6.5) + olhoP(76, 54, 6.5)
    + `<rect x="42" y="78" width="36" height="14" rx="5" fill="#fff" stroke="${J}" stroke-width="4"/><path d="M51 78 V92 M60 78 V92 M69 78 V92" stroke="${J}" stroke-width="2.5"/>`
    + gota(18, 40, 1.1) + tr('M106 46 Q112 52 106 58 M112 40 Q120 52 112 64', 3.5),
  esgotado: rostoBase
    + `<path d="M34 50 H52 Q52 57 43 57 Q34 57 34 50 Z M68 50 H86 Q86 57 77 57 Q68 57 68 50 Z" fill="${J}"/>`
    + tr('M32 46 H54 M66 46 H88', 4)
    + `<ellipse cx="60" cy="84" rx="12" ry="10" fill="#8E3A2C" stroke="${J}" stroke-width="4"/><path d="M52 88 Q60 100 68 88 Z" fill="#E98A80" stroke="${J}" stroke-width="2.5"/>`
    + gota(20, 40) + gota(100, 52) + gota(16, 62, 0.8) + bateria(78, 8),

  // ---------- cores ----------
  cinza: mancha('#9AA0A6'),
  grafite: mancha('#4A4F55'),

  // ---------- natureza e clima ----------
  mar: cena(CEU, `${solzinho(92, 28, 10)}${onda(56, '#8CC4E6', 5)}${onda(72, ONDA, 6)}${onda(90, ONDA_ESC, 7)}
    <path d="M14 70 q6 -5 12 0 M54 68 q6 -5 12 0 M30 88 q6 -5 12 0 M76 86 q6 -5 12 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M30 50 q5 -6 10 0 q5 -6 10 0" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round"/>`),
  montanha: cena(CEU, `${solzinho(96, 26, 9)}
    <path d="M60 112 L84 50 L112 100 V112 Z" fill="#6E8F6A" ${S}/><path d="M76 70 L84 50 L92 66 L86 62 L82 68 Z" fill="#fff" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M2 112 L44 26 L90 112 Z" fill="#8A9AA6" ${S}/><path d="M32 50 L44 26 L56 50 L50 46 L44 54 L38 46 Z" fill="#fff" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M8 112 H112 V100 Q60 92 8 102 Z" fill="${VERDE_CL}" stroke="${J}" stroke-width="4"/>`),
  raio: `${f('M28 62 C8 62 8 34 28 34 C28 14 56 6 68 22 C78 10 106 16 104 36 C118 38 118 62 102 62 Z', '#7D858C')}
    <path d="M38 50 Q60 56 84 50" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>
    ${f('M62 60 L44 88 H58 L48 114 L80 78 H64 L76 60 Z', AMARELO)}`,
  neve: `${f('M28 58 C8 58 8 30 28 30 C28 10 56 2 68 18 C78 6 106 12 104 32 C118 34 118 58 102 58 Z', '#fff')}
    ${floco(30, 76, 10)}${floco(62, 86, 11)}${floco(94, 74, 10)}
    <path d="M6 112 Q30 100 60 106 T114 104 V114 H6 Z" fill="#fff" stroke="${J}" stroke-width="4.5" stroke-linejoin="round"/>`,
  ilha: cena(CEU, `${onda(74, ONDA, 5)}
    <path d="M18 86 Q60 56 102 86 Z" fill="${AREIA}" ${S}/>
    <path d="M58 82 Q54 56 64 34" fill="none" stroke="${MARROM}" stroke-width="7" stroke-linecap="round"/><path d="M58 82 Q54 56 64 34" fill="none" stroke="${J}" stroke-width="2" stroke-linecap="round" opacity=".4"/>
    ${[[-150, 1.1], [-110, 1], [-60, 1.1], [-20, 1]].map(([a, s]) => `<path transform="translate(64 34) rotate(${a}) scale(${s})" d="M0 0 Q16 -12 30 0 Q16 6 0 0 Z" fill="${VERDE}" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`).join('')}
    <path d="M14 98 q6 -5 12 0 M84 100 q6 -5 12 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`),
  floresta: `<path d="M4 108 H116" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    ${pinheiro(22, 64, 1, '#2E7D4F')}${copa(96, 54, 20, VERDE)}${pinheiro(58, 56, 1.25, VERDE)}${copa(86, 82, 14, VERDE_CL)}${pinheiro(32, 86, 0.6, VERDE_CL)}`,
  deserto: cena(CEU_TARDE, `${solzinho(30, 30, 12)}
    <path d="M8 84 Q40 64 72 80 T120 76 V112 H8 Z" fill="${AREIA_ESC}" stroke="${J}" stroke-width="4"/>
    <path d="M8 98 Q46 86 84 98 T120 96 V112 H8 Z" fill="${AREIA}" stroke="${J}" stroke-width="4"/>
    <path d="M84 96 V40 Q84 32 90 32 Q96 32 96 40 V96 Z M84 70 H76 Q70 70 70 62 V52 Q70 47 74 47 Q78 47 78 52 V60 H84 M96 62 H102 V48 Q102 43 106 43 Q110 43 110 48 V64 Q110 72 102 72 H96" fill="${VERDE}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/>`),
  lago: cena(VERDE_CL, `<ellipse cx="60" cy="72" rx="46" ry="26" fill="#9CC7E0" stroke="${J}" stroke-width="4.5"/>
    <path d="M38 70 q6 -5 12 0 M64 80 q6 -5 12 0 M70 62 q6 -5 12 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M14 66 V40 M20 70 V32 M26 68 V46" stroke="${VERDE}" stroke-width="4" stroke-linecap="round"/><rect x="17" y="30" width="6" height="14" rx="3" fill="${MARROM}" stroke="${J}" stroke-width="2.5"/>
    ${copa(96, 30, 14, VERDE)}`),

  // ---------- horas e dias ----------
  semana: `<rect x="6" y="28" width="108" height="58" rx="8" fill="#fff" ${S}/>
    <path d="M8 46 V36 Q8 30 14 30 H106 Q112 30 112 36 V46 Z" fill="${U}"/><path d="M6 46 H114" stroke="${J}" stroke-width="5"/>
    ${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => `<rect x="${11.5 + i * 14.4}" y="53" width="12.5" height="26" rx="3" fill="${i === 0 || i === 6 ? '#EFE9DB' : '#F7E2DA'}" stroke="${J}" stroke-width="2.5"/>${txt6(17.75 + i * 14.4, 71, d, 12)}`).join('')}
    <path d="M12 96 V102 H109 V96" fill="none" stroke="${U}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  'mês': `<rect x="14" y="16" width="92" height="94" rx="8" fill="#fff" ${S}/>
    <path d="M16 40 V26 Q16 18 24 18 H96 Q104 18 104 26 V40 Z" fill="${U}"/><path d="M14 40 H106" stroke="${J}" stroke-width="5"/>
    <rect x="32" y="6" width="8" height="20" rx="4" fill="${J}"/><rect x="80" y="6" width="8" height="20" rx="4" fill="${J}"/>
    <rect x="21" y="47" width="78" height="56" rx="5" fill="#FFF1EC" stroke="${U}" stroke-width="4"/>
    ${[0, 1, 2, 3, 4].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(c => r === 4 && c > 2 ? '' : `<rect x="${26 + c * 10}" y="${52 + r * 10}" width="7" height="6" rx="1.5" fill="${U}" opacity=".75"/>`)).join('')}`,
  ano: [0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => {
    const x = 8 + c * 27, y = 12 + r * 33;
    return `<rect x="${x}" y="${y}" width="23" height="29" rx="3" fill="#fff" stroke="${J}" stroke-width="3.5"/><rect x="${x + 1.5}" y="${y + 1.5}" width="20" height="7" rx="1.5" fill="${U}"/>`
      + [0, 1, 2].map(k => `<path d="M${x + 5} ${y + 14 + k * 5} H${x + 18}" stroke="#B3AC9D" stroke-width="2.4" stroke-linecap="round"/>`).join('');
  })).join(''),

  // ---------- rotina: brinque e estude ----------
  brinque: `<path d="M8 108 H112" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="70" width="36" height="36" rx="5" fill="${AZUL}" ${S}/>${txt6(32, 99, 'A', 26, '#fff')}
    <rect x="52" y="70" width="36" height="36" rx="5" fill="${U}" ${S}/>${txt6(70, 99, 'B', 26, '#fff')}
    <g transform="rotate(-10 52 50)"><rect x="34" y="32" width="36" height="36" rx="5" fill="${VERDE}" ${S}/>${txt6(52, 61, 'C', 26, '#fff')}</g>
    <circle cx="98" cy="92" r="14" fill="${AMARELO}" ${S}/><path d="M84 92 Q98 82 112 92 M98 78 Q90 92 98 106" fill="none" stroke="${J}" stroke-width="3"/>
    <path d="M86 26 l6 -6 M96 34 l9 -2 M78 18 l1 -9" stroke="${U}" stroke-width="4" stroke-linecap="round"/>`,
  estude: `<path d="M6 108 H114" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="56" cy="40" r="22" fill="${PELE_NEUTRA}" ${S}/>
    <path d="M34 38 C32 18 46 12 56 12 C68 12 80 18 78 38 C72 28 64 26 56 26 C48 26 40 28 34 38 Z" fill="${J}" ${S}/>
    <path d="M47 44 Q51 47 55 44 M60 44 Q64 47 68 44" fill="none" stroke="${J}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M14 70 Q35 62 56 72 Q77 62 98 70 L98 104 Q77 96 56 106 Q35 96 14 104 Z" fill="#fff" ${S}/>
    <path d="M56 72 V106" fill="none" ${S}/>
    <path d="M22 82 Q35 78 48 82 M22 92 Q35 88 48 92 M64 82 Q77 78 90 82" stroke="${C}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${lapisDiag(72, 92, -60, 0.4)}
    <rect x="98" y="62" width="16" height="46" rx="3" fill="${M}" ${S}/><rect x="102" y="54" width="14" height="10" rx="2" fill="${U}" stroke="${J}" stroke-width="3.5" transform="rotate(8 108 58)"/>`,

  // ---------- alimentos ----------
  biscoito: `<circle cx="60" cy="60" r="44" fill="#E2B86E"/>
    <path d="${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, r = i % 2 ? 41 : 46; return `${i ? 'L' : 'M'}${(60 + r * Math.cos(a)).toFixed(1)} ${(60 + r * Math.sin(a)).toFixed(1)}`; }).join(' ')} Z" fill="#E2B86E" ${S}/>
    <circle cx="60" cy="60" r="32" fill="none" stroke="#B9873E" stroke-width="3"/>
    ${[[48, 48], [72, 48], [60, 60], [48, 72], [72, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#B9873E"/>`).join('')}
    <ellipse cx="46" cy="40" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 46 40)"/>`,
  salgado: `<path d="M12 104 H108" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="60" cy="104" rx="42" ry="7" fill="#fff" ${S}/>
    <path d="M60 14 C66 30 92 52 92 76 C92 94 78 102 60 102 C42 102 28 94 28 76 C28 52 54 30 60 14 Z" fill="#D9822B" ${S}/>
    ${[[50, 50], [66, 46], [44, 70], [58, 64], [74, 70], [52, 86], [70, 88], [62, 30], [82, 80], [38, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#A85A1A"/>`).join('')}
    <path d="M44 56 Q40 66 42 76" fill="none" stroke="#F3C27E" stroke-width="5" stroke-linecap="round"/>`,
  'limão': `<ellipse cx="46" cy="60" rx="36" ry="30" fill="#6DB33F" ${S} transform="rotate(-20 46 60)"/>
    <path d="M14 70 L8 74 M78 46 L84 40" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="34" cy="50" rx="7" ry="10" fill="#fff" opacity=".4" transform="rotate(-30 34 50)"/>
    <circle cx="86" cy="84" r="26" fill="#C8E59A" ${S}/><circle cx="86" cy="84" r="19" fill="#E3F2C6"/>
    ${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 86 84)" d="M86 84 L86 67" stroke="#9CCB6A" stroke-width="3"/>`).join('')}
    <circle cx="86" cy="84" r="26" fill="none" ${S}/>`,
  batata: `<path d="M18 66 C14 40 40 26 64 30 C92 34 108 50 104 72 C100 94 76 100 52 96 C30 92 20 84 18 66 Z" fill="#C8955A" ${S}/>
    ${[[40, 50], [70, 44], [86, 66], [56, 74], [34, 78]].map(([x, y]) => `<path d="M${x - 4} ${y} Q${x} ${y - 4} ${x + 4} ${y}" fill="none" stroke="#7A5230" stroke-width="3" stroke-linecap="round"/>`).join('')}
    <ellipse cx="44" cy="44" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-20 44 44)"/>`,

  // ---------- animais ----------
  elefante: `<ellipse cx="22" cy="48" rx="20" ry="28" fill="#B9C0C6" ${S} transform="rotate(-10 22 48)"/><ellipse cx="98" cy="48" rx="20" ry="28" fill="#B9C0C6" ${S} transform="rotate(10 98 48)"/>
    <ellipse cx="22" cy="48" rx="11" ry="17" fill="${ROSA}" opacity=".5" transform="rotate(-10 22 48)"/><ellipse cx="98" cy="48" rx="11" ry="17" fill="${ROSA}" opacity=".5" transform="rotate(10 98 48)"/>
    <path d="M60 18 C82 18 90 36 88 54 C86 66 76 70 72 76 C70 86 72 96 80 102 Q86 106 84 112 Q72 114 64 104 C58 96 56 86 52 76 C42 70 32 64 32 50 C32 32 42 18 60 18 Z" fill="#9AA3AB" ${S}/>
    <path d="M62 84 Q66 86 70 84 M62 94 Q66 96 70 94" fill="none" stroke="${J}" stroke-width="2.5" opacity=".5"/>
    <path d="M44 70 Q40 80 46 84" fill="#fff" stroke="${J}" stroke-width="3" stroke-linejoin="round"/><path d="M80 70 Q86 80 80 84" fill="#fff" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    ${olhoP(48, 46, 4.5)}${olhoP(74, 46, 4.5)}`,
  'leão': `${nuvem(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return [60 + 40 * Math.cos(a), 60 + 40 * Math.sin(a), 16]; }), '#B8601E')}
    <circle cx="60" cy="60" r="38" fill="#B8601E"/>
    <circle cx="36" cy="36" r="9" fill="#E8B04A" ${S}/><circle cx="84" cy="36" r="9" fill="#E8B04A" ${S}/>
    <circle cx="60" cy="62" r="30" fill="#E8B04A" ${S}/>
    <ellipse cx="60" cy="76" rx="16" ry="12" fill="#FBF1DE" ${S}/>
    ${olhoP(48, 56, 4.5)}${olhoP(72, 56, 4.5)}
    <path d="M53 68 H67 L60 75 Z" fill="#8E3A2C" stroke="${J}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 75 V80 M53 82 Q60 87 67 82" fill="none" stroke="${J}" stroke-width="3" stroke-linecap="round"/>`,
  tigre: `${f('M22 44 L22 14 L48 28 Z', '#E8862A')}${f('M98 44 L98 14 L72 28 Z', '#E8862A')}
    <path d="M27 36 L27 23 L39 30 Z M93 36 L93 23 L81 30 Z" fill="#fff"/>
    <ellipse cx="60" cy="64" rx="44" ry="40" fill="#E8862A" ${S}/>
    <path d="M60 26 V40 M50 28 L52 40 M70 28 L68 40 M18 56 H32 M16 68 H30 M102 56 H88 M104 68 H90 M22 82 L34 78 M98 82 L86 78" stroke="${J}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="48" cy="86" rx="15" ry="12" fill="#fff" stroke="${J}" stroke-width="4"/><ellipse cx="72" cy="86" rx="15" ry="12" fill="#fff" stroke="${J}" stroke-width="4"/>
    ${olhoP(44, 58, 5)}${olhoP(76, 58, 5)}
    <path d="M51 70 H69 L60 79 Z" fill="#9C4A3A" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>`,
  cobra: `<path d="M16 96 C16 76 40 70 60 74 C84 78 104 72 102 54 C100 38 80 34 64 40 C48 46 36 40 38 28 C40 16 56 12 70 16" fill="none" stroke="${J}" stroke-width="20" stroke-linecap="round"/>
    <path d="M16 96 C16 76 40 70 60 74 C84 78 104 72 102 54 C100 38 80 34 64 40 C48 46 36 40 38 28 C40 16 56 12 70 16" fill="none" stroke="${VERDE}" stroke-width="12" stroke-linecap="round"/>
    <path d="M16 96 C16 76 40 70 60 74 C84 78 104 72 102 54 C100 38 80 34 64 40 C48 46 36 40 38 28" fill="none" stroke="${VERDE_CL}" stroke-width="4" stroke-dasharray="4 8" stroke-linecap="round"/>
    <ellipse cx="78" cy="18" rx="15" ry="11" fill="${VERDE}" ${S}/>
    <circle cx="82" cy="14" r="3" fill="${J}"/><circle cx="83" cy="13" r="1" fill="#fff"/>
    <path d="M93 20 H104 M104 20 L110 16 M104 20 L110 24" fill="none" stroke="#D6362B" stroke-width="3" stroke-linecap="round"/>`,

  // ---------- formas e sinais ----------
  'raiz quadrada': `<path d="M10 66 L22 60 L38 98 L56 20 H112" fill="none" stroke="${U}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    ${txt6(84, 84, '9', 54)}`,
  'potência': `${txt6(46, 98, '2', 82)}${txt6(90, 52, '3', 44, U)}`,
  losango: `<path d="M60 8 L104 60 L60 112 L16 60 Z" fill="${ROSA}" ${S}/>`,
  'pentágono': `<path d="M60 12 L106 46 L88 102 H32 L14 46 Z" fill="#E9C79A" ${S}/>`,

  // ---------- disciplinas ----------
  'Ciências': `<path d="M24 108 H96" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="M60 104 Q84 100 84 76 V62" fill="none" stroke="${J}" stroke-width="12" stroke-linecap="round"/><path d="M60 104 Q84 100 84 76 V62" fill="none" stroke="${M}" stroke-width="6" stroke-linecap="round"/>
    <rect x="34" y="72" width="44" height="9" rx="3" fill="${CINZA_CL}" stroke="${J}" stroke-width="4"/><rect x="44" y="68" width="24" height="5" rx="1" fill="${VIDRO}" stroke="${J}" stroke-width="2.5"/>
    <g transform="rotate(-24 56 40)"><rect x="46" y="14" width="20" height="44" rx="4" fill="${M}" ${S}/><rect x="44" y="4" width="24" height="12" rx="3" fill="${J}"/><rect x="50" y="56" width="12" height="10" rx="2" fill="${CINZA_CL}" stroke="${J}" stroke-width="3.5"/></g>
    <rect x="50" y="98" width="28" height="10" rx="3" fill="${M}" stroke="${J}" stroke-width="4"/>`,
  'Química': QUIMICA_FRASCO,
  Biologia: `${[0, 1, 2, 3, 4, 5, 6].map(i => { const y = 16 + i * 14, dx = 26 * Math.sin((y - 16) / 88 * Math.PI * 2); return `<path d="M${60 - dx} ${y} H${60 + dx}" stroke="${[U, AZUL, VERDE, LARANJA][i % 4]}" stroke-width="5" stroke-linecap="round"/>`; }).join('')}
    <path d="${Array.from({ length: 45 }, (_, i) => { const y = 10 + i * 2.2; return `${i ? 'L' : 'M'}${(60 + 30 * Math.sin((y - 16) / 88 * Math.PI * 2)).toFixed(1)} ${y.toFixed(1)}`; }).join(' ')}" fill="none" stroke="${J}" stroke-width="7" stroke-linecap="round"/>
    <path d="${Array.from({ length: 45 }, (_, i) => { const y = 10 + i * 2.2; return `${i ? 'L' : 'M'}${(60 - 30 * Math.sin((y - 16) / 88 * Math.PI * 2)).toFixed(1)} ${y.toFixed(1)}`; }).join(' ')}" fill="none" stroke="${J}" stroke-width="7" stroke-linecap="round"/>`,
  'Física': `${[0, 60, 120].map(a => `<ellipse cx="60" cy="60" rx="48" ry="17" fill="none" stroke="${J}" stroke-width="5" transform="rotate(${a} 60 60)"/>`).join('')}
    <circle cx="60" cy="60" r="11" fill="${U}" ${S}/>
    ${[[108, 60], [36, 18.4], [36, 101.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${AZUL}" stroke="${J}" stroke-width="3.5"/>`).join('')}`,
  Espanhol: `<path d="M18 18 H102 Q112 18 112 28 V72 Q112 82 102 82 H54 L34 104 L36 82 H18 Q8 82 8 72 V28 Q8 18 18 18 Z" fill="#fff" ${S}/>
    ${txt6(60, 60, '¡Hola!', 28, U)}`,
  // três pessoas ligadas: a vida em sociedade
  Sociologia: `<path d="M38 40 H82 M32 56 L50 80 M88 56 L70 80" stroke="${U}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>
    ${[[24, 24, AZUL, '#F1C7A5', '#8B5A3C'], [96, 24, VERDE, '#9B6443', '#1E1714'], [60, 76, '#8E77B5', '#C2704A', '#15110F']].map(([x, y, roupa, pele, cab]) =>
      `<g transform="translate(${x} ${y}) scale(.84)"><path d="M-20 36 C-20 20 -10 14 0 14 C10 14 20 20 20 36 Z" fill="${roupa}" stroke="${J}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="0" cy="0" r="12" fill="${pele}" stroke="${J}" stroke-width="5"/>
      <path d="M-12 -1 C-12 -12 -6 -14 0 -14 C6 -14 12 -12 12 -1 C7 -7 -7 -7 -12 -1 Z" fill="${cab}" stroke="${J}" stroke-width="4" stroke-linejoin="round"/></g>`).join('')}`,
  // coluna grega e a pergunta
  Filosofia: `<path d="M74 16 H104 Q114 16 114 26 V44 Q114 54 104 54 H92 L82 66 L84 54 H74 Q64 54 64 44 V26 Q64 16 74 16 Z" fill="#fff" ${S}/>
    ${txt6(89, 47, '?', 30, U)}
    <rect x="12" y="98" width="52" height="12" rx="2" fill="${P}" ${S}/><rect x="18" y="88" width="40" height="10" fill="${P}" stroke="${J}" stroke-width="4"/>
    <rect x="22" y="38" width="32" height="50" fill="${P}" ${S}/><path d="M30 42 V84 M38 42 V84 M46 42 V84" stroke="${J}" stroke-width="2.5" opacity=".55"/>
    <path d="M12 30 Q12 22 20 24 H56 Q64 22 64 30 Q64 38 56 36 H20 Q12 38 12 30 Z" fill="${P}" ${S}/>
    <circle cx="20" cy="30" r="3" fill="${J}" opacity=".5"/><circle cx="56" cy="30" r="3" fill="${J}" opacity=".5"/>`,
  // compasso e esquadro
  Geometria: `<path d="M8 106 L8 52 L62 106 Z" fill="#CFE3EE" fill-opacity=".85" ${S}/><path d="M20 94 V76 L38 94 Z" fill="#fff" stroke="${J}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M60 96 A40 40 0 0 1 110 70" fill="none" stroke="${U}" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>
    <path d="M84 20 L62 96 M84 20 L106 74" stroke="${J}" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 20 L62 96 M84 20 L106 74" stroke="${CINZA_CL}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M62 96 L60 104" stroke="${J}" stroke-width="3" stroke-linecap="round"/>
    <path d="M106 74 L109 82" stroke="${U}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="84" cy="20" r="8" fill="${U}" ${S}/><rect x="80" y="4" width="8" height="10" rx="2" fill="${J}"/>`,
  Literatura: `<path d="M10 70 Q35 62 60 72 Q85 62 110 70 L110 108 Q85 100 60 110 Q35 100 10 108 Z" fill="${P}" ${S}/>
    <path d="M60 72 V110" fill="none" ${S}/>
    <path d="M20 82 Q35 78 50 82 M20 92 Q35 88 50 92 M70 82 Q85 78 100 82 M70 92 Q85 88 100 92" stroke="${C}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${f('M56 10 C38 14 30 30 34 44 C38 58 54 64 66 58 C54 54 48 44 50 32 C52 22 54 16 56 10 Z', '#F4E3A1')}
    ${f(estrela(82, 24, 10, 4.5), AMARELO)}${f(estrela(96, 50, 7, 3), AMARELO)}${f(estrela(20, 26, 6, 2.6), AMARELO)}`,
});

// ===== pictos-simples.js =====
// Kauê · Apoio visual · versões simplificadas, usadas quando a figura sai pequena (no meio do texto)
const PICTOS_SIMPLES = {
  copie: `<rect x="6" y="28" width="42" height="64" rx="5" fill="#fff" ${S}/>
    <path d="M14 46 H40 M14 60 H40 M14 74 H34" stroke="${C}" stroke-width="5" stroke-linecap="round"/>
    <path d="M54 60 H68 M62 52 L70 60 L62 68" fill="none" stroke="${U}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="74" y="28" width="42" height="64" rx="5" fill="#fff" ${S}/>
    <path d="M82 46 H108 M82 60 H98" stroke="${J}" stroke-width="5" stroke-linecap="round"/>`,
  complete: `<rect x="2" y="50" width="30" height="20" rx="10" fill="${C}"/>
    <rect x="38" y="34" width="44" height="52" rx="8" fill="#FFF1EC" stroke="${U}" stroke-width="7" stroke-dasharray="10 7"/>
    <rect x="88" y="50" width="30" height="20" rx="10" fill="${C}"/>`,
  desenhe: `<path d="M44 104 V64" stroke="${M}" stroke-width="7" stroke-linecap="round"/>
    ${[[44, 30], [28, 44], [34, 64], [54, 64], [60, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${J}" stroke-width="5"/>`).join('')}
    <circle cx="44" cy="50" r="9" fill="${UC}" stroke="${J}" stroke-width="4"/>
    ${lapisDiag(76, 64, -52, 0.5)}`,
};

// ===== catalogo.js =====
// Kauê · Apoio visual · catálogo do banco de imagens
// Cada item: a palavra que aparece embaixo da figura, a categoria e outras formas que o professor ou a IA podem escrever.
// Na marcação [PICTOGRAMA: palavra], o Kauê procura pela palavra e pelos sinônimos (sem acento e sem plural).

const CATEGORIAS = [
  ['comandos', 'Comandos de atividade'],
  ['rotina', 'Rotina da sala'],
  ['escola', 'Escola e materiais'],
  ['pessoas', 'Pessoas e família'],
  ['acessibilidade', 'Acessibilidade'],
  ['emocoes', 'Emoções'],
  ['numeros', 'Formas e sinais'],
  ['cores', 'Cores'],
  ['alimentos', 'Alimentos'],
  ['animais', 'Animais'],
  ['natureza', 'Natureza e clima'],
  ['lugares', 'Lugares e transporte'],
  ['corpo', 'Corpo e cuidados'],
  ['calendario', 'Horas e dias'],
  ['disciplinas', 'Disciplinas'],
];

// [palavra, categoria, sinônimos]
const CATALOGO = [
  // comandos (24)
  ['leia', 'comandos', 'ler, leitura, leiam'],
  ['escreva', 'comandos', 'escrever, escrevam'],
  ['copie', 'comandos', 'copiar, copiem'],
  ['complete', 'comandos', 'completar, preencha, preencher'],
  ['responda', 'comandos', 'responder, resposta, respondam'],
  ['circule', 'comandos', 'circular'],
  ['sublinhe', 'comandos', 'sublinhar, grife, grifar'],
  ['marque X', 'comandos', 'marque, marcar, assinale, assinalar, x'],
  ['ligue', 'comandos', 'ligar, relacione, associe, associar'],
  ['numere', 'comandos', 'numerar, enumere'],
  ['pinte', 'comandos', 'pintar, colorir, colora'],
  ['desenhe', 'comandos', 'desenhar, desenho'],
  ['recorte', 'comandos', 'recortar, corte, cortar'],
  ['cole', 'comandos', 'colar, colem'],
  ['conte', 'comandos', 'contar, contem, quantos, quantas'],
  ['calcule', 'comandos', 'calcular, resolva, resolver, conta'],
  ['observe', 'comandos', 'observar, olhe, olhar, veja, ver'],
  ['ouça', 'comandos', 'ouvir, escute, escutar'],
  ['fale', 'comandos', 'falar, diga, dizer'],
  ['pense', 'comandos', 'pensar, reflita, refletir'],
  ['contorne', 'comandos', 'contornar, contorno'],
  ['apresente', 'comandos', 'apresentar, apresentação, exponha'],
  ['explique', 'comandos', 'explicar, justifique, justificar'],
  ['compare', 'comandos', 'comparar, comparação'],
  // rotina da sala (20)
  ['entre', 'rotina', 'entrar, chegada, chegar'],
  ['sente', 'rotina', 'sentar, sente-se'],
  ['levante a mão', 'rotina', 'levantar a mão, mão levantada'],
  ['silêncio', 'rotina', 'fazer silêncio, quieto'],
  ['preste atenção', 'rotina', 'atenção, prestar atenção'],
  ['espere', 'rotina', 'esperar, aguarde, aguardar'],
  ['sozinho', 'rotina', 'individual, sozinha'],
  ['em dupla', 'rotina', 'dupla, em duplas'],
  ['em grupo', 'rotina', 'grupo, em grupos'],
  ['guarde o material', 'rotina', 'guardar, guarde, arrumar'],
  ['beba água', 'rotina', 'beber água'],
  ['banheiro', 'rotina', 'ir ao banheiro'],
  ['recreio', 'rotina', 'intervalo, lanche'],
  ['vá para casa', 'rotina', 'ir para casa, saída, ir embora'],
  ['vá para a diretoria', 'rotina', 'diretoria, direção, ir para a diretoria'],
  ['volte para a sala', 'rotina', 'volte para sala, voltar para a sala'],
  ['vá para a quadra', 'rotina', 'quadra, ir para a quadra'],
  ['pegue o material', 'rotina', 'pegar o material, pegue, pegar'],
  ['brinque', 'rotina', 'brincar, brincadeira, brinquem'],
  ['estude', 'rotina', 'estudar, estudem, estudo'],
  // escola e materiais (18)
  ['escola', 'escola', 'colégio'],
  ['sala de aula', 'escola', 'sala, turma'],
  ['quadro', 'escola', 'lousa, quadro-negro, quadro branco'],
  ['mesa', 'escola', 'carteira'],
  ['cadeira', 'escola', ''],
  ['mochila', 'escola', 'bolsa'],
  ['caderno', 'escola', ''],
  ['livro', 'escola', 'livros'],
  ['lápis', 'escola', ''],
  ['borracha', 'escola', 'apagar'],
  ['apontador', 'escola', 'apontar'],
  ['régua', 'escola', 'medir'],
  ['tesoura', 'escola', ''],
  ['cola', 'escola', 'cola branca, cola bastão'],
  ['lápis de cor', 'escola', 'lápis colorido, giz de cera'],
  ['computador', 'escola', 'notebook'],
  ['estojo', 'escola', ''],
  ['canetinhas', 'escola', 'canetinha, hidrocor, caneta hidrográfica'],
  // pessoas e família (12)
  ['família', 'pessoas', ''],
  ['mãe', 'pessoas', 'mamãe'],
  ['pai', 'pessoas', 'papai'],
  ['avó', 'pessoas', 'vovó'],
  ['avô', 'pessoas', 'vovô'],
  ['irmãos', 'pessoas', 'irmão, irmã'],
  ['bebê', 'pessoas', 'nenê'],
  ['amigos', 'pessoas', 'amigo, amiga, colegas'],
  ['tio', 'pessoas', 'titio'],
  ['tia', 'pessoas', 'titia'],
  ['primo', 'pessoas', ''],
  ['prima', 'pessoas', ''],
  // acessibilidade (4)
  ['cadeira de rodas', 'acessibilidade', 'cadeirante'],
  ['Libras', 'acessibilidade', 'língua de sinais, sinais, língua brasileira de sinais'],
  ['braile', 'acessibilidade', 'braille, escrita braile'],
  ['legenda', 'acessibilidade', 'legendas, closed caption, cc'],
  // emoções (12)
  ['feliz', 'emocoes', 'alegre, contente, alegria'],
  ['triste', 'emocoes', 'tristeza, chateado'],
  ['bravo', 'emocoes', 'com raiva, raiva, zangado'],
  ['com medo', 'emocoes', 'medo, assustado'],
  ['surpreso', 'emocoes', 'surpresa, espantado'],
  ['calmo', 'emocoes', 'tranquilo, calma'],
  ['cansado', 'emocoes', 'cansaço, sono'],
  ['com dúvida', 'emocoes', 'dúvida, confuso'],
  ['enjoado', 'emocoes', 'enjoada, enjoo, náusea'],
  ['envergonhado', 'emocoes', 'envergonhada, vergonha, tímido, tímida'],
  ['ansioso', 'emocoes', 'ansiosa, ansiedade, nervoso, nervosa'],
  ['esgotado', 'emocoes', 'esgotada, exausto, exausta, sem energia'],
  // formas e sinais (16)
  ['círculo', 'numeros', 'bola, redondo'],
  ['quadrado', 'numeros', ''],
  ['triângulo', 'numeros', ''],
  ['retângulo', 'numeros', ''],
  ['mais', 'numeros', 'somar, soma, adição'],
  ['menos', 'numeros', 'subtrair, subtração, tirar'],
  ['vezes', 'numeros', 'multiplicar, multiplicação'],
  ['dividir', 'numeros', 'divisão, dividido'],
  ['igual', 'numeros', 'igualdade, resultado'],
  ['maior que', 'numeros', 'maior'],
  ['menor que', 'numeros', 'menor'],
  ['metade', 'numeros', 'meio'],
  ['raiz quadrada', 'numeros', 'raiz, radical'],
  ['potência', 'numeros', 'potenciação, expoente, ao quadrado, ao cubo'],
  ['losango', 'numeros', ''],
  ['pentágono', 'numeros', ''],
  // cores (12)
  ['vermelho', 'cores', 'vermelha'],
  ['azul', 'cores', ''],
  ['amarelo', 'cores', 'amarela'],
  ['verde', 'cores', ''],
  ['laranja (cor)', 'cores', 'cor laranja'],
  ['roxo', 'cores', 'roxa, lilás'],
  ['rosa', 'cores', 'cor-de-rosa'],
  ['marrom', 'cores', ''],
  ['preto', 'cores', 'preta'],
  ['branco', 'cores', 'branca'],
  ['cinza', 'cores', 'cinzento, cinzenta'],
  ['grafite', 'cores', 'cinza-escuro, cinza escuro'],
  // alimentos (16)
  ['maçã', 'alimentos', ''],
  ['banana', 'alimentos', ''],
  ['laranja', 'alimentos', 'laranja (fruta)'],
  ['uva', 'alimentos', ''],
  ['pão', 'alimentos', ''],
  ['arroz e feijão', 'alimentos', 'arroz, feijão, almoço, comida'],
  ['leite', 'alimentos', ''],
  ['ovo', 'alimentos', ''],
  ['água', 'alimentos', 'copo de água'],
  ['suco', 'alimentos', ''],
  ['bolo', 'alimentos', 'aniversário'],
  ['cenoura', 'alimentos', 'legume, verdura'],
  ['biscoito', 'alimentos', 'bolacha'],
  ['salgado', 'alimentos', 'coxinha, salgadinho'],
  ['limão', 'alimentos', ''],
  ['batata', 'alimentos', ''],
  // animais (16)
  ['cachorro', 'animais', 'cão'],
  ['gato', 'animais', ''],
  ['pássaro', 'animais', 'passarinho, ave'],
  ['peixe', 'animais', ''],
  ['cavalo', 'animais', ''],
  ['vaca', 'animais', 'boi'],
  ['galinha', 'animais', 'pintinho'],
  ['porco', 'animais', ''],
  ['borboleta', 'animais', ''],
  ['abelha', 'animais', ''],
  ['formiga', 'animais', ''],
  ['onça', 'animais', ''],
  ['elefante', 'animais', ''],
  ['leão', 'animais', 'leoa'],
  ['tigre', 'animais', ''],
  ['cobra', 'animais', 'serpente'],
  // natureza e clima (20)
  ['sol', 'natureza', 'ensolarado'],
  ['lua', 'natureza', ''],
  ['estrela', 'natureza', ''],
  ['nuvem', 'natureza', 'nublado'],
  ['chuva', 'natureza', 'chover, chuvoso'],
  ['vento', 'natureza', 'ventania'],
  ['calor', 'natureza', 'quente'],
  ['frio', 'natureza', 'gelado'],
  ['árvore', 'natureza', 'planta'],
  ['flor', 'natureza', ''],
  ['folha', 'natureza', ''],
  ['rio', 'natureza', ''],
  ['mar', 'natureza', 'oceano, onda, ondas'],
  ['montanha', 'natureza', 'morro, serra, monte'],
  ['raio', 'natureza', 'relâmpago, trovão, tempestade'],
  ['neve', 'natureza', 'nevar, nevando'],
  ['ilha', 'natureza', ''],
  ['floresta', 'natureza', 'mata, selva, bosque'],
  ['deserto', 'natureza', ''],
  ['lago', 'natureza', 'lagoa'],
  // lugares e transporte (12)
  ['casa', 'lugares', 'lar'],
  ['rua', 'lugares', ''],
  ['cidade', 'lugares', ''],
  ['campo', 'lugares', 'roça, sítio'],
  ['praia', 'lugares', 'litoral'],
  ['hospital', 'lugares', 'posto de saúde'],
  ['mercado', 'lugares', 'supermercado, feira'],
  ['parque', 'lugares', 'praça'],
  ['ônibus', 'lugares', ''],
  ['carro', 'lugares', ''],
  ['bicicleta', 'lugares', 'bike'],
  ['barco', 'lugares', ''],
  // corpo e cuidados (12)
  ['cabeça', 'corpo', ''],
  ['olho', 'corpo', 'olhos'],
  ['orelha', 'corpo', 'ouvido'],
  ['nariz', 'corpo', ''],
  ['boca', 'corpo', ''],
  ['mão', 'corpo', 'mãos'],
  ['pé', 'corpo', 'pés'],
  ['lave as mãos', 'corpo', 'lavar as mãos'],
  ['escove os dentes', 'corpo', 'escovar os dentes'],
  ['tome banho', 'corpo', 'tomar banho, banho'],
  ['dormir', 'corpo', 'durma, sono'],
  ['comer', 'corpo', 'coma, refeição'],
  // horas e dias (12)
  ['relógio', 'calendario', 'hora, horas, horário'],
  ['calendário', 'calendario', 'data'],
  ['dia', 'calendario', ''],
  ['noite', 'calendario', ''],
  ['manhã', 'calendario', 'de manhã'],
  ['tarde', 'calendario', 'à tarde'],
  ['ontem', 'calendario', ''],
  ['hoje', 'calendario', ''],
  ['amanhã', 'calendario', ''],
  ['semana', 'calendario', 'semanal'],
  ['mês', 'calendario', 'meses, mensal'],
  ['ano', 'calendario', 'anos, anual'],
  // disciplinas (16)
  ['Português', 'disciplinas', 'língua portuguesa'],
  ['Matemática', 'disciplinas', ''],
  ['Ciências', 'disciplinas', 'ciência'],
  ['Biologia', 'disciplinas', ''],
  ['Química', 'disciplinas', ''],
  ['Física', 'disciplinas', ''],
  ['História', 'disciplinas', ''],
  ['Geografia', 'disciplinas', ''],
  ['Artes', 'disciplinas', 'arte'],
  ['Educação Física', 'disciplinas', 'educação física'],
  ['Inglês', 'disciplinas', 'língua inglesa'],
  ['Espanhol', 'disciplinas', 'língua espanhola'],
  ['Literatura', 'disciplinas', ''],
  ['Sociologia', 'disciplinas', ''],
  ['Filosofia', 'disciplinas', ''],
  ['Geometria', 'disciplinas', ''],
].map(([palavra, cat, sin]) => ({ palavra, cat, sin: sin ? sin.split(',').map(x => x.trim()) : [] }));

// ===== api.js =====
// Kauê · Apoio visual · o que o app usa: achar a figura pela palavra, desenhar pictogramas e cenas de quadrinho

const semAcentoBanco = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const normBanco = s => semAcentoBanco(s).toLowerCase().replace(/[()]/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const escBanco = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// índice: palavra e sinônimos, sem acento, sem parênteses e sem plural
const INDICE_BANCO = new Map();
for (const it of CATALOGO) {
  for (const termo of [it.palavra, ...it.sin]) {
    const k = normBanco(termo);
    if (k && !INDICE_BANCO.has(k)) INDICE_BANCO.set(k, it.palavra);
  }
}
const singular = k => k.split(' ').map(p => p.replace(/oes$/, 'ao').replace(/aes$/, 'ao').replace(/is$/, 'l').replace(/es$/, '').replace(/s$/, '')).join(' ');

function acharFigura(termo) {
  const k = normBanco(termo);
  if (!k) return null;
  if (INDICE_BANCO.has(k)) return INDICE_BANCO.get(k);
  for (const [chave, palavra] of INDICE_BANCO) if (singular(chave) === singular(k)) return palavra;
  return null;
}

function pictogramaSVG(palavra, { simples = false } = {}) {
  const corpo = (simples && PICTOS_SIMPLES[palavra]) || PICTOS[palavra];
  if (!corpo) return '';
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escBanco(palavra)}">${corpo}</svg>`;
}

// figura no texto: o desenho com a palavra embaixo. Fora do banco: o quadro para colar a figura, como antes.
function pictogramaHTML(termo, { simples = true } = {}) {
  const palavra = acharFigura(termo);
  const rotulo = escBanco(String(termo).trim());
  if (!palavra) return `<span class="picto"><small>pictograma</small>${rotulo}</span>`;
  return `<span class="picto-kaue">${pictogramaSVG(palavra, { simples })}<span class="pk-leg">${rotulo}</span></span>`;
}

// ---------- personagens e cenas ----------
const NOMES_TURMA = {
  gael: 'Prof. Gael', 'prof gael': 'Prof. Gael', 'professor gael': 'Prof. Gael',
  jade: 'Prof.ª Jade', 'prof jade': 'Prof.ª Jade', 'profa jade': 'Prof.ª Jade', 'prof a jade': 'Prof.ª Jade', 'professora jade': 'Prof.ª Jade',
  davi: 'Davi', alex: 'Alex', igor: 'Igor', lais: 'Laís', cleo: 'Cléo', olga: 'Olga', ruby: 'Ruby', eric: 'Eric', noah: 'Noah', malu: 'Malu',
};
const EXPRESSOES = ['neutro', 'feliz', 'triste', 'pensando', 'surpreso', 'bravo'];
const SINONIMOS_EXPR = {
  neutra: 'neutro', normal: 'neutro', serio: 'neutro', seria: 'neutro', feliz: 'feliz', alegre: 'feliz', contente: 'feliz', sorrindo: 'feliz',
  triste: 'triste', chateado: 'triste', chateada: 'triste', pensando: 'pensando', pensativo: 'pensando', pensativa: 'pensando', duvida: 'pensando',
  surpreso: 'surpreso', surpresa: 'surpreso', assustado: 'surpreso', assustada: 'surpreso', bravo: 'bravo', brava: 'bravo', zangado: 'bravo', zangada: 'bravo', raiva: 'bravo',
};

// "fala: Davi feliz | Eu tinha 5 lápis." → { tipo, nome, expr, texto }
const RE_FALA = /^\s*(fala|pensa|pensamento)\s*:\s*([^|]*?)\s*\|\s*(.+?)\s*$/i;
function lerFala(linha) {
  const m = String(linha || '').match(RE_FALA);
  if (!m) return null;
  const tipo = /^fala/i.test(m[1]) ? 'fala' : 'pensa';
  const palavras = normBanco(m[2]).split(' ').filter(Boolean);
  let expr = 'neutro';
  if (palavras.length > 1 && SINONIMOS_EXPR[palavras[palavras.length - 1]]) expr = SINONIMOS_EXPR[palavras.pop()];
  const chave = palavras.join(' ');
  const nome = NOMES_TURMA[chave] || NOMES_TURMA[palavras[palavras.length - 1]] || null;
  return { tipo, nome, rotulo: m[2].replace(/\s+(neutr[oa]|normal|s[eé]ri[oa]|feliz|alegre|contente|sorrindo|triste|chatead[oa]|pensando|pensativ[oa]|d[uú]vida|surpres[oa]|assustad[oa]|brav[oa]|zangad[oa]|raiva)$/i, '').trim(), expr, texto: m[3] };
}

// quebra o texto do balão em linhas de até n letras
function quebrarBanco(texto, n) {
  const linhas = [];
  let atual = '';
  for (const p of String(texto).split(/\s+/)) {
    if (!atual) atual = p;
    else if ((atual + ' ' + p).length <= n) atual += ' ' + p;
    else { linhas.push(atual); atual = p; }
  }
  if (atual) linhas.push(atual);
  return linhas.map(escBanco);
}

// uma cena: até duas falas por faixa, balões em cima e personagens embaixo
function cenaSVG(falas) {
  const W = 760, TAM = 24, ALT_LINHA = TAM * 1.25, ESC = 0.9, ALT_P = 226 * ESC;
  const faixas = [];
  for (let i = 0; i < falas.length; i += 2) faixas.push(falas.slice(i, i + 2));
  let y0 = 0, partes = '';
  for (const faixa of faixas) {
    const uma = faixa.length === 1;
    const lugares = uma ? [{ bx: 16, bw: 560, px: 30 }] : [{ bx: 16, bw: 356, px: 30 }, { bx: 388, bw: 356, px: 550 }];
    const baloes = faixa.map((f, k) => {
      const l = lugares[k];
      const linhas = quebrarBanco(f.texto, Math.floor((l.bw - (f.tipo === 'pensa' ? 90 : 50)) / (TAM * 0.53)));
      const h = linhas.length * ALT_LINHA + (f.tipo === 'pensa' ? 78 : 44);
      return { f, l, linhas, h };
    });
    const hb = Math.max(...baloes.map(b => b.h));
    const yP = y0 + hb + 34;
    for (const { f, l, linhas, h } of baloes) {
      const cabX = l.px + 100 * ESC, cabY = yP + 18;
      const yb = y0 + 8 + (hb - h);
      partes += f.tipo === 'pensa'
        ? balaoPensa(l.bx, yb, l.bw, h, cabX, cabY, linhas, TAM)
        : balaoFala(l.bx, yb, l.bw, h, cabX, cabY, linhas, TAM);
      partes += f.nome && TURMA[f.nome]
        ? `<g transform="translate(${l.px} ${yP}) scale(${ESC})">${personagem(f.nome, f.expr)}</g>`
        : `<text x="${cabX}" y="${yP + 60}" text-anchor="middle" font-family="Atkinson Hyperlegible Next" font-weight="700" font-size="26" fill="${J}">${escBanco(f.rotulo || '?')}</text>`;
    }
    y0 = Math.round(yP + ALT_P + 12);
  }
  return `<svg viewBox="0 0 ${W} ${y0}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cena de quadrinho"><rect width="${W}" height="${y0}" fill="#fff"/>${partes}</svg>`;
}
const cenaHTML = falas => `<div class="cena-kaue">${cenaSVG(falas)}</div>`;

// troca as falas seguidas por uma marca e devolve as cenas encontradas, na ordem
function separarCenas(texto, marca) {
  const saida = [], cenas = [];
  let atual = null;
  for (const linha of String(texto || '').split('\n')) {
    const f = lerFala(linha);
    if (f) { if (!atual) { atual = []; cenas.push(atual); saida.push('', marca(cenas.length - 1), ''); } atual.push(f); continue; }
    atual = null;
    saida.push(linha);
  }
  return { texto: saida.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, ''), cenas };
}

// o que conferir: figuras achadas, palavras fora do banco e personagens desconhecidos
function conferirFiguras(texto) {
  const achadas = new Set(), fora = new Set(), semPersonagem = new Set();
  let cenas = 0;
  String(texto || '').replace(/\[PICTOGRAMA:\s*([^\]]+)\]/gi, (_, t) => { (acharFigura(t) ? achadas : fora).add(t.trim()); return _; });
  let antes = false;
  for (const linha of String(texto || '').split('\n')) {
    const f = lerFala(linha);
    if (f && !antes) cenas++;
    if (f && !f.nome) semPersonagem.add(f.rotulo || '(sem nome)');
    antes = !!f;
  }
  return { figuras: [...achadas], fora: [...fora], semPersonagem: [...semPersonagem], cenas };
}

// texto sem marcas, para onde a figura não entra (PowerPoint, gabarito em texto)
const semMarcas = texto => String(texto || '')
  .replace(/\[PICTOGRAMA:\s*([^\]]+)\]/gi, (_, t) => t.trim())
  .split('\n').map(l => { const f = lerFala(l); return f ? `${f.rotulo || 'Personagem'} ${f.tipo === 'fala' ? 'diz' : 'pensa'}: ${f.texto}` : l; }).join('\n');

// SVG → PNG, no navegador (para o Word)
function svgParaPng(svg, largura) {
  return new Promise((ok, falha) => {
    const vb = (svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) || [0, 120, 120]).slice(1).map(Number);
    const altura = Math.round(largura * vb[1] / vb[0]);
    const comTamanho = svg.replace('<svg ', `<svg width="${largura}" height="${altura}" `);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = largura; c.height = altura;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, largura, altura);
      ctx.drawImage(img, 0, 0, largura, altura);
      c.toBlob(b => (b ? b.arrayBuffer().then(dados => ok({ dados, largura, altura })) : falha(new Error('PNG vazio'))), 'image/png');
    };
    img.onerror = () => falha(new Error('Não consegui desenhar a figura.'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(comTamanho);
  });
}

const personagemSVG = (nome, expr = 'feliz') => `<svg viewBox="0 0 200 226" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escBanco(nome)}">${personagem(nome, expr)}</svg>`;
const NOMES_PERSONAGENS = Object.keys(TURMA);
const nomeCurto = nome => nome.replace(/^Prof\.ª?\s+/, '');

export { CATALOGO, CATEGORIAS, PICTOS, TURMA, EXPRESSOES, NOMES_PERSONAGENS, nomeCurto, acharFigura, pictogramaSVG, pictogramaHTML, personagemSVG, lerFala, cenaSVG, cenaHTML, separarCenas, conferirFiguras, semMarcas, svgParaPng, normBanco };
