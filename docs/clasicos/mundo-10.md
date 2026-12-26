# "Clásicos", mundo 10

Tamaños, ascensores que se suben golpeando una caja a tiempo y dos niveles a oscuras.

**Estado:** construido el 2026-12-26 y rehecho con las correcciones del usuario. Falta que lo pruebe de nuevo.

Los cuatro son para dos personajes y no escalan. Jugando más de dos, tres momentos de cada nivel cambian quién maneja a los dos.

| Nivel | Cómo se resuelve | Qué cambia el mando | Distinto de la referencia |
|---|---|---|---|
| 10-1, "Hoy por vos" | Un botón de cada lado del pozo hace aparecer el cubo del medio. Arriba, uno pisa cuatro apoyos para que cruce el otro, que del otro lado le sostiene el puente. Púas con tres cubos que se caen. Al final, uno sostiene la columna y el otro pasa; el de adentro saca el escalón y el que quedó entra achicado | El botón del otro lado del pozo, el del puente y el de la columna | Los botones de tamaño están más cerca del final |
| 10-2, "A la misma vez" | Torre, foso que se pasa saltando sobre el otro en el aire, repisa, resorte y una pared que uno abre desde atrás. Después, dos ascensores: tres pisos golpeando la caja cuando muestra ↑ | El botón de la torre, el de la repisa y el de atrás de la pared | |
| 10-3, "Casa a oscuras" | Apilarse para salir del conducto, abrir el resorte para el último y empujar entre los dos la caja que tapa la lámpara | El resorte, la caja y la lámpara | Mide 28 × 15 y no 18 × 10 |
| 10-4, "Cubos en la nada" | Bajar, empujar entre los dos la caja del pozo, tomar la lámpara y volver por el resorte y los cubos | El resorte, la caja y la lámpara | Mide 28 × 15 y no 18 × 10. Cinco cubos y no cuatro |

## Decidido por el usuario
- **Siempre dos personajes:** "el diseno de estos niveles esta hecho para que sea solo para dos personas. entonces no escalan, lo que si sucede es que si hay mas de 2 jugadores, hay ciertos botones que al presionarlos cambia el control de ambos personajes. la idea es que esto sea random y que lleguen a jugar una parte cada uno".
  - En 10-1 y 10-2, "los que cierran un tramo, igual revisa que cambia de jugador cuando los personajes cambian de color". En 10-3 y 10-4, momentos del nivel: el resorte, la caja y la lámpara.
- **Tamaños:** "los bloques/botones/etc son siempre de tamaño fijo nunca se achican para que escale bien, en todo caso se mueve se agranda el vacio".
- **10-1:** el botón final de las plataformas del medio no es permanente: si se suelta, desaparece el puente. Las plataformas no se ven transparentes antes de apretarlas.
- **10-2:** al segundo botón se llega saltando los dos, y el de arriba salta de nuevo en el aire apoyado en el otro. El bloque del resorte va más alto, para llegar justo, y no es blanco.
- **Ascensores de 10-2:**
  - Las cajas arrancan cambiando de figura. Se las golpea con la cabeza, dan un saltito y, si tienen la flecha, recién ahí suben la plataforma y la caja.
  - Primer piso: ↑ y △. Segundo: ↑, △ y ✕, en ese orden. Tercero: las tres, al azar.
  - Se esperan entre piso y piso: el que ya subió queda en "−" y el piso siguiente arranca cuando subieron los dos.
  - Con otra figura, bajan los dos hasta abajo.
- **Cubos blancos:** no vuelven. La pregunta decía que los de 10-4 también se caían, y en el original son firmes: se hicieron firmes. Falta que lo confirme.
- **A oscuras (10-3 y 10-4):** se ven personajes, lámpara, portal, resorte y cubos blancos sueltos. Piso, paredes, cajas y sus números, no. Al ganar aparece el mapa entero.

## Qué se vio
De las capturas de `referencia-local/pico-park/` y los videos, con dos jugadores.
- **10-1**
  - Un botón de cada lado hace aparecer el cubo del medio de un pozo.
  - Arriba, uno pisa cuatro botones en orden y le arma plataformas al que cruza, que después le saca un piso.
  - Sigue un pozo con púas y tres cubos blancos: uno usó el del medio y el otro los dos restantes.
  - Final: un botón saca un escalón y otro sube la columna, que al soltarlo baja despacio. Uno se achica, sube y espera junto a la columna; el otro cambia de botón y lo deja pasar. El de adentro pisa un botón que saca el escalón, y el otro corre con la lámpara antes de que cierre.
  - "−" y "+" cambian a quien los pisa, no al compañero.
- **10-2**
  - Pared de 3, botones que sacan escalón y repisa, resorte, y otra pared que uno pasa apilado para abrir desde atrás.
  - Al final, los ascensores. Cada símbolo del cartel dura unos 0,4 s.
- **10-3:** pasillo bajo, conducto para apilarse y resorte hacia el portal. Arriba a la izquierda, una caja que pide 2 tapa la lámpara.
- **10-4:** se baja por la derecha, se empuja entre 2 la caja del pozo, se toma la lámpara y se vuelve por el resorte y cuatro cubos.
- **Cubos blancos:** aguantan a quien los pisa, caen enteros en medio segundo o menos y no vuelven. En 11-3, unos 0,2 s después de pisarlos.

## Piezas
- **Alcanzan:** botón, compuerta, puente, resorte, caja, `crece`, `con` y `medida` (la de 4-4, para los tamaños de 10-1).
- **Nuevas:**
  - Ascensor con cartel: la secuencia de cada piso va en los datos del nivel. El azar sale de la simulación, sin reloj, para que todos vean lo mismo.
  - `cubo`: un piso suelto de una casilla, con `cae` en segundos; sin eso es firme. Por pieza, no por nivel como `~` con `sinVuelta`. Tiene que servir para 11-3: suelto en el aire, unos 0,2 s y sin vuelta.
  - `columna` en una plataforma con `dy`: ocupa todo el alto de su zona, para la de 10-1.
  - `oscuro: "piezas"`: sin radio, y permite cámara de sala. Los cinco niveles que usan `oscuro` con número no cambian.
  - `parejas` y `cambia`: dos personajes que cambian de dueño. `ocultas`: lo apagado no se ve.
- **Motor y dibujo que se tocaron:** `cubos.ts`, `figuras.ts` y `parejas.ts`, nuevos en `game/src/sim/sistemas/`, y `mundo.ts`, `armar.ts`, `foto.ts`, `tipos.ts`, `validar.ts`; `oscuridad.ts`, `camara.ts`, `escena.ts`, `mecanismos.ts`, `imagenes.ts` y `piezas/`; `oido.ts` y `validacion.ts`.

## Qué se supuso
- Que los que no manejan a nadie miran, y que siempre siguen los que menos jugaron, al azar entre los empatados. Puede tocarle una parte a dos bots juntos.
- Que nadie sigue con el mismo personaje, y que cada cambio pasa una sola vez.
- Que cada parte dura al menos 4 s, porque en 10-3 y 10-4 la caja y la lámpara se tocan casi juntas. El cambio que tuvo que esperar se hace cuando los dos jugaron algo.
- Que golpear la caja en "−" no hace nada.
- Que si arriba se caen los dos sin la lámpara, los ascensores vuelven abajo para probar de nuevo.
- Que en el piso al azar cada ascensor lleva su propio sorteo.
- Que los cubos de 10-1 aguantan 0,3 s.
- Que cada figura dura 0,43 s, y que la flecha vale 0,1 s más después de cambiar, por la demora de quien juega lejos.
- Que en 10-3 y 10-4 el último sube con un resorte que abre un botón de arriba: no se vio cómo sube en el original.
- Que en 10-3 las piezas se ven desde el principio: en las capturas parecen aparecer al descubrirlas.
- Que a la lámpara de 10-4 se entra por el túnel de la caja: en el cuadro final del original esa zona sale maciza.
- Que el cubo empieza a caer al pisarlo, no al dejarlo.
- Que en 10-1 y 10-2 el vacío devuelve al último suelo firme, como en todo "Clásicos", y las púas reinician.
- El orden exacto de 10-4.
- La altura y el largo de cada salto, medidos con el salto de acá.

## Sin confirmar
- Por qué cayeron los ascensores en el original: el cartel mostraba ↑ en el salto que los tiró. Un salto con △ no hizo nada.
- Si la repisa final de 10-1 se puede pasar con tamaño normal.

## Los bots
- Solo juegan cuando les toca un personaje. Si a una persona le tocó una parte y no hace nada, la esperan: no terminan por ella.
- 10-1: nadie cruza los cubos con alguien muy atrás, porque la cámara lo frena en el aire. Quien cae al pozo del principio vuelve a un pilar: si no quedó nadie más atrás, desde ahí va a apretar el botón. Se reparten los cubos: primero la capa de arriba, después los costados y al final el del medio. Los que sostienen algo se quedan hasta que pasan los demás; si una persona ya pisa un botón, es de ella.
- 10-2: en el foso, el de más adelante hace de apoyo. Cada uno toma un ascensor libre y golpea la caja solo con la flecha. Si una persona sube al de un bot, el bot se va al otro.
- 10-3 y 10-4: van de a uno por el resorte, y uno espera abajo para que el otro se le suba. En 10-4 tampoco arrancan antes que la persona.

## Para los niveles originales
- El cubo que se cae sirve para repartirse un camino que se gasta: hay que contar los pasos entre todos.
- Los ascensores con cartel piden a todos sin apilarse, y se entienden en un golpe.
- Cambiar de mano en cada tramo hace que un nivel para dos entretenga a ocho, pero los demás miran: tramos cortos.
- La columna deja pasar a uno solo por vez mientras otro la sostiene.
- Dos lugares donde uno espera y otro actúa van a menos de 23 casillas: más lejos, la cámara frena al que se mueve.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: "Mundo 10" de "Clásicos": cubos que se caen al pisarlos, cajas con figuras que hay que golpear a tiempo, dos niveles a oscuras y dos personajes que van cambiando de mano cuando son más.
- Decisiones: las de "Decidido por el usuario", con fecha 2026-12-26.
- Roadmap: marcar el mundo 10, y la mecánica de 10-2.
- `docs/referencia-coop.md`: en 10-1, cada botón de tamaño cambia a quien lo pisa, no al compañero.
