{
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* ---------------- navegación por pestañas ---------------- */
const VIEWS = ['inicio', 'mergesort', 'huffman', 'levenshtein', 'backtracking', 'recursos'];
function route() {
  const h = (location.hash || '#inicio').slice(1);
  const v = VIEWS.includes(h) ? h : 'inicio';
  VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
  document.querySelectorAll('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === v));
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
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
  return P;
}

/* ================= MERGESORT ================= */
{
  const box = (v, cls = '') => `<div class="bx ${cls}">${esc(v)}</div>`;
  function steps(A) {
    const S = [], arr = A.slice(); let cmp = 0, inv = 0;
    const snap = (o) => S.push(Object.assign({ arr: arr.slice(), cmp, inv, L: [], R: [], O: [], lo: -1, mid: -1, hi: -1 }, o));
    snap({ msg: `Lista original con ${A.length} elementos. Primero la dividimos en mitades.` });
    function rec(lo, hi, depth) {
      if (hi - lo <= 1) return;
      const mid = (lo + hi) >> 1;
      snap({ lo, mid, hi, msg: `Dividir: [${arr.slice(lo, mid).join(', ')}] | [${arr.slice(mid, hi).join(', ')}] (nivel ${depth + 1})`, split: true });
      rec(lo, mid, depth + 1); rec(mid, hi, depth + 1);
      const L = arr.slice(lo, mid), R = arr.slice(mid, hi), O = [];
      let i = 0, j = 0, invHere = 0;
      while (i < L.length && j < R.length) {
        cmp++;
        if (L[i] <= R[j]) {
          snap({ lo, mid, hi, L, R, O: O.slice(), li: i, ri: j, msg: `Compara ${L[i]} con ${R[j]}: pasa ${L[i]} (izquierda). No hay inversión.` });
          O.push(L[i++]);
        } else {
          const k = L.length - i; inv += k; invHere += k;
          snap({ lo, mid, hi, L, R, O: O.slice(), li: i, ri: j, msg: `Compara ${L[i]} con ${R[j]}: pasa ${R[j]} (derecha) y se adelanta a ${k} elemento${k > 1 ? 's' : ''} → +${k} inversion${k > 1 ? 'es' : ''}.` });
          O.push(R[j++]);
        }
      }
      while (i < L.length) O.push(L[i++]);
      while (j < R.length) O.push(R[j++]);
      for (let t = 0; t < O.length; t++) arr[lo + t] = O[t];
      snap({ lo, mid, hi, L, R, O, done: true, msg: `Mezcla lista: [${O.join(', ')}] · ${invHere} inversiones en esta mezcla.` });
    }
    rec(0, arr.length, 0);
    snap({ final: true, msg: `¡Ordenado! ${inv} inversiones contadas con ${cmp} comparaciones.` });
    return S;
  }
  const P = Player('ms', (s, idx, all) => {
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
    const S = [{ forest: forest.slice(), msg: `Paso 1: contamos frecuencias. ${text.length} caracteres y ${forest.length} símbolos distintos.` }];
    while (forest.length > 1) {
      forest.sort((a, b) => a.w - b.w || a.id - b.id);
      const a = forest.shift(), b = forest.shift();
      const n = { w: a.w + b.w, l: a, r: b, id: uid++ };
      forest.push(n); forest.sort((x, y) => x.w - y.w || x.id - y.id);
      S.push({ forest: forest.slice(), hl: n.id, msg: `Unión ${S.length}: ${name(a)} (${a.w}) + ${name(b)} (${b.w}) = ${n.w}. Siempre los dos más pequeños: decisión voraz.` });
    }
    const root = forest[0], codes = {};
    (function walk(t, p) { if (t.s !== undefined) { codes[t.s] = p || '0'; return; } walk(t.l, p + '0'); walk(t.r, p + '1'); })(root, '');
    const bits = [...text].reduce((s, c) => s + codes[c].length, 0);
    S.push({ forest: [root], codes, bits, msg: `Árbol terminado. Bajando desde la raíz (izquierda = 0, derecha = 1) obtenemos los códigos: ${bits} bits en total.` });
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
  const P = Player('hf', (s, i, all) => {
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
    const S = [{ upto: -1, msg: 'Los bordes: convertir algo en la palabra vacía cuesta tantas operaciones como letras tenga.' }];
    const cells = [];
    for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) cells.push([i, j]);
    cells.forEach(([i, j], k) => {
      const c = A[i - 1] === B[j - 1] ? 0 : 1;
      S.push({ upto: k, cur: [i, j], msg: `D[${i}][${j}]: ${A[i - 1]} vs ${B[j - 1]} → ${c ? 'distintas' : 'iguales'}. mín(arriba ${D[i - 1][j]}+1, izquierda ${D[i][j - 1]}+1, diagonal ${D[i - 1][j - 1]}+${c}) = ${D[i][j]}` });
    });
    S.push({ upto: cells.length, path: true, msg: `Distancia = ${D[A.length][B.length]}. En dorado, el camino de vuelta desde la esquina final.` });
    return S;
  }
  const P = Player('lv', s => {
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
      paint(null); return;
    }
    $('#sb-msg').textContent = describe(ev); paint(ev);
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
  $('#sb-preset').addEventListener('change', reset);
  $('#sb-mrv').addEventListener('change', reset);
  $('#sb-reset').addEventListener('click', reset);
  reset();
}
}
