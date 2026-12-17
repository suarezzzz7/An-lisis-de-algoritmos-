"""
Codificación de Huffman (algoritmo voraz).

Ejercicio de la exposición: comprimir «UNIVERSIDAD NACIONAL DE PIURA».
  - ASCII: 29 × 8 = 232 bits
  - Código fijo de 4 bits (14 símbolos): 116 bits
  - Huffman: 105 bits (3,621 bits/símbolo; entropía = 3,607)

Costo: O(k log k) para construir el árbol (k = símbolos distintos) usando un
montículo, y O(n) para codificar el texto.
"""

from __future__ import annotations

import heapq
import math
from collections import Counter
from dataclasses import dataclass, field
from itertools import count


@dataclass(order=True)
class Nodo:
    peso: int
    orden: int
    simbolo: str | None = field(default=None, compare=False)
    izq: "Nodo | None" = field(default=None, compare=False)
    der: "Nodo | None" = field(default=None, compare=False)


def construir_arbol(texto: str) -> tuple[Nodo, list[tuple[str, int, str, int, int]]]:
    """Devuelve la raíz del árbol y la lista de uniones (a, peso_a, b, peso_b, suma).

    En cada paso se sacan del montículo los DOS nodos de menor peso y se unen:
    esa es la decisión voraz, y nunca se deshace.
    """
    if not texto:
        raise ValueError("el texto está vacío: no hay símbolos que codificar")
    frec = Counter(texto)
    contador = count()
    heap = [Nodo(f, next(contador), s) for s, f in sorted(frec.items(), key=lambda kv: (kv[1], kv[0]))]
    heapq.heapify(heap)
    uniones = []
    if len(heap) == 1:  # caso borde: un solo símbolo
        unico = heap[0]
        return Nodo(unico.peso, next(contador), None, unico, None), uniones
    while len(heap) > 1:
        a = heapq.heappop(heap)
        b = heapq.heappop(heap)
        nombre = lambda n: n.simbolo if n.simbolo is not None else "[" + "".join(sorted(_hojas(n))) + "]"
        uniones.append((nombre(a), a.peso, nombre(b), b.peso, a.peso + b.peso))
        heapq.heappush(heap, Nodo(a.peso + b.peso, next(contador), None, a, b))
    return heap[0], uniones


def _hojas(n: Nodo) -> list[str]:
    if n is None:
        return []
    if n.simbolo is not None:
        return [n.simbolo]
    return _hojas(n.izq) + _hojas(n.der)


def codigos(raiz: Nodo) -> dict[str, str]:
    """Recorre el árbol: izquierda = 0, derecha = 1."""
    tabla: dict[str, str] = {}

    def rec(n: Nodo | None, pref: str) -> None:
        if n is None:
            return
        if n.simbolo is not None:
            tabla[n.simbolo] = pref or "0"
            return
        rec(n.izq, pref + "0")
        rec(n.der, pref + "1")

    rec(raiz, "")
    return tabla


def codificar(texto: str, tabla: dict[str, str]) -> str:
    return "".join(tabla[c] for c in texto)


def decodificar(bits: str, raiz: Nodo) -> str:
    """Baja por el árbol bit por bit; al llegar a una hoja escribe su símbolo y vuelve a la raíz."""
    salida, n = [], raiz
    for b in bits:
        n = n.izq if b == "0" else n.der
        if n.simbolo is not None:
            salida.append(n.simbolo)
            n = raiz
    return "".join(salida)


def entropia(texto: str) -> float:
    """Límite de Shannon: H = −Σ p·log₂ p (bits por símbolo)."""
    n = len(texto)
    return -sum(f / n * math.log2(f / n) for f in Counter(texto).values())


if __name__ == "__main__":
    texto = "UNIVERSIDAD NACIONAL DE PIURA"
    raiz, uniones = construir_arbol(texto)
    tabla = codigos(raiz)
    bits = codificar(texto, tabla)
    k = len(set(texto))
    print(f"Texto: {texto!r} · {len(texto)} caracteres · {k} símbolos")
    print("Uniones voraces:")
    for i, (a, pa, b, pb, s) in enumerate(uniones, 1):
        print(f"  {i:2d}. {a} ({pa}) + {b} ({pb}) = {s}")
    print("Códigos:")
    for s, c in sorted(tabla.items(), key=lambda kv: (len(kv[1]), kv[1])):
        print(f"  {s!r:6} {c}")
    print(f"ASCII: {8 * len(texto)} bits · fijo: {math.ceil(math.log2(k)) * len(texto)} bits · Huffman: {len(bits)} bits")
    print(f"Promedio {len(bits) / len(texto):.3f} bits/símbolo · entropía {entropia(texto):.3f}")
    p = codificar("PIURA", tabla)
    print(f"PIURA → {p} ({len(p)} bits) → {decodificar(p, raiz)}")
