"""
Mediciones empíricas de complejidad (las mismas que muestran los laboratorios de la página).

    python benchmark.py

Imprime cuatro tablas en Markdown:
  1. Mergesort: comparaciones reales frente a n·log₂ n y a la burbuja (n²/2).
  2. Huffman: bits por símbolo frente a la entropía, según qué tan desigual es el texto.
  3. Levenshtein: casillas de la tabla frente a llamadas de la recursión sin memoria.
  4. Backtracking: n reinas, reinas colocadas frente a los nⁿ tableros de la fuerza bruta.
"""

from __future__ import annotations

import math
import random
from collections import Counter
from functools import lru_cache

import huffman
import mergesort


def tabla(cabecera: list[str], filas: list[list[object]]) -> str:
    linea = lambda c: "| " + " | ".join(str(x) for x in c) + " |"
    return "\n".join([linea(cabecera), linea(["---"] * len(cabecera))] + [linea(f) for f in filas])


def medir_mergesort(rnd: random.Random) -> str:
    filas = []
    for k in range(3, 12):
        n = 2 ** k
        reales = [mergesort.mergesort([rnd.random() for _ in range(n)])[2] for _ in range(8)]
        prom = sum(reales) / len(reales)
        filas.append([n, f"{prom:,.0f}", f"{n * math.log2(n):,.0f}", f"{n * (n - 1) // 2:,}", f"{n * (n - 1) / 2 / prom:.1f}×"])
    return tabla(["n", "Mergesort (promedio de 8)", "n·log₂ n", "Burbuja n²/2", "Burbuja ÷ Mergesort"], filas)


def medir_huffman(rnd: random.Random) -> str:
    filas, K, N = [], 16, 400
    for s in (0, 0.5, 1, 1.5, 2, 2.5, 3):
        pesos = [1 / (i + 1) ** s for i in range(K)]
        texto = "".join(rnd.choices("ABCDEFGHIJKLMNOP", weights=pesos, k=N))
        raiz, _ = huffman.construir_arbol(texto)
        bits = len(huffman.codificar(texto, huffman.codigos(raiz)))
        k = len(set(texto))
        filas.append([s, math.ceil(math.log2(k)), f"{bits / N:.3f}", f"{huffman.entropia(texto):.3f}"])
    return tabla(["Exponente de Zipf", "Fijo (bits/símbolo)", "Huffman", "Entropía"], filas)


def medir_levenshtein() -> str:
    @lru_cache(maxsize=None)
    def llamadas(i: int, j: int) -> int:
        """Llamadas que hace la recursión sin memoria para prefijos de largo i y j."""
        if i == 0 or j == 0:
            return 1
        return 1 + llamadas(i - 1, j) + llamadas(i, j - 1) + llamadas(i - 1, j - 1)

    filas = [[n, (n + 1) ** 2, f"{llamadas(n, n):,}", f"{llamadas(n, n) / (n + 1) ** 2:,.0f}×"] for n in range(1, 13)]
    return tabla(["n", "Casillas (n+1)²", "Llamadas recursivas", "Veces más trabajo"], filas)


def reinas(n: int) -> tuple[int, int]:
    """Cuenta (soluciones, reinas colocadas) recorriendo todo el árbol con backtracking."""
    col, d1, d2 = [False] * n, [False] * (2 * n), [False] * (2 * n)
    sol = nodos = 0

    def colocar(f: int) -> None:
        nonlocal sol, nodos
        if f == n:
            sol += 1
            return
        for c in range(n):
            if col[c] or d1[f + c] or d2[f - c + n]:
                continue                                   # poda
            nodos += 1
            col[c] = d1[f + c] = d2[f - c + n] = True      # elegir
            colocar(f + 1)                                 # explorar
            col[c] = d1[f + c] = d2[f - c + n] = False     # deshacer

    colocar(0)
    return sol, nodos


def medir_reinas() -> str:
    filas = []
    for n in range(4, 11):
        sol, nodos = reinas(n)
        filas.append([n, sol, f"{nodos:,}", f"{n ** n:,}", f"{nodos / n ** n:.2e}"])
    return tabla(["n", "Soluciones", "Reinas colocadas", "Tableros nⁿ", "Fracción explorada"], filas)


if __name__ == "__main__":
    rnd = random.Random(2026)
    print("## Mergesort\n\n" + medir_mergesort(rnd) + "\n")
    print("## Huffman\n\n" + medir_huffman(rnd) + "\n")
    print("## Levenshtein\n\n" + medir_levenshtein() + "\n")
    print("## Backtracking: n reinas\n\n" + medir_reinas())
