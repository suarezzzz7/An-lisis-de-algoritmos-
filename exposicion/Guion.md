# Guion – Cuatro algoritmos, cuatro formas de pensar

Dec 16, 2026 · @Jeremy Suárez

## Cómo usar el guion

La exposición dura unos 23 minutos con 35 diapositivas: cerca de 5 minutos por algoritmo, más la introducción y el cierre. Cada bloque lleva el número y el título de su diapositiva, y el minuto en que deberías ir. Las indicaciones en *cursiva* son acciones (clic, señalar) y no se leen en voz alta.

| Bloque | Diapositivas | Minutos |
| --- | --- | --- |
| Introducción | 1–2 | 0:00–1:30 |
| Mergesort | 3–9 | 1:30–6:30 |
| Huffman | 10–17 | 6:30–12:00 |
| Levenshtein | 18–24 | 12:00–16:30 |
| Backtracking | 25–31 | 16:30–21:00 |
| Cierre | 32–35 | 21:00–23:00 |

Si el profesor te da menos tiempo, salta las cuatro diapositivas de código (9, 17, 24 y 31) y di solo su costo: ahorras unos 3 minutos sin perder ningún ejemplo.

Para aprenderlo, no lo memorices palabra por palabra. Aprende los números clave de cada ejemplo (están en negrita) y el orden de las ideas; con eso puedes explicarlo con tus propias palabras.

## Introducción

**Diapositiva 1 · Portada (0:00–0:40)**

Buenos días, profesor; buenos días, compañeros. Mi nombre es Jeremy Suárez y hoy les voy a presentar cuatro algoritmos que, aunque resuelven problemas muy distintos, tienen algo en común: cada uno representa una forma diferente de pensar un problema. *Señalar los cuatro íconos.* Vamos a ver divide y vencerás con Mergesort, la estrategia voraz con Huffman, la programación dinámica con Levenshtein y la vuelta atrás con backtracking.

**Diapositiva 2 · Cuatro problemas, cuatro estrategias (0:40–1:30)**

En esta tabla está todo el recorrido. No vamos a ver ejemplos de libro: vamos a ordenar las notas de 16 alumnos y medir cuán desordenadas estaban, a comprimir la frase «Universidad Nacional de Piura», a construir un corrector como el de Google y a resolver el Sudoku conocido como el más difícil del mundo. *Señalar la columna Costo.* Fíjense en la última columna. *Clic.* Van del más predecible al más explosivo: Mergesort siempre tarda lo mismo, pero el backtracking, si no lo ayudamos, podría tardar una eternidad. Empecemos por el más ordenado.

## Mergesort

**Diapositiva 3 · Mergesort (1:30–1:45)**

El primer algoritmo es Mergesort, el representante de divide y vencerás. Con él vamos a ordenar 16 notas y, de paso, vamos a contar cuán desordenadas estaban.

**Diapositiva 4 · La idea: dividir, ordenar y mezclar (1:45–2:40)**

Mergesort trabaja en tres fases. Primero **divide**: parte la lista en dos mitades, y cada mitad otra vez, hasta quedarse con listas de un solo elemento, que obviamente ya están ordenadas. *Clic.* Luego **conquista**: cada mitad se ordena con el mismo método, o sea, el algoritmo se llama a sí mismo. *Clic.* Y al final **combina**: junta dos mitades ordenadas en una sola.

*Clic.* La mejor forma de imaginarlo es con dos pilas de exámenes ya ordenadas: para juntarlas solo miro la hoja de arriba de cada pila y paso la menor. Nunca tengo que revisar toda la pila.

*Clic.* Eso da esta recurrencia: dos problemas de la mitad de tamaño más n pasos para mezclar. Con el teorema maestro sale **Θ(n log n)**. *Clic.* Y un dato curioso: lo propuso **John von Neumann en 1945**, para una de las primeras computadoras de la historia.

**Diapositiva 5 · Paso 1: dividir hasta llegar a un solo elemento (2:40–3:10)**

Aquí están las 16 notas. *Clic en cada fila.* Las partimos en dos grupos de 8, luego en 4 grupos de 4, luego en pares y al final en elementos sueltos. *Clic.* Son **4 niveles**, porque log₂ de 16 es 4. Dividir no cuesta casi nada; todo el trabajo está en la mezcla, que es lo que viene.

**Diapositiva 6 · Paso 2: la mezcla, mirando solo el primero de cada lado (3:10–4:20)**

Veamos una mezcla real: la de \[5, 9, 12, 17\] con \[1, 3, 8, 15\]. *Clic.* En el paso 1 comparo 5 contra 1: gana el 1, que viene de la derecha. En el paso 2, 5 contra 3: gana el 3. En el paso 3, 5 contra 8: ahora gana el 5. Y así sigo, siempre mirando solo el primero de cada lado. *Clic.* Al final tengo la lista ordenada.

*Clic.* Ahora, lo interesante. Una **inversión** es un par de números que está al revés. Cuando gana un número de la derecha, significa que es menor que todos los que quedan a la izquierda; o sea, se adelanta a todos ellos. *Clic.* En el paso 1, el 1 se adelanta a 5, 9, 12 y 17: son 4 inversiones que contamos con una sola comparación. *Clic.* En esta mezcla hicimos **7 comparaciones** y encontramos **12 inversiones**.

**Diapositiva 7 · Ejercicio: las 16 notas, nivel por nivel (4:20–5:10)**

Aplicamos esto a todo el arreglo, de abajo hacia arriba. Al mezclar los pares aparecen 6 inversiones; en los grupos de 4, 10; en los grupos de 8, 18; y en la mezcla final, 29. *Clic.* En total: **63 inversiones**, contadas con solo **49 comparaciones**. Si lo hiciéramos a la fuerza, revisando par por par, serían **120 pares**. Así que Mergesort ordena y mide el desorden al mismo tiempo, más rápido que el método ingenuo.

**Diapositiva 8 · ¿Qué significan 63 inversiones? (5:10–5:50)**

¿Y para qué sirve ese 63? En 1938, el estadístico Maurice Kendall creó un coeficiente que mide cuánto se parecen dos ordenamientos usando justamente las inversiones. *Señalar la fórmula.* Reemplazando: 1 menos 2 por 63 entre 120 da **−0,05**. *Clic.* Se usa para comparar rankings: por ejemplo, el orden de resultados de dos buscadores. *Clic.* En esta escala, 1 es idéntico y −1 es totalmente al revés. *Clic.* Nuestras notas dan casi cero: *clic*, la lista original estaba prácticamente al azar. Mergesort nos dio ese dato gratis.

**Diapositiva 9 · El programa de Mergesort y su costo (5:50–6:30)**

Este es el código en Python. *Señalar la línea del comentario.* La única línea extra para contar inversiones es esta: cuando gana el de la derecha, sumo los que quedan a la izquierda. *Clic.* Su costo es **Θ(n log n)** en el mejor, promedio y peor caso, y usa **O(n)** de memoria extra. *Clic.* Hay log n niveles y en cada uno se mueve cada elemento una vez. Además es estable. *Clic.* Y no es solo teoría: PostgreSQL usa un *external merge* cuando un ORDER BY no cabe en memoria, y Python y Java ordenan con Timsort, que está basado en mezclas.

## Huffman

**Diapositiva 10 · Codificación de Huffman (6:30–6:45)**

El segundo algoritmo es la codificación de Huffman, el ejemplo clásico de algoritmo voraz. Vamos a comprimir la frase «Universidad Nacional de Piura» y ver qué tan cerca llegamos del límite teórico.

**Diapositiva 11 · La idea: lo frecuente, con códigos cortos (6:45–7:50)**

Cuando guardamos texto en ASCII, cada letra ocupa siempre **8 bits**, sin importar si es una letra que aparece muchísimo, como la A, o una que casi no aparece, como la V. *Clic.* La idea de Huffman es la misma del código Morse: a lo más frecuente le doy un código corto y a lo raro, uno largo. En Morse, la E, que es la letra más usada en inglés, es un solo punto.

*Clic.* Y hay una historia bonita detrás: **David Huffman** era alumno del MIT en **1952**. Su profesor, Robert Fano, le dio a elegir entre dar el examen final o resolver este problema, y Huffman encontró una solución mejor que la del propio Fano.

*Clic.* Pero hay una regla importante: la **regla del prefijo**. Ningún código puede ser el comienzo de otro. *Clic.* Miren este código malo: A es 0, B es 01 y C es 1. Si recibo «01», ¿es una B, o es una A seguida de una C? No se puede saber. *Clic.* Con la regla del prefijo esa duda nunca aparece.

**Diapositiva 12 · Paso 1: contar cuántas veces aparece cada símbolo (7:50–8:30)**

El primer paso es contar. *Clic.* La frase tiene **29 caracteres**, contando los 3 espacios, *clic*, y **14 símbolos distintos**. Para 14 símbolos, un código fijo necesitaría 4 bits por letra. *Señalar el gráfico.* La A y la I aparecen 4 veces cada una; el espacio, la D y la N, 3 veces; y hay seis letras que aparecen una sola vez. *Clic.* La A y la I van a recibir los códigos más cortos.

**Diapositiva 13 · Paso 2: unir siempre los dos más pequeños (8:30–9:30)**

Ahora viene la parte voraz. Tomo los dos símbolos menos frecuentes y los uno en un nodo cuya frecuencia es la suma. Primero uno C con L, que suman 2; luego O con P y S con V. Después E con R, que suman 4, y así sucesivamente. *Clic.* Las uniones van creciendo hasta que en la unión 13 junto 13 con 16 y obtengo la raíz, que vale **29**, o sea, toda la frase.

*Clic.* ¿Por qué es voraz? Porque en cada paso toma la decisión que parece mejor en ese momento, unir lo más raro, y nunca la deshace. *Clic.* Para sacar rápido los dos menores se usa una **cola de prioridad**, un montículo. *Clic.* Con 14 símbolos siempre son **13 uniones**.

**Diapositiva 14 · Paso 3: el árbol y los códigos (9:30–10:20)**

Estas uniones forman un árbol. Abajo están las 14 hojas con su frecuencia. *Clic en cada nivel.* Voy subiendo: primero las uniones más pequeñas, luego las de 6, 7 y 8, luego 13 y 16, y arriba la raíz de 29. *Clic.* Para leer el código de una letra, bajo desde la raíz: cada vez que voy a la izquierda escribo 0, y a la derecha, 1. Por ejemplo, la A es **011**, solo 3 bits, y la V, que es rara, es **11111**, 5 bits.

**Diapositiva 15 · Paso 4: cuánto ahorramos (10:20–11:00)**

Aquí está la tabla completa de códigos. *Clic.* En ASCII la frase ocupa **232 bits**. *Clic.* Con un código fijo de 4 bits, 116. *Clic.* Con Huffman, **105 bits**: un 55 % menos que ASCII. *Clic.* Y lo más interesante: en 1948, Claude Shannon demostró que ningún código puede bajar de la **entropía**, que para esta frase es 3,607 bits por símbolo. Huffman logra 105 entre 29, o sea **3,621**. Estamos a solo un **0,4 %** del límite teórico.

**Diapositiva 16 · Paso 5: codificar y decodificar «PIURA» (11:00–11:35)**

Probemos con la palabra PIURA. *Clic.* Reemplazo cada letra por su código: P es 11101, I es 100, U es 1100, R es 1011 y A es 011. *Clic.* Son **19 bits** en lugar de 40 en ASCII. *Clic.* Para decodificar leo bit por bit bajando por el árbol: 1, 1, 1, 0, 1 llega a una hoja, que es la P; vuelvo a la raíz y sigo. *Clic.* Esta es la tira completa. *Clic.* Gracias a la regla del prefijo nunca hay duda de dónde termina una letra, así que no hacen falta separadores.

**Diapositiva 17 · Por qué funciona y dónde se usa (11:35–12:00)**

El código en Python usa un montículo y devuelve exactamente 105. *Clic.* Construir el árbol cuesta **O(k log k)**, donde k es el número de símbolos. *Clic.* ¿Por qué es óptimo? Porque los dos símbolos más raros siempre pueden ir juntos en lo más profundo del árbol; si no estuvieran ahí, intercambiarlos nunca empeora el resultado. *Clic.* Y lo usamos todos los días sin saberlo: en los archivos ZIP y PNG, en las fotos JPEG y en HTTP/2.

## Levenshtein

**Diapositiva 18 · Distancia de Levenshtein (12:00–12:15)**

El tercer algoritmo es la distancia de Levenshtein, que es programación dinámica. Con ella vamos a construir el corrector que convierte «ALGORTIMO», mal escrito, en «ALGORITMO».

**Diapositiva 19 · La idea: ¿cuántos cambios separan dos palabras? (12:15–13:05)**

Tenemos tres operaciones, y cada una cuesta 1. **Insertar** una letra: de CASA a CASAS. **Eliminar** una letra: de PIURA a PIRA, quitando la U. Y **sustituir** una letra por otra: de GATO a PATO. *Clic.* La distancia de Levenshtein es el número **mínimo** de estas operaciones para pasar de una palabra a otra.

*Clic.* ¿Cómo la calculamos? Con la idea de la programación dinámica: partir el problema en preguntas pequeñas. Cada casilla **D\[i\]\[j\]** responde: ¿cuántos cambios necesito para convertir las primeras i letras de una palabra en las primeras j letras de la otra? *Clic.* La definió **Vladimir Levenshtein en 1965**, y la tabla para calcularla la publicaron Wagner y Fischer en 1974.

**Diapositiva 20 · La regla de cada casilla (13:05–14:00)**

Esta es la regla. Cada casilla toma el mínimo de tres opciones: la casilla de arriba más 1, que es eliminar; la de la izquierda más 1, que es insertar; y la diagonal más un costo, que es 0 si las letras son iguales y 1 si son distintas. *Clic.* Los bordes son fáciles: convertir algo en la palabra vacía cuesta tantas operaciones como letras tenga.

*Clic.* Calentemos con CASA y CALLE. *Señalar el camino dorado.* La C y la A coinciden, así que la diagonal se queda en 0. Luego hay que insertar una L, cambiar la S por L y la A por E. *Clic.* Distancia: **3**.

**Diapositiva 21 · Ejercicio: la tabla de ALGORTIMO → ALGORITMO (14:00–14:50)**

Ahora el ejercicio real. En las filas está lo que escribió el usuario y en las columnas la palabra correcta. *Clic.* Las primeras cinco letras, A, L, G, O, R, coinciden, así que la diagonal se mantiene en 0. *Clic.* Luego aparece el error: T contra I, distintas, sube a 1; I contra T, otra vez distintas, sube a 2. *Clic.* Al final, M y O coinciden y la cuenta se queda en 2. *Clic.* La distancia es **2**, y calculamos **100 casillas**, cada una una sola vez.

**Diapositiva 22 · Leer el camino de vuelta (14:50–15:30)**

La tabla no solo da el número; también dice qué hay que cambiar. *Clic.* Comparando letra por letra, las únicas diferencias están en las posiciones 6 y 7. *Clic.* Para leerlo empezamos en la esquina final y retrocedemos: la diagonal sin sumar es una letra igual, la diagonal sumando 1 es una sustitución, subir es eliminar e ir a la izquierda es insertar. *Clic.* Y aquí hay algo curioso: el usuario solo **intercambió** la T y la I, pero Levenshtein lo cuenta como **2 sustituciones**, porque no tiene una operación de intercambio.

**Diapositiva 23 · Ejercicio: ordenar sugerencias como un buscador (15:30–16:10)**

Un corrector real no compara con una sola palabra, sino con muchas. *Clic.* Comparamos «ALGORTIMO» con cinco palabras del diccionario y las ordenamos por distancia: ALGORITMO 2, ALGORITMICO 3, ALTRUISMO 4, LOGARITMO 5 y RITMO 6. *Clic.* La ganadora es la de menor distancia: «¿Quisiste decir ALGORITMO?».

*Clic.* Y aquí entra la investigación. En **1964, Frederick Damerau** observó que más del **80 %** de los errores al escribir son un solo cambio, y muchos son dos letras vecinas intercambiadas. Por eso propuso contar el intercambio como una sola operación. *Clic.* Con esa versión, ALGORTIMO a ALGORITMO cuesta **1**, que es exactamente el error que cometió el usuario.

**Diapositiva 24 · El programa de Levenshtein y su costo (16:10–16:30)**

El código es casi la fórmula traducida a Python. *Clic.* Cuesta **O(m · n)**, una vez por casilla, y si guardamos solo dos filas la memoria baja a O(n). *Clic.* Es programación dinámica porque cada casilla usa tres casillas ya calculadas; sin la tabla, repetiríamos los mismos cálculos una y otra vez. *Clic.* PostgreSQL trae la función levenshtein, Elasticsearch la usa en sus búsquedas aproximadas y en biología una versión parecida alinea cadenas de ADN.

## Backtracking

**Diapositiva 25 · Backtracking (16:30–16:45)**

El último algoritmo es el backtracking, o vuelta atrás. Con él vamos a resolver el Sudoku que la prensa llamó «el más difícil del mundo».

**Diapositiva 26 · La idea: probar y, si falla, retroceder (16:45–17:40)**

El backtracking funciona como cuando buscamos la salida de un laberinto. Primero **elegimos**: ponemos un valor permitido en una casilla. *Clic.* Luego **exploramos**: pasamos a la siguiente casilla con esa decisión tomada. *Clic.* Y si en algún momento una casilla se queda sin ningún valor posible, **deshacemos**: borramos la última decisión y probamos la siguiente opción. *Clic.* Además **podamos**: no seguimos por caminos que ya rompen una regla.

*Clic.* En este árbol cada nivel es una casilla y cada rama es un valor. La rama del 2 choca de inmediato y ni siquiera la exploramos; las equis son callejones sin salida donde retrocedemos; y por la rama del 4 y luego el 5 llegamos a la solución.

**Diapositiva 27 · El reto: el Sudoku de Arto Inkala (17:40–18:30)**

Este es el reto. *Clic.* Las reglas ya las conocen: del 1 al 9 sin repetir en cada fila, columna y bloque de 3 por 3. *Clic.* Lo publicó el matemático finlandés **Arto Inkala en 2012**. *Clic.* Tiene solo **21 números dados**, **60 casillas vacías** y **una única solución**. *Clic.* Si quisiéramos probar todo a ciegas, serían 9 opciones en 60 casillas: **9 elevado a 60**, más o menos **1,8 por 10 elevado a 57** combinaciones. Ni todas las computadoras del mundo juntas terminarían.

**Diapositiva 28 · Paso a paso: los primeros intentos (18:30–19:30)**

Veamos cómo arranca el algoritmo. En la tabla están los valores permitidos de las primeras casillas vacías de la fila 1; por ejemplo, la casilla de la fila 1, columna 2, solo admite 1, 2, 4 o 6. *Clic.* Los demás ya se descartan porque están en la misma fila, columna o bloque: esa es la **poda**.

*Clic.* En el paso 1, el algoritmo llena toda la fila 1 con 1, 2, 3, 5, 4, 6, 7 y 9. *Clic.* En el paso 2 pasa a la fila 2 y pone un 4 en la primera casilla. *Clic.* Pero en el paso 3 descubre que la casilla de al lado se quedó sin ningún valor posible. *Clic.* Entonces retrocede: quita el 4 y prueba con 5. *Clic.* Con eso avanza varias casillas más. *Clic.* Y más adelante vuelve a fallar y vuelve a retroceder. Así, miles de veces, hasta encontrar la solución.

**Diapositiva 29 · La mejora: empezar por la casilla más difícil (19:30–20:10)**

Lo programamos y medimos cuánto trabaja. *Señalar la barra azul.* Llenando las casillas en orden, de izquierda a derecha, coloca **49 558** valores antes de encontrar la solución. Pero hay una mejora que se usa en inteligencia artificial, que se llama **MRV**: *mínimos valores restantes*. En lugar de ir en orden, elegimos primero la casilla con **menos opciones**, porque si va a fallar, que falle pronto. *Clic.* Con MRV solo coloca **10 101** valores: casi **5 veces menos trabajo**. *Clic.* Y para demostrar que la solución es única hay que recorrer el árbol completo: con el orden simple son unas **2,07 millones** de colocaciones, y aparece una sola solución. *Clic.* Todas estas cifras las medimos con nuestro propio programa.

**Diapositiva 30 · La solución encontrada (20:10–20:35)**

Y esta es la solución. *Clic.* En azul están los 21 números originales y en dorado los 60 que encontró el algoritmo. *Clic.* Cada fila, cada columna y cada bloque tienen del 1 al 9 sin repetir. A una persona le toma horas; al programa, menos de un segundo. *Clic.* Con MRV fueron 10 101 intentos, en vez de 1,8 por 10 a la 57.

**Diapositiva 31 · El programa de backtracking y su costo (20:35–21:00)**

En el código se ven las tres fases con sus comentarios: elegir, explorar y deshacer. *Clic.* En el peor caso cuesta **O(9 elevado a m)**, donde m son las casillas vacías. *Clic.* Y no es que nos falte ingenio: en 2003, Yato y Seta demostraron que el Sudoku generalizado es **NP-completo**, o sea, no se conoce ningún método rápido para todos los casos. Aun así, Donald Knuth propuso en 2000 una técnica llamada *Dancing Links* para resolverlo aún más rápido. *Clic.* Esta misma idea se usa para armar horarios de clases sin cruces, asignar turnos y en los solucionadores que verifican chips y software.

## Cierre

**Diapositiva 32 · Comparación final (21:00–21:40)**

Para cerrar, pongamos los cuatro lado a lado. Cada uno usa una estrategia distinta: dividir, elegir lo mejor del momento, llenar una tabla o probar y retroceder. *Señalar la fila dorada.* Y cada uno nos dejó un resultado concreto: 63 inversiones con solo 49 comparaciones; una frase que pasó de 232 a 105 bits; una distancia de 2, o de 1 con Damerau; y un Sudoku que pasó de 49 558 a 10 101 intentos con MRV.

**Diapositiva 33 · Conclusiones (21:40–22:40)**

*Clic.* Primero: Mergesort garantiza n log n siempre y, al mezclar, nos regala información extra sobre cuán desordenados estaban los datos. *Clic.* Segundo: Huffman demuestra que una decisión voraz bien elegida puede ser óptima; quedó a solo 0,4 % del límite de Shannon. *Clic.* Tercero: Levenshtein convierte una pregunta difícil en una tabla de preguntas pequeñas, y así funcionan los correctores que usamos todos los días. *Clic.* Cuarto: el backtracking puede explotar, pero con poda y una buena heurística resuelve en un segundo lo que parecía imposible. *Clic.* Y la conclusión más importante: elegir la estrategia correcta importa tanto como programar bien.

**Diapositiva 34 · Referencias (22:40–22:50)**

Aquí están las fuentes que usamos, empezando por los artículos originales de Huffman, Levenshtein, Damerau, Shannon y Kendall. No hace falta leerlas en voz alta.

**Diapositiva 35 · Gracias (22:50–23:00)**

Muchas gracias por su atención. Quedo atento a sus preguntas.

## Preguntas probables del profesor

Respuestas cortas para la ronda de preguntas; todas salen de lo que ya explicaste.

- **¿Por qué Mergesort y no Quicksort?** Quicksort suele ser más rápido en la práctica y no usa memoria extra, pero en el peor caso cae a O(n²). Mergesort garantiza n log n siempre y es estable.
- **¿Cómo sale n log n con el teorema maestro?** En T(n) = 2T(n/2) + n tenemos a = 2, b = 2 y f(n) = n. Como n elevado a log₂ 2 es n, igual a f(n), es el caso 2: Θ(n log n).
- **¿Por qué el máximo de inversiones es 120?** Porque es el número de pares posibles con 16 elementos: 16 × 15 / 2 = 120. Si la lista estuviera totalmente al revés, todos los pares serían inversiones.
- **¿Qué es la entropía?** Es el promedio mínimo de bits por símbolo: menos la suma de p por log₂ p para cada símbolo. Mide cuánta información real tiene el texto.
- **¿Huffman es siempre el mejor compresor?** Es óptimo entre los códigos que asignan un código entero a cada símbolo. La codificación aritmética puede acercarse aún más al límite porque no está obligada a usar bits enteros por símbolo.
- **¿En qué se diferencia la programación dinámica de divide y vencerás?** En divide y vencerás los subproblemas son independientes (cada mitad de Mergesort es distinta). En programación dinámica se repiten, por eso los guardamos en una tabla.
- **¿Por qué MRV ayuda tanto?** Es el principio de «fallar primero»: la casilla con menos opciones es la que tiene más probabilidad de chocar, así que la poda ocurre más arriba en el árbol y nos ahorramos ramas enteras.
- **¿Qué significa que el Sudoku sea NP-completo?** Que comprobar una solución es rápido, pero no se conoce ningún método que encuentre la solución en tiempo polinomial para cualquier tamaño de tablero.
