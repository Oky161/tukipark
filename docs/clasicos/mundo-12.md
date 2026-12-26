# "Clásicos", mundo 12

En construcción: 12-3 y 12-4 armados, probados una vez por el usuario y corregidos; 12-1 y 12-2 esperan el motor. El selector deja su lugar con "Próximamente". Antes de seguir, leer `como-hacer-un-mundo.md`.

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|
| 12-3 "A toda nave" | Volar en fila por siete túneles rojos a 7 casillas por segundo, juntar la lámpara entre el tercero y el cuarto y entrar al portal | Nada en el mapa: una nave por persona, y un choque reinicia a todos | Los dos túneles que en el original se mueven están quietos: no hay pieza que mueva paredes rojas. Los escalones de los túneles son de una casilla y no de ≈0,2 |
| 12-4 "El último paseo" | Saltar las púas, subir la escalera y cruzar el pozo saltando desde la cabeza de otro; quien cruza pisa el botón que saca el puente. Resorte y lámpara, un escalón donde juntarse, dos slimes, los cubos sobre púas, saltar el botón de la calavera y a la puerta | Nada en el mapa | El pozo mide 4 y no ≈3,7, para que nadie lo pase sin ayuda. Un escalón de una casilla antes de los slimes, que los encierra y deja un lugar seguro. Sin cartel de agradecimiento |

## Decidido por el usuario
Del 2026-12-26.
- 12-1: el botón rojo hace saltar la caja, como en el original.
- 12-1: el escudo queda siempre a la izquierda, no gira.
- 12-3: van todos en fila y un choque reinicia a todos, también con 7 y 8.
- 12-3: 7 casillas por segundo, como el original. Confirmado el 2026-12-26 con el nivel ya armado: queda en 7.
- 12-3: los túneles miden lo mismo para todos, sean cuantos sean.
- 12-4: el botón final reinicia el nivel.
- 12-4: sin cartel de agradecimiento.
- 12-4: el aviso del botón final es la calavera de siempre, sin texto.
- 12-4: los enemigos del final son slimes.
- Naves (4-2 y 12-3): más velocidad hacia la izquierda, para que parezca la misma para todos lados contando que el nivel avanza.
- Naves: el sprite mira siempre a la derecha.
- Selector: 12-3 y 12-4 van en su número, con "Próximamente" en 12-1 y 12-2.

## Qué se ve en las capturas
"≈" son medidas sobre las capturas.

**12-1**
- Dos rayos acostados salen de caños en la pared izquierda. Hay un botón rojo a la izquierda del inicio, un escalón, una caja de 1, un taco y la lámpara, por encima del rayo alto.
- El escudo es una barra vertical, siempre del lado izquierdo de quien lo lleva, aunque empuje a la derecha. Corta el rayo y deja libre lo que queda a su derecha. La caja y el taco también cortan el rayo bajo.
- Con 2: el del escudo baja la caja, se para encima y tapa el rayo bajo; el otro pasa al taco. Después el del escudo salta desde la cabeza del compañero y toma la lámpara. No usan el botón.
- Con 4, confirmado en el video (57:52 a 57:56 y 58:14 a 58:17): cada pisada del botón da un solo saltito de la caja, de ≈1 casilla y ≈0,3 s entre subir y bajar. Lleva para arriba a quien tenga encima. Mantenerlo apretado no la deja en el aire: hay que soltar y volver a pisar. El del escudo salta desde la caja levantada y toma la lámpara; el botón lo pisa otro, y los demás esperan junto al escalón.

**12-2**
- Un ventilador fijo cerca del inicio, un resorte, un ascensor de una casilla y la lámpara a ≈8. El segundo ventilador va sobre una plataforma que sube y baja, y sopla a la izquierda.
- Suben apilados, el de arriba toma la lámpara, aparece un piso sobre el pozo y vuelven todos. Que el piso aparezca por tomar la lámpara es deducido.

**12-3**
- Siete túneles rojos de ≈1,8 a 2,5 de alto. El segundo se mueve hacia arriba y el tercero hacia abajo, a ≈0,58 casillas por segundo. El cuarto sube y el quinto baja, en escaloncitos de ≈0,2. La lámpara está entre el tercero y el cuarto. No hay caja.
- La velocidad, ≈7, está medida sobre las capturas. El 4-2 original mide ≈4 y el nuestro va a 2.

**12-4**
- Un pozo con púas, una escalera y un pozo de ≈3,7. Del otro lado, un botón saca una plataforma que ayuda a los que faltan. Siguen un resorte a la lámpara, dos bichos, dos pocitos con cubos de 1 y el botón final, que se salta, antes de la puerta.
- En los dos videos nadie aprieta el botón final.

## Para construir
**Sin tocar el motor**, ya armados
- 12-3: regla `naves` y cámara `parejo`, como `levels/clasico-4-2.json`. Lo rojo va por casilla entera (`armar.ts`): escalones de 1, con el túnel más alto ahí. Los bots de 4-2 (`vuelo`, en `bots/clasicos/mundo-4.ts`) sirven de base, pero nadie puede cruzarse: no hay tiempo. La nave vuela a 3,75 casillas por segundo: por cada casilla que sube o baja, el nivel avanza casi dos, y de eso sale cuánto pueden correrse los túneles entre sí.
- 12-4: `puente` con `extiende`, resorte, bichos y botón prohibido `_`, que ya trae la calavera.

**Con el motor**, que hoy tiene el mundo 10: cuando se junte, avisa el chat director
- 12-1: escudo de lado fijo (hoy gira, `puesto` en `escudos.ts`); cajas que corten rayos (hoy solo los escudos, `alcanceDe`); botón que hace saltar una caja.
- 12-3: paredes rojas que suban y bajen, para los túneles 2 y 3.
- 4-2 y 12-3: más velocidad hacia la izquierda mientras la cámara avanza, en `navegar` (`sistemas/naves.ts`): `VEL` más la mitad de lo que avanza la cámara por paso. Hoy, medido en el nivel, 30 pasos a la izquierda dan −14 px en 4-2 y +26 en 12-3. Quedaría en ≈1,27 px por paso en 4-2 y ≈1,93 en 12-3, y sin sumar nada cuando la cámara frenó; permite más de un píxel por paso. Cambia a propósito la huella de `clasico-4-2`, y quizás su tiempo; hay que mirar que los bots de los dos no oscilen. Pedido del usuario: "dale un poco mas de velocidad para la izquierda, al estar moviendo se el nivel casi que ni se mueve el personaje, la idea es que parezca que se mueve a la misma velocidad para todos lados o sea teniendo en cuenta el movimiento del mismo nivel (aplicalo a todos los niveles de nave)".
- 12-2: ventilador sólido que viaje en una plataforma (el viento es una zona fija, `cintas.ts`); piso que aparezca al tomar la lámpara.
- Dibujo que tocan: `gravedad.ts` y `escena.ts`.

**Documentos de otro frente**
- `docs/referencia-coop.md` lo tiene reservado el mundo 9. Falta corregir ahí:
  - 12-1: son dos rayos y no púas; nadie se agacha; un botón hace saltar la caja.
  - 12-2: nadie planea y el viento estorba; suben apilados y al volver hay un piso nuevo.

## Qué se supuso
Con 3 y de 5 a 8 no hay video; la referencia de 4 está en `docs/escalado.md`.
- 12-1: siempre un escudo y la caja de 1.
- 12-2: el ascensor pide a todos, apilados; la lámpara sigue a 8.
- 12-3: una nave por persona.
- 12-4: sin cambios. Con uno quieto en el inicio no se encontró forma de ganar (`node tools/sin-uno.js`).

## Los bots
- 12-3: cada uno conserva su orden en la fila y solo se separa del vecino. Miran 15 casillas adelante y se ponen a la altura que sirve para lo que viene. La lámpara la busca el último que todavía llega, así la persona puede tomarla antes.
- 12-4: uno hace de escalón al borde del pozo y otro corre por su cabeza; ceden el papel que la persona tome. Se juntan antes del escalón y cruzan de a uno entre los slimes, rebotando si hace falta. El botón de la calavera lo saltan de a uno, y a quien se queda parado adelante lo pasan por arriba.
- Las personas simuladas no se distraen en 12-3, ni en 12-4 al borde de las púas, entre los slimes o al lado de la calavera: ahí soltar todo reinicia, y ningún bot lo arregla.
- Medido: en llano se cruzan unos 35 px, y con 3 casillas de caída, 63 solo y 78 desde la cabeza de otro. Un pozo de 4 (64 px) es el más chico que obliga a ayudarse.

## Para los niveles originales
Lo que convendría llevarles cuando se revisen.
- Un pozo de 4 casillas con caída del otro lado obliga a saltar desde la cabeza de otro, sin paredes con `crece`: quien cruza les acerca el piso a los demás.
- Un botón prohibido a pasos de la puerta, cuando ya se da por ganado.
- En los niveles de naves, los bots no tienen que cruzarse entre sí.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: 12-3 y 12-4 en "Clásicos".
- Hasta que estén 12-1 y 12-2 falla la prueba de los tiempos (`node tools/tiempos.js`), que genera quien junta. No juntar esta rama antes.
- Decisiones: las de "Decidido por el usuario".
- Roadmap: marcar el mundo 12 y juntar "Para los niveles originales" de los mundos 3 a 12 en la sección que ya existe.
