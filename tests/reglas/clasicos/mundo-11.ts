// "Clásicos", mundo 11: la pistola, la aspiradora, el botón que cuenta antes, y lo que se le pide a sus niveles.
import assert from 'assert';
import { ACCION, DER, IZQ, Mundo, SALTAR, T } from '../../../game/src/sim/mundo';
import { nada } from '../../bots';
import { mini } from '../../escenas';
import { correr, enOrden, prueba, validar } from '../../marco';
import { MUNDO_11 } from '../../personas-clasicos/mundo-11';
import { deciden } from './comun';

const nivel = (id: string) => enOrden().find((n) => n.id === id)!;
/** Un toque de Acción de uno solo, y después nadie toca nada. */
const toca = (m: Mundo, id: number, pasos: number) => { correr(m, 1, (_, j) => (j.id === id ? ACCION : 0)); correr(m, pasos, nada); };
const pie = (m: Mundo, i: number, k: number, f: number) => Object.assign(m.jugadores[i], { x: k * T, y: f * T - 14, vy: 0 });

prueba('pistola: el tiro guarda a quien toca y el siguiente lo deja donde choca', () => {
  const n = mini(['...........LG', '.............', 'P........#...', '#############'], {}, { pistola: true });
  assert.deepStrictEqual(validar(n), []);
  const m = new Mundo(n, [1, 2]), [a, b] = m.jugadores;
  pie(m, 0, 1, 3); pie(m, 1, 4, 3); a.dir = 1;
  toca(m, 1, 1);
  assert.strictEqual(m.disparos.length, 1); assert.strictEqual(b.en, 0, 'no es al instante');
  toca(m, 1, 60);
  assert.strictEqual(b.en, 1, 'lo guarda');
  correr(m, 30, (_, j) => (j.id === 2 ? SALTAR | DER : 0));
  assert.strictEqual(b.en, 1, 'no sale por su cuenta');
  toca(m, 1, 100);
  assert.strictEqual(b.en, 0); assert.strictEqual(b.x + b.w, 9 * T, 'aparece contra la pared'); assert.strictEqual(b.y + b.h, 3 * T);
  // Se guarda en cadena, y vuelve a salir con quien llevaba.
  const c = new Mundo(n, [1, 2, 3]);
  c.jugadores.forEach((j, i) => { pie(c, i, 1 + 2 * i, 3); j.dir = 1; });
  toca(c, 2, 40); assert.strictEqual(c.jugadores[2].en, 2);
  toca(c, 1, 40); assert.strictEqual(c.jugadores[1].en, 1); assert.strictEqual(c.jugadores[2].en, 2);
  toca(c, 1, 100); assert.strictEqual(c.jugadores[1].en, 0); assert.strictEqual(c.jugadores[2].en, 2);
});
prueba('pistola: fuera de cámara no suelta a nadie, y se entra al portal con los guardados', () => {
  const n = mini(['.'.repeat(60), '.'.repeat(60), `PLG${'.'.repeat(57)}`, '#'.repeat(60)], {}, { pistola: true });
  const m = new Mundo(n, [1, 2, 3]), [a, b, c] = m.jugadores;
  [30, 32, 34].forEach((k, i) => { pie(m, i, k, 3); m.jugadores[i].dir = 1; });
  toca(m, 2, 30); toca(m, 1, 30);
  assert.strictEqual(b.en, 1);
  toca(m, 1, 10); assert.strictEqual(m.disparos.length, 1);
  toca(m, 1, 100); assert.strictEqual(m.disparos.length, 0); assert.strictEqual(b.en, 1);
  m.farol.de = c.id; a.x = m.portal.x + 4;
  correr(m, 5, nada); correr(m, 2, (_, j) => (j.id === 1 ? SALTAR : 0));
  assert(m.jugadores.every((j) => j.dentro), 'entran los tres');
});
prueba('pistola: el tiro que roza un hueco de media casilla entra, y el que pasa lejos no', () => {
  const n = mini(['......#....LG', '......#......', 'P.....=......', '#############'], {}, { pistola: true });
  for (const [y, pasa] of [[36, true], [31, false]] as [number, boolean][]) {
    const m = new Mundo(n, [1, 2]);
    pie(m, 0, 3, 3); pie(m, 1, 9, 3); m.jugadores[0].dir = 1;
    toca(m, 1, 1);
    m.disparos[0].y = y;
    correr(m, 60, nada);
    assert.strictEqual(m.jugadores[1].en === 1, pasa, `a la altura ${y}`);
  }
});
prueba('aspiradora: trae, sostiene en el aire mientras se aprieta y suelta', () => {
  const n = mini(['...........LG', '.............', 'P............', '####....#####', '####....#####', '####....#####', '#############'], {}, { aspira: 4 });
  assert.deepStrictEqual(validar(n), []);
  const m = new Mundo(n, [1, 2]), [a, b] = m.jugadores;
  pie(m, 0, 3.25, 3); pie(m, 1, 8, 3); a.dir = 1;
  const uno = (_: Mundo, j: { id: number }) => (j.id === 1 ? ACCION : 0);
  correr(m, 90, uno);
  assert.strictEqual(b.x, a.x + a.w, 'pegado'); assert.strictEqual(b.y, a.y, 'no cae');
  correr(m, 60, uno); assert.strictEqual(b.y, a.y);
  // Caminando para atrás se lo lleva, sin darse vuelta.
  correr(m, 40, (_, j) => (j.id === 1 ? ACCION | IZQ : 0));
  assert.strictEqual(a.dir, 1); assert(b.x - a.x - a.w <= 2);
  correr(m, 46, (_, j) => (j.id === 1 ? ACCION | DER : 0));
  correr(m, 60, nada);
  assert(b.y > a.y + T, 'al soltar cae');
});
prueba('aspiradora: dos en el aire no se sostienen, pero uno con piso sí', () => {
  const con = (hueco: number) => mini(['...........LG', '.............', 'P............', `####${'.'.repeat(hueco)}${'#'.repeat(9 - hueco)}`, `####${'.'.repeat(hueco)}${'#'.repeat(9 - hueco)}`, '#############'], {}, { aspira: 4 });
  const cruza = (hueco: number) => {
    const m = new Mundo(con(hueco), [1, 2]), [a, b] = m.jugadores;
    pie(m, 0, 2, 3); pie(m, 1, 3, 3); a.dir = 1; b.dir = -1;
    correr(m, 10, () => ACCION);
    correr(m, 150, () => ACCION | DER);
    return m.jugadores.every((j) => j.y + j.h === 3 * T && j.x > (4 + hueco) * T - 2);
  };
  assert(cruza(1), 'pegados pasan un pozo de uno'); assert(!cruza(4), 'no vuelan');
});
prueba('aspiradora: también mueve cajas de uno', () => {
  const m = new Mundo(mini(['...........LG', '.............', 'P.....B......', '#############'], { B: { tipo: 'bloque', empuje: 1 } }, { aspira: 4 }), [1, 2]), [a] = m.jugadores;
  pie(m, 0, 3, 3); a.dir = 1;
  correr(m, 60, (_, j) => (j.id === 1 ? ACCION : 0));
  assert.strictEqual(m.bloques[0].x, a.x + a.w);
  const x = a.x;
  correr(m, 30, (_, j) => (j.id === 1 ? ACCION | DER : 0));
  assert.strictEqual(a.x, x + 30); assert.strictEqual(m.bloques[0].x, a.x + a.w);
});
prueba('el botón con demora cuenta y recién después se activa', () => {
  const n = mini(['...........LG', '.............', 'P...BB.......', '#############'], { B: { tipo: 'boton', canal: 'a', requiere: 1, modo: 'tiempo', segundos: 2, demora: 1 }, C: { tipo: 'compuerta', canal: 'a' } } as never);
  n.mapa[2] = 'P...BB...C...';
  assert.deepStrictEqual(validar(n), []);
  const m = new Mundo(n, [1, 2]);
  pie(m, 0, 4, 3);
  correr(m, 30, nada); assert(!m.botones[0].activo); assert.strictEqual(m.foto().botones[0].espera, true);
  correr(m, 60, nada); assert(m.botones[0].activo);
  correr(m, 130, nada); assert(!m.botones[0].activo, 'quedarse encima no lo repite');
});
prueba('con modo fijo, la demora también cuenta antes, y queda activo para siempre', () => {
  const n = mini(['...........LG', '.............', 'P...BB...C...', '#############'], { B: { tipo: 'boton', canal: 'a', requiere: 1, modo: 'fijo', demora: 1 }, C: { tipo: 'compuerta', canal: 'a' } } as never);
  assert.deepStrictEqual(validar(n), []);
  const m = new Mundo(n, [1, 2]);
  pie(m, 0, 4, 3);
  correr(m, 50, nada); assert(!m.botones[0].activo); assert.strictEqual(m.foto().botones[0].espera, true);
  correr(m, 15, nada); assert(m.botones[0].activo);
  pie(m, 0, 1, 3); correr(m, 20, nada); pie(m, 0, 4, 3); correr(m, 20, nada);
  assert(m.botones[0].activo); assert(!m.foto().botones[0].espera, 'no vuelve a contar');
});
prueba('pistola: al caer de un borde ya no se puede saltar; sin ella, sí', () => {
  const sube = (reglas: object) => {
    const m = new Mundo(mini(['...........LG', '.............', 'P............', '#####........', '#####........', '#############'], {}, reglas), [1, 2]), [a] = m.jugadores;
    pie(m, 0, 4, 3); m.jugadores[1].x = T;
    for (let k = 0; k < 40 && (a.piso || !k); k++) correr(m, 1, (_, j) => (j.id === 1 ? DER : 0));
    correr(m, 1, nada); correr(m, 2, (_, j) => (j.id === 1 ? SALTAR : 0));
    return a.vy < 0;
  };
  assert(sube({})); assert(!sube({ pistola: true }));
});
prueba('11-1: el pozo del final no se cruza sin la cabeza de otro, salte donde salte', () => {
  for (let x = 425; x <= 450; x++) {
    const m = new Mundo(nivel('clasico-11-1'), [1, 2]), [a] = m.jugadores;
    Object.assign(a, { x: 400, y: 13 * T - 14 });
    correr(m, 3, nada);
    correr(m, 150, (_, j) => (j.id === 1 ? DER | (j.x >= x ? SALTAR : 0) : 0));
    assert(a.x < 31 * T - 12 || a.piso === false || a.muerto, `cruza saltando en ${x}`);
  }
});
prueba('aspiradora: en el borde de una plataforma que arranca, lo que sostiene no lo corre', () => {
  for (const [lado, dx] of [[1, 6], [-1, 6], [1, -6], [-1, -6]]) {
    const n = mini(['.....................LG', '.......................', '.......................', '.......pp..............', 'P......................', '#######################'],
      { p: { tipo: 'plataforma', dx, vel: 1, canal: 'k' } as never, B: { tipo: 'bloque', empuje: 1 }, r: { tipo: 'boton', canal: 'k', requiere: 1, modo: 'mantener' } }, { aspira: 3 });
    n.mapa[4] = 'P........B...r.........';
    const m = new Mundo(n, [1, 2]), [a, b] = m.jugadores, p = m.plataformas[0], caja = m.bloques[0];
    a.x = lado > 0 ? p.x + p.w - 5 : p.x - a.w + 5; a.y = p.y - a.h; a.dir = lado as 1;
    caja.x = lado > 0 ? a.x + a.w : a.x - caja.w; caja.y = p.y - caja.h;
    correr(m, 10, (_, j) => (j.id === 1 ? ACCION : 0));
    const donde = a.x - p.x;
    b.x = 13 * T; b.y = 5 * T - b.h;
    correr(m, 60, (_, j) => (j.id === 1 ? ACCION : 0));
    assert.notStrictEqual(p.x, p.desde, 'se mueve'); assert.strictEqual(a.x - p.x, donde, `lado ${lado}, va ${dx}`);
    assert(Math.abs(lado > 0 ? caja.x - a.x - a.w : a.x - caja.x - caja.w) <= 1, 'y no se despega');
  }
});
prueba('11-3: caer por el hueco devuelve a la última plataforma; 11-4: la caja no puede caer en el botón rojo', () => {
  const m = new Mundo(nivel('clasico-11-3'), [1, 2]), [a] = m.jugadores;
  pie(m, 0, 29, 8); correr(m, 3, nada); a.x = 33 * T;
  correr(m, 400, nada);
  assert.strictEqual(m.fase, 'jugando'); assert(a.x > 26 * T && a.x < 31 * T && a.piso, 'en la columna');
  const c = new Mundo(nivel('clasico-11-4'), [1, 2]), [q] = c.bloques, rojo = c.botones.find((b) => b.canal === 'va')!;
  q.x = 13 * T; q.y = 9 * T; correr(c, 200, nada);
  assert(q.y > 12 * T && !rojo.lleno && !rojo.espera, 'cae en las púas');
});

deciden(MUNDO_11, () => ({ bots: [1, 2, 3, 5, 7], intentos: 2 }));
