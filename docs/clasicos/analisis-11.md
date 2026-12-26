# Análisis previo del mundo 11

Informe del agente que miró las capturas, el 2026-12-26, sobre la 1.14.5. Temporal: lo que sirva pasa a `mundo-11.md` y este archivo se borra.

**Mundo 11: entendido, sin construir nada.** Vi las cuatro planchas, el video de cada nivel y el de cuatro jugadores (52:20–57:18). No cambié archivos del proyecto ni corrí pruebas.

## La habilidad
El mundo se llama "Hand Gimmick" (53:52 del video de cuatro). Todos llevan una mano, pero son **dos manos distintas**.

**A. Mano que guarda y dispara (11-1 y 11-3)**
- Tira una bolita horizontal. Si toca a un compañero, este desaparece y la mano toma su color (11-1, 21,7–22,0 s).
- Otro disparo lo lanza hecho bolita, que pasa por huecos donde el cuerpo no entra. Al chocar, reaparece ahí (11-1, 23,2–23,8 s; 11-3, 28,0–29,3 s).
- Si no choca, sigue en la mano (11-1, 39–50 s). Que "vuelve" lo deduzco.
- Se puede guardar a quien ya guarda a otro: rojo en verde, verde en amarillo, amarillo en azul (55:00–55:07).

**B. Mano que aspira (11-2 y 11-4)**
- Los puntitos van **hacia** la mano. Atrae compañeros flotando (11-2, 2,7–3,45 s) y cajas (11-4, 15,5–17 s).
- Dos que se aspiran quedan pegados y no caen (11-2, 19–25 s).

## Cómo se resuelve cada uno
- **11-1:** uno guarda al otro, salta y lo dispara por el hueco; ya del otro lado, ese lo trae. La lámpara se toma saltando desde la cabeza del compañero, y el pozo de unas 3 casillas se cruza igual. El que cruzó trae al otro y entra al portal con él guardado.
- **11-2:** uno aspira al que está en un hueco con techo, sobre púas. Suben el escalón en torre, siguen por el pasillo y cruzan el pozo de 1 aspirándose mutuamente. La lámpara está sobre el portal.
- **11-3:** la caja sirve de escalón. Uno guarda al otro y cruza solo los tres cubos hasta la columna. Lo dispara hacia la lámpara; choca con la pared y cae con ella. El de arriba se tira y el de abajo lo guarda en el aire (62 s).
- **11-4:**
  - Uno salta a la plataforma y aspira la caja "1".
  - El botón rojo cuenta 10 s y **recién al terminar sale la plataforma**, que va y vuelve.
  - En el viaje, la caja se sostiene con la mano pasado el borde y se suelta sobre un botón en un pilar (38,75 s). Al volver, el hoyo está abierto: que lo abre la caja lo deduzco.
  - Uno baja por la lámpara, aprieta otra vez el botón y sube aspirado. Viajan al portal.

## ¿Alcanza nuestra `mano`?
No, para ninguna de las dos. La nuestra lanza el cuerpo entero a distancia fija, siempre lo suelta al final, no agarra a quien ya lleva a otro y no mueve cajas (`game/src/sim/sistemas/brote.ts`, `habilidades.ts` ~82-101, `jugador.ts` ~252-267). La usan 9 niveles que no deben cambiar.

Propuesta, con valores iniciales para ajustar jugando:

| | A: opción nueva de `mano` | B: regla nueva `aspira` |
|---|---|---|
| Uso | un toque por disparo | mantener Acción |
| Alcance | 9 casillas | 4 casillas |
| Velocidad | 8 casillas/s | 6 casillas/s |
| Cadencia | una bolita por vez | continua |
| Mueve | un compañero, con los que lleve | al primer compañero, o caja que pide 1 |
| Al final | aparece al chocar; si no, vuelve | queda pegado y sostenido en el aire |

También hacen falta un botón con demora (`demora: 10`; el nuestro con tiempo actúa al apretarlo) y la caja sostenida fuera de la plataforma.

## Cubos blancos de 11-3
Son pisos de una casilla que **se caen enteros unos 0,2 s después de pisarlos** (23,7–24,1 s), y no los vi volver. Por eso cruza uno solo con los demás guardados. Nuestro piso frágil `~` con `sinVuelta` se parece, pero tarda 0,75 s y se rompe en pedazos. El 11 necesita cubos sueltos en el aire, de caída rápida y sin vuelta.

En `10-1.jpeg` (31 s) hay cubos parecidos, apilados en un pozo con púas; no confirmé que sean la misma pieza. El título de esa captura dice "Level 1-2": conviene que el agente del 10 lo revise. El 10 todavía no dejó nada hecho.

## Correcciones a documentos
- `docs/referencia-coop.md`:
  - 11-1: guarda y dispara por un hueco bajo, no por arriba de la pared.
  - 11-2: aspirar, no empujar ni `cuerda`.
  - 11-3: la misma mano que 11-1, no una burbuja.
  - 11-4: la cuenta demora la plataforma; el hoyo lo abre la caja.
- `docs/escalado.md`: en 11-3 los cubos no "se fijan con un disparo", se caen.

## De 2 a 8
Visto con cuatro: 11-3 no cambia y se guardan en cadena; en 11-4 van dos en la plataforma y dos encima. **Supuestos** para 5 a 8:
- 11-1 y 11-3: igual, en cadena.
- 11-2: más huecos de salida, en fila.
- 11-4: plataforma más ancha (decisión 4).

## Qué tocaría la construcción
- **Motor**, hoy reservado por "observaciones": `sistemas/brote.ts`, `habilidades.ts`, un `aspira.ts` nuevo, `mecanismos.ts`, `jugador.ts`, `mundo.ts`, `tipos.ts`, `foto.ts`, `validar.ts`.
- **Cliente:** dibujo, sonido, `explicaciones.ts`.
- **Mundo:** `levels/clasico-11-1..4.json`, `levels/orden.json`, `game/src/bots/clasicos/mundo-11.ts`, `tests/personas-clasicos/mundo-11.ts`, `tests/reglas/clasicos/mundo-11.ts`, `docs/clasicos/mundo-11.md`, `docs/mecanicas.md`, y `ROADMAP.md` de la carpeta principal.

## Decisiones del usuario
1. **Habilidades:** a) las dos, como el original (**recomendada**); b) solo A, rediseñando 11-2 y 11-4; c) nuestra `mano` actual, con otros recorridos.
2. **Guardar a quien ya guarda a otro:** a) sí, sin límite (**recomendada**: es lo que hace posible 11-3 con más de dos); b) uno por mano, con más cubos según cuántos juegan.
3. **Disparo que no choca:** a) vuelve a la mano (**recomendada**); b) aparece al final del alcance, lo que permitiría cruzar el pozo de 11-1 sin saltar.
4. **Plataforma de 11-4 con 5 a 8:** a) de unas 2,3 a unas 4 casillas, en pilas de dos (**recomendada**); b) igual, con torres altas; c) dos viajes.
5. **Cubos blancos:** a) pieza única hecha en el 10 y reutilizada acá (**recomendada**, si allá también se caen); b) opción rápida del piso frágil, hecha en el 11.

## Sin confirmar
- El alcance máximo exacto de cada mano: los valores salen de medir cuadros.
- Si hay que mantener apretado para aspirar: lo deduzco de los puntitos continuos.
- Si los cubos vuelven después de un rato.

**Para empezar faltan tres cosas:** estas respuestas, el mundo 10 publicado y el motor libre.
