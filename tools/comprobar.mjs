/* Comprueba que las soluciones de referencia obtienen la nota máxima
   y que los errores típicos restan. Uso: node tools/comprobar.mjs */
import { MODELOS, metricas } from '../js/modelos.js';
import { calificarB, calificarC, calificarD } from '../js/calificar.js';

const SOL = {
  B: [
    { c: ['1-3-13', '1-2-3-13', '1-2-4-5-10-12-13', '1-2-4-6-9-10-12-13', '1-2-4-6-7-8-10-12-13', '1-2-4-6-7-9-10-12-13', '1-2-4-6-9-10-11-12-13'],
      d: [['15', '6', 'false', 'Error: datos no válidos'], ['30', '0', 'false', 'Error: datos no válidos'], ['70', '6', 'false', 'Cuota mensual: 20.0 €'],
          ['30', '6', 'false', 'Cuota mensual: 40.0 €'], ['20', '6', 'true', 'Cuota mensual: 25.0 €'], ['30', '6', 'true', 'Cuota mensual: 40.0 €'], ['30', '12', 'false', 'Cuota mensual: 34.0 €']] },
    { c: ['1-2-6-7-9-11', '1-2-3-4-5-2-6-7-9-11', '1-2-3-5-2-6-7-9-11', '1-2-3-4-5-2-6-8-9-11', '1-2-3-4-5-2-6-7-8-9-11', '1-2-3-4-5-2-6-8-9-10-11'],
      d: [['{}', 'false', 'false', '0.0'], ['{10}', 'false', 'false', '10.0'], ['{-2}', 'false', 'false', '0.0'], ['{10}', 'true', 'false', '5.0'], ['{10}', 'false', 'true', '5.0'], ['{3}', 'true', 'false', '0.0']] }
  ],
  C: [
    { c: ['1-2-8-11-12', '1-2-3-4-7-2-8-11-12', '1-2-3-5-7-2-8-11-12', '1-2-3-5-6-12', '1-2-8-9-11-12', '1-2-3-4-7-2-8-9-10-12'],
      d: [['{}', 'false', 'Días activos: 0'], ['{12000}', 'false', 'Días activos: 1'], ['{5000}', 'false', 'Días activos: 0'], ['{-1}', 'false', 'Error: dato no válido'],
          ['{}', 'true', 'Días activos: 0'], ['{12000, 12000, 12000, 12000, 12000}', 'true', 'Reto conseguido']] },
    { c: ['1-3-13', '1-2-3-13', '1-2-4-5-10-12-13', '1-2-4-6-8-10-12-13', '1-2-4-6-7-9-10-12-13', '1-2-4-6-7-8-10-12-13', '1-2-4-6-7-9-10-11-12-13'],
      d: [['30', '0', 'false', 'Error: día no válido'], ['30', '9', 'false', 'Error: día no válido'], ['8', '1', 'false', 'Precio de la entrada: 4.0 €'], ['30', '1', 'true', 'Precio de la entrada: 5.5 €'],
          ['30', '1', 'false', 'Precio de la entrada: 8.0 €'], ['70', '1', 'false', 'Precio de la entrada: 5.5 €'], ['30', '3', 'false', 'Precio de la entrada: 6.0 €']] }
  ]
};
let fallos = 0;
const check = (cond, msg) => { if (!cond) { fallos++; console.log('  ✘ ' + msg); } };
for (const [mod, lista] of Object.entries(SOL)) {
  lista.forEach((s, k) => {
    const ej = MODELOS[mod].ejercicios[k];
    const m = metricas(ej);
    const b = calificarB(ej, { N: String(m.N), A: String(m.A), P: String(m.P), VG: String(m.VG) });
    const c = calificarC(ej, s.c);
    const casos = s.d.map(r => ({ in: r.slice(0, -1), out: r[r.length - 1], just: 'porque sí, justificado' }));
    const d = calificarD(ej, casos, s.c);
    console.log(`${mod}${k + 1} ${ej.metodo}: b=${b.puntos} c=${c.puntos} (${c.cubiertas}/${c.total} aristas) d=${d.puntos}`);
    check(b.puntos === 1, 'b) no es 1');
    check(c.puntos === 1 && c.cubiertas === c.total, 'c) no es 1: ' + JSON.stringify(c.filas.filter(f => f.estado !== 'ok')));
    check(d.puntos === 1, 'd) no es 1: ' + JSON.stringify(d.filas.filter(f => f.estado !== 'ok')));
    // Todos los recorridos usan aristas del grafo
    const aristas = new Set(ej.aristas.map(([a, b]) => a + '-' + b));
    casos.forEach(cs => {
      const r = ej.ejecutar(ej.params.map((p, j) => {
        const t = cs.in[j];
        if (p.type === 'boolean') return t === 'true';
        if (p.type.endsWith('[]')) return t.replace(/[{}]/g, '').split(',').filter(x => x.trim()).map(Number);
        return Number(t);
      }));
      for (let i = 0; i < r.camino.length - 1; i++) check(aristas.has(r.camino[i] + '-' + r.camino[i + 1]), `arista inexistente ${r.camino[i]}-${r.camino[i + 1]}`);
    });
  });
}
// Errores típicos
const C1 = MODELOS.C.ejercicios[0], C2 = MODELOS.C.ejercicios[1], B2 = MODELOS.B.ejercicios[1];
check(calificarC(C1, ['1-2-8-9-10-12']).filas[0].estado === 'mal', 'el camino imposible de C1 debería ser inválido');
check(calificarC(B2, ['1-2-6-7-9-10-11']).filas[0].estado === 'mal', 'el camino imposible de B2 debería ser inválido');
check(calificarC(C1, ['1-2-3-5-6-7-2-8-11-12']).filas[0].estado === 'mal', 'un camino que sigue tras el return debería ser inválido');
check(calificarB(C1, { N: '13', A: '17', P: '5', VG: '6' }).puntos === 1, 'N+1 y A+1 deberían aceptarse');
check(calificarB(C1, { N: '12', A: '16', P: '4', VG: '5' }).puntos === 0.5, '&& en un nodo: P y V(G) mal');
const d1 = calificarD(C2, [{ in: ['30', '3', 'false'], out: '6', just: 'es miércoles' }], ['1-2-4-6-7-9-10-11-12-13']);
check(d1.filas[0].pResultado === 0.5, 'solo el número debería dar la mitad del resultado');
const d2 = calificarD(C1, [{ in: ['{10.000}', 'si'], out: 'Días activos: 1', just: 'un día activo' }], ['1-2-3-4-7-2-8-9-11-12']);
check(d2.filas[0].estado === 'ok' && d2.puntos === 0.17, '«10.000» y «si» deberían leerse como 10000 y true');
const d3 = calificarD(C1, [{ in: ['abc', 'si'], out: 'x', just: '' }], ['']);
check(d3.filas[0].estado === 'mal', 'una entrada no válida debería dar 0');
console.log(fallos ? `\n${fallos} comprobaciones fallidas` : '\nTodo correcto');
process.exit(fallos ? 1 : 0);
