// Pelotas sin gravedad, con la regla `fronton`: esperan quietas en el aire, vuelan sin frenarse y salen según con qué parte del cuerpo y con cuánto envión se les pega.
import { ALTO, FRONTON, T, VEL } from '../constantes';
import { cx, cy, solapeX, toca } from '../geometria';
import { estallar } from './bolas';
import { afuera, paredEn, solido } from './choques';
import type { Mundo } from '../mundo';
import type { Caja, Jugador, Ladrillo, Pelota } from '../tipos';

export function pelotear(w: Mundo): void {
  const quedan = w.ladrillos.length;
  w.pelotas = w.pelotas.filter((p) => volar(w, p));
  // Rotos todos los ladrillos, ya no hacen falta.
  if (quedan && !w.ladrillos.length && !w.reglas.fronton!.camino) w.pelotas = [];
}

/** Perdidas todas con ladrillos sin romper, no hay cómo seguir. */
export function sinPelotas(w: Mundo): boolean {
  if (!w.reglas.fronton || !w.ladrillos.length) return false;
  if (!w.reglas.fronton.camino) return !w.pelotas.length;
  return w.pelotas.length ? encerrados(w) : !abierto(w);
}

/** Cuántas casillas para el costado se cuentan en un salto: de más, para no dar por perdido lo que todavía se puede. */
const VUELO = 3;
/** Lo que sube un salto, en píxeles. */
const SUBE = 25;
/** ¿Los ladrillos que quedan dejan pasar a cada uno, saltando de a una casilla, hasta el portal, y a alguno hasta la lámpara? Una pared de dos se pasa con ayuda, pero el último se quedaría atrás. */
function abierto(w: Mundo): boolean {
  const { llegan, casilla } = alcances(w);
  const luz = casilla(w.farol.x, w.farol.y), puerta = casilla(w.portal.x, w.portal.y + T);
  return llegan.every((v) => v.has(puerta)) && (w.farol.de >= 0 || llegan.some((v) => v.has(luz)));
}
/** ¿Quedaron las que esperan fuera del alcance de todos? Los que se pueden juntar se ayudan: cada uno suma su altura al salto del de arriba. */
function encerrados(w: Mundo): boolean {
  if (w.tick % 60 || w.pelotas.some((p) => p.vx || p.vy) || abierto(w)) return false;
  // Con ayuda se llega a más gente, y con más gente se sube más: se repite hasta que no cambia.
  let suben = w.presentes().map(() => 1);
  for (;;) {
    const { llegan, an } = alcances(w, suben), columnas = llegan.map((v) => new Set([...v.keys()].map((k) => k % an)));
    if (columnas.some((c) => w.pelotas.some((p) => c.has(Math.floor(cx(p) / T))))) return false;
    const mas = columnas.map((c, i) => {
      const juntos = columnas.filter((o, k) => k === i || [...o].some((x) => c.has(x))).length;
      return Math.max(suben[i], Math.floor(((juntos - 1) * ALTO + SUBE) / T));
    });
    if (mas.every((v, i) => v === suben[i])) return true;
    suben = mas;
  }
}
/** Las casillas a las que llega cada uno, subiendo de un salto las que dice `suben`: una, si va solo. */
function alcances(w: Mundo, suben: number[] = []): { llegan: Map<number, number>[]; casilla: (x: number, y: number) => number; an: number } {
  const an = Math.ceil(w.ancho / T), al = Math.ceil(w.alto / T), tapan = new Set(w.ladrillos.map((l) => Math.floor(l.y / T) * an + Math.floor(l.x / T)));
  const casilla = (x: number, y: number) => Math.floor(y / T) * an + Math.floor(x / T);
  const libre = (v: number) => v >= 0 && v < an * al && !tapan.has(v) && !solido(w, Math.floor(v / an), v % an);
  const llegan = w.presentes().map((j, i) => {
    // Cada lugar va con cuántas casillas para el costado le quedan en el aire: parado, las tiene todas.
    const mejor = new Map<number, number>(), van: [number, number][] = [];
    const suma = (v: number, queda: number) => {
      if (!libre(v)) return;
      const q = libre(v + an) ? queda : VUELO;
      if ((mejor.get(v) ?? -1) < q) { mejor.set(v, q); van.push([v, q]); }
    };
    suma(casilla(cx(j), cy(j)), VUELO);
    for (const [v, queda] of van) {
      suma(v + an, queda);
      if (!libre(v + an)) for (let n = 1; n <= (suben[i] ?? 1) && libre(v - n * an); n++) suma(v - n * an, VUELO);
      if (queda) { suma(v - 1, queda - 1); suma(v + 1, queda - 1); }
    }
    return mejor;
  });
  return { llegan, casilla, an };
}

/** Un paso de la pelota. `false` si se perdió: tocó el piso de abajo de todo, salió del mapa o, con casco, le dio al cuerpo de alguien. */
function volar(w: Mundo, p: Pelota): boolean {
  const casco = !!w.reglas.fronton!.casco;
  const le = w.presentes().filter((q) => toca(q, p)).sort((a, b) => Math.abs(cx(a) - cx(p)) - Math.abs(cx(b) - cx(p))).find((q) => golpear(w, p, q));
  if (le && casco && cy(p) >= le.y + FRONTON.casco) { estallar(w, p, false); return false; }
  p.rx += p.vx; p.ry += p.vy;
  while (Math.abs(p.rx) >= 1 || Math.abs(p.ry) >= 1) {
    if (Math.abs(p.rx) >= 1) { const s = Math.sign(p.rx); p.rx -= s; if (pega(w, p, s, 0)) { p.vx *= -1; p.rx = 0; } else p.x += s; }
    if (Math.abs(p.ry) >= 1) {
      const s = Math.sign(p.ry); p.ry -= s;
      if (s > 0 && p.y + p.h >= w.alto - T) { if (casco) estallar(w, p, true); return false; }
      if (pega(w, p, 0, s)) { p.vy *= -1; p.ry = 0; } else p.y += s;
    }
  }
  return !afuera(w, p, 1);
}

/** Hacia dónde sale, en radianes desde arriba, según con qué parte del cuerpo se le pega: con la cabeza, para arriba, más inclinada cuanto más lejos del medio; con el costado, casi acostada; con los pies, para abajo. */
function salida(p: Pelota, j: Jugador): number {
  const dx = cx(p) - cx(j), lado = Math.sign(dx) || Math.sign(p.vx) || j.dir;
  // Nunca derecha del todo: iría y vendría siempre por la misma columna.
  const cabeza = Math.max(FRONTON.minimo, Math.min(1, Math.abs(dx) / FRONTON.borde) * FRONTON.angulo);
  if (Math.abs(dx) <= j.w / 2) return lado * (cy(p) < cy(j) ? cabeza : Math.PI - cabeza);
  // Del borde de la cabeza al costado va de a poco.
  const costado = Math.max(0, Math.min(1, (cy(p) - j.y - 2) / 5));
  return lado * (cabeza + (FRONTON.costado - cabeza) * costado);
}

/** Le pega si se están acercando: así no hace falta ninguna pausa entre un golpe y otro. Sale más rápido cuanto más rápido venía quien le pega. */
function golpear(w: Mundo, p: Pelota, j: Jugador): boolean {
  const angulo = salida(p, j), x = Math.sin(angulo), y = -Math.cos(angulo);
  const envion = (j.andando ? j.dir * VEL : 0) * x + (j.piso ? 0 : j.vy) * y;
  const { vel, constante } = w.reglas.fronton!, va = vel * T / 60 * w.veloz, sale = p.vx * x + p.vy * y;
  // A velocidad constante, quien salta va más rápido que la pelota: la lleva por delante en vez de metérsela en el cuerpo.
  if (constante && p.de === j.id && sale > va * 0.8) { llevar(w, p, j); return false; }
  if (envion - sale <= 0.01) return false;
  const v = va + (constante ? 0 : Math.max(0, envion) * FRONTON.fuerza);
  Object.assign(p, { vx: v * x, vy: v * y, de: j.id, toques: p.toques + 1 });
  // Lenta, avanza menos de un píxel por paso: si se perdiera lo que lleva, entre alguien y la pared no se movería más.
  if (!constante) p.rx = p.ry = 0;
  return true;
}

/** La corre hasta que no toque a quien le acaba de pegar, sin romper nada en el camino. */
function llevar(w: Mundo, p: Pelota, j: Jugador): void {
  const costado = Math.abs(cx(p) - cx(j)) > j.w / 2 && cy(p) > j.y, dx = costado ? Math.sign(cx(p) - cx(j)) : 0, dy = costado ? 0 : -1;
  for (let n = 0; n < 5 && toca(j, p); n++) {
    const c = { x: p.x + dx, y: p.y + dy, w: p.w, h: p.h };
    if (paredEn(w, c) || w.ladrillos.some((l) => toca(c, l))) return;
    p.x = c.x; p.y = c.y;
  }
}

/** ¿Choca si se corre un píxel? Si es contra un ladrillo, lo gasta. */
function pega(w: Mundo, p: Pelota, dx: number, dy: number): boolean {
  const c = { x: p.x + dx, y: p.y + dy, w: p.w, h: p.h };
  const roce = (q: Caja) => (dx ? Math.min(c.y + c.h, q.y + q.h) - Math.max(c.y, q.y) : solapeX(c, q));
  // Si toca dos a la vez cuenta uno solo: el que más de frente le queda.
  const [l] = w.ladrillos.filter((q) => toca(c, q)).sort((a, b) => roce(b) - roce(a));
  if (l) romper(w, l);
  return !!l || paredEn(w, c);
}

function romper(w: Mundo, l: Ladrillo): void {
  if (--l.golpes) return;
  w.ladrillos = w.ladrillos.filter((q) => q !== l);
  if (!l.apura) return;
  w.veloz *= FRONTON.apura;
  for (const p of w.pelotas) { p.vx *= FRONTON.apura; p.vy *= FRONTON.apura; }
}
