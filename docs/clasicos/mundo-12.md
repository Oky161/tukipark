# "Clásicos", mundo 12

Los cuatro niveles armados, con bots, encima de la rama del mundo 10. El usuario probó una vez 12-3 y 12-4, ya corregidos; 12-1, 12-2 y los túneles que se mueven de 12-3 están sin probar.

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|
| 12-1 "De a uno y tapados" | Quien lleva el escudo, fijo a la izquierda, tapa los dos rayos; la caja y el taco también cortan el bajo. Se avanza pegado a su derecha y la lámpara se toma saltando desde la cabeza de otro o desde la caja, que salta con el botón rojo | Nada en el mapa: siempre un escudo y una caja | El rayo alto va 4 px más arriba del medio de su casilla, para que el escudo lo tape justo |
| 12-2 "Contra el viento" | Saltar el ventilador del piso, tomar el resorte, subir todos apilados al ascensor y que el de arriba tome la lámpara. Aparece un piso sobre el pozo y se vuelve caminando contra el aire del ventilador que sube y baja | Nada en el mapa: el ascensor los pide a todos, de a dos por piso | El resorte lanza 5,5 y la plataforma del ventilador sube 4 y no 5: con más, uno solo llegaba a la lámpara. El piso que aparece al tomar la lámpara es deducido |
| 12-3 "A toda nave" | Volar en fila por siete túneles rojos a 7 casillas por segundo, juntar la lámpara entre el tercero y el cuarto y entrar al portal | Nada en el mapa: una nave por persona, y un choque reinicia a todos | El segundo y el tercer túnel se mueven, y miden 3 de alto en vez de los ≈1,8 a 2,5 del original. Los escalones de los otros son de una casilla y no de ≈0,2 |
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
- Selector: los cuatro van en su número.

## Qué se ve en las capturas
"≈" son medidas sobre las capturas.

**12-1**
- Dos rayos acostados salen de caños en la pared izquierda. Hay un botón rojo a la izquierda del inicio, un escalón, una caja de 1, un taco y la lámpara, por encima del rayo alto.
- El escudo es una barra vertical, siempre del lado izquierdo de quien lo lleva, aunque empuje a la derecha. Corta el rayo y deja libre lo que queda a su derecha. La caja y el taco también cortan el rayo bajo.
- Con 2: el del escudo baja la caja, se para encima y tapa el rayo bajo; el otro pasa al taco. Después el del escudo salta desde la cabeza del compañero y toma la lámpara. No usan el botón.
- Con 4, confirmado en el video (57:52 a 57:56 y 58:14 a 58:17): cada pisada del botón da un solo saltito de la caja, de ≈1 casilla y ≈0,3 s entre subir y bajar. Lleva para arriba a quien tenga encima. Mantenerlo apretado no la deja en el aire: hay que soltar y volver a pisar. El del escudo salta desde la caja levantada y toma la lámpara; el botón lo pisa otro, y los demás esperan junto al escalón.

**12-2**
- Un ventilador fijo cerca del inicio, un resorte, un ascensor de una casilla y la lámpara a ≈8. El segundo ventilador va sobre una plataforma que sube y baja, y sopla a la izquierda.
- Suben apilados, el de arriba toma la lámpara, aparece un piso sobre el pozo y vuelven todos. Que el piso aparezca por tomar la lámpara es deducido. Quien cae al pozo vuelve al último suelo firme, como en todo "Clásicos"; las púas reinician.

**12-3**
- Siete túneles rojos de ≈1,8 a 2,5 de alto. El segundo se mueve hacia arriba y el tercero hacia abajo, a ≈0,58 casillas por segundo. El cuarto sube y el quinto baja, en escaloncitos de ≈0,2. La lámpara está entre el tercero y el cuarto. No hay caja.
- La velocidad, ≈7, está medida sobre las capturas. El 4-2 original mide ≈4 y el nuestro va a 2.

**12-4**
- Un pozo con púas, una escalera y un pozo de ≈3,7. Del otro lado, un botón saca una plataforma que ayuda a los que faltan. Siguen un resorte a la lámpara, dos bichos, dos pocitos con cubos de 1 y el botón final, que se salta, antes de la puerta.
- En los dos videos nadie aprieta el botón final.

## Para construir
- 12-3: regla `naves` y cámara `parejo`. La nave vuela a 3,75 casillas por segundo: por cada casilla que sube o baja, el nivel avanza casi dos, y de eso sale cuánto pueden correrse los túneles entre sí. Nadie puede cruzarse: no hay tiempo.
- Paredes rojas que se mueven: `sistemas/rojas.ts`. Caja que salta: `sistemas/saltitos.ts`. Escudo de lado fijo: `sistemas/escudos.ts`. Ventilador que viaja y ventilador sólido: `armar.ts`, `cintas.ts` y `choques.ts`. Todo documentado en `docs/mecanicas.md`.
- Naves hacia la izquierda: `VEL` más la mitad de lo que avanza la cámara por paso, solo mientras avanza. Cambió a propósito la huella de `clasico-4-2`; su tiempo quedó igual.

## Qué se supuso
Con 3 y de 5 a 8 no hay video; la referencia de 4 está en `docs/escalado.md`.
- 12-1: siempre un escudo y la caja de 1. No se encontró forma de ganar solo ni con uno quieto en el inicio.
- 12-2: el ascensor pide a todos, apilados; la lámpara sigue a 8. Tampoco se gana solo ni con uno quieto.
- 12-3: una nave por persona.
- 12-4: sin cambios. Con uno quieto en el inicio no se encontró forma de ganar (`node tools/sin-uno.js`).

## Los bots
- 12-1: cada uno se queda a la derecha de algo que corte el rayo (escudo, caja o taco) y avanza cuando el de adelante deja lugar.
- 12-2: van en fila al resorte y saltan de a uno. En el ascensor se acomodan de a dos por piso. Si el primero es una persona que no se anima, pasa el que sigue. La lámpara la toma el que esté bien ubicado arriba.
- 12-3: cada uno conserva su orden en la fila y solo se separa del vecino. Miran 15 casillas adelante y se ponen a la altura que sirve para lo que viene. La lámpara la busca el último que todavía llega, así la persona puede tomarla antes.
- 12-4: uno hace de escalón al borde del pozo y otro corre por su cabeza; ceden el papel que la persona tome. Se juntan antes del escalón y cruzan de a uno entre los slimes, rebotando si hace falta. El botón de la calavera lo saltan de a uno, y a quien se queda parado adelante lo pasan por arriba.
- Las personas simuladas no se distraen en 12-3, ni en 12-2 del resorte hasta que aparece el piso, ni en 12-4 al borde de las púas, entre los slimes o al lado de la calavera: ahí soltar todo reinicia, y ningún bot lo arregla.
- Medido: en llano se cruzan unos 35 px, y con 3 casillas de caída, 63 solo y 78 desde la cabeza de otro. Un pozo de 4 (64 px) es el más chico que obliga a ayudarse.

## Para los niveles originales
Lo que convendría llevarles cuando se revisen.
- Un pozo de 4 casillas con caída del otro lado obliga a saltar desde la cabeza de otro, sin paredes con `crece`: quien cruza les acerca el piso a los demás.
- Un botón prohibido a pasos de la puerta, cuando ya se da por ganado.
- El canal `lampara`: el camino de vuelta cambia al tomarla, sin un botón de por medio.
- El ventilador que viaja: hay que elegir cuándo pasar, en vez de esperar un reloj.
- La caja que salta: quien pisa el botón ayuda desde lejos al que está encima.
- Un solo escudo para todos obliga a ir juntos y pegados sin ningún botón.
- En los niveles de naves, los bots no tienen que cruzarse entre sí.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: el mundo 12 entero en "Clásicos", y las naves de 4-2: más rápidas hacia la izquierda y siempre mirando a la derecha.
- Tiempos (`node tools/tiempos.js`) y huellas de los cuatro niveles: los genera quien junta. Hasta entonces falla la prueba de los tiempos.
- Decisiones: las de "Decidido por el usuario".
- Roadmap: marcar el mundo 12. "Para los niveles originales" de los mundos 3 a 10 y 12 ya está junto en su sección; falta sumar el 11.
