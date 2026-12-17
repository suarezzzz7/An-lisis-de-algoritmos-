"""Pruebas: python -m unittest -v (desde la carpeta codigo)."""

import random
import unittest

import huffman
import levenshtein as lv
import mergesort as ms
import benchmark
import sudoku_backtracking as sb


class TestMergesort(unittest.TestCase):
    def test_ejercicio(self):
        notas = [12, 5, 17, 9, 3, 15, 8, 1, 14, 6, 11, 2, 16, 10, 4, 13]
        res, inv, cmp = ms.mergesort(notas)
        self.assertEqual(res, sorted(notas))
        self.assertEqual(inv, 63)
        self.assertEqual(cmp, 49)
        self.assertAlmostEqual(ms.kendall_tau(inv, 16), -0.05)

    def test_mezcla_de_la_diapositiva(self):
        self.assertEqual(ms.mezclar([5, 9, 12, 17], [1, 3, 8, 15]), ([1, 3, 5, 8, 9, 12, 15, 17], 12, 7))

    def test_aleatorio(self):
        rnd = random.Random(7)
        for _ in range(200):
            a = [rnd.randint(0, 50) for _ in range(rnd.randint(0, 40))]
            res, inv, _ = ms.mergesort(a)
            self.assertEqual(res, sorted(a))
            self.assertEqual(inv, ms.inversiones_fuerza_bruta(a))


class TestHuffman(unittest.TestCase):
    TEXTO = "UNIVERSIDAD NACIONAL DE PIURA"

    def test_ejercicio(self):
        raiz, uniones = huffman.construir_arbol(self.TEXTO)
        tabla = huffman.codigos(raiz)
        self.assertEqual(len(uniones), 13)
        self.assertEqual(len(huffman.codificar(self.TEXTO, tabla)), 105)
        self.assertAlmostEqual(huffman.entropia(self.TEXTO), 3.607, places=3)

    def test_prefijo_y_vuelta(self):
        raiz, _ = huffman.construir_arbol(self.TEXTO)
        tabla = huffman.codigos(raiz)
        cods = list(tabla.values())
        for a in cods:
            for b in cods:
                if a != b:
                    self.assertFalse(b.startswith(a))
        bits = huffman.codificar("PIURA", tabla)
        self.assertEqual(len(bits), 19)
        self.assertEqual(huffman.decodificar(bits, raiz), "PIURA")


    def test_casos_borde(self):
        with self.assertRaises(ValueError):
            huffman.construir_arbol("")
        raiz, uniones = huffman.construir_arbol("AAAA")      # un solo símbolo
        self.assertEqual(uniones, [])
        self.assertEqual(huffman.decodificar(huffman.codificar("AAAA", huffman.codigos(raiz)), raiz), "AAAA")

    def test_aleatorio_vuelta_y_limite_de_shannon(self):
        rnd = random.Random(11)
        for _ in range(200):
            texto = "".join(rnd.choice("ABCDEFG") for _ in range(rnd.randint(2, 60)))
            if len(set(texto)) < 2:
                continue
            raiz, _ = huffman.construir_arbol(texto)
            bits = huffman.codificar(texto, huffman.codigos(raiz))
            self.assertEqual(huffman.decodificar(bits, raiz), texto)
            prom = len(bits) / len(texto)
            h = huffman.entropia(texto)
            self.assertGreaterEqual(prom, h - 1e-9)          # nunca baja de la entropía
            self.assertLess(prom, h + 1)                     # y queda a menos de 1 bit


class TestLevenshtein(unittest.TestCase):
    def test_ejercicios(self):
        self.assertEqual(lv.levenshtein("CASA", "CALLE"), 3)
        self.assertEqual(lv.levenshtein("ALGORTIMO", "ALGORITMO"), 2)
        self.assertEqual(lv.damerau_levenshtein("ALGORTIMO", "ALGORITMO"), 1)
        ranking = [w for w, _, _ in lv.sugerencias("ALGORTIMO", ["RITMO", "LOGARITMO", "ALGORITMO", "ALTRUISMO", "ALGORITMICO"])]
        self.assertEqual(ranking[0], "ALGORITMO")

    def test_tabla_y_dos_filas_coinciden(self):
        rnd = random.Random(3)
        for _ in range(200):
            a = "".join(rnd.choice("ABC") for _ in range(rnd.randint(0, 8)))
            b = "".join(rnd.choice("ABC") for _ in range(rnd.randint(0, 8)))
            self.assertEqual(lv.levenshtein(a, b), lv.tabla_levenshtein(a, b)[-1][-1])


    def test_propiedades_de_distancia(self):
        rnd = random.Random(5)
        pal = lambda: "".join(rnd.choice("ABC") for _ in range(rnd.randint(0, 7)))
        for _ in range(200):
            a, b, c = pal(), pal(), pal()
            self.assertEqual(lv.levenshtein(a, a), 0)
            self.assertEqual(lv.levenshtein(a, b), lv.levenshtein(b, a))                      # simetría
            self.assertLessEqual(lv.levenshtein(a, c), lv.levenshtein(a, b) + lv.levenshtein(b, c))  # triangular
            self.assertLessEqual(lv.damerau_levenshtein(a, b), lv.levenshtein(a, b))
            self.assertGreaterEqual(lv.levenshtein(a, b), abs(len(a) - len(b)))

    def test_variante_restringida(self):
        self.assertEqual(lv.damerau_levenshtein("CA", "AC"), 1)
        self.assertEqual(lv.damerau_levenshtein("CA", "ABC"), 3)


class TestSudoku(unittest.TestCase):
    def test_inkala(self):
        g0 = sb.leer(sb.INKALA)
        self.assertEqual(sum(1 for v in g0 if v), 21)
        simple, mrv = sb.Resolvedor(mrv=False), sb.Resolvedor(mrv=True)
        g1, g2 = g0[:], g0[:]
        self.assertTrue(simple.resolver(g1))
        self.assertTrue(mrv.resolver(g2))
        self.assertEqual(g1, g2)
        self.assertEqual(simple.colocados, 49558)
        self.assertEqual(mrv.colocados, 10101)
        for f in range(9):
            self.assertEqual(sorted(g1[f * 9:f * 9 + 9]), list(range(1, 10)))
            self.assertEqual(sorted(g1[f::9]), list(range(1, 10)))


    def test_entradas_invalidas(self):
        with self.assertRaises(ValueError):
            sb.leer("123")                                   # faltan casillas
        repetido = sb.leer("11" + "0" * 79)                  # dos 1 en la fila 1
        with self.assertRaises(ValueError):
            sb.Resolvedor().resolver(repetido)

    def test_sin_solucion(self):
        g = sb.leer("12345678" + "0" * 9 + "9" + "0" * 63)   # la casilla (1, 9) no admite ningún valor
        self.assertFalse(sb.Resolvedor().resolver(g))


class TestReinas(unittest.TestCase):
    def test_soluciones_conocidas(self):
        esperadas = {4: 2, 5: 10, 6: 4, 7: 40, 8: 92}
        for n, sol in esperadas.items():
            self.assertEqual(benchmark.reinas(n)[0], sol)
        self.assertEqual(benchmark.reinas(4)[1], 16)


if __name__ == "__main__":
    unittest.main()
