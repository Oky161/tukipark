# "Clásicos", mundo 9

Pelotas otra vez, de cuatro maneras: saltarlas, hacerlas rodar con el peso, romper paredes con la cabeza y llevarlas por el aire.

| Nivel | Cómo se resuelve | Qué cambia según cuántos juegan | Distinto de la referencia |
|---|---|---|---|
| 9-1 "Dejala pasar" | Un cañón tira pelotas a la altura del cuerpo. Todos las saltan, uno atrás del otro, para que lleguen al jarrón de la otra punta. Al tercer golpe se rompe, deja la lámpara y el cañón se calla | El mapa y los golpes son iguales. Con más, la ola de saltos es más larga | El jarrón se va rajando |
| 9-2 "Todo se inclina" | Tres vigas se inclinan juntas según cuánta gente hay en cada plato. La bolita tiene que ir a la derecha, a la izquierda y otra vez a la derecha, hasta el botón. Ahí aparece la lámpara | La inclinación depende de la diferencia dividida por cuántos juegan. Si son impares, el que sobra espera en el medio y sube de un lado o del otro | |
| 9-3 "A cabezazos" | Ocho pelotas quietas en fila. Con el casco se las larga contra las columnas de ladrillos para abrirse paso hasta la lámpara y el portal | Nada: mismas pelotas y ladrillos | |
| 9-4 "Que no toque el piso" | El cañón tira la pelota en arco. Se la llevan saltando, a cabezazos, hasta el jarrón, que se rompe al primer golpe | Nada. Con más, se reparten el camino | La sala es más ancha y más alta |

## Decidido por el usuario
- 9-1: la pelota que toca a alguien revienta, con la animación que ya había, y el cañón sigue tirando. No reinicia.
- 9-4: la que toca el piso revienta y sale otra. No reinicia.
- El jarrón aguanta tres golpes en 9-1, con grietas, y uno en 9-4.
- 9-2: la inclinación es proporcional a la diferencia de gente, con tope de 6,5° y un segundo para girar. La bolita que se pierde vuelve a salir al segundo.
- 9-3: si se pierden las ocho pelotas sin haber abierto el camino, el nivel se reinicia.
- Casco en 9-3 y también en 8-2: solo se le pega a la pelota con el casco. Si toca el cuerpo, revienta.
- Al probarlo (2026-12-26):
  - 9-1: un poco más rápido, y con el jarrón roto el cañón deja de tirar.
  - 9-2: la diana es siempre un círculo, aunque quede más chica.
  - 9-3: las pelotas van más lentas y a velocidad constante, sin sumar el envión de quien les pega. El casco vale de la mitad del cuerpo para arriba; de ahí para abajo, la pelota revienta.
  - 9-4: hasta que no revienta la pelota, el cañón no tira otra. La sala es más ancha. Sin saltar, la pelota apenas rebota: el envión lo da el salto.

## Qué se supuso
- Que en los cuatro el mapa es igual con 2 que con 8.
- Las velocidades y cada cuánto tira el cañón, estimadas de las capturas. En el original no se vio qué pasa si la pelota de 9-1 toca a alguien, ni cuántos golpes lleva el jarrón.
- 9-2: con uno de diferencia se inclina 6,5° si juegan 2, 4,3° con 3, 3,3° con 4, 2,6° con 5, 2,2° con 6, 1,9° con 7 y 1,6° con 8. El que salta en un plato no pesa mientras está en el aire.
- 9-3: cualquier pelota rompe ladrillos de cualquier color, y para no reiniciar alcanza con que todos puedan llegar al portal y alguno a la lámpara, saltando de a un ladrillo y huecos de hasta dos casillas.
- 9-3: también se reinicia si quedan pelotas quietas pero nadie las alcanza, ni ayudándose: por ejemplo, dos detrás de una pared de tres ladrillos.
- El casco vale si el medio de la pelota está en los 8 px de arriba del cuerpo, que mide 14. Con 9 casi nunca reventaba. Vale igual en 8-2.
- 9-1: el cañón tira cada 2,6 s a 5,8 casillas por segundo; antes, cada 3 s a 5.
- 9-3: la pelota va siempre a 5 casillas por segundo. Antes salía a 6 y, saltando, hasta al doble.
- 9-4: quieto, la pelota sube menos de media casilla; con el salto, algo más de tres. La sala pasó de 20 × 11 a 24 × 13, con el cañón y el jarrón en las puntas.
- 9-3: las pelotas esperan 12 px más abajo que en 8-2, para alcanzarlas de un salto.
- 9-3: falta un ladrillo del original, el de más arriba de la última boca, pegado al techo macizo: acá no había ángulo que lo alcanzara.
- 9-4 con 4 se ve reiniciar una vez a los pocos segundos y no se sabe por qué. Acá no se reinicia.

## Los bots
- 9-1: cada uno salta cuando la pelota le llega, así la ola sale sola. Con el jarrón roto, uno va por la lámpara y los demás la dejan pasar.
- 9-2: se reparten los platos según para dónde tiene que ir la bolita y qué tan rápido va; la frenan antes de cada borde. El que está más cerca de cada plato va a ese.
- 9-3: van hasta dos pelotas por el aire, y siempre una menos que los que juegan: con más, unos revientan las de otros. Cada uno va a la que cae más cerca y prueba, siguiendo el vuelo con sus rebotes, qué golpe rompe un ladrillo de los que abren el camino; si ninguno, mira también el golpe siguiente. Quien no la va a buscar se corre. Si a las que esperan ya no se llega desde ningún ladrillo, uno se para abajo y otro salta desde su cabeza. Si una persona tiene una pelota al lado se la dejan, pero a los 8 segundos sin ninguna en el aire la largan ellos. Para que el borde de la cámara no frene a nadie, se acercan cuando uno queda lejos.
- 9-3 es de puntería y se pierde seguido. En 90 partidas simuladas, más de ocho de cada diez se ganaron antes de los 3 minutos y todas menos cinco antes de los 5; lo más difícil es una persona con un solo bot. Por eso sus pruebas permiten hasta 9 minutos y varios reinicios.
- 9-4: cada uno va a donde baja la pelota y le pega saltando, para el lado del jarrón.
- Siempre se le deja la pelota a la persona que ya está debajo o va para ahí.

## Para los niveles originales
- El lanzapelotas, el jarrón y la balanza sirven sueltos en cualquier nivel.
- La balanza pide a todos si el peso que hace falta es el de todos: acá no, porque manda el original.

## Para publicar
Se pasa a su lugar al publicar, y esta sección se borra.
- Changelog: "Mundo 9" de "Clásicos": cañones, un jarrón, vigas que se inclinan con el peso y paredes para romper de cabeza. En "De cabeza" ahora llevan casco: si la pelota les toca el cuerpo, revienta.
- Decisiones: lo de "Decidido por el usuario", y el casco en 8-2.
- Roadmap: mundo 9 hecho, y las mecánicas de 9-1, 9-2 y 9-4.
