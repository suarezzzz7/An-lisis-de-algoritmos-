{
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* ---------------- navegación por pestañas ---------------- */
const VIEWS = ['inicio', 'mergesort', 'huffman', 'levenshtein', 'backtracking', 'quiz', 'recursos'];
const PLAYERS = {};   // reproductor de cada vista, para los atajos de teclado
let CURRENT = 'inicio';

/* pseudocódigo con línea activa */
function Pseudo(id, lines) {
  const el = $('#' + id);
  el.innerHTML = lines.map((l, i) => `<span class="ln" data-l="${i}">${esc(l).replace(/(\/\/.*)$/, '<i>$1</i>')}</span>`).join('');
  const spans = [...el.querySelectorAll('.ln')];
  return on => { const set = new Set([].concat(on ?? [])); spans.forEach((sp, i) => sp.classList.toggle('on', set.has(i))); };
}

/* gráfico de líneas en SVG, dibujado al tamaño real */
function lineChart(svg, cfg) {
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const narrow = W < 520;
    const leg = []; { let lx = 0, row = 0; cfg.series.forEach(s => { const w = 30 + s.name.length * 6.6; if (lx + w > W - 20 && lx > 0) { row++; lx = 0; } leg.push([lx, row]); lx += w; }); }
    const rows = Math.max(...leg.map(l => l[1])) + 1;
    const m = { l: narrow ? 48 : 64, r: 16, t: 16, b: 44 + rows * 17 };
    const xs = cfg.x, all = cfg.series.flatMap(s => s.y).filter(v => v > 0 || !cfg.logy);
    const ymin = cfg.logy ? Math.pow(10, Math.floor(Math.log10(Math.min(...all)))) : 0;
    const ymax = cfg.logy ? Math.pow(10, Math.ceil(Math.log10(Math.max(...all)))) : Math.max(...all) * 1.1;
    const X = i => m.l + (xs.length === 1 ? 0.5 : i / (xs.length - 1)) * (W - m.l - m.r);
    const Y = v => cfg.logy ? H - m.b - (Math.log10(v) - Math.log10(ymin)) / (Math.log10(ymax) - Math.log10(ymin)) * (H - m.t - m.b)
                            : H - m.b - (v - ymin) / (ymax - ymin) * (H - m.t - m.b);
    let o = '';
    const ticks = [];
    if (cfg.logy) for (let e = Math.log10(ymin); e <= Math.log10(ymax) + 1e-9; e++) ticks.push(Math.pow(10, e));
    else for (let k = 0; k <= 4; k++) ticks.push(ymin + (ymax - ymin) * k / 4);
    const lab = v => cfg.logy ? (v >= 1e6 ? '10' + String(Math.round(Math.log10(v))).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) : fmt(Math.round(v))) : (cfg.yfmt ? cfg.yfmt(v) : fmt(Math.round(v)));
    ticks.forEach(v => { const y = Y(v); o += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#E3E8EF"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="12" fill="#5B6472">${lab(v)}</text>`; });
    xs.forEach((x, i) => { if (narrow && xs.length > 8 && i % 2) return; o += `<text x="${X(i)}" y="${H - m.b + 18}" text-anchor="middle" font-size="12" fill="#5B6472">${esc(x)}</text>`; });
    o += `<text x="${(m.l + W - m.r) / 2}" y="${H - m.b + 34}" text-anchor="middle" font-size="12" fill="#1F2937">${esc(cfg.xlabel)}</text>`;
    cfg.series.forEach((s, si) => {
      const pts = s.y.map((v, i) => v > 0 || !cfg.logy ? `${X(i)},${Y(v)}` : null).filter(Boolean);
      o += `<polyline points="${pts.join(' ')}" fill="none" stroke="${s.c}" stroke-width="${s.dash ? 2 : 3}" ${s.dash ? 'stroke-dasharray="6 5"' : ''} stroke-linejoin="round"/>`;
      s.y.forEach((v, i) => { if (v > 0 || !cfg.logy) o += `<circle cx="${X(i)}" cy="${Y(v)}" r="${s.dash ? 2.5 : 4}" fill="${s.c}"><title>${esc(s.name)} · ${esc(xs[i])}: ${fmt(+v.toFixed ? +v.toFixed(3) : v)}</title></circle>`; });
      const lx = 10 + leg[si][0], ly = H - (rows - leg[si][1]) * 17 + 4;
      o += `<line x1="${lx}" x2="${lx + 18}" y1="${ly}" y2="${ly}" stroke="${s.c}" stroke-width="3" ${s.dash ? 'stroke-dasharray="5 4"' : ''}/><text x="${lx + 24}" y="${ly + 4}" font-size="12" fill="#1F2937">${esc(s.name)}</text>`;
    });
    svg.innerHTML = o;
  };
  if (svg._ro) svg._ro.disconnect();
  svg._ro = new ResizeObserver(draw); svg._ro.observe(svg); draw();
}
function emptyFig(id, text) { const f = $('#' + id).parentElement; if (!f.querySelector('.empty')) { const d = document.createElement('div'); d.className = 'empty'; d.textContent = text; f.appendChild(d); } }
function clearEmpty(id) { $('#' + id).parentElement.querySelector('.empty')?.remove(); }
function route() {
  const h = (location.hash || '#inicio').slice(1);
  const v = VIEWS.includes(h) ? h : 'inicio';
  CURRENT = v;
  VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === v));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName || '') && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
  const p = PLAYERS[CURRENT]; if (!p || !['ArrowRight', 'ArrowLeft', ' '].includes(e.key)) return;
  e.preventDefault(); p.key(e.key);
});
route();

/* ---------------- reproductor genérico ---------------- */
function Player(key, onRender) {
  const host = document.querySelector(`.player[data-p="${key}"]`);
  host.innerHTML = `<button class="b2" data-a="first" title="Reiniciar">⏮</button>
    <button class="b2" data-a="prev">◀ Anterior</button>
    <button class="b1" data-a="play">▶ Reproducir</button>
    <button class="b2" data-a="next">Siguiente ▶</button>
    <button class="b2" data-a="last" title="Ir al final">⏭</button>
    <label class="chk" style="min-height:0">Velocidad <input type="range" min="1" max="5" value="3"></label>
    <span class="count"></span>`;
  const btnPlay = host.querySelector('[data-a="play"]'), speed = host.querySelector('input'), count = host.querySelector('.count');
  const P = { steps: [], i: 0, timer: null };
  const show = () => { count.textContent = `paso ${P.i + 1} / ${P.steps.length}`; onRender(P.steps[P.i], P.i, P.steps); };
  const stop = () => { clearInterval(P.timer); P.timer = null; btnPlay.textContent = '▶ Reproducir'; };
  const go = i => { P.i = Math.max(0, Math.min(P.steps.length - 1, i)); show(); };
  host.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    if (a === 'play') {
      if (P.timer) return stop();
      if (P.i >= P.steps.length - 1) go(0);
      btnPlay.textContent = '❚❚ Pausa';
      const ms = [1400, 900, 550, 260, 90][speed.value - 1];
      P.timer = setInterval(() => { if (P.i >= P.steps.length - 1) return stop(); go(P.i + 1); }, ms);
      return;
    }
    stop();
    if (a === 'first') go(0); if (a === 'last') go(P.steps.length - 1);
    if (a === 'prev') go(P.i - 1); if (a === 'next') go(P.i + 1);
  });
  speed.addEventListener('input', () => { if (P.timer) { stop(); btnPlay.click(); } });
  P.load = steps => { stop(); P.steps = steps; go(0); };
  P.key = k => { if (k === 'ArrowRight') { stop(); go(P.i + 1); } if (k === 'ArrowLeft') { stop(); go(P.i - 1); } if (k === ' ') btnPlay.click(); };
  return P;
}

/* ================= MERGESORT ================= */
{
  const box = (v, cls = '') => `<div class="bx ${cls}">${esc(v)}</div>`;
  function steps(A) {
    const S = [], arr = A.slice(); let cmp = 0, inv = 0;
    const snap = (o) => S.push(Object.assign({ arr: arr.slice(), cmp, inv, L: [], R: [], O: [], lo: -1, mid: -1, hi: -1 }, o));
    snap({ ln: 0, msg: `Lista original con ${A.length} elementos. Primero la dividimos en mitades.` });
    function rec(lo, hi, depth) {
      if (hi - lo <= 1) return;
      const mid = (lo + hi) >> 1;
      snap({ ln: [2, 3], lo, mid, hi, msg: `Dividir: [${arr.slice(lo, mid).join(', ')}] | [${arr.slice(mid, hi).join(', ')}] (nivel ${depth + 1})`, split: true });
      rec(lo, mid, depth + 1); rec(mid, hi, depth + 1);
      const L = arr.slice(lo, mid), R = arr.slice(mid, hi), O = [];
      let i = 0, j = 0, invHere = 0;
      while (i < L.length && j < R.length) {
        cmp++;
        if (L[i] <= R[j]) {
          snap({ ln: [5, 6], lo, mid, hi, L, R, O: O.slice(), li: i, ri: j, msg: `Compara ${L[i]} con ${R[j]}: pasa ${L[i]} (izquierda). No hay inversión.` });
          O.push(L[i++]);
        } else {
          const k = L.length - i; inv += k; invHere += k;
          snap({ ln: [5, 7], lo, mid, hi, L, R, O: O.slice(), li: i, ri: j, msg: `Compara ${L[i]} con ${R[j]}: pasa ${R[j]} (derecha) y se adelanta a ${k} elemento${k > 1 ? 's' : ''} → +${k} inversion${k > 1 ? 'es' : ''}.` });
          O.push(R[j++]);
        }
      }
      while (i < L.length) O.push(L[i++]);
      while (j < R.length) O.push(R[j++]);
      for (let t = 0; t < O.length; t++) arr[lo + t] = O[t];
      snap({ ln: 8, lo, mid, hi, L, R, O, done: true, msg: `Mezcla lista: [${O.join(', ')}] · ${invHere} inversi${invHere === 1 ? 'ón' : 'ones'} en esta mezcla.` });
    }
    rec(0, arr.length, 0);
    snap({ ln: 9, final: true, msg: `¡Ordenado! ${inv} inversiones contadas con ${cmp} comparaciones.` });
    return S;
  }
  const code = Pseudo('ms-code', ['mergesort(A, lo, hi):', '  si hi − lo ≤ 1: retornar', '  mid ← (lo + hi) / 2', '  mergesort(A, lo, mid); mergesort(A, mid, hi)', '  i ← lo; j ← mid', '  mientras i < mid y j < hi:', '    si A[i] ≤ A[j]: tomar A[i]; i ← i + 1', '    si no: tomar A[j]; j ← j + 1; inv ← inv + (mid − i)', '  copiar lo que sobre y escribir en A[lo..hi)', 'retornar A, inv   // ordenado']);
  const P = PLAYERS.mergesort = Player('ms', (s, idx, all) => {
    code(s.ln);
    const n = s.arr.length, last = all[all.length - 1];
    $('#ms-arr').innerHTML = s.arr.map((v, k) => {
      let c = '';
      if (s.final) c = 'sorted';
      else if (s.lo >= 0) c = k < s.lo || k >= s.hi ? 'dim' : (k < s.mid ? 'L' : 'R');
      return box(v, c);
    }).join('');
    $('#ms-L').innerHTML = s.L.map((v, k) => box(v, 'L' + (k === s.li ? ' cmp' : '') + (s.li !== undefined && k < s.li ? ' dim' : ''))).join('');
    $('#ms-R').innerHTML = s.R.map((v, k) => box(v, 'R' + (k === s.ri ? ' cmp' : '') + (s.ri !== undefined && k < s.ri ? ' dim' : ''))).join('');
    $('#ms-O').innerHTML = s.O.map(v => box(v, 'out')).join('');
    $('#ms-msg').textContent = s.msg;
    $('#ms-cmp').textContent = s.cmp; $('#ms-inv').textContent = s.inv;
    $('#ms-pairs').textContent = n * (n - 1) / 2;
    $('#ms-tau').textContent = s.final && n > 1 ? (1 - 2 * s.inv / (n * (n - 1) / 2)).toFixed(3).replace('.', ',') : '—';
  });
  function load() {
    const A = $('#ms-in').value.split(/[^0-9-]+/).filter(Boolean).map(Number).slice(0, 24);
    if (A.length < 2) { $('#ms-msg').textContent = 'Escribe al menos 2 números separados por comas (máximo 24).'; return; }
    P.load(steps(A));
  }
  $('#ms-load').addEventListener('click', load);
  $('#ms-rand').addEventListener('click', () => {
    const n = 8 + Math.floor(Math.random() * 9); const a = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20));
    $('#ms-in').value = a.join(', '); load();
  });
  load();
}

/* ================= HUFFMAN ================= */
{
  const vis = c => c === ' ' ? '␣' : c;
  let ROOT = null, CODES = {};
  function build(text) {
    const freq = {}; for (const c of text) freq[c] = (freq[c] || 0) + 1;
    let uid = 0;
    let forest = Object.entries(freq).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(([s, f]) => ({ w: f, s, id: uid++ }));
    const S = [{ ln: [1, 2], forest: forest.slice(), msg: `Paso 1: contamos frecuencias. ${text.length} caracteres y ${forest.length} símbolos distintos.` }];
    while (forest.length > 1) {
      forest.sort((a, b) => a.w - b.w || a.id - b.id);
      const a = forest.shift(), b = forest.shift();
      const n = { w: a.w + b.w, l: a, r: b, id: uid++ };
      forest.push(n); forest.sort((x, y) => x.w - y.w || x.id - y.id);
      S.push({ ln: [3, 4, 5], forest: forest.slice(), hl: n.id, msg: `Unión ${S.length}: ${name(a)} (${a.w}) + ${name(b)} (${b.w}) = ${n.w}. Siempre los dos más pequeños: decisión voraz.` });
    }
    const root = forest[0], codes = {};
    (function walk(t, p) { if (t.s !== undefined) { codes[t.s] = p || '0'; return; } walk(t.l, p + '0'); walk(t.r, p + '1'); })(root, '');
    const bits = [...text].reduce((s, c) => s + codes[c].length, 0);
    S.push({ ln: 6, forest: [root], codes, bits, msg: `Árbol terminado. Bajando desde la raíz (izquierda = 0, derecha = 1) obtenemos los códigos: ${bits} bits en total.` });
    return { S, root, codes, freq };
  }
  function name(t) { if (t.s !== undefined) return vis(t.s); const L = []; (function g(x) { if (x.s !== undefined) L.push(vis(x.s)); else { g(x.l); g(x.r); } })(t); return '[' + L.join('') + ']'; }
  function depth(t) { return t.s !== undefined ? 0 : 1 + Math.max(depth(t.l), depth(t.r)); }
  function leaves(t) { return t.s !== undefined ? 1 : leaves(t.l) + leaves(t.r); }
  function draw(step) {
    const svg = $('#hf-svg'); const F = step.forest;
    const totalLeaves = F.reduce((s, t) => s + leaves(t), 0), maxD = Math.max(...F.map(depth));
    const LW = 58, gapT = 18, W = Math.max(640, totalLeaves * LW + (F.length - 1) * gapT + 40), DY = 62, H = Math.max(200, maxD * DY + 120);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = Math.min(520, H) + 'px';
    let out = '', x = 20;
    for (const t of F) {
      let cursor = x;
      const pos = new Map();
      (function lay(n, d) {
        if (n.s !== undefined) { pos.set(n, [cursor + LW / 2, 36 + d * DY]); cursor += LW; return; }
        lay(n.l, d + 1); lay(n.r, d + 1);
        pos.set(n, [(pos.get(n.l)[0] + pos.get(n.r)[0]) / 2, 36 + d * DY]);
      })(t, 0);
      // aristas
      for (const [n, [px, py]] of pos) if (n.s === undefined) [n.l, n.r].forEach((k, i) => {
        const [cx, cy] = pos.get(k);
        out += `<line x1="${px}" y1="${py}" x2="${cx}" y2="${cy}" stroke="#8C96A5" stroke-width="1.6"/>`;
        out += `<text x="${(px + cx) / 2 + (i ? 7 : -12)}" y="${(py + cy) / 2 - 2}" font-size="13" font-weight="700" fill="#8A6516" font-family="JetBrains Mono">${i}</text>`;
      });
      for (const [n, [px, py]] of pos) {
        const hl = n.id === step.hl;
        if (n.s !== undefined) {
          out += `<rect x="${px - 22}" y="${py - 20}" width="44" height="42" rx="7" fill="${hl ? '#C9A45C' : '#E3EAF3'}" stroke="#0B2545" stroke-width="1.4"/>`;
          out += `<text x="${px}" y="${py + 2}" text-anchor="middle" font-size="17" font-weight="700" fill="#0B2545" font-family="JetBrains Mono">${esc(vis(n.s))}</text>`;
          out += `<text x="${px}" y="${py + 17}" text-anchor="middle" font-size="11" fill="#5B6472" font-family="Lato">${n.w}</text>`;
        } else {
          out += `<circle cx="${px}" cy="${py}" r="17" fill="${hl ? '#C9A45C' : '#0B2545'}" stroke="${hl ? '#8A6516' : '#0B2545'}" stroke-width="2"/>`;
          out += `<text x="${px}" y="${py + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${hl ? '#0B2545' : '#fff'}" font-family="JetBrains Mono">${n.w}</text>`;
        }
      }
      x = cursor + gapT;
    }
    svg.innerHTML = out;
  }
  const code = Pseudo('hf-code', ['huffman(texto):', '  contar la frecuencia de cada símbolo', '  cola ← hojas ordenadas por frecuencia   // montículo', '  mientras |cola| > 1:', '    a ← extraer_mín(cola); b ← extraer_mín(cola)', '    insertar(cola, nodo(a.f + b.f, a, b))   // voraz', '  código(hoja) ← camino: izquierda = 0, derecha = 1']);
  const P = PLAYERS.huffman = Player('hf', (s, i, all) => {
    code(s.ln);
    draw(s); $('#hf-msg').textContent = s.msg;
    $('#hf-bits').textContent = s.bits ? s.bits : '—';
    renderTable(s.codes || null);
  });
  function renderTable(codes) {
    const tab = $('#hf-tab');
    if (!codes) { tab.innerHTML = '<tr><td>Los códigos aparecen al terminar el árbol (último paso).</td></tr>'; return; }
    const rows = Object.entries(codes).sort((a, b) => a[1].length - b[1].length || (a[1] < b[1] ? -1 : 1));
    tab.innerHTML = '<tr><th>Símbolo</th><th>Veces</th><th>Código</th><th>Bits</th></tr>' +
      rows.map(([s, c]) => `<tr><td class="m">${esc(vis(s))}</td><td>${FREQ[s]}</td><td class="m">${c}</td><td>${FREQ[s] * c.length}</td></tr>`).join('');
  }
  let FREQ = {};
  function encodeWord() {
    const w = $('#hf-word').value.toUpperCase(); const enc = $('#hf-enc'), dec = $('#hf-dec');
    const missing = [...w].filter(c => !(c in CODES));
    if (!w) { enc.textContent = ''; dec.textContent = ''; return; }
    if (missing.length) { enc.textContent = ''; dec.textContent = `Estas letras no están en el texto: ${[...new Set(missing)].map(vis).join(' ')}`; return; }
    enc.innerHTML = [...w].map(c => `<span title="${esc(vis(c))}">${CODES[c]}</span>`).join(' ');
    const bits = [...w].map(c => CODES[c]).join('');
    let out = '', n = ROOT; for (const b of bits) { n = b === '0' ? n.l : n.r; if (n.s !== undefined) { out += n.s; n = ROOT; } }
    dec.textContent = `${bits.length} bits en lugar de ${w.length * 8} en ASCII. Decodificado bajando por el árbol: «${out}».`;
  }
  function load() {
    const text = $('#hf-in').value.toUpperCase().slice(0, 80);
    if (new Set(text).size < 2) { $('#hf-msg').textContent = 'Escribe un texto con al menos 2 símbolos distintos.'; return; }
    const r = build(text); ROOT = r.root; CODES = r.codes; FREQ = r.freq;
    const k = Object.keys(r.freq).length, n = text.length;
    const H = -Object.values(r.freq).reduce((s, f) => s + f / n * Math.log2(f / n), 0);
    $('#hf-ascii').textContent = n * 8; $('#hf-fixed').textContent = n * Math.max(1, Math.ceil(Math.log2(k)));
    $('#hf-ent').textContent = H.toFixed(3).replace('.', ',') + ' b/s';
    P.load(r.S); encodeWord();
  }
  $('#hf-load').addEventListener('click', load);
  $('#hf-word').addEventListener('input', encodeWord);
  load();
}

/* ================= LEVENSHTEIN ================= */
{
  function table(a, b) {
    const D = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + c);
    }
    return D;
  }
  function damerau(a, b) {
    const D = table(a, b).map(r => r.slice());
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
    }
    return D[a.length][b.length];
  }
  function path(a, b, D) {
    let i = a.length, j = b.length; const P = [[i, j]], ops = [];
    while (i || j) {
      if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0)) { ops.push([a[i - 1] === b[j - 1] ? '=' : 'sustituir', a[i - 1], b[j - 1]]); i--; j--; }
      else if (i && D[i][j] === D[i - 1][j] + 1) { ops.push(['eliminar', a[i - 1], '']); i--; }
      else { ops.push(['insertar', '', b[j - 1]]); j--; }
      P.push([i, j]);
    }
    return { P: P.reverse(), ops: ops.reverse() };
  }
  let A = '', B = '', D = [], PATH = null;
  function steps() {
    const S = [{ ln: 0, upto: -1, msg: 'Los bordes: convertir algo en la palabra vacía cuesta tantas operaciones como letras tenga.' }];
    const cells = [];
    for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) cells.push([i, j]);
    cells.forEach(([i, j], k) => {
      const c = A[i - 1] === B[j - 1] ? 0 : 1;
      S.push({ ln: [1, 2, 3, 4], upto: k, cur: [i, j], msg: `D[${i}][${j}]: ${A[i - 1]} vs ${B[j - 1]} → ${c ? 'distintas' : 'iguales'}. mín(arriba ${D[i - 1][j]}+1, izquierda ${D[i][j - 1]}+1, diagonal ${D[i - 1][j - 1]}+${c}) = ${D[i][j]}` });
    });
    S.push({ ln: [5, 6], upto: cells.length, path: true, msg: `Distancia = ${D[A.length][B.length]}. En dorado, el camino de vuelta desde la esquina final.` });
    return S;
  }
  const code = Pseudo('lv-code', ['D[i][0] ← i ; D[0][j] ← j   // bordes', 'para i ← 1..m:', '  para j ← 1..n:', '    c ← 0 si A[i] = B[j], si no 1', '    D[i][j] ← mín(D[i−1][j] + 1, D[i][j−1] + 1, D[i−1][j−1] + c)', 'retornar D[m][n]', 'camino: retroceder desde (m, n) por la casilla que dio el mínimo']);
  const P = PLAYERS.levenshtein = Player('lv', s => {
    code(s.ln);
    const total = A.length * B.length; const inPath = new Set(s.path ? PATH.P.map(p => p.join(',')) : []);
    let h = '<tr><th></th><th>ε</th>' + [...B].map(c => `<th>${esc(c)}</th>`).join('') + '</tr>';
    for (let i = 0; i <= A.length; i++) {
      h += `<tr><th>${i ? esc(A[i - 1]) : 'ε'}</th>`;
      for (let j = 0; j <= B.length; j++) {
        const k = i && j ? (i - 1) * B.length + (j - 1) : -2;
        const shown = !i || !j || k <= s.upto;
        let c = shown ? '' : 'empty';
        if (s.cur && s.cur[0] === i && s.cur[1] === j) c = 'on';
        else if (s.cur && ((i === s.cur[0] - 1 && j === s.cur[1]) || (i === s.cur[0] && j === s.cur[1] - 1) || (i === s.cur[0] - 1 && j === s.cur[1] - 1))) c = 'src';
        if (inPath.has(i + ',' + j)) c = 'path';
        h += `<td class="${c}">${D[i][j]}</td>`;
      }
      h += '</tr>';
    }
    $('#lv-grid').innerHTML = h;
    $('#lv-msg').textContent = s.msg;
    const done = !!s.path;
    $('#lv-d').textContent = done ? D[A.length][B.length] : '—';
    $('#lv-dd').textContent = done ? damerau(A, B) : '—';
    $('#lv-align').innerHTML = done ? alignHTML() : '';
    void total;
  });
  function alignHTML() {
    const ops = PATH.ops;
    const top = ops.map(([o, x]) => `<div class="ch ${o !== '=' ? 'd' : ''}">${esc(x || '·')}</div>`).join('');
    const mid = ops.map(([o]) => `<div class="op">${o === '=' ? '' : o === 'sustituir' ? 'sust.' : o === 'eliminar' ? 'elim.' : 'ins.'}</div>`).join('');
    const bot = ops.map(([o, , y]) => `<div class="ch ${o !== '=' ? 'd' : ''}">${esc(y || '·')}</div>`).join('');
    return `<div class="rowa">${top}</div><div class="rowa">${mid}</div><div class="rowa">${bot}</div>`;
  }
  function rank() {
    const words = $('#lv-dic').value.toUpperCase().split(/[^A-ZÁÉÍÓÚÑÜ]+/).filter(Boolean).slice(0, 30);
    const rows = words.map(w => [w, table(A, w)[A.length][w.length], damerau(A, w)]).sort((x, y) => x[1] - y[1] || x[2] - y[2] || (x[0] < y[0] ? -1 : 1));
    $('#lv-rank').innerHTML = `<tr><th>Sugerencia para «${esc(A)}»</th><th>Levenshtein</th><th>Damerau-Levenshtein</th></tr>` +
      rows.map((r, i) => `<tr><td class="${i ? '' : 'm'}">${i ? '' : '★ '}${esc(r[0])}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  }
  function load() {
    A = $('#lv-a').value.toUpperCase().trim().slice(0, 14); B = $('#lv-b').value.toUpperCase().trim().slice(0, 14);
    if (!A || !B) { $('#lv-msg').textContent = 'Escribe las dos palabras (hasta 14 letras).'; return; }
    D = table(A, B); PATH = path(A, B, D); P.load(steps()); rank();
  }
  $('#lv-load').addEventListener('click', load);
  $('#lv-dic').addEventListener('input', rank);
  load();
}

/* ================= BACKTRACKING ================= */
{
  const grid = $('#sb-grid'); const cells = [];
  for (let p = 0; p < 81; p++) {
    const inp = document.createElement('input');
    inp.inputMode = 'numeric'; inp.maxLength = 1; inp.setAttribute('aria-label', `fila ${Math.floor(p / 9) + 1}, columna ${p % 9 + 1}`);
    inp.addEventListener('input', () => { inp.value = inp.value.replace(/[^1-9]/g, ''); if (!started) readGivens(); });
    grid.appendChild(inp); cells.push(inp);
  }
  let G = [], givens = [], gen = null, started = false, put = 0, back = 0, timer = null, finished = false, lastCur = -1;
  function opciones(g, p) {
    const f = Math.floor(p / 9), c = p % 9, u = new Set();
    for (let k = 0; k < 9; k++) { u.add(g[f * 9 + k]); u.add(g[k * 9 + c]); }
    const bf = f - f % 3, bc = c - c % 3;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) u.add(g[(bf + i) * 9 + bc + j]);
    const r = []; for (let v = 1; v <= 9; v++) if (!u.has(v)) r.push(v); return r;
  }
  function* solve(g, mrv) {
    const vac = []; for (let p = 0; p < 81; p++) if (!g[p]) vac.push(p);
    if (!vac.length) return true;
    let p = vac[0];
    if (mrv) { let best = 10; for (const q of vac) { const n = opciones(g, q).length; if (n < best) { best = n; p = q; if (n === 0) break; } } }
    const ops = opciones(g, p);
    if (!ops.length) { yield { t: 'fail', p }; return false; }
    for (const v of ops) {
      g[p] = v; put++; yield { t: 'put', p, v };
      if (yield* solve(g, mrv)) return true;
      g[p] = 0; back++; yield { t: 'back', p, v };
    }
    return false;
  }
  const RC = p => `(${Math.floor(p / 9) + 1}, ${p % 9 + 1})`;
  function paint(ev) {
    for (let p = 0; p < 81; p++) {
      const c = cells[p]; c.value = G[p] ? G[p] : '';
      c.className = givens[p] ? 'given' : '';
      c.readOnly = started;
    }
    if (ev && ev.p !== undefined) cells[ev.p].classList.add(ev.t === 'fail' ? 'fail' : 'cur');
    $('#sb-put').textContent = fmt(put); $('#sb-back').textContent = fmt(back);
  }
  const code = Pseudo('sb-code', ['resolver(G):', '  si no hay casillas vacías: retornar verdadero', '  p ← casilla vacía (MRV: la de menos opciones)', '  para v en opciones(G, p):        // poda', '    G[p] ← v                       // elegir', '    si resolver(G): retornar verdadero   // explorar', '    G[p] ← 0                       // deshacer', '  retornar falso                   // sin opciones']);
  function describe(ev) {
    if (!ev) return;
    if (ev.t === 'put') return `Pone ${ev.v} en ${RC(ev.p)}: es un valor permitido. Sigue con la próxima casilla.`;
    if (ev.t === 'back') return `Retrocede: quita el ${ev.v} de ${RC(ev.p)} y prueba la siguiente opción.`;
    if (ev.t === 'fail') return `La casilla ${RC(ev.p)} se quedó sin valores posibles: callejón sin salida.`;
  }
  function step(n) {
    if (finished) return;
    if (!started) { if (!validGivens()) return; started = true; gen = solve(G, $('#sb-mrv').checked); }
    let r, ev;
    for (let k = 0; k < n; k++) { r = gen.next(); if (r.done) break; ev = r.value; }
    if (r && r.done) {
      finished = true; stopPlay();
      $('#sb-msg').textContent = r.value ? `¡Resuelto! ${fmt(put)} valores colocados y ${fmt(back)} retrocesos.` : 'Este Sudoku no tiene solución.';
      paint(null); code(r.value ? 1 : 7); return;
    }
    $('#sb-msg').textContent = describe(ev); paint(ev); code(ev.t === 'put' ? [3, 4] : ev.t === 'back' ? 6 : 7);
  }
  function validGivens() {
    for (let p = 0; p < 81; p++) if (G[p]) { const v = G[p]; G[p] = 0; const ok = opciones(G, p).includes(v); G[p] = v; if (!ok) { $('#sb-msg').textContent = `El ${v} en ${RC(p)} choca con otro número dado. Corrígelo antes de empezar.`; return false; } }
    return true;
  }
  const SPEEDS = [[1, 600], [1, 250], [1, 80], [1, 16], [8, 16], [60, 16], [600, 16]];
  function stopPlay() { clearInterval(timer); timer = null; $('#sb-play').textContent = '▶ Reproducir'; }
  $('#sb-play').addEventListener('click', () => {
    if (timer) return stopPlay();
    if (finished) return;
    $('#sb-play').textContent = '❚❚ Pausa';
    const [n, ms] = SPEEDS[$('#sb-speed').value];
    timer = setInterval(() => step(n), ms);
  });
  $('#sb-speed').addEventListener('input', () => { if (timer) { stopPlay(); $('#sb-play').click(); } });
  $('#sb-step').addEventListener('click', () => { stopPlay(); step(1); });
  $('#sb-end').addEventListener('click', () => { stopPlay(); step(5e6); });
  function readGivens() { G = cells.map(c => +c.value || 0); givens = G.map(Boolean); compare(); }
  function reset() {
    stopPlay(); started = false; finished = false; put = 0; back = 0;
    const s = $('#sb-preset').value; G = [...s].map(Number); givens = G.map(Boolean); paint(null);
    $('#sb-msg').textContent = `${givens.filter(Boolean).length} números dados y ${81 - givens.filter(Boolean).length} casillas vacías. Haz clic en «Un paso» o «Reproducir».`;
    compare();
  }
  function count(g0, mrv) {
    const g = g0.slice(); const saveP = put, saveB = back; put = 0; back = 0;
    const it = solve(g, mrv); let r, steps = 0; do { r = it.next(); steps++; } while (!r.done && steps < 3e6);
    const res = r.done ? put : null; put = saveP; back = saveB; return res;
  }
  function compare() {
    const bars = $('#sb-bars'); bars.innerHTML = '<p class="note">Calculando comparación…</p>';
    setTimeout(() => {
      const g0 = G.slice();
      const ok = (() => { for (let p = 0; p < 81; p++) if (g0[p]) { const v = g0[p]; g0[p] = 0; const o = opciones(g0, p).includes(v); g0[p] = v; if (!o) return false; } return true; })();
      if (!ok) { bars.innerHTML = ''; return; }
      const a = count(g0, false), b = count(g0, true);
      if (a === null || b === null) { bars.innerHTML = '<p class="note">Demasiadas combinaciones para comparar aquí.</p>'; return; }
      const mx = Math.max(a, b, 1);
      bars.innerHTML = `<div class="bar"><span>Orden simple</span><i style="width:${Math.max(2, a / mx * 100)}%"></i><b>${fmt(a)}</b></div>
        <div class="bar g"><span>Con MRV</span><i style="width:${Math.max(2, b / mx * 100)}%"></i><b>${fmt(b)}</b></div>
        <p class="note">Valores colocados hasta encontrar la solución${b ? ` · MRV hace ${(a / b).toFixed(1).replace('.', ',')} veces menos trabajo` : ''}.</p>`;
    }, 30);
  }
  PLAYERS.backtracking = { key: k => { if (k === 'ArrowRight') { stopPlay(); step(1); } if (k === ' ') $('#sb-play').click(); } };
  $('#sb-preset').addEventListener('change', reset);
  $('#sb-mrv').addEventListener('change', reset);
  $('#sb-reset').addEventListener('click', reset);
  reset();
}

/* ================= LABORATORIOS ================= */
{
  const NAVY = '#0B2545', NAVY2 = '#1E4A7A', GOLD = '#C9A45C', GRAY = '#8C96A5', RED = '#B4232A';
  const tab = (id, head, rows) => { $('#' + id).innerHTML = '<tr>' + head.map(h => `<th>${esc(h)}</th>`).join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join(''); };
  const dec = (v, d = 2) => v.toFixed(d).replace('.', ',');
  ['ms-lab', 'hf-lab', 'lv-lab', 'sb-lab'].forEach(id => emptyFig(id, 'Pulsa «Medir» para generar la gráfica.'));

  // Mergesort: comparaciones reales vs n log n vs burbuja
  function msCount(a) {
    let c = 0;
    (function rec(x) {
      if (x.length < 2) return x;
      const m = x.length >> 1, L = rec(x.slice(0, m)), R = rec(x.slice(m)), O = []; let i = 0, j = 0;
      while (i < L.length && j < R.length) { c++; O.push(L[i] <= R[j] ? L[i++] : R[j++]); }
      return O.concat(L.slice(i), R.slice(j));
    })(a);
    return c;
  }
  $('#ms-lab-run').addEventListener('click', () => {
    const ns = [8, 16, 32, 64, 128, 256, 512, 1024, 2048], real = [], nlog = [], bub = [];
    ns.forEach(n => {
      let t = 0; for (let r = 0; r < 8; r++) t += msCount(Array.from({ length: n }, () => Math.random()));
      real.push(t / 8); nlog.push(n * Math.log2(n)); bub.push(n * (n - 1) / 2);
    });
    clearEmpty('ms-lab');
    lineChart($('#ms-lab'), { x: ns.map(String), xlabel: 'tamaño de la lista (n)', logy: true, series: [
      { name: 'Mergesort (medido)', y: real, c: NAVY }, { name: 'n·log₂ n', y: nlog, c: GOLD, dash: true }, { name: 'Burbuja n²/2', y: bub, c: RED } ] });
    tab('ms-lab-tab', ['n', 'Mergesort (promedio de 8)', 'n·log₂ n', 'Burbuja', 'Burbuja ÷ Mergesort'],
      ns.map((n, i) => [n, fmt(Math.round(real[i])), fmt(Math.round(nlog[i])), fmt(bub[i]), dec(bub[i] / real[i], 1) + '×']));
  });

  // Huffman: bits por símbolo según qué tan desigual es el texto
  function huffBits(freq) {
    const h = Object.values(freq).slice(); let total = 0;
    while (h.length > 1) { h.sort((a, b) => a - b); const s = h.shift() + h.shift(); total += s; h.push(s); }
    return total;
  }
  $('#hf-lab-run').addEventListener('click', () => {
    const ss = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3], K = 16, N = 400, hu = [], en = [], fx = [];
    ss.forEach(sk => {
      const w = Array.from({ length: K }, (_, i) => 1 / Math.pow(i + 1, sk)), W = w.reduce((a, b) => a + b);
      const freq = {}; for (let t = 0; t < N; t++) { let r = Math.random() * W, i = 0; while ((r -= w[i]) > 0 && i < K - 1) i++; freq[i] = (freq[i] || 0) + 1; }
      const n = N; en.push(-Object.values(freq).reduce((s, f) => s + f / n * Math.log2(f / n), 0));
      hu.push(Object.keys(freq).length > 1 ? huffBits(freq) / n : 1); fx.push(Math.max(1, Math.ceil(Math.log2(Object.keys(freq).length))));
    });
    clearEmpty('hf-lab');
    lineChart($('#hf-lab'), { x: ss.map(v => dec(v, 2).replace(/,?0+$/, '') || '0'), xlabel: 'desigualdad del texto (exponente de Zipf: 0 = todos iguales)', yfmt: v => dec(v, 1),
      series: [{ name: 'Código fijo', y: fx, c: GRAY }, { name: 'Huffman', y: hu, c: NAVY }, { name: 'Entropía (límite)', y: en, c: GOLD, dash: true }] });
    tab('hf-lab-tab', ['Exponente', 'Fijo (bits/símbolo)', 'Huffman', 'Entropía', 'Huffman − entropía'],
      ss.map((v, i) => [dec(v, 2), fx[i], dec(hu[i], 3), dec(en[i], 3), dec(hu[i] - en[i], 3)]));
  });

  // Levenshtein: casillas de la tabla vs llamadas de la recursión sin memoria
  $('#lv-lab-run').addEventListener('click', () => {
    const ns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const calls = Array.from({ length: 13 }, () => Array(13).fill(1));   // llamadas(i, j) = 1 + tres subllamadas
    for (let i = 1; i <= 12; i++) for (let j = 1; j <= 12; j++) calls[i][j] = 1 + calls[i - 1][j] + calls[i][j - 1] + calls[i - 1][j - 1];
    const dp = ns.map(n => (n + 1) * (n + 1)), rec = ns.map(n => calls[n][n]);
    clearEmpty('lv-lab');
    lineChart($('#lv-lab'), { x: ns.map(String), xlabel: 'largo de las dos palabras (n)', logy: true,
      series: [{ name: 'Recursión sin memoria (llamadas)', y: rec, c: RED }, { name: 'Programación dinámica (casillas)', y: dp, c: NAVY }] });
    tab('lv-lab-tab', ['n', 'Casillas (n+1)²', 'Llamadas recursivas', 'Veces más trabajo'], ns.map((n, i) => [n, fmt(dp[i]), fmt(rec[i]), fmt(Math.round(rec[i] / dp[i])) + '×']));
  });

  // Backtracking: n reinas
  function queens(n) {
    let nodes = 0, sols = 0; const col = new Array(n).fill(false), d1 = new Array(2 * n).fill(false), d2 = new Array(2 * n).fill(false);
    (function place(r) {
      if (r === n) { sols++; return; }
      for (let c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n]) continue;      // poda
        nodes++; col[c] = d1[r + c] = d2[r - c + n] = true;     // elegir
        place(r + 1);                                            // explorar
        col[c] = d1[r + c] = d2[r - c + n] = false;             // deshacer
      }
    })(0);
    return { nodes, sols };
  }
  $('#sb-lab-run').addEventListener('click', () => {
    const btn = $('#sb-lab-run'); btn.disabled = true; btn.textContent = 'Midiendo…';
    setTimeout(() => {
      const ns = [4, 5, 6, 7, 8, 9, 10, 11, 12], r = ns.map(queens), brute = ns.map(n => Math.pow(n, n));
      clearEmpty('sb-lab');
      lineChart($('#sb-lab'), { x: ns.map(String), xlabel: 'tamaño del tablero (n × n)', logy: true,
        series: [{ name: 'Fuerza bruta nⁿ tableros', y: brute, c: RED }, { name: 'Backtracking (reinas colocadas)', y: r.map(x => x.nodes), c: NAVY }, { name: 'Soluciones', y: r.map(x => x.sols), c: GOLD, dash: true }] });
      tab('sb-lab-tab', ['n', 'Soluciones', 'Reinas colocadas', 'Tableros nⁿ', 'Fracción explorada'],
        ns.map((n, i) => [n, fmt(r[i].sols), fmt(r[i].nodes), n >= 10 ? brute[i].toExponential(1).replace('.', ',').replace(/e\+(\d+)/, (_, e) => ' × 10' + e.replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) : fmt(brute[i]), (r[i].nodes / brute[i] * 100).toPrecision(2).replace('.', ',') + ' %']));
      btn.disabled = false; btn.textContent = 'Medir';
    }, 30);
  });
}

/* ================= AUTOEVALUACIÓN ================= */
{
  const Q = [
    ['¿Cuál es el costo de Mergesort en el peor caso?', ['O(n²)', 'Θ(n log n)', 'O(n)', 'O(log n)'], 1, 'Siempre hay log₂ n niveles y en cada nivel se mueven los n elementos una vez.'],
    ['Al mezclar [5, 9, 12, 17] con [1, 3, 8, 15], ¿cuántas inversiones suma el primer paso, cuando pasa el 1?', ['1', '2', '4', '8'], 2, 'El 1 se adelanta a los 4 elementos que quedan en la izquierda: 5, 9, 12 y 17.'],
    ['Un coeficiente de Kendall τ = −1 significa que la lista…', ['ya estaba ordenada', 'estaba totalmente al revés', 'estaba al azar', 'tenía repetidos'], 1, 'τ = −1 ocurre con el máximo de inversiones, C(n, 2): todos los pares están al revés.'],
    ['¿Qué decisión voraz toma Huffman en cada paso?', ['Unir los dos símbolos más frecuentes', 'Unir los dos nodos menos frecuentes', 'Dar 8 bits a cada símbolo', 'Ordenar el texto'], 1, 'Unir lo más raro primero lo manda a lo más profundo del árbol, donde los códigos son largos.'],
    ['¿Qué garantiza la regla del prefijo?', ['Que los códigos sean cortos', 'Que se pueda decodificar sin separadores', 'Que el texto se ordene', 'Que la entropía sea 0'], 1, 'Si ningún código es el inicio de otro, al leer bit a bit solo hay una forma de cortar.'],
    ['En «UNIVERSIDAD NACIONAL DE PIURA», Huffman usa 105 bits. ¿Cuántos usa ASCII?', ['116', '145', '232', '29'], 2, '29 caracteres × 8 bits = 232 bits.'],
    ['En Levenshtein, ¿qué representa la casilla D[i][j]?', ['La letra i de A', 'Cuántos cambios convierten los primeros i caracteres de A en los primeros j de B', 'La cantidad de vocales', 'El largo de la palabra'], 1, 'Es el subproblema de la programación dinámica: distancia entre prefijos.'],
    ['¿Por qué ALGORTIMO → ALGORITMO cuesta 2 con Levenshtein y 1 con Damerau?', ['Damerau no cuenta sustituciones', 'Damerau cuenta el intercambio de dos letras vecinas como una operación', 'Levenshtein tiene un error', 'Damerau ignora mayúsculas'], 1, 'El usuario intercambió T e I: Levenshtein lo ve como dos sustituciones.'],
    ['¿Qué hace la heurística MRV en el backtracking?', ['Prueba los valores en orden', 'Elige primero la casilla con menos opciones', 'Elige la casilla con más opciones', 'Resuelve sin retroceder'], 1, 'Fallar primero: la casilla más restringida choca antes y la poda ocurre más arriba del árbol.'],
    ['¿Qué estrategia conviene si los subproblemas se repiten muchas veces?', ['Divide y vencerás', 'Algoritmo voraz', 'Programación dinámica', 'Fuerza bruta'], 2, 'Guardar cada subproblema en una tabla evita recalcularlo: es la esencia de la programación dinámica.'],
  ];
  const box = $('#quiz'); let score = 0, answered = 0;
  function render() {
    score = 0; answered = 0; $('#quiz-score').textContent = '0 / ' + Q.length;
    box.innerHTML = Q.map(([q, ops], i) => `<div class="q" data-q="${i}"><h4>${i + 1}. ${esc(q)}</h4><div class="ops">${ops.map((o, j) => `<button data-o="${j}">${esc(o)}</button>`).join('')}</div></div>`).join('');
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const card = b.closest('.q'); if (card.dataset.done) return;
    const i = +card.dataset.q, j = +b.dataset.o, [, , ok, why] = Q[i];
    card.dataset.done = 1; answered++;
    card.querySelectorAll('button').forEach((x, k) => { x.disabled = true; if (k === ok) x.classList.add('ok'); });
    if (j === ok) score++; else b.classList.add('bad');
    card.insertAdjacentHTML('beforeend', `<p class="why"><b>${j === ok ? 'Correcto.' : 'No exactamente.'}</b> ${esc(why)}</p>`);
    $('#quiz-score').textContent = `${score} / ${Q.length}`;
  });
  $('#quiz-reset').addEventListener('click', render);
  render();
}
}
