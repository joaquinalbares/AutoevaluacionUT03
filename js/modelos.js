/* ==========================================================================
   modelos — los dos modelos del examen UT03 (B y C), con dos ejercicios cada uno.
   Para cada ejercicio:
     · codigo: el código del examen con la numeración de la solución (// n);
     · aristas: el grafo correcto [desde, hasta, etiqueta];
     · ejecutar(args): ejecuta el método igual que Java y devuelve
       { salida, camino } (camino = nodos recorridos con la numeración de la solución);
     · imposible(camino): true si el camino no se puede recorrer con ningún dato;
     · solucionE: el apartado e) de la solución (se muestra al proponer la calificación).
   ========================================================================== */

/* Double.toString de Java para los valores que salen en estos métodos. */
export function javaDouble(x) {
  return Number.isInteger(x) ? x.toFixed(1) : String(x);
}

const C1 = {
  titulo: 'Resumen de pasos',
  metodo: 'resumenPasos',
  params: [{ name: 'pasos', type: 'int[]' }, { name: 'esReto', type: 'boolean' }],
  retorno: 'String',
  codigo: `public static String resumenPasos(int[] pasos, boolean esReto) {
    int diasActivos = 0;                         // 1
    int i = 0;                                   // 1
    while (i < pasos.length) {                   // 2
        if (pasos[i] >= 10000) {                 // 3
            diasActivos++;                       // 4
        } else if (pasos[i] < 0) {               // 5
            return "Error: dato no válido";      // 6
        }
        i++;                                     // 7
    }
    if (esReto && diasActivos >= 5) {            // 8   9
        return "Reto conseguido";                // 10
    }
    return "Días activos: " + diasActivos;       // 11
}                                                // 12 (fin)`,
  final: 12,
  aristas: [[1, 2], [2, 3, 'V'], [2, 8, 'F'], [3, 4, 'V'], [3, 5, 'F'], [4, 7], [5, 6, 'V'], [5, 7, 'F'],
    [6, 12], [7, 2], [8, 9, 'V'], [8, 11, 'F'], [9, 10, 'V'], [9, 11, 'F'], [10, 12], [11, 12]],
  ejecutar([pasos, esReto]) {
    const c = [1];
    let dias = 0;
    let i = 0;
    while (true) {
      c.push(2);
      if (!(i < pasos.length)) break;
      c.push(3);
      if (pasos[i] >= 10000) { c.push(4); dias++; }
      else {
        c.push(5);
        if (pasos[i] < 0) { c.push(6, 12); return { salida: 'Error: dato no válido', camino: c }; }
      }
      c.push(7);
      i++;
    }
    c.push(8);
    if (esReto) {
      c.push(9);
      if (dias >= 5) { c.push(10, 12); return { salida: 'Reto conseguido', camino: c }; }
    }
    c.push(11, 12);
    return { salida: 'Días activos: ' + dias, camino: c };
  },
  // Llegar a «Reto conseguido» sin ningún día activo (sin pasar por 3 → 4) es imposible.
  imposible(c) {
    if (!c.includes(10)) return false;
    for (let k = 0; k < c.length - 1; k++) if (c[k] === 3 && c[k + 1] === 4) return false;
    return true;
  },
  solucionE: `<p>Camino imposible: <strong>1 – 2 – 8 – 9 – 10 – 12</strong> (no entrar en el bucle y conseguir el reto).</p>
<p>Si no se entra en el bucle, <code>diasActivos</code> vale 0 y <code>diasActivos &gt;= 5</code> es siempre falso. Para recorrer la arista 9 → 10 hay que dar al menos 5 vueltas por la rama 3 → 4.</p>
<p><em>Criterio: 0,2 por identificar el camino y 0,3 por la justificación.</em></p>`
};

const C2 = {
  titulo: 'Entrada de cine',
  metodo: 'calcularEntrada',
  params: [{ name: 'edad', type: 'int' }, { name: 'dia', type: 'int' }, { name: 'tieneCarnet', type: 'boolean' }],
  retorno: 'String',
  codigo: `public static String calcularEntrada(int edad, int dia,
                                     boolean tieneCarnet) {
    double precio;                               // 1
    if (dia < 1 || dia > 7) {                    // 1   2
        return "Error: día no válido";           // 3
    }
    if (edad < 12) {                             // 4
        precio = 4.0;                            // 5
    } else if (tieneCarnet || edad >= 65) {      // 6   7
        precio = 5.5;                            // 8
    } else {
        precio = 8.0;                            // 9
    }
    if (dia == 3) {                              // 10
        precio = precio - 2;                     // 11
    }
    return "Precio de la entrada: " + precio
           + " €";                               // 12
}                                                // 13 (fin)`,
  final: 13,
  aristas: [[1, 3, 'V'], [1, 2, 'F'], [2, 3, 'V'], [2, 4, 'F'], [3, 13], [4, 5, 'V'], [4, 6, 'F'], [5, 10],
    [6, 8, 'V'], [6, 7, 'F'], [7, 8, 'V'], [7, 9, 'F'], [8, 10], [9, 10], [10, 11, 'V'], [10, 12, 'F'], [11, 12], [12, 13]],
  ejecutar([edad, dia, carnet]) {
    const c = [1];
    if (dia < 1) { c.push(3, 13); return { salida: 'Error: día no válido', camino: c }; }
    c.push(2);
    if (dia > 7) { c.push(3, 13); return { salida: 'Error: día no válido', camino: c }; }
    c.push(4);
    let precio;
    if (edad < 12) { c.push(5); precio = 4.0; }
    else {
      c.push(6);
      if (carnet) { c.push(8); precio = 5.5; }
      else {
        c.push(7);
        if (edad >= 65) { c.push(8); precio = 5.5; } else { c.push(9); precio = 8.0; }
      }
    }
    c.push(10);
    if (dia === 3) { c.push(11); precio = precio - 2; }
    c.push(12, 13);
    return { salida: 'Precio de la entrada: ' + javaDouble(precio) + ' €', camino: c };
  },
  imposible: () => false,
  solucionE: `<p><strong>No hay caminos imposibles.</strong> Todas las condiciones dependen solo de los parámetros, que se eligen libremente, y ninguna depende de un valor calculado antes: cualquier combinación de V/F en los nodos 4, 6, 7 y 10 se puede forzar con un día entre 1 y 7.</p>
<p><em>Criterio: 0,2 por responder que no hay y 0,3 por la justificación. Si marcas como imposible un camino que sí es posible, 0 en este apartado.</em></p>`
};

const B1 = {
  titulo: 'Cuota del gimnasio',
  metodo: 'calcularCuota',
  params: [{ name: 'edad', type: 'int' }, { name: 'meses', type: 'int' }, { name: 'esEstudiante', type: 'boolean' }],
  retorno: 'String',
  codigo: `public static String calcularCuota(int edad, int meses, boolean esEstudiante) {
    double cuota;                                   // 1
    if (edad < 16 || meses <= 0) {                  // 1   2
        return "Error: datos no válidos";           // 3
    }
    if (edad >= 65) {                               // 4
        cuota = 20.0;                               // 5
    } else if (esEstudiante && edad < 26) {         // 6   7
        cuota = 25.0;                               // 8
    } else {
        cuota = 40.0;                               // 9
    }
    if (meses >= 12) {                              // 10
        cuota = cuota * 0.85;                       // 11
    }
    return "Cuota mensual: " + cuota + " €";        // 12
}                                                   // 13 (fin)`,
  final: 13,
  aristas: [[1, 3, 'V'], [1, 2, 'F'], [2, 3, 'V'], [2, 4, 'F'], [3, 13], [4, 5, 'V'], [4, 6, 'F'], [5, 10],
    [6, 7, 'V'], [6, 9, 'F'], [7, 8, 'V'], [7, 9, 'F'], [8, 10], [9, 10], [10, 11, 'V'], [10, 12, 'F'], [11, 12], [12, 13]],
  ejecutar([edad, meses, est]) {
    const c = [1];
    if (edad < 16) { c.push(3, 13); return { salida: 'Error: datos no válidos', camino: c }; }
    c.push(2);
    if (meses <= 0) { c.push(3, 13); return { salida: 'Error: datos no válidos', camino: c }; }
    c.push(4);
    let cuota;
    if (edad >= 65) { c.push(5); cuota = 20.0; }
    else {
      c.push(6);
      if (est) {
        c.push(7);
        if (edad < 26) { c.push(8); cuota = 25.0; } else { c.push(9); cuota = 40.0; }
      } else { c.push(9); cuota = 40.0; }
    }
    c.push(10);
    if (meses >= 12) { c.push(11); cuota = cuota * 0.85; }
    c.push(12, 13);
    return { salida: 'Cuota mensual: ' + javaDouble(cuota) + ' €', camino: c };
  },
  imposible: () => false,
  solucionE: `<p><strong>No hay caminos imposibles.</strong> Las condiciones se evalúan sobre los parámetros, que se pueden elegir libremente, y ninguna decisión depende de un valor calculado antes: cualquier combinación de V/F de los nodos 4, 6, 7 y 10 se puede forzar con una edad de 16 o más y meses positivos. Con <code>edad &gt;= 65</code> (nodo 4 V) ya no se evalúan los nodos 6 y 7, pero eso es la estructura del <code>else if</code>, no un camino imposible.</p>
<p><em>Criterio: 0,2 por responder que no hay y 0,3 por la justificación. Si marcas como imposible un camino que sí es posible, 0 en este apartado.</em></p>`
};

const B2 = {
  titulo: 'Total de la cesta',
  metodo: 'calcularTotal',
  params: [{ name: 'precios', type: 'double[]' }, { name: 'tieneCupon', type: 'boolean' }, { name: 'esSocio', type: 'boolean' }],
  retorno: 'double',
  codigo: `public static double calcularTotal(double[] precios, boolean tieneCupon, boolean esSocio) {
    double total = 0.0;                             // 1
    int i = 0;                                      // 1
    while (i < precios.length) {                    // 2
        if (precios[i] > 0) {                       // 3
            total = total + precios[i];             // 4
        }
        i++;                                        // 5
    }
    if (tieneCupon || esSocio) {                    // 6   7
        total = total - 5;                          // 8
    }
    if (total < 0) {                                // 9
        total = 0;                                  // 10
    }
    return total;                                   // 11
}`,
  final: 11,
  aristas: [[1, 2], [2, 3, 'V'], [2, 6, 'F'], [3, 4, 'V'], [3, 5, 'F'], [4, 5], [5, 2], [6, 8, 'V'], [6, 7, 'F'],
    [7, 8, 'V'], [7, 9, 'F'], [8, 9], [9, 10, 'V'], [9, 11, 'F'], [10, 11]],
  ejecutar([precios, cupon, socio]) {
    const c = [1];
    let total = 0.0;
    let i = 0;
    while (true) {
      c.push(2);
      if (!(i < precios.length)) break;
      c.push(3);
      if (precios[i] > 0) { c.push(4); total = total + precios[i]; }
      c.push(5);
      i++;
    }
    c.push(6);
    if (cupon) { c.push(8); total = total - 5; }
    else {
      c.push(7);
      if (socio) { c.push(8); total = total - 5; }
    }
    c.push(9);
    if (total < 0) { c.push(10); total = 0; }
    c.push(11);
    return { salida: javaDouble(total), camino: c, numero: total };
  },
  // Sin cupón ni socio (7 → 9) el total no puede ser negativo: 7 → 9 seguido de 9 → 10 es imposible.
  imposible(c) {
    const s = c.join('-');
    return /(^|-)7-9-10(-|$)/.test(s);
  },
  solucionE: `<p>Camino imposible: <strong>1 – 2 – … – 6 – 7 – 9 – 10 – 11</strong>, es decir, sin cupón ni socio (6 F, 7 F) y con <code>total &lt; 0</code> verdadero.</p>
<p>Es imposible porque <code>total</code> empieza en 0 y en el bucle solo se le suman precios <strong>positivos</strong>; sin el descuento de 5 € nunca puede ser negativo, así que la arista 9 → 10 solo se recorre pasando por el nodo 8.</p>
<p><em>Criterio: 0,2 por identificar el camino y 0,3 por la justificación.</em></p>`
};

export const MODELOS = {
  B: { nombre: 'Modelo B', ejercicios: [B1, B2] },
  C: { nombre: 'Modelo C', ejercicios: [C1, C2] }
};

/* Métricas del grafo correcto. */
export function metricas(ej) {
  const nodos = new Set(ej.aristas.flatMap(([a, b]) => [a, b]));
  const salidas = {};
  ej.aristas.forEach(([a]) => { salidas[a] = (salidas[a] || 0) + 1; });
  const P = Object.values(salidas).filter(n => n >= 2).length;
  const N = nodos.size, A = ej.aristas.length;
  return { N, A, P, VG: A - N + 2 };
}
