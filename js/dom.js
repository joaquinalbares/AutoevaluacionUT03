/* ==========================================================================
   dom — utilidades de interfaz (tomadas del Simulador EEDD)
   ========================================================================== */

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/* h('div.clase', {attr}, ...hijos) — creación rápida de elementos */
export function h(tag, attrs, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const k of kids.flat()) {
    if (k == null || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}

/* ---------- resaltado sencillo de Java ---------- */
const KW = new Set(('abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true false try void while var').split(' '));

export function highlightJava(line) {
  const out = [];
  const re = /(\/\/.*$|\/\*.*?\*\/|\/\*.*$|^\s*\*.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@[A-Za-z]\w*)|(\b\d+(?:\.\d+)?[dDfFlL]?\b)|([A-Za-z_]\w*)/g;
  let last = 0;
  let m;
  while ((m = re.exec(line))) {
    out.push(esc(line.slice(last, m.index)));
    if (m[1]) out.push(`<span class="cm">${esc(m[1])}</span>`);
    else if (m[2]) out.push(`<span class="st">${esc(m[2])}</span>`);
    else if (m[3]) out.push(`<span class="an">${esc(m[3])}</span>`);
    else if (m[4]) out.push(`<span class="nu">${esc(m[4])}</span>`);
    else if (m[5]) out.push(KW.has(m[5]) ? `<span class="kw">${m[5]}</span>` : m[5]);
    last = re.lastIndex;
  }
  out.push(esc(line.slice(last)));
  return out.join('');
}

/* Vista de código de solo lectura. badges: [[nodos], …] por línea (opcional);
   preds: Set de nodos predicado; visited: Set de nodos recorridos (o null). */
export function codeView(code, { badges = null, preds = null, visited = null } = {}) {
  const lines = code.split('\n');
  const box = h('div.code', { role: 'region', 'aria-label': 'Código' });
  lines.forEach((l, i) => {
    const row = h('div.ln' + (badges ? '' : '.nobadge'));
    row.append(h('span.n', { 'aria-hidden': 'true' }, String(i + 1)));
    if (badges) {
      const b = h('span.b');
      for (const k of badges[i] || []) {
        let cls = 'span.badge';
        if (preds && preds.has(k)) cls += '.pred';
        if (visited) cls += visited.has(k) ? '.hit' : '.miss';
        b.append(h(cls, { title: 'Nodo ' + k }, String(k)));
      }
      row.append(b);
    }
    row.append(h('span.t', { html: highlightJava(l) || ' ' }));
    box.append(row);
  });
  return box;
}

