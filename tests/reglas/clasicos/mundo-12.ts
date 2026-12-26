// "Clásicos", mundo 12: lo que se le pide a sus niveles.
import assert from 'assert';
import { ANCHO_VISTA, DER, Mundo, SALTAR, T } from '../../../game/src/sim/mundo';
import { nada } from '../../bots';
import { MUNDO_12 } from '../../personas-clasicos/mundo-12';
import { correr, niveles, prueba } from '../../marco';
import { deciden } from './comun';

const leer = (id: string) => niveles.find((n) => n.id === id)!;

deciden(MUNDO_12, (id) => ({ bots: id === 'clasico-12-3' ? [1, 4, 7] : [1, 2, 3, 5, 7], intentos: id === 'clasico-12-3' ? 1 : 2 }));

prueba('12-3: va a 7 casillas por segundo, quien no vuela choca y frena al llegar al portal', () => {
  const n = leer('clasico-12-3.json'), m = new Mundo(n, [1, 2]);
  correr(m, 60, nada);
  assert(Math.abs(m.camara() - 7 * T) < 3, `en un segundo avanzó ${m.camara()}`);
  correr(m, 600, nada);
  assert.strictEqual(m.fase, 'derrota');
  assert(m.portal.x > m.ancho - ANCHO_VISTA, 'el portal entra en la última pantalla');
});
prueba('12-3: los ocho salen en el aire, en fila y dentro de la pantalla', () => {
  const js = new Mundo(leer('clasico-12-3.json'), [1, 2, 3, 4, 5, 6, 7, 8]).jugadores;
  assert(js.every((j) => j.x >= 0 && j.x + j.w <= ANCHO_VISTA && j.y > 0), 'dentro');
  assert.strictEqual(new Set(js.map((j) => j.x)).size, 8, 'uno por lugar');
});
prueba('12-4: desde el borde, uno solo no cruza el pozo por más tarde que salte', () => {
  const n = leer('clasico-12-4.json');
  for (let de = 33 * T - 16; de <= 33 * T; de++) {
    const m = new Mundo(n, [1, 2]), j = m.jugadores[0];
    j.x = 32 * T - 8; j.y = 8 * T - j.h;
    correr(m, 2, nada);
    let salto = false;
    for (let t = 0; t < 200 && m.fase === 'jugando'; t++) correr(m, 1, (q) => { salto = salto || j.x >= de; return DER | (salto ? SALTAR : 0); });
    assert(!m.botones[0].activo, `saltando desde ${de} apretó el botón`);
  }
});
prueba('12-4: el botón de la calavera, justo antes de la puerta, hace empezar de nuevo', () => {
  const n = leer('clasico-12-4.json'), m = new Mundo(n, [1, 2]), [b] = m.prohibidos, j = m.jugadores[0];
  assert(m.prohibidos.length === 1 && b.x < m.portal.x && m.portal.x - b.x < 10 * T, 'cerca de la puerta');
  j.x = b.x; j.y = 8 * T - j.h;
  correr(m, 3, nada);
  assert.strictEqual(m.fase, 'derrota');
});
prueba('12-4: los del final son dos gomosos, y el escalón no los deja salir hacia donde se espera', () => {
  const m = new Mundo(leer('clasico-12-4.json'), [1, 2]);
  assert.deepStrictEqual(m.bichos.map((b) => b.clase), [1, 1]);
  for (let t = 0; t < 1200; t++) {
    correr(m, 1, nada);
    assert(m.bichos.every((b) => b.x >= 61 * T && b.x + b.w <= 70 * T), `se escapó en el paso ${t}`);
  }
});
