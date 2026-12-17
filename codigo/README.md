# Código en Python

Implementaciones de los cuatro algoritmos de la exposición, sin librerías externas (Python 3.10 o superior). Cada archivo se puede ejecutar solo y reproduce el ejercicio de la exposición.

| Archivo | Algoritmo | Qué muestra al ejecutarlo |
| --- | --- | --- |
| [`mergesort.py`](mergesort.py) | Mergesort con conteo de inversiones | Las 16 notas ordenadas, 63 inversiones, 49 comparaciones, Kendall τ = −0,05 |
| [`huffman.py`](huffman.py) | Codificación de Huffman | Las 13 uniones, la tabla de códigos, 232 → 116 → 105 bits, entropía 3,607 |
| [`levenshtein.py`](levenshtein.py) | Levenshtein y Damerau-Levenshtein | Las tablas de CASA → CALLE y ALGORTIMO → ALGORITMO, operaciones y ranking de sugerencias |
| [`sudoku_backtracking.py`](sudoku_backtracking.py) | Backtracking con y sin MRV | Sudoku de Arto Inkala: 49 558 frente a 10 101 valores colocados, solución y unicidad |
| [`benchmark.py`](benchmark.py) | Mediciones de complejidad | Tablas empíricas de los cuatro algoritmos (incluye n reinas) |
| [`test_algoritmos.py`](test_algoritmos.py) | Pruebas automáticas | 15 pruebas: cifras de la exposición, casos borde y propiedades con casos aleatorios |

## Cómo ejecutarlo

```bash
python mergesort.py
python huffman.py
python levenshtein.py
python sudoku_backtracking.py   # tarda unos segundos: comprueba que la solución es única
python benchmark.py
python -m unittest -v
```

## Funciones principales

| Módulo | Función | Costo |
| --- | --- | --- |
| `mergesort` | `mergesort(a) → (ordenada, inversiones, comparaciones)` | Θ(n log n) |
| `mergesort` | `kendall_tau(inversiones, n)` | O(1) |
| `huffman` | `construir_arbol(texto) → (raíz, uniones)` | O(k log k) |
| `huffman` | `codigos(raíz)`, `codificar(texto, tabla)`, `decodificar(bits, raíz)`, `entropia(texto)` | O(n) |
| `levenshtein` | `tabla_levenshtein(a, b)`, `camino(a, b)` | O(m·n) |
| `levenshtein` | `levenshtein(a, b)` con dos filas | O(m·n) tiempo, O(min(m, n)) memoria |
| `levenshtein` | `damerau_levenshtein(a, b)` (variante restringida u OSA), `sugerencias(palabra, diccionario)` | O(m·n) por palabra |
| `sudoku_backtracking` | `leer(texto)`, `validar(g)`: 81 casillas y sin repetidos en los datos | O(1) |
| `sudoku_backtracking` | `Resolvedor(mrv=True).resolver(g)` | O(9ᵐ) en el peor caso |

## Qué comprueban las pruebas

Son 15 pruebas. Además de las cifras de la exposición, varias usan cientos de casos aleatorios para comprobar propiedades que el algoritmo debe cumplir siempre:

- **Mergesort:** las cifras de la exposición y 200 listas aleatorias comparadas con `sorted()` y con el conteo de inversiones por fuerza bruta.
- **Huffman:** 13 uniones, 105 bits, entropía, regla del prefijo y codificar/decodificar «PIURA». En 200 textos aleatorios: decodificar devuelve el original y el promedio de bits cumple H ≤ L < H + 1 (teorema de Shannon). Casos borde: texto vacío y un solo símbolo.
- **Levenshtein:** CASA → CALLE = 3, ALGORTIMO → ALGORITMO = 2 (1 con Damerau), ranking, y 200 pares aleatorios con la versión de tabla y la de dos filas. En 200 tríos aleatorios: d(a, a) = 0, simetría, desigualdad triangular y Damerau ≤ Levenshtein.
- **Backtracking:** 21 dados, 49 558 y 10 101 colocaciones, la misma solución con ambas estrategias y filas y columnas válidas; tableros mal escritos, con repetidos o sin solución; n reinas para n = 4…8.
