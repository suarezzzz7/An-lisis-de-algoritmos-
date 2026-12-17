"""
Distancia de Levenshtein y de Damerau-Levenshtein (programación dinámica).

Ejercicio de la exposición: el usuario escribe «ALGORTIMO» y el corrector
ordena sugerencias del diccionario por distancia.

D[i][j] = mínimo de:
    D[i-1][j]   + 1   (eliminar)
    D[i][j-1]   + 1   (insertar)
    D[i-1][j-1] + c   (sustituir; c = 0 si las letras son iguales)

Costo: O(m·n) en tiempo; O(n) en memoria si se guardan solo dos filas.
"""

from __future__ import annotations


def tabla_levenshtein(a: str, b: str) -> list[list[int]]:
    m, n = len(a), len(b)
    D = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        D[i][0] = i
    for j in range(n + 1):
        D[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            c = 0 if a[i - 1] == b[j - 1] else 1
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + c)
    return D


def levenshtein(a: str, b: str) -> int:
    """Versión con dos filas: O(min(m, n)) de memoria."""
    if len(a) < len(b):
        a, b = b, a
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def damerau_levenshtein(a: str, b: str) -> int:
    """Igual que Levenshtein, pero intercambiar dos letras vecinas cuesta 1 (Damerau, 1964).

    Es la variante restringida, también llamada OSA (alineamiento óptimo de
    cadenas): cada tramo del texto se edita una sola vez. Por eso
    damerau_levenshtein("CA", "ABC") da 3; la versión sin restricción da 2
    (CA → AC → ABC). Para corregir errores de tipeo, como ALGORTIMO, ambas
    coinciden, y la restringida es la que usan la mayoría de correctores.
    """
    m, n = len(a), len(b)
    D = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        D[i][0] = i
    for j in range(n + 1):
        D[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            c = 0 if a[i - 1] == b[j - 1] else 1
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + c)
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                D[i][j] = min(D[i][j], D[i - 2][j - 2] + 1)
    return D[m][n]


def camino(a: str, b: str, D: list[list[int]] | None = None) -> list[tuple[str, str, str]]:
    """Reconstruye las operaciones retrocediendo desde la esquina final.

    Devuelve tuplas (operación, letra_de_a, letra_de_b) con operación en
    {'=', 'sustituir', 'eliminar', 'insertar'}.
    """
    D = D or tabla_levenshtein(a, b)
    i, j, ops = len(a), len(b), []
    while i or j:
        if i and j and D[i][j] == D[i - 1][j - 1] + (a[i - 1] != b[j - 1]):
            ops.append(("=" if a[i - 1] == b[j - 1] else "sustituir", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i and D[i][j] == D[i - 1][j] + 1:
            ops.append(("eliminar", a[i - 1], ""))
            i -= 1
        else:
            ops.append(("insertar", "", b[j - 1]))
            j -= 1
    return ops[::-1]


def sugerencias(palabra: str, diccionario: list[str]) -> list[tuple[str, int, int]]:
    """Ordena el diccionario por distancia: (palabra, Levenshtein, Damerau)."""
    filas = [(w, levenshtein(palabra, w), damerau_levenshtein(palabra, w)) for w in diccionario]
    return sorted(filas, key=lambda f: (f[1], f[2], f[0]))


if __name__ == "__main__":
    D = tabla_levenshtein("CASA", "CALLE")
    print("Calentamiento CASA → CALLE:", D[-1][-1], camino("CASA", "CALLE", D))
    D = tabla_levenshtein("ALGORTIMO", "ALGORITMO")
    print("Tabla ALGORTIMO → ALGORITMO:")
    print("      ε " + " ".join("ALGORITMO"))
    for i, fila in enumerate(D):
        print(f"  {('ε' + 'ALGORTIMO')[i]}  " + " ".join(str(v) for v in fila))
    print("Distancia:", D[-1][-1])
    print("Operaciones:", [o for o in camino("ALGORTIMO", "ALGORITMO", D) if o[0] != "="])
    print("Sugerencias para ALGORTIMO:")
    for w, lv, dl in sugerencias("ALGORTIMO", ["ALGORITMO", "ALGORITMICO", "ALTRUISMO", "LOGARITMO", "RITMO"]):
        print(f"  {w:12} Levenshtein={lv}  Damerau={dl}")
