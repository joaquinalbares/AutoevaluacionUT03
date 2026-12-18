/* ==========================================================================
   Autoevaluación del examen UT03 · Pruebas de caja blanca
   Navegación: #/NRE/apartado  (apartado: a, b, c, d, e, f)
   Las respuestas se guardan en este navegador (localStorage).
   Al pulsar «PROPONER CALIFICACIÓN» las respuestas de b) a e) quedan bloqueadas;
   al pulsar «CONFIRMAR CALIFICACIÓN» queda bloqueada también la nota de e).
   ========================================================================== */
import { h, codeView } from './dom.js';
import { MODELOS, metricas } from './modelos.js';
import { ALUMNOS, GRAFOS_CORRECTOS } from '../data/alumnos.js';
import { calificarB, calificarC, calificarD } from './calificar.js';

const APARTADOS = [
  { id: 'a', tab: 'a) Grafo', titulo: 'a) Grafo de flujo', max: 1.5 },
  { id: 'b', tab: 'b) Complejidad', titulo: 'b) Complejidad ciclomática', max: 1 },
  { id: 'c', tab: 'c) Caminos', titulo: 'c) Caminos independientes', max: 1 },
  { id: 'd', tab: 'd) Casos de prueba', titulo: 'd) Casos de prueba', max: 1 },
  { id: 'e', tab: 'e) Caminos imposibles', titulo: 'e) Caminos imposibles', max: 0.5 },
  { id: 'f', tab: 'f) Calificación', titulo: 'f) Proponer calificación' }
];
const NRES = Object.keys(ALUMNOS).sort((a, b) => Number(a) - Number(b));

/* ---------- almacenamiento ---------- */
const KEY = 'autoeval.ut03.v1';
let datos;
try { datos = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { datos = {}; }
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(datos)); } catch (e) { /* sin almacenamiento */ } }
function trabajo(nre) {
  if (!datos[nre]) datos[nre] = { propuesto: false, ej: [{}, {}] };
  const w = datos[nre];
  ALUMNOS[nre].ejercicios.forEach((_, k) => {
    const ej = MODELOS[ALUMNOS[nre].modelo].ejercicios[k];
    const VG = metricas(ej).VG;
    const x = w.ej[k] || (w.ej[k] = {});
    x.b ||= { N: '', A: '', P: '', VG: '' };
    x.c ||= Array.from({ length: VG }, () => '');
    x.d ||= Array.from({ length: VG }, () => ({ in: ej.params.map(() => ''), out: '', just: '' }));
    x.e ||= { camino: '', just: '' };
    if (x.eNota == null) x.eNota = '';
  });
  return w;
}

/* ---------- utilidades ---------- */
const fmt = (x) => (Math.round(x * 100) / 100).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sinNumeros = (code) => code.split('\n').map(l => l.replace(/\s*\/\/\s*\d.*$/, '')).join('\n');
function codigo(ej, numerado = true) {
  return codeView(numerado ? ej.codigo : sinNumeros(ej.codigo));
}
function svgEl(markup) { return h('div.graph-box', { html: markup }); }
const fmtCorto = (x) => (Math.round(x * 100) / 100).toLocaleString('es-ES', { maximumFractionDigits: 2 });
let soloLectura = false; // true cuando el alumno ya ha propuesto la calificación
function input(valor, attrs, onInput, bloquear = soloLectura) {
  const el = h('input', { type: 'text', ...attrs });
  el.value = valor ?? '';
  el.disabled = bloquear;
  el.addEventListener('input', (e) => { onInput(e.target.value); guardar(); });
  return el;
}
function avisoBloqueo() {
  return soloLectura
    ? h('div.banner.locked', { role: 'status' }, '🔒 Ya has propuesto tu calificación: tus respuestas están bloqueadas y no se pueden cambiar.')
    : null;
}

/* ---------- cabecera y menú ---------- */
const tabs = document.getElementById('tabs');
const sidebar = document.getElementById('sidebar');
const main = document.getElementById('main');
const info = document.getElementById('progress');

function drawTabs(nre, ap) {
  tabs.replaceChildren(...APARTADOS.map(a => h('button', {
    type: 'button', role: 'tab', 'aria-selected': String(a.id === ap), disabled: !nre,
    onclick: () => go(nre, a.id)
  }, a.tab)));
}
function drawSidebar(nre, ap) {
  sidebar.replaceChildren(
    h('h2', null, 'Elige tu NRE'),
    h('p.mode-help', null, 'Abre solo tu examen. Tus respuestas se guardan en este navegador.'),
    h('ul.exlist', null, NRES.map(n => h('li', null, h('button', {
      type: 'button', 'aria-current': String(n === nre), onclick: () => go(n, ap || 'a')
    }, h('span.mark', null, datos[n]?.propuesto ? '✔' : ''), n, h('small.modelo', null, ' · modelo ' + ALUMNOS[n].modelo))))),
    h('p.foot', null, h('button.btn.link', { type: 'button', onclick: () => go(null) }, 'Instrucciones')));
}

/* ---------- inicio ---------- */
function drawHome() {
  main.replaceChildren(h('div.home', null,
    h('h1', null, 'Autoevaluación del examen de caja blanca'),
    h('p.lead', null, 'Vuelve a hacer tu examen de la UT03 y comprueba cuánto sabes ahora. Elige tu NRE en el menú de la izquierda.'),
    h('ol.pasos', null,
      h('li', null, h('strong', null, 'a) Grafo: '), 'es el grafo que dibujaste en el examen, transcrito por el profesor. Su nota es la de la corrección.'),
      h('li', null, h('strong', null, 'b), c) y d): '), 'vuelve a calcular la complejidad ciclomática, los caminos independientes y los casos de prueba. Usa la numeración de nodos que aparece en el código.'),
      h('li', null, h('strong', null, 'e) Caminos imposibles: '), 'escribe el camino y la justificación. Este apartado lo puntúas tú.'),
      h('li', null, h('strong', null, 'f) Calificación: '), 'pulsa «PROPONER CALIFICACIÓN». Verás el grafo correcto, qué has hecho bien y la nota de b), c) y d). Después pon tu nota del apartado e) y obtendrás la calificación final.')),
    h('p.banner.locked', null, '🔒 Solo tienes un intento: al pulsar «PROPONER CALIFICACIÓN» tus respuestas quedan bloqueadas. Al pulsar «CONFIRMAR CALIFICACIÓN» queda bloqueada también tu nota del apartado e).'),
    h('p.foot', null, 'Entornos de Desarrollo · 1.º DAW · IES Los Albares. RA3 – CE b). Las respuestas se guardan solo en este navegador.')));
}

/* ---------- apartados ---------- */
function seccion(nre, k, ...contenido) {
  const ej = MODELOS[ALUMNOS[nre].modelo].ejercicios[k];
  return h('section.block', null, h('h2', null, `Ejercicio ${k + 1}. ${ej.titulo}`, h('small', null, h('code', null, ej.metodo))), ...contenido);
}
const ejercicios = (nre) => MODELOS[ALUMNOS[nre].modelo].ejercicios;

function drawA(nre) {
  const al = ALUMNOS[nre];
  return [
    h('p.hint', null, 'Este es el grafo que dibujaste en el examen, con tu numeración. Compáralo con el código y piensa qué cambiarías. El grafo correcto lo verás en el apartado f).'),
    ...ejercicios(nre).map((ej, k) => seccion(nre, k,
      h('div.duo', null, h('div', null, h('p.label', null, 'Código del examen'), codigo(ej, false)),
        h('div', null, h('p.label', null, 'Tu grafo'), svgEl(al.ejercicios[k].svg)))))
  ];
}

function drawB(nre) {
  const w = trabajo(nre);
  return [
    h('p.hint', null, 'Calcula los valores del grafo correcto. Recuerda: cada condición simple es un nodo predicado y todas las salidas llegan a un único nodo final.'),
    ...ejercicios(nre).map((ej, k) => {
      const r = w.ej[k].b;
      const campos = [['N', 'Nodos (N)'], ['A', 'Aristas (A)'], ['P', 'Nodos predicado (P)'], ['VG', 'V(G)']];
      return seccion(nre, k, h('div.duo', null, codigo(ej),
        h('div', null, h('div.metrics', null, campos.map(([c, l]) => h('label', null, l,
          input(r[c], { inputmode: 'numeric', 'aria-label': `${l} del ejercicio ${k + 1}` }, v => { r[c] = v; })))),
          h('p.hint', null, 'V(G) = A − N + 2 = P + 1 = número de regiones.'))));
    })
  ];
}

function drawC(nre) {
  const w = trabajo(nre);
  return [
    h('p.hint', null, 'Escribe cada camino con los números de nodo del código, separados por guiones (por ejemplo, 1 – 2 – 8 – 11 – 12).'),
    ...ejercicios(nre).map((ej, k) => {
      const caminos = w.ej[k].c;
      return seccion(nre, k, h('div.duo', null, codigo(ej),
        h('table.cases', null, h('thead', null, h('tr', null, h('th', null, 'Camino'), h('th', null, 'Nodos'))),
          h('tbody', null, caminos.map((t, i) => h('tr', null, h('td.id', null, 'C' + (i + 1)),
            h('td', null, input(t, { placeholder: '1 – 2 – …', 'aria-label': `Camino C${i + 1} del ejercicio ${k + 1}` }, v => { caminos[i] = v; }))))))));
    })
  ];
}

function drawD(nre) {
  const w = trabajo(nre);
  return [
    h('p.hint', null, 'Un caso por camino: la fila C1 debe recorrer el camino C1 del apartado c), y así sucesivamente. Escribe el resultado exacto que devuelve el método. Arrays: {12000, 5000} o {} si está vacío. Booleanos: true o false.'),
    ...ejercicios(nre).map((ej, k) => {
      const casos = w.ej[k].d;
      const caminos = w.ej[k].c;
      return seccion(nre, k,
        h('details.ref', { open: true }, h('summary', null, 'Código'), codigo(ej)),
        h('div.cases-wrap', null, h('table.cases', null,
          h('thead', null, h('tr', null, h('th', null, 'Camino'), ...ej.params.map(p => h('th', null, h('code', null, p.name), ' ', h('small', null, p.type))),
            h('th', null, 'Resultado esperado'), h('th', null, 'Justificación'))),
          h('tbody', null, casos.map((caso, i) => h('tr', null,
            h('td.id', { title: caminos[i] || 'camino sin escribir' }, 'C' + (i + 1)),
            ...ej.params.map((p, j) => h('td', null, input(caso.in[j], { placeholder: p.type, 'aria-label': `${p.name} del caso C${i + 1}` }, v => { caso.in[j] = v; }))),
            h('td', null, input(caso.out, { placeholder: ej.retorno, 'aria-label': `Resultado esperado del caso C${i + 1}` }, v => { caso.out = v; })),
            h('td', null, input(caso.just, { class: 'desc', placeholder: 'Por qué esta entrada recorre el camino', 'aria-label': `Justificación del caso C${i + 1}` }, v => { caso.just = v; }))))))));
    })
  ];
}

function drawE(nre) {
  const w = trabajo(nre);
  return [
    h('p.hint', null, 'Si hay algún camino imposible, escríbelo como en el apartado c) y justifica por qué no se puede recorrer con ningún dato. Si no hay ninguno, deja el camino en blanco y justifícalo. Este apartado lo puntuarás tú en f).'),
    ...ejercicios(nre).map((ej, k) => {
      const e = w.ej[k].e;
      const ta = h('textarea.just', { rows: 4, 'aria-label': `Justificación del camino imposible del ejercicio ${k + 1}` });
      ta.value = e.just;
      ta.disabled = soloLectura;
      ta.addEventListener('input', () => { e.just = ta.value; guardar(); });
      return seccion(nre, k, h('div.duo', null, codigo(ej),
        h('div.form', null,
          h('label', null, 'Camino imposible', input(e.camino, { placeholder: '1 – 2 – … (vacío si no hay)', 'aria-label': `Camino imposible del ejercicio ${k + 1}` }, v => { e.camino = v; })),
          h('label', null, 'Justificación', ta))));
    })
  ];
}

/* ---------- f) calificación ---------- */
function leerNotaE(t) {
  const v = String(t ?? '').trim().replace(',', '.');
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 0.5 ? n : NaN;
}

function drawF(nre) {
  const w = trabajo(nre);
  const al = ALUMNOS[nre];
  const box = h('div');
  const boton = h('button.btn.primary.big', { type: 'button', onclick: () => {
    if (!confirm('Después de proponer la calificación no podrás cambiar tus respuestas de b), c), d) ni e). ¿Quieres continuar?')) return;
    w.propuesto = true; guardar(); soloLectura = true; drawSidebar(nre, 'f'); pintar();
  } }, 'PROPONER CALIFICACIÓN');

  function pintar() {
    if (!w.propuesto) {
      box.replaceChildren(h('p.hint', null, 'Cuando hayas terminado los apartados b), c), d) y e), pulsa el botón. Se calculará la nota de b), c) y d) comparando tus respuestas con el grafo correcto y con el código.'),
        h('p.banner.locked', null, '🔒 Solo hay un intento: después de pulsarlo, tus respuestas quedarán bloqueadas.'), boton);
      return;
    }
    const resumen = h('div.final');
    const notasE = [];
    const res = ejercicios(nre).map((ej, k) => {
      const x = w.ej[k];
      return { ej, k, a: al.ejercicios[k].notaA, b: calificarB(ej, x.b), c: calificarC(ej, x.c), d: calificarD(ej, x.d, x.c) };
    });

    const np = al.notaProfesor;
    const intervalo = h('p.intervalo', null, 'Según la corrección del profesor, tu calificación estaría entre ',
      h('strong', null, fmtCorto(Math.max(0, np - 0.25))), ' y ', h('strong', null, fmtCorto(Math.min(10, np + 0.25))), '.');
    const confirmar = h('button.btn.primary', { type: 'button', onclick: () => {
      if (!confirm('Tu nota del apartado e) quedará fijada y ya no podrás cambiarla. ¿Confirmas tu calificación?')) return;
      w.confirmado = true; guardar(); pintar();
    } }, 'CONFIRMAR CALIFICACIÓN');

    function actualizarFinal() {
      let total = 0, pendiente = false, error = false;
      res.forEach((r, k) => {
        const e = leerNotaE(w.ej[k].eNota);
        if (e === null) pendiente = true;
        else if (Number.isNaN(e)) error = true;
        const sub = r.a + r.b.puntos + r.c.puntos + r.d.puntos + (e > 0 ? e : 0);
        total += sub;
        notasE[k].sub.textContent = fmt(sub) + ' / 5';
        notasE[k].inp.className = Number.isNaN(e) ? 'bad' : '';
      });
      const lista = !error && !pendiente;
      confirmar.disabled = !lista;
      resumen.replaceChildren(
        h('div.final-nota', null,
          h('span', null, 'Calificación final'),
          h('b', null, lista ? fmt(total) : '—'),
          h('small', null, error ? 'La nota de e) debe estar entre 0 y 0,5.' : pendiente ? 'Pon tu nota del apartado e) en los dos ejercicios.' : 'sobre 10')),
        intervalo,
        w.confirmado ? h('p.confirmada', null, '🔒 Calificación confirmada.') : confirmar);
    }

    const bloques = res.map((r) => {
      const { ej, k } = r;
      const x = w.ej[k];
      const inpE = input(x.eNota, { inputmode: 'decimal', placeholder: '0 – 0,5', 'aria-label': `Tu nota del apartado e) del ejercicio ${k + 1}` }, v => { x.eNota = v; actualizarFinal(); }, !!w.confirmado);
      const sub = h('b');
      notasE[k] = { inp: inpE, sub };
      const fila = (ap, puntos) => h('tr', null, h('td', null, ap.titulo), h('td.num', null, puntos == null ? '' : fmt(puntos)), h('td.num', null, fmt(ap.max)));
      return seccion(nre, k,
        h('table.notas', null,
          h('thead', null, h('tr', null, h('th', null, 'Apartado'), h('th.num', null, 'Nota'), h('th.num', null, 'Máximo'))),
          h('tbody', null,
            fila(APARTADOS[0], r.a), fila(APARTADOS[1], r.b.puntos), fila(APARTADOS[2], r.c.puntos), fila(APARTADOS[3], r.d.puntos),
            h('tr.e', null, h('td', null, 'e) Caminos imposibles · ', h('strong', null, 'tu nota')), h('td.num', null, inpE), h('td.num', null, fmt(0.5))),
            h('tr.sub', null, h('td', null, 'Ejercicio ' + (k + 1)), h('td.num', null, sub), h('td')))),
        h('div.duo', null,
          h('div', null, h('p.label', null, 'Grafo correcto'), svgEl(GRAFOS_CORRECTOS[ALUMNOS[nre].modelo + (k + 1)]),
            h('div.legend', null, h('span.lp', null, 'nodo predicado'))),
          h('div', null, h('p.label', null, 'Tu grafo del examen'), svgEl(ALUMNOS[nre].ejercicios[k].svg))),
        h('details.ref', { open: true }, h('summary', null, `a) Grafo · ${fmt(r.a)} (nota de la corrección)`), h('p', null, ALUMNOS[nre].ejercicios[k].comentarioA)),
        h('details.ref', { open: true }, h('summary', null, `b) Complejidad ciclomática · ${fmt(r.b.puntos)}`),
          h('ul.tree', null, r.b.items.map(i => h('li.' + (i.ok ? 'pass' : 'fail'), null, `${i.label}: ${String(i.valor ?? '').trim() || '—'}`, i.ok ? '' : ` (correcto: ${i.correcto})`))),
          r.b.separado ? h('p.hint', null, 'Has dejado las declaraciones en un nodo aparte: N y A suben en 1, pero V(G) no cambia. Se da por bueno.') : null),
        h('details.ref', { open: true }, h('summary', null, `c) Caminos independientes · ${fmt(r.c.puntos)} (${r.c.validos} de ${r.c.VG} válidos, ${r.c.cubiertas} de ${r.c.total} aristas)`),
          h('ul.tree', null, r.c.filas.map((f, i) => h('li.' + (f.estado === 'ok' ? 'pass' : 'fail'), null, h('strong', null, `C${i + 1} `), f.texto || '', h('span.msg', null, f.motivo))))),
        h('details.ref', { open: true }, h('summary', null, `d) Casos de prueba · ${fmt(r.d.puntos)}`),
          h('ul.tree', null, r.d.filas.map((f, i) => h('li.' + (f.estado === 'ok' ? 'pass' : 'fail'), null,
            h('strong', null, `C${i + 1} `), fmt(f.puntos), ' puntos',
            f.real != null ? h('span.msg.info', null, `Devuelve: ${f.real}\nRecorre: ${f.recorrido}`) : null,
            f.motivo ? h('span.msg', null, f.motivo) : null)))),
        h('details.ref', { open: true }, h('summary', null, 'e) Caminos imposibles · puntúate tú'),
          h('div.cols', null,
            h('div', null, h('p.label', null, 'Tu respuesta'), h('p', null, h('strong', null, 'Camino: '), x.e.camino || '—'), h('p.pre', null, x.e.just || '—')),
            h('div', null, h('p.label', null, 'Solución'), h('div', { html: ej.solucionE }))),
          h('p.hint', null, 'Compara tu respuesta con la solución y escribe tu nota (de 0 a 0,5) en la tabla de arriba.')));
    });

    box.replaceChildren(
      h('p.hint', null, w.confirmado ? 'Esta es tu calificación confirmada.' : 'Esta es la calificación propuesta. Tus respuestas ya están bloqueadas: solo falta que pongas tu nota del apartado e) y confirmes.'),
      ...bloques, resumen,
      h('div.actions', null, h('button.btn', { type: 'button', onclick: () => print() }, 'Imprimir o guardar en PDF')));
    actualizarFinal();
  }
  pintar();
  return [box];
}

/* ---------- navegación ---------- */
function go(nre, ap) {
  const hash = nre ? `#/${nre}/${ap || 'a'}` : '#/';
  if (location.hash !== hash) location.hash = hash; else route();
}
function route() {
  const [, nreRaw, apRaw] = location.hash.replace(/^#/, '').split('/');
  const nre = ALUMNOS[nreRaw] ? nreRaw : null;
  const ap = APARTADOS.find(a => a.id === apRaw) ? apRaw : 'a';
  drawTabs(nre, nre ? ap : null);
  drawSidebar(nre, ap);
  if (!nre) { info.textContent = ''; drawHome(); document.title = 'Autoevaluación UT03'; return; }
  trabajo(nre); guardar();
  soloLectura = !!datos[nre].propuesto;
  const apt = APARTADOS.find(a => a.id === ap);
  info.replaceChildren('NRE ', h('strong', null, nre), ` · ${MODELOS[ALUMNOS[nre].modelo].nombre}`);
  const vistas = { a: drawA, b: drawB, c: drawC, d: drawD, e: drawE, f: drawF };
  main.replaceChildren(...[h('h1', null, apt.titulo), h('p.sub', null, `Examen UT03 · Pruebas de caja blanca · NRE ${nre}`),
    'bcde'.includes(ap) ? avisoBloqueo() : null, ...vistas[ap](nre)].filter(Boolean));
  document.title = `${apt.tab} · ${nre} · Autoevaluación UT03`;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
