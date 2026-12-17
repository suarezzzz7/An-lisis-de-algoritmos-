"""
Backtracking (vuelta atrás) para resolver Sudokus, con y sin la heurística MRV.

Ejercicio de la exposición: el Sudoku de Arto Inkala (2012), con 21 números
dados y una única solución.

  - Orden simple (izquierda a derecha): 49 558 valores colocados
  - MRV (primero la casilla con menos opciones): 10 101 valores colocados
  - Recorrer el árbol completo para comprobar que es única: ~2,07 millones

Peor caso: O(9^m), con m casillas vacías. El Sudoku generalizado es
NP-completo (Yato y Seta, 2003).
"""

from __future__ import annotations

INKALA = (
    "800000000"
    "003600000"
    "070090200"
    "050007000"
    "000045700"
    "000100030"
    "001000068"
    "008500010"
    "090000400"
)


def opciones(g: list[int], p: int) -> list[int]:
    """Valores permitidos en la casilla p: la PODA descarta lo que ya está en su fila, columna o bloque."""
    f, c = divmod(p, 9)
    usados = set(g[f * 9:f * 9 + 9]) | set(g[c::9])
    bf, bc = f // 3 * 3, c // 3 * 3
    usados |= {g[(bf + i) * 9 + bc + j] for i in range(3) for j in range(3)}
    return [v for v in range(1, 10) if v not in usados]


class Resolvedor:
    def __init__(self, mrv: bool = True, contar_soluciones: bool = False):
        self.mrv = mrv
        self.contar = contar_soluciones
        self.colocados = 0      # valores puestos (nodos del árbol)
        self.retrocesos = 0     # valores quitados (vueltas atrás)
        self.soluciones: list[list[int]] = []

    def resolver(self, g: list[int]) -> bool:
        vacias = [p for p in range(81) if g[p] == 0]
        if not vacias:
            self.soluciones.append(g[:])
            return not self.contar          # si contamos, seguimos buscando
        if self.mrv:
            p = min(vacias, key=lambda q: len(opciones(g, q)))
        else:
            p = vacias[0]
        for v in opciones(g, p):
            g[p] = v                          # elegir
            self.colocados += 1
            if self.resolver(g):              # explorar
                return True
            g[p] = 0                          # deshacer
            self.retrocesos += 1
        return False


def leer(cadena: str) -> list[int]:
    return [int(ch) if ch.isdigit() else 0 for ch in cadena.replace(".", "0") if ch.isdigit() or ch == "."]


def mostrar(g: list[int]) -> str:
    filas = []
    for f in range(9):
        fila = g[f * 9:f * 9 + 9]
        partes = [" ".join(str(v) if v else "." for v in fila[k:k + 3]) for k in (0, 3, 6)]
        filas.append(" | ".join(partes))
        if f in (2, 5):
            filas.append("------+-------+------")
    return "\n".join(filas)


if __name__ == "__main__":
    g0 = leer(INKALA)
    print("Sudoku de Arto Inkala:")
    print(mostrar(g0))
    print("Números dados:", sum(1 for v in g0 if v), "· casillas vacías:", g0.count(0))
    for mrv in (False, True):
        r = Resolvedor(mrv=mrv)
        g = g0[:]
        r.resolver(g)
        nombre = "MRV" if mrv else "orden simple"
        print(f"{nombre:13}: {r.colocados:>7,} colocados · {r.retrocesos:>7,} retrocesos".replace(",", " "))
    print("\nSolución:")
    print(mostrar(g))
    # Comprobar que es única recorre todo el árbol (tarda unos segundos)
    r = Resolvedor(mrv=True, contar_soluciones=True)
    r.resolver(g0[:])
    print("\nSoluciones encontradas recorriendo todo el árbol (MRV):", len(r.soluciones))
