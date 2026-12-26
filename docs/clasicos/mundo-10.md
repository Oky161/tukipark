# "Clásicos", mundo 10

Tamaños, ascensores que se suben saltando a tiempo y dos niveles a oscuras.

**Estado:** consultas respondidas el 2026-12-26. Sin construir: espera el motor, que tiene el mundo 9. Antes de empezar, leer `como-hacer-un-mundo.md`.

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|
| 10-1 | Ver "Qué se vio" | Más cubos blancos, para repartírselos | |
| 10-2 | Ver "Qué se vio" | Un ascensor por jugador; paredes y lámpara más altas | |
| 10-3 | Ver "Qué se vio" | La caja pide a todos | |
| 10-4 | Ver "Qué se vio" | La caja pide a todos; más cubos blancos | |

## Decidido por el usuario
- **Ascensores de 10-2:**
  - Solo sirve saltar con ↑.
  - Primer piso: el cartel alterna ↑ y △. Segundo: ↑, △ y ✕, en ese orden. Tercero: las tres, al azar.
  - Se esperan entre piso y piso: el que ya subió queda en "−" y el piso siguiente arranca cuando subieron todos.
  - Si alguien salta con otra forma, bajan todos hasta abajo.
  - Uno por jugador, de 2 a 8.
- **Cubos blancos:** con 3 a 8 hay más, y no vuelven.
- **A oscuras (10-3 y 10-4):** se ven personajes, lámpara, portal, resorte y cubos blancos sueltos. Piso, paredes, cajas y sus números, no. Al ganar aparece el mapa entero.
- **Cajas que en el original piden 2:** piden a todos.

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
  - `cubo`: un piso suelto de una casilla, con `cae` en segundos y `vuelve`. Por pieza, no por nivel como `~` con `sinVuelta`. Tiene que servir para 11-3: suelto en el aire, unos 0,2 s y sin vuelta.
  - `oscuro: "piezas"`: sin radio, y permite cámara de sala. Los cinco niveles que usan `oscuro` con número no cambian.
- **Motor y dibujo que se tocan:** sistemas nuevos en `game/src/sim/sistemas/`, y `mundo.ts`, `armar.ts`, `foto.ts`, `tipos.ts`, `validar.ts`; `oscuridad.ts`, `camara.ts`, `escena.ts`, `explicaciones.ts` y `piezas/mecanismos.ts`.

## Qué se supuso
- Todo lo de 3 a 8 que no está en "Decidido por el usuario": el original es solo para dos.
- Que saltar con el cartel en "−" no hace nada.
- Que en el piso al azar cada ascensor lleva su propio sorteo.
- Que en 10-1 se achica uno solo y los demás pasan por la columna.
- Que el cubo empieza a caer al pisarlo, no al dejarlo.
- El orden exacto de 10-4.

## Sin confirmar
- Por qué cayeron los ascensores en el original: el cartel mostraba ↑ en el salto que los tiró. Un salto con △ no hizo nada.
- Si la repisa final de 10-1 se puede pasar con tamaño normal.

## Los bots

## Para los niveles originales
Lo que convendría llevarles cuando se revisen.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog:
- Decisiones: las de "Decidido por el usuario", con fecha 2026-12-26.
- Roadmap: marcar el mundo 10.
