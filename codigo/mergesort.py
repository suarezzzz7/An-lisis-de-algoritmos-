"""
Mergesort con conteo de inversiones (divide y vencerás).

Ejercicio de la exposición: ordenar las notas de 16 alumnos y contar cuántos
pares estaban al revés (inversiones). Con ese número se calcula el coeficiente
de Kendall, que mide cuánto se parece la lista original a la ordenada.

Costo: Θ(n log n) en el mejor, promedio y peor caso. Memoria extra: O(n).
"""

from __future__ import annotations


def mergesort(a: list[int]) -> tuple[list[int], int, int]:
    """Ordena `a` y devuelve (lista_ordenada, inversiones, comparaciones)."""
    if len(a) <= 1:
        return list(a), 0, 0
    m = len(a) // 2
    izq, inv_i, cmp_i = mergesort(a[:m])
    der, inv_d, cmp_d = mergesort(a[m:])
    res, inv, cmp = mezclar(izq, der)
    return res, inv_i + inv_d + inv, cmp_i + cmp_d + cmp


def mezclar(izq: list[int], der: list[int]) -> tuple[list[int], int, int]:
    """Mezcla dos listas ordenadas mirando solo el primer elemento de cada una.

    Cuando gana un elemento de la derecha, se adelanta a todos los que quedan
    a la izquierda: esas son inversiones que se cuentan de un solo golpe.
    """
    res, i, j, inv, cmp = [], 0, 0, 0, 0
    while i < len(izq) and j < len(der):
        cmp += 1
        if izq[i] <= der[j]:
            res.append(izq[i])
            i += 1
        else:
            res.append(der[j])
            j += 1
            inv += len(izq) - i
    res += izq[i:] + der[j:]
    return res, inv, cmp


def inversiones_fuerza_bruta(a: list[int]) -> int:
    """Cuenta inversiones revisando par por par: O(n²). Sirve para comprobar."""
    return sum(1 for i in range(len(a)) for j in range(i + 1, len(a)) if a[i] > a[j])


def kendall_tau(inversiones: int, n: int) -> float:
    """τ = 1 − 2·inversiones / C(n, 2). 1 = idéntico, −1 = al revés, 0 = sin relación."""
    pares = n * (n - 1) // 2
    return 1 - 2 * inversiones / pares


if __name__ == "__main__":
    notas = [12, 5, 17, 9, 3, 15, 8, 1, 14, 6, 11, 2, 16, 10, 4, 13]
    ordenadas, inv, cmp = mergesort(notas)
    print("Notas originales:", notas)
    print("Notas ordenadas: ", ordenadas)
    print(f"Inversiones: {inv}  (fuerza bruta: {inversiones_fuerza_bruta(notas)})")
    print(f"Comparaciones de Mergesort: {cmp}  vs  pares a revisar uno por uno: {len(notas) * (len(notas) - 1) // 2}")
    print(f"Kendall τ = {kendall_tau(inv, len(notas)):.3f}")
    # Mezcla explicada en la diapositiva 6
    r, i, c = mezclar([5, 9, 12, 17], [1, 3, 8, 15])
    print(f"Mezcla de ejemplo: {r} · {c} comparaciones · {i} inversiones")
