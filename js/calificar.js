/* ==========================================================================
   calificar — propuesta de calificación de los apartados b), c) y d)
   Todo se compara con el grafo CORRECTO del modelo y con el código real.
     b) 1 punto: 0,25 por cada valor correcto (N, A, P y V(G)).
        Se acepta N + 1 y A + 1 si se dejan las declaraciones en un nodo aparte
        (V(G) no cambia).
     c) 1 punto: 1/V(G) por cada camino que existe en el grafo, va del nodo 1
        al nodo final, se puede recorrer con algún dato y aporta alguna arista nueva.
     d) 1 punto: 1/V(G) por cada caso, repartido en tres tercios:
        · la entrada recorre las mismas aristas que el camino escrito en c);
        · el resultado esperado coincide con el real (la mitad si solo coincide el número);
        · hay justificación (no se valora su contenido).
   e) lo puntúa el propio alumno.
   ========================================================================== */
import { metricas } from './modelos.js';

const r2 = (x) => Math.round(x * 100) / 100;

/* ---------- b) ---------- */
export function calificarB(ej, resp = {}) {
  const m = metricas(ej);
  const num = (k) => { const v = String(resp[k] ?? '').trim(); return /^-?\d+$/.test(v) ? parseInt(v, 10) : null; };
  const N = num('N'), A = num('A'), P = num('P'), VG = num('VG');
  const separado = N === m.N + 1 && A === m.A + 1;
  const items = [
    { k: 'N', label: 'Nodos (N)', valor: resp.N, correcto: m.N, ok: N === m.N || separado },
    { k: 'A', label: 'Aristas (A)', valor: resp.A, correcto: m.A, ok: A === m.A || separado },
    { k: 'P', label: 'Nodos predicado (P)', valor: resp.P, correcto: m.P, ok: P === m.P },
    { k: 'VG', label: 'V(G)', valor: resp.VG, correcto: m.VG, ok: VG === m.VG }
  ];
  return { puntos: r2(items.filter(i => i.ok).length * 0.25), items, metricas: m, separado };
}

/* ---------- c) ---------- */
export function leerCamino(texto) {
  const t = String(texto ?? '').trim();
  if (!t) return null;
  return (t.match(/\d+/g) || []).map(Number);
}

export function analizarCamino(ej, nodos) {
  if (!nodos || !nodos.length) return { ok: false, motivo: 'vacío' };
  const aristas = new Set(ej.aristas.map(([a, b]) => a + '-' + b));
  if (nodos[0] !== 1) return { ok: false, motivo: 'no empieza en el nodo 1' };
  if (nodos[nodos.length - 1] !== ej.final) return { ok: false, motivo: `no termina en el nodo final (${ej.final})` };
  const usadas = [];
  for (let k = 0; k < nodos.length - 1; k++) {
    const e = nodos[k] + '-' + nodos[k + 1];
    if (!aristas.has(e)) return { ok: false, motivo: `no existe la arista ${nodos[k]} → ${nodos[k + 1]}` };
    usadas.push(e);
  }
  if (ej.imposible(nodos)) return { ok: false, motivo: 'es un camino imposible (no hay datos que lo recorran)', imposible: true };
  return { ok: true, aristas: new Set(usadas) };
}

export function calificarC(ej, caminos = []) {
  const VG = metricas(ej).VG;
  const vistas = new Set();
  let validos = 0;
  const filas = caminos.map((texto) => {
    const nodos = leerCamino(texto);
    const a = analizarCamino(ej, nodos);
    if (!nodos) return { texto, estado: 'vacio', motivo: 'sin rellenar' };
    if (!a.ok) return { texto, estado: 'mal', motivo: a.motivo };
    const nuevas = [...a.aristas].filter(e => !vistas.has(e));
    if (!nuevas.length) return { texto, estado: 'mal', motivo: 'no aporta ninguna arista nueva (no es independiente)' };
    nuevas.forEach(e => vistas.add(e));
    validos++;
    return { texto, estado: 'ok', motivo: 'aristas nuevas: ' + nuevas.map(e => e.replace('-', '→')).join(', ') };
  });
  const cubiertas = vistas.size;
  return { puntos: r2(Math.min(validos, VG) / VG), filas, validos, VG, cubiertas, total: ej.aristas.length };
}

/* ---------- d) entradas ---------- */
function leerBool(t) {
  const v = t.trim().toLowerCase().replace(/[.«»"']/g, '');
  if (['true', 'verdadero', 'v', 'si', 'sí', 'cierto'].includes(v)) return true;
  if (['false', 'falso', 'f', 'no'].includes(v)) return false;
  throw new Error(`«${t}» no es un boolean (escribe true o false)`);
}
function leerInt(t) {
  let v = t.trim();
  if (/^-?\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); // 10.000 → 10000
  if (!/^-?\d+$/.test(v)) throw new Error(`«${t}» no es un número entero`);
  return parseInt(v, 10);
}
function leerDouble(t) {
  const v = t.trim();
  if (!/^-?\d+(\.\d+)?$/.test(v)) throw new Error(`«${t}» no es un número (usa el punto para los decimales)`);
  return parseFloat(v);
}
function leerArray(t, elem) {
  let v = t.trim();
  if (/^(vac[ií]o|\{\s*\}|\[\s*\])$/i.test(v)) return [];
  v = v.replace(/^[{[]/, '').replace(/[}\]]$/, '').trim();
  if (!v) return [];
  return v.split(/[,;]/).map(x => elem(x));
}
export function leerEntrada(param, texto) {
  const t = String(texto ?? '');
  if (!t.trim()) throw new Error(`falta ${param.name}`);
  switch (param.type) {
    case 'int': return leerInt(t);
    case 'boolean': return leerBool(t);
    case 'int[]': return leerArray(t, leerInt);
    case 'double[]': return leerArray(t, leerDouble);
    default: throw new Error('tipo no soportado');
  }
}

/* ---------- d) resultado ---------- */
function normalizar(s) {
  return String(s ?? '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[«»"“”'€]/g, ' ')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\s+/g, ' ').trim();
}
const numeros = (s) => (normalizar(s).match(/-?\d+(\.\d+)?/g) || []).map(Number);

/* 1 = exacto; 0,5 = solo coincide el número; 0 = no coincide. */
export function compararResultado(ej, esperado, real) {
  if (!String(esperado ?? '').trim()) return 0;
  if (ej.retorno === 'double') {
    const n = numeros(esperado);
    return n.length === 1 && Math.abs(n[0] - real.numero) < 1e-9 ? 1 : 0;
  }
  if (normalizar(esperado) === normalizar(real.salida)) return 1;
  const nr = numeros(real.salida), ne = numeros(esperado);
  if (nr.length && ne.length === nr.length && ne.every((x, i) => Math.abs(x - nr[i]) < 1e-9)) return 0.5;
  return 0;
}

export function calificarD(ej, casos = [], caminos = []) {
  const VG = metricas(ej).VG;
  const porCaso = 1 / VG;
  const recorridos = new Set();
  let total = 0;
  const filas = casos.slice(0, VG).map((caso, i) => {
    const vacio = !caso || (caso.in || []).every(x => !String(x ?? '').trim()) && !String(caso.out ?? '').trim();
    if (vacio) return { estado: 'vacio', puntos: 0, motivo: 'sin rellenar' };
    let args;
    try { args = ej.params.map((p, k) => leerEntrada(p, caso.in[k])); }
    catch (e) { return { estado: 'mal', puntos: 0, motivo: 'entrada no válida: ' + e.message }; }
    const real = ej.ejecutar(args);
    const aristasReales = new Set();
    for (let k = 0; k < real.camino.length - 1; k++) aristasReales.add(real.camino[k] + '-' + real.camino[k + 1]);
    // 1/3: la entrada recorre el camino escrito en c) (mismas aristas) y no repite el recorrido de otro caso
    const escrito = analizarCamino(ej, leerCamino(caminos[i]));
    const firma = [...aristasReales].sort().join(',');
    const mismoCamino = escrito.ok && escrito.aristas.size === aristasReales.size && [...escrito.aristas].every(e => aristasReales.has(e));
    const repetido = recorridos.has(firma);
    recorridos.add(firma);
    const pCamino = mismoCamino && !repetido ? 1 : 0;
    // 1/3: resultado esperado
    const pResultado = compararResultado(ej, caso.out, real);
    // 1/3: justificación
    const pJust = String(caso.just ?? '').trim() ? 1 : 0;
    const puntos = porCaso * (pCamino + pResultado + pJust) / 3;
    total += puntos;
    const avisos = [];
    if (!escrito.ok) avisos.push(`el camino C${i + 1} de c) no es válido`);
    else if (!mismoCamino) avisos.push(`la entrada no recorre el camino C${i + 1}`);
    else if (repetido) avisos.push('recorre el mismo camino que otro caso');
    if (pResultado === 0.5) avisos.push('solo coincide el número, no el resultado completo');
    else if (pResultado === 0) avisos.push('el resultado esperado no coincide');
    if (!pJust) avisos.push('falta la justificación');
    return {
      estado: pCamino && pResultado === 1 && pJust ? 'ok' : 'parcial',
      puntos, pCamino, pResultado, pJust,
      real: real.salida, recorrido: real.camino.join(' – '),
      motivo: avisos.join('; ')
    };
  });
  return { puntos: r2(total), filas, VG };
}
