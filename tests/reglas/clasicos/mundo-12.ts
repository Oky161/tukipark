// "Clásicos", mundo 12: lo que se le pide a sus niveles.
import assert from 'assert';
import { ANCHO_VISTA, DER, IZQ, Mundo, SALTAR, T } from '../../../game/src/sim/mundo';
import { nada } from '../../bots';
import { moverRojas } from '../../../game/src/sim/sistemas/rojas';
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
prueba('12-1: el botón rojo hace saltar la caja, una vez por pisada', () => {
  const m = new Mundo(leer('clasico-12-1.json'), [1, 2]), [c] = m.bloques, b = m.botones.find((q) => q.canal === c.salta!.canal)!, j = m.jugadores[0], y = c.y;
  j.x = b.x + 4; j.y = b.y + b.h - j.h;
  let alto = 0, saltos = 0, antes = true;
  for (let t = 0; t < 200; t++) { correr(m, 1, nada); alto = Math.max(alto, y - c.y); if (antes && c.y < y) saltos++; antes = c.y >= y; }
  assert(alto > T - 4 && alto < 2 * T, `subió ${alto}`);
  assert(saltos === 1 && c.y === y, `saltó ${saltos} veces y quedó en ${c.y}`);
});
prueba('12-1: el escudo queda a la izquierda, mire para donde mire quien lo lleva', () => {
  const m = new Mundo(leer('clasico-12-1.json'), [1, 2]), [e] = m.escudos, j = m.jugadores[0];
  e.de = j.id;
  for (const tecla of [DER, IZQ]) {
    correr(m, 12, (_, q) => (q === j ? tecla : 0));
    assert(e.x + e.w / 2 < j.x + j.w / 2, `yendo con ${tecla} quedó en ${e.x - j.x}`);
  }
});
prueba('12-2: el ventilador del piso frena como una pared y el otro sube y baja con su plataforma', () => {
  const m = new Mundo(leer('clasico-12-2.json'), [1, 2]), fijo = m.vientos.find((v) => v.macizo)!, movil = m.vientos.find((v) => v.sobre)!, j = m.jugadores[0], ys = new Set<number>();
  for (let t = 0; t < 500; t++) {
    correr(m, 1, (_, q) => (q === j ? DER : 0));
    ys.add(Math.round(movil.y));
    assert.strictEqual(movil.y + movil.h, movil.sobre!.y, 'despegado de la plataforma');
  }
  assert(j.x + j.w <= fijo.macizo!.x, `lo atravesó: ${j.x}`);
  assert(Math.max(...ys) - Math.min(...ys) > 3 * T, 'no viajó');
});
prueba('12-2: el piso sobre el pozo aparece al tomar la lámpara', () => {
  const m = new Mundo(leer('clasico-12-2.json'), [1, 2]);
  correr(m, 60, nada);
  assert(m.puentes.length === 2 && m.puentes.every((p) => !p.firme), 'antes no está');
  m.farol.de = 1;
  correr(m, 60, nada);
  assert(m.puentes.every((p) => p.firme), 'no apareció');
});
prueba('12-3: hay túneles que se mueven y nunca se cierran', () => {
  const m = new Mundo(leer('clasico-12-3.json'), [1, 2]), van = m.rojas.filter((r) => r.va), ys = van.map((r) => new Set([r.y]));
  assert(van.length > 0, 'ninguno se mueve');
  m.encuadre = van[0].x - ANCHO_VISTA - 1; moverRojas(m);
  assert(van.every((r, i) => ys[i].has(r.y) && r.va!.falta), 'arrancó antes de verse');
  m.encuadre = 1e6;
  for (let t = 0; t < 600; t++) {
    moverRojas(m);
    van.forEach((r, i) => {
      ys[i].add(r.y);
      // En su columna, el hueco más grande entre una pared y la que sigue.
      const pila = m.rojas.filter((q) => q.x < r.x + r.w && q.x + q.w > r.x).sort((a, b) => a.y - b.y);
      let abajo = 0, hueco = 0;
      for (const q of pila) { hueco = Math.max(hueco, q.y - abajo); abajo = Math.max(abajo, q.y + q.h); }
      assert(hueco >= 2 * T, `se cierra en ${r.x / T}: quedan ${hueco}`);
    });
  }
  assert(ys.every((s) => s.size > 5), 'alguno quedó quieto');
  assert(van.every((r) => !r.va!.falta), 'alguno no se detiene');
});
