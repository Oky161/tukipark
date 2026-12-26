# "Clásicos", mundo 11

Dos manos distintas: una pistola que guarda al compañero y lo suelta donde pega el tiro, y una aspiradora que lo sostiene en el aire. Los cuatro niveles están armados, con bots, encima de la rama del mundo 12. El usuario los probó el 2026-12-26 y pidió correcciones, que ya están hechas; falta que los pruebe de nuevo.

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|
| 11-1 "Te llevo guardado" | Uno guarda al otro, salta y lo tira por el hueco de media casilla; del otro lado, ese guarda al que se quedó y lo trae. La lámpara se toma saltando desde la cabeza de un compañero, el pozo se cruza igual, y quien cruzó trae a los demás y entra al portal con todos guardados. Con la pistola no hay salto de gracia al dejar un borde: alcanzaba para cruzar el pozo sin ayuda | Nada: se guardan en cadena | El pozo mide 3 también con más gente; en el original con 4 parecía de 3,5, sin confirmar |
| 11-2 "Aire de familia" | La mitad arranca encerrada bajo un techo, del otro lado de unas púas: los demás los aspiran. Suben el escalón en torre, siguen por el pasillo bajo y cruzan el pozo de 1 sosteniéndose. La lámpara está cerca del portal | Cuántos arrancan encerrados: la mitad | Lo de la mitad es supuesto |
| 11-3 "El que cruza lleva a todos" | La caja sirve de escalón. Uno guarda a los demás y cruza solo los tres cubos hasta la columna. Los tira contra la pared colgante y caen con la lámpara; él se tira y lo guardan en el aire. Ahí abajo hay vacío: si no lo agarran, reaparece en el último piso | Nada: se guardan en cadena | Nada a propósito |
| 11-4 "Paquete frágil" | Uno salta a la repisa y aspira la caja. El botón rojo está lejos de la caja, para que no le caiga encima: cuenta 10 s y recién ahí sale la plataforma, que va y vuelve. En el viaje se lleva la caja en el aire y se la suelta sobre el botón del pilar, que tarda 3 s en abrir el hoyo. Uno baja por la lámpara, sube aspirado y viajan al portal | La plataforma: 2 casillas hasta 4 jugadores, 4 desde 5, en pilas de dos | La plataforma chica mide 2 y no ≈2,3; el saliente del inicio mide 2 y está a 1 casilla de la repisa |

## Decidido por el usuario
Del 2026-12-26.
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

- **Correcciones después de probarlo:**
  - Las dos manos, del color del personaje pero más oscuras, con dibujo propio. El tiro, más chico y sin estela.
  - Al guardado no se lo ve encima de quien lo lleva: una parte de la pistola toma su color.
  - 11-1: la distancia del pozo queda; se saca el salto en el aire al caer de un borde.
  - La aspiradora alcanza menos.
  - 11-3: donde hay que darle en el aire no hay púas, hay vacío, y se reaparece en la última plataforma.
  - 11-4: la primera caja no cae en el botón de la izquierda, la plataforma va más rápido, el botón del medio es más lento, y se puede viajar parado en el borde sosteniendo la caja.

## Qué se ve en las capturas
- El mundo original se llama "Hand Gimmick". En 11-1 y 11-3 la bolita hace desaparecer al compañero y la mano toma su color; en 11-2 y 11-4 los puntitos van hacia la mano.
- Con cuatro se guardan en cadena, uno adentro del otro (55:00 a 55:07 del video de grupo).
- 11-3: los cubos se caen enteros unos 0,2 s después de pisarlos, y no se los ve volver.
- 11-4: la cuenta de 10 s demora la plataforma, no la frena. Con cuatro viajan dos abajo y dos encima. Que la caja abre el hoyo es deducido.

## Para construir
- Reglas `pistola` y `aspira`, y `demora` en el botón: `sistemas/pistola.ts`, `sistemas/aspiradora.ts` y `sistemas/mecanismos.ts`. Están en `docs/mecanicas.md`.
- El tiro que roza un hueco de media casilla se corre hasta 5 px y entra. Sin eso, embocarlo saltando pedía una puntería de dos cuadros.

## Qué se supuso
- Si el proyectil se va de cámara con alguien guardado, ese sigue guardado en la mano. También si donde choca no entra el cuerpo.
- "Impactar con algo" incluye paredes, piso, cajas y otros jugadores.
- La aspiradora también mueve cajas de 1, por lo visto en 11-4, y no hay que estar a la misma altura exacta.
- Para entrar al portal vale la lámpara de cualquiera de los guardados.
- Valores para ajustar jugando: proyectil a 7,5 casillas por segundo y uno por vez; aspiradora con 3 casillas de alcance (eran 4), a 6 por segundo; plataforma de 11-4 a 1 píxel por paso (era 0,7).
- "El botón del medio más lento" se tomó como que tarda 3 s en abrir el hoyo desde que cae la caja.
- El salto de gracia se saca en los dos niveles con pistola, no solo en 11-1.
- Con 3 y de 5 a 8 no hay video.

## Para decidir jugando
- 11-1: la pared del fondo queda fuera de la vista desde el borde del pozo, así que no se puede tirar al compañero contra ella para saltearse el salto desde la cabeza. Si se acorta el nivel, volver a mirarlo.

## Los bots
- Se reparten papeles (quien dispara, quien hace de escalón, quien aprieta) y ceden el que tome la persona; si nadie lo toma, lo hacen ellos después de esperar.
- 11-1: el de abajo se acomoda sin empujar, y si queda bajo el bloque de la lámpara se corre para que el otro pueda saltar.
- 11-1 y 11-3: un bot que lleva guardada a una persona la suelta contra la pared del fondo antes de entrar al portal, para que nadie gane sin tocar nada.
- 11-4: nadie sale de la llegada hasta que están todos, y si alguien quedó abajo bajan de la plataforma para ayudarlo. Si una persona se para en el saliente del inicio, el papel es suyo y no se lo sacan.
- Con mucha gente y una persona que se distrae, 11-4 puede llevar más de dos minutos, por las vueltas de la plataforma.

## Para los niveles originales
Lo que convendría llevarles cuando se revisen.
- Guardar a todos y cruzar uno solo: el camino que se gasta pone la responsabilidad en una persona y los demás la miran jugar.
- Un botón que tarda en actuar: da tiempo a acomodarse y hace falta estar listos, sin nadie quieto encima.
- Llevar algo sostenido en el aire arriba de un transporte: hay que soltarlo justo.
- Sostener al compañero sobre las púas: se lo ayuda con una tecla apretada, y soltarla sin querer es el accidente gracioso.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: "Clásicos" suma el "Mundo 11", con la pistola que guarda compañeros y la aspiradora que los sostiene en el aire.
- Tiempos (`node tools/tiempos.js`) y huellas de los cuatro niveles: los genera quien junta. Hasta entonces falla la prueba de los tiempos.
- Decisiones: las de "Decidido por el usuario", del 2026-12-26.
- `integrador` ya juntó una versión anterior de este mundo: hay que juntar de nuevo y rehacer huellas y tiempos de los cuatro niveles.
- Roadmap: marcar el mundo 11 como hecho.
- La falla de la huella de 10-3 con 5 y con 8 ya está arreglada en `integrador`.
