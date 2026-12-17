# Análisis de algoritmos: cuatro algoritmos que usamos día a día

**Mergesort · Codificación de Huffman · Distancia de Levenshtein · Backtracking**

Curso: Análisis de Algoritmos · Programa de Ingeniería Informática · Universidad Nacional de Piura
Expositor: Jeremy Suárez · Semestre 2026-II

| Recurso | Enlace |
| --- | --- |
| Video de la exposición | https://youtu.be/fvtrbhT5C5c |
| Página interactiva | https://suarezzzz7.github.io/An-lisis-de-algoritmos-/ |
| Código en Python | [`codigo/`](codigo) |
| Guía de estudio (PDF) | [`guia/Guia_de_estudio_Cuatro_Algoritmos.pdf`](guia/Guia_de_estudio_Cuatro_Algoritmos.pdf) |
| Diapositivas | [`exposicion/`](exposicion) |

## Los cuatro algoritmos y sus ejercicios

| Algoritmo | Estrategia | Ejercicio | Resultado | Costo |
| --- | --- | --- | --- | --- |
| Mergesort | Divide y vencerás | Ordenar las notas de 16 alumnos y contar inversiones | 63 inversiones con 49 comparaciones (fuerza bruta: 120 pares); Kendall τ = −0,05 | Θ(n log n) |
| Huffman | Voraz | Comprimir «UNIVERSIDAD NACIONAL DE PIURA» | 232 bits (ASCII) → 105 bits; 3,621 bits/símbolo frente a una entropía de 3,607 | O(k log k) |
| Levenshtein | Programación dinámica | Corregir «ALGORTIMO» y ordenar sugerencias | Distancia 2 con Levenshtein, 1 con Damerau | O(m·n) |
| Backtracking | Vuelta atrás | Sudoku de Arto Inkala (2012), 21 números dados | 49 558 valores colocados en orden simple; 10 101 con la heurística MRV | O(9ᵐ) |

## Página interactiva

La carpeta [`docs/`](docs) es una página web sin dependencias (HTML, CSS y JavaScript) publicada con GitHub Pages. Tiene un simulador por algoritmo:

- **Mergesort:** división y mezcla paso a paso, con contador de comparaciones, inversiones y coeficiente de Kendall. Acepta cualquier lista.
- **Huffman:** frecuencias, cada unión del árbol, tabla de códigos y codificación/decodificación de una palabra. Acepta cualquier texto.
- **Levenshtein:** llenado de la tabla casilla por casilla, camino de vuelta, distancia de Damerau y ranking de sugerencias con un diccionario editable.
- **Backtracking:** resolución animada del Sudoku con o sin MRV, contador de colocaciones y retrocesos, y tablero libre para escribir un Sudoku propio.

Para abrirla en local: `python -m http.server -d docs` y entrar a `http://localhost:8000`.

## Código

Requiere Python 3.10 o superior, sin librerías externas.

```bash
cd codigo
python mergesort.py            # notas, inversiones y Kendall
python huffman.py              # uniones, códigos y bits
python levenshtein.py          # tablas y sugerencias
python sudoku_backtracking.py  # Sudoku de Inkala con y sin MRV
python -m unittest -v          # pruebas automáticas
```

Las pruebas comprueban todas las cifras de la exposición y además comparan cada algoritmo con un método de referencia sobre cientos de casos aleatorios.

## Estructura

```
codigo/       mergesort.py, huffman.py, levenshtein.py, sudoku_backtracking.py, test_algoritmos.py
docs/         página interactiva (GitHub Pages)
guia/         guía de estudio en PDF y su fuente HTML
exposicion/   diapositivas (PowerPoint, 35 diapositivas)
```

## Referencias

- Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to algorithms* (4.ª ed.). MIT Press.
- Damerau, F. J. (1964). A technique for computer detection and correction of spelling errors. *Communications of the ACM, 7*(3), 171–176.
- Huffman, D. A. (1952). A method for the construction of minimum-redundancy codes. *Proceedings of the IRE, 40*(9), 1098–1101.
- Kendall, M. G. (1938). A new measure of rank correlation. *Biometrika, 30*(1–2), 81–93.
- Levenshtein, V. I. (1966). Binary codes capable of correcting deletions, insertions, and reversals. *Soviet Physics Doklady, 10*(8), 707–710.
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal, 27*(3), 379–423.
- Yato, T., & Seta, T. (2003). Complexity and completeness of finding another solution and its application to puzzles. *IEICE Transactions on Fundamentals, E86-A*(5), 1052–1060.
