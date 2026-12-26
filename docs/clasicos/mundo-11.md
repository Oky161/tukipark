# "Clásicos", mundo 11

Dos manos distintas: una pistola que guarda al compañero y lo dispara, y una aspiradora que lo sostiene en el aire.

**Estado:** consultas respondidas el 2026-12-26. Sin construir: por condición del usuario, espera a que el mundo 10 esté publicado. Antes de empezar, leer `como-hacer-un-mundo.md` y `analisis-11.md`, el análisis previo, que está sin commit en esta copia. Donde no coincidan, manda "Decidido por el usuario".

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|

## Decidido por el usuario
- **Van las dos manos**, como en el original. La `mano` de siempre y sus niveles no cambian.
- **Pistola (11-1 y 11-3):**
  - Dispara un proyectil, y a quien impacta lo guarda.
  - Con alguien guardado también dispara un proyectil, no al jugador. Al impactar con algo, ahí aparece el que estaba guardado.
  - Si el proyectil se va de cámara sin impactar, se puede volver a disparar. No hay alcance fijo: las 9 casillas del análisis no corren.
  - Se puede guardar a quien ya guarda a otro, sin límite.
  - El guardado no sale por su cuenta: solo si lo disparan.
- **Aspiradora (11-2 y 11-4):** sostiene a un compañero en el aire mientras se mantiene Acción. Al soltar, cae.
- **Plataforma de 11-4 con 5 a 8:** más ancha, de unas 2,3 a unas 4 casillas, en pilas de dos.
- **Cubos blancos de 11-3:** la pieza `cubo` que hace el mundo 10. Acá, unos 0,2 s y sin vuelta.

## Qué se supuso
- Que si el proyectil se va de cámara con alguien guardado, ese sigue guardado en la mano.
- Que "impactar con algo" incluye paredes, piso, cajas y otros jugadores.
- Que la aspiradora también mueve cajas de 1, por lo visto en 11-4.
- Valores para ajustar jugando: proyectil a 8 casillas por segundo y uno por vez; aspiradora con 4 casillas de alcance, a 6 por segundo.

## A revisar al construir
- 11-1 sin alcance fijo: que disparar de un lado al otro del pozo, contra una pared, no saltee la parte de cruzarlo.

## Los bots

## Para los niveles originales
Lo que convendría llevarles cuando se revisen.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: "Clásicos" suma el "Mundo 11", con la pistola que guarda compañeros y la aspiradora. Se completa al construir.
- Decisiones: las de "Decidido por el usuario", del 2026-12-26.
- Roadmap: marcar el mundo 11 como hecho.
