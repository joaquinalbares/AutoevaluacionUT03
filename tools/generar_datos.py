# Genera data/alumnos.js a partir de tools/grafos-alumnos.json (necesita Graphviz: dot).
# Uso, desde la raíz del repositorio: python3 tools/generar_datos.py
import json, subprocess, re
d = json.load(open('tools/grafos-alumnos.json'))
A_NOTA = {
 "4360021": [(1.0,"Descompones bien || y &&, pero el return del error (4) sigue al nodo 5 en vez de ir al nodo final."),(1.5,"Grafo correcto.")],
 "14685796": [(1.5,"Grafo correcto."),(1.5,"Grafo correcto.")],
 "14688206": [(0.25,"No hay vuelta al while y el && está en un solo nodo."),(0.25,"Las condiciones con || están en un solo nodo, el else aparece como predicado y los precios saltan al return sin pasar por dia == 3.")],
 "14690527": [(1.0,"El return del error (6) vuelve a i++ y «Reto conseguido» entra en el otro return: falta un nodo final único."),(0.9,"Cortocircuitos bien, pero el return del error (4) sigue al nodo 5.")],
 "1911644": [(1.2,"Bucle y && bien, pero los return 7 y 11 quedan sueltos: falta el nodo final."),(1.25,"Correcto salvo que el return del error (4) no llega a un nodo final.")],
 "2038497": [(0.8,"El && está bien, pero el bucle no se cierra correctamente (i++ no vuelve al while) y el return del error vuelve al bucle."),(0.9,"Los || están bien, pero sobra la arista 13 → 2 y el return del error (4) no llega al final.")],
 "2878117": [(0.3,"No hay vuelta al while y las ramas del && no siguen el cortocircuito."),(0.65,"El primer || está bien; a edad >= 65 le falta una rama y el precio 5,5 salta al return sin pasar por dia == 3.")],
 "4071223": [(0.9,"Bucle y return bien, pero esReto && diasActivos >= 5 está en un solo nodo."),(1.0,"A edad >= 65 le falta la rama V hacia 5,5 € y la unión de los precios no pasa por dia == 3.")],
 "4165713": [(0.3,"Los if del bucle y el && aparecen como nodos en línea, sin bifurcaciones."),(0.4,"El return del error sigue al nodo 5 y los segundos operandos de los || no se bifurcan.")],
 "4337026": [(0.8,"Separas el &&, pero el bucle está hecho como un do-while, el return del error vuelve a i++ y las salidas del && están cruzadas."),(1.0,"El primer || está invertido (con dia < 1 verdadero sigue al cálculo) y el return del error queda suelto.")],
 "4338901": [(0.15,"Grafo incompleto: sin bucle ni &&."),(0.1,"Grafo de 8 nodos sin las condiciones.")],
 "4338908": [(1.25,"Bucle y && correctos, pero hay tres nodos FIN en lugar de un único nodo final."),(1.2,"Cortocircuitos bien, pero el return del error (4) sigue al nodo 5 y no hay un único nodo final.")],
 "4338910": [(1.5,"Grafo correcto (versión del folio)."),(1.5,"Grafo correcto.")],
 "4344323": [(1.1,"El && y el nodo final están bien, pero no hay vuelta al while y al nodo 6 le falta la rama F."),(1.25,"Correcto salvo que el return del error (3) no llega al nodo final.")],
}
# Calificación de la corrección del profesor (propuesta-calificacion-ut03.md).
# La web muestra un intervalo de ±0,25 alrededor de este valor.
NOTA_PROFESOR = {
 "4338910": 8.1, "14685796": 7.8, "4360021": 7.2, "4338908": 6.0, "4337026": 5.2,
 "4344323": 5.0, "1911644": 4.8, "4071223": 4.5, "14690527": 4.2, "2038497": 2.9,
 "2878117": 2.4, "4165713": 2.1, "14688206": 1.8, "4338901": 1.6,
}
CORRECTOS = {
 "B1": [[1,3,'V'],[1,2,'F'],[2,3,'V'],[2,4,'F'],[3,13],[4,5,'V'],[4,6,'F'],[5,10],[6,7,'V'],[6,9,'F'],[7,8,'V'],[7,9,'F'],[8,10],[9,10],[10,11,'V'],[10,12,'F'],[11,12],[12,13]],
 "B2": [[1,2],[2,3,'V'],[2,6,'F'],[3,4,'V'],[3,5,'F'],[4,5],[5,2],[6,8,'V'],[6,7,'F'],[7,8,'V'],[7,9,'F'],[8,9],[9,10,'V'],[9,11,'F'],[10,11]],
 "C1": [[1,2],[2,3,'V'],[2,8,'F'],[3,4,'V'],[3,5,'F'],[4,7],[5,6,'V'],[5,7,'F'],[6,12],[7,2],[8,9,'V'],[8,11,'F'],[9,10,'V'],[9,11,'F'],[10,12],[11,12]],
 "C2": [[1,3,'V'],[1,2,'F'],[2,3,'V'],[2,4,'F'],[3,13],[4,5,'V'],[4,6,'F'],[5,10],[6,8,'V'],[6,7,'F'],[7,8,'V'],[7,9,'F'],[8,10],[9,10],[10,11,'V'],[10,12,'F'],[11,12],[12,13]],
}
def svg(edges, preds=False):
    out = {}
    for e in edges: out[str(e[0])] = out.get(str(e[0]), 0) + 1
    nodes = []
    for e in edges:
        for n in (str(e[0]), str(e[1])):
            if n not in nodes: nodes.append(n)
    L = ['digraph G { bgcolor="transparent"; nodesep=0.35; ranksep=0.42;',
         'node[shape=circle,fixedsize=true,width=0.46,fontname="Helvetica-Bold",fontsize=13,style=filled,fillcolor="#ffffff",color="#1d2b34",penwidth=1.6];',
         'edge[color="#7d8f89",penwidth=1.5,arrowsize=0.7,fontname="Helvetica",fontsize=11,fontcolor="#4b5d68"];']
    for n in nodes:
        if preds and out.get(n, 0) >= 2: L.append(f'"{n}"[fillcolor="#fbefcf",color="#d99a00"];')
        else: L.append(f'"{n}";')
    for e in edges:
        lab = f'label=" {e[2]} "' if len(e) > 2 and e[2] else ''
        L.append(f'"{e[0]}"->"{e[1]}"[{lab}];')
    L.append('}')
    s = subprocess.run(['dot', '-Tsvg'], input='\n'.join(L), capture_output=True, text=True, check=True).stdout
    s = s[s.index('<svg'):]
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'<title>.*?</title>', '', s)
    s = re.sub(r'<svg width="(\d+)pt" height="(\d+)pt"', lambda m: f'<svg class="graph" style="max-width:{int(m.group(1))*1.25:.0f}px"', s)
    return re.sub(r'\n\s*', '', s)
alumnos = {}
for nre, a in d.items():
    alumnos[nre] = {"modelo": a["modelo"], "notaProfesor": NOTA_PROFESOR[nre], "ejercicios": []}
    for k, ej in enumerate(('ej1', 'ej2')):
        nota, com = A_NOTA[nre][k]
        alumnos[nre]["ejercicios"].append({"notaA": nota, "comentarioA": com, "svg": svg(a[ej]["edges"])})
correctos = {k: svg(v, preds=True) for k, v in CORRECTOS.items()}
with open('data/alumnos.js', 'w') as f:
    f.write('/* Generado a partir de la transcripción validada de los grafos (no editar a mano).\n'
            '   notaA y comentarioA: apartado a) según la corrección del profesor.\n   notaProfesor: calificación total de la corrección del profesor. */\n')
    f.write('export const ALUMNOS = ' + json.dumps(alumnos, ensure_ascii=False, indent=1) + ';\n')
    f.write('export const GRAFOS_CORRECTOS = ' + json.dumps(correctos, ensure_ascii=False, indent=1) + ';\n')
print('ok', len(alumnos))
