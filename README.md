# Cuatro algoritmos, cuatro formas de pensar

**Mergesort · Codificación de Huffman · Distancia de Levenshtein · Backtracking**

[![Pruebas](https://github.com/suarezzzz7/An-lisis-de-algoritmos-/actions/workflows/pruebas.yml/badge.svg)](https://github.com/suarezzzz7/An-lisis-de-algoritmos-/actions/workflows/pruebas.yml)
[![Página interactiva](https://img.shields.io/badge/página-interactiva-0B2545)](https://suarezzzz7.github.io/An-lisis-de-algoritmos-/)
[![Video](https://img.shields.io/badge/video-YouTube-C9A45C)](https://youtu.be/fvtrbhT5C5c)
![Python](https://img.shields.io/badge/python-3.10%2B-1E4A7A)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-3A4A5E)](LICENSE)

**Curso:** Análisis de Algoritmos · Programa de Ingeniería Informática · Universidad Nacional de Piura<br>
**Autor:** Jeremy Suárez · **Docente:** Walter Richard Paiva Ayala · **Semestre:** 2026-II

[![Página interactiva](docs/img/inicio.jpg)](https://suarezzzz7.github.io/An-lisis-de-algoritmos-/)

## Entregables

| Entregable | Enlace |
| --- | --- |
| Video de la exposición | https://youtu.be/fvtrbhT5C5c |
| Página interactiva | https://suarezzzz7.github.io/An-lisis-de-algoritmos-/ |
| Código en Python con pruebas | [`codigo/`](codigo) |
| Guía de estudio (PDF, 14 páginas) | **[Abrir](https://suarezzzz7.github.io/An-lisis-de-algoritmos-/Guia_de_estudio_Cuatro_Algoritmos.pdf)** · [`guia/Guia_de_estudio_Cuatro_Algoritmos.pdf`](guia/Guia_de_estudio_Cuatro_Algoritmos.pdf) |
| Diapositivas (35) | **[Ver en línea](https://suarezzzz7.github.io/An-lisis-de-algoritmos-/diapositivas.html)** · [PDF](exposicion/Exposicion_Cuatro_Algoritmos.pdf) · [PowerPoint](exposicion/Exposicion_Cuatro_Algoritmos.pptx) |

## Los cuatro algoritmos

| Algoritmo | Estrategia | Ejercicio | Resultado | Costo |
| --- | --- | --- | --- | --- |
| Mergesort | Divide y vencerás | Ordenar las notas de 16 alumnos y contar inversiones | 63 inversiones con 49 comparaciones (fuerza bruta: 120 pares); Kendall τ = −0,05 | Θ(n log n) |
| Huffman | Voraz | Comprimir «UNIVERSIDAD NACIONAL DE PIURA» | 232 bits (ASCII) → 105 bits; 3,621 bits/símbolo frente a una entropía de 3,607 | O(k log k) |
| Levenshtein | Programación dinámica | Corregir «ALGORTIMO» y ordenar sugerencias | Distancia 2 con Levenshtein, 1 con Damerau | O(m·n) |
| Backtracking | Vuelta atrás | Sudoku de Arto Inkala (2012), 21 números dados | 49 558 valores colocados en orden simple; 10 101 con la heurística MRV | O(9ᵐ) |

## Página interactiva

Página web sin dependencias (HTML, CSS y JavaScript) en [`docs/`](docs), publicada con GitHub Pages. Cada algoritmo tiene:

- **Simulador paso a paso** con botones, atajos de teclado (← → para avanzar o retroceder, espacio para reproducir) y velocidad ajustable.
- **Pseudocódigo sincronizado:** en cada paso se resalta la línea que se está ejecutando.
- **Modo libre:** se puede escribir otra lista, texto, par de palabras o Sudoku.
- **Fichas de teoría:** costo, memoria, por qué funciona y dónde se usa.
- **Laboratorio de complejidad:** mide el algoritmo en el navegador y grafica el resultado frente a la teoría.
- **Autoevaluación:** 10 preguntas con explicación inmediata.

| Mergesort | Huffman |
| --- | --- |
| ![Mergesort](docs/img/mergesort.jpg) | ![Huffman](docs/img/huffman.jpg) |
| **Levenshtein** | **Backtracking** |
| ![Levenshtein](docs/img/levenshtein.jpg) | ![Backtracking](docs/img/backtracking.jpg) |

Laboratorio de Levenshtein: tabla de programación dinámica frente a la recursión sin memoria (escala logarítmica).

![Laboratorio](docs/img/laboratorio.jpg)

Para abrirla en local: `python -m http.server -d docs` y entrar a `http://localhost:8000`.

## Código

Requiere Python 3.10 o superior, sin librerías externas. Detalle de cada módulo en [`codigo/README.md`](codigo/README.md).

```bash
cd codigo
python mergesort.py            # notas, inversiones y Kendall
python huffman.py              # uniones, códigos y bits
python levenshtein.py          # tablas y sugerencias
python sudoku_backtracking.py  # Sudoku de Inkala con y sin MRV
python benchmark.py            # mediciones de complejidad
python -m unittest -v          # 15 pruebas automáticas
```

Las pruebas se ejecutan solas con GitHub Actions en cada cambio (Python 3.10 y 3.12).

## Resultados de las mediciones (`benchmark.py`)

| n | Mergesort (comparaciones medidas) | n·log₂ n | Burbuja n²/2 |
| ---: | ---: | ---: | ---: |
| 64 | 304 | 384 | 2 016 |
| 256 | 1 728 | 2 048 | 32 640 |
| 1 024 | 8 941 | 10 240 | 523 776 |
| 2 048 | 19 962 | 22 528 | 2 096 128 |

| n (largo de las palabras) | Casillas de la tabla | Llamadas de la recursión sin memoria |
| ---: | ---: | ---: |
| 6 | 49 | 13 483 |
| 9 | 100 | 2 193 844 |
| 12 | 169 | 377 393 953 |

| n reinas | Soluciones | Reinas colocadas (backtracking) | Tableros nⁿ (fuerza bruta) |
| ---: | ---: | ---: | ---: |
| 4 | 2 | 16 | 256 |
| 8 | 92 | 2 056 | 16 777 216 |
| 10 | 724 | 35 538 | 10 000 000 000 |

## Estructura

```
├── codigo/          algoritmos en Python, pruebas y mediciones
├── docs/            página interactiva (GitHub Pages) y capturas
├── guia/            guía de estudio en PDF y su fuente HTML
├── exposicion/      diapositivas de la exposición (PowerPoint y PDF)
├── .github/         flujo de pruebas automáticas
└── LICENSE          licencia MIT
```

## Referencias

- Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to algorithms* (4.ª ed.). MIT Press.
- Damerau, F. J. (1964). A technique for computer detection and correction of spelling errors. *Communications of the ACM, 7*(3), 171–176.
- Huffman, D. A. (1952). A method for the construction of minimum-redundancy codes. *Proceedings of the IRE, 40*(9), 1098–1101.
- Kendall, M. G. (1938). A new measure of rank correlation. *Biometrika, 30*(1–2), 81–93.
- Knuth, D. E. (2000). *Dancing links*. arXiv. https://arxiv.org/abs/cs/0011047
- Levenshtein, V. I. (1966). Binary codes capable of correcting deletions, insertions, and reversals. *Soviet Physics Doklady, 10*(8), 707–710.
- Russell, S., & Norvig, P. (2021). *Artificial intelligence: A modern approach* (4.ª ed.). Pearson.
- Shannon, C. E. (1948). A mathematical theory of communication. *Bell System Technical Journal, 27*(3), 379–423.
- Wagner, R. A., & Fischer, M. J. (1974). The string-to-string correction problem. *Journal of the ACM, 21*(1), 168–173.
- Yato, T., & Seta, T. (2003). Complexity and completeness of finding another solution and its application to puzzles. *IEICE Transactions on Fundamentals, E86-A*(5), 1052–1060.
