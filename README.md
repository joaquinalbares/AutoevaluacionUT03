# Autoevaluación UT03 · Pruebas de caja blanca

Web para que el alumnado de **Entornos de Desarrollo** (1.º DAW, IES Los Albares) se autoevalúe el examen de caja blanca de la UT03 (modelos B y C). RA3 – CE b).

Cada alumno elige su **NRE** en el menú de la izquierda y recorre los apartados del menú superior:

| Apartado | Qué hay | Cómo se puntúa |
| --- | --- | --- |
| **a) Grafo** | El grafo que dibujó en el examen, transcrito por el profesor | Nota de la corrección del profesor (fija) |
| **b) Complejidad** | N, A, P y V(G) | 0,25 por valor correcto, comparado con el grafo correcto (se acepta N + 1 y A + 1 si las declaraciones van en un nodo aparte) |
| **c) Caminos** | C1…Cn (tantos como V(G)) | 1/V(G) por camino que existe en el grafo correcto, va del nodo 1 al final, se puede recorrer y aporta alguna arista nueva |
| **d) Casos de prueba** | Una fila por camino: parámetros, resultado esperado y justificación | Por caso: ⅓ si la entrada recorre el camino de c), ⅓ si el resultado coincide (la mitad si solo coincide el número) y ⅓ si hay justificación |
| **e) Caminos imposibles** | Camino y justificación | Lo puntúa el alumno (0–0,5) después de ver la solución |
| **f) Calificación** | Botón **PROPONER CALIFICACIÓN** | Muestra el grafo correcto, el detalle de b), c) y d) y la solución de e). Al escribir la nota de e), sale la calificación final junto al intervalo de la corrección del profesor (±0,25) |

Los métodos del examen están reproducidos en JavaScript (`js/modelos.js`) con la numeración de nodos de la solución, para ejecutar cada caso y obtener el camino recorrido y el resultado, igual que Java. Las respuestas se guardan en el navegador (`localStorage`); no se envía nada a ningún servidor.

**Un solo intento.** Al pulsar «PROPONER CALIFICACIÓN» (con confirmación) las respuestas de b) a e) quedan bloqueadas. Al pulsar «CONFIRMAR CALIFICACIÓN» queda fijada también la nota de e). El bloqueo vive en el navegador: si el alumno borra los datos del sitio o abre la página en otro navegador, empieza de cero.

## Ponerlo en marcha

No hay build ni dependencias. Sirve la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8080
# → http://localhost:8080/
```

En **GitHub Pages**: *Settings → Pages → Deploy from branch → main / (root)*. La página lleva `noindex`, pero cualquiera con el enlace ve los NRE y los grafos.

## Mantenimiento

- `tools/grafos-alumnos.json`: transcripción validada de los grafos de cada alumno. Las notas y comentarios del apartado a) y la calificación de la corrección del profesor (`NOTA_PROFESOR`) están en `tools/generar_datos.py`. Después de cambiar cualquiera de los dos, regenera los datos (necesita Graphviz):

  ```bash
  python3 tools/generar_datos.py
  ```

- `node tools/comprobar.mjs`: comprueba que las soluciones de referencia sacan la nota máxima en b), c) y d), que los recorridos usan aristas del grafo y que los errores típicos restan.

## Créditos

Estilos y utilidades de interfaz tomados del *Simulador EEDD* (basado en [SimuladorJava](https://github.com/Mara1978-val/SimuladorJava)). Examen y adaptación: Joaquín Ríos Velasco.
