// Siempre dos personajes: cuando juegan más, ciertos momentos del nivel sortean quién sigue con cada uno.
import { T } from '../constantes';
import type { Mundo } from '../mundo';

/** Lo menos que juega cada pareja, en pasos: hay momentos que pasan casi juntos, como terminar de empujar la caja y tomar la lámpara que tapaba. */
const PARTE = 240;

/** Lo que cambia el mando, una sola vez cada cosa: el botón que se activa, el resorte que se usa, la caja que llega y la lámpara que se toma. */
function pasoAlgo(w: Mundo): number {
  let hubo = 0;
  for (const b of w.botones) if (b.cambia && b.activo) { b.cambia = false; hubo++; }
  for (const r of w.resortes) if (r.cambia && r.usado) { r.cambia = false; hubo++; }
  for (const b of w.bloques) if (b.cambia && Math.abs(b.x - b.cambia.desde) >= b.cambia.casillas * T) { b.cambia = undefined; hubo++; }
  if (w.reglas.parejas === 'lampara' && !w.tomada && w.farol.de >= 0) { w.tomada = true; hubo++; }
  return hubo;
}

/** Los dos que menos jugaron, al azar entre los empatados, y nadie sigue con el mismo personaje. */
function elegir(w: Mundo): number[] {
  const van = w.jugadores.map((j) => j.id);
  const orden = w.gente.map((g) => ({ g, azar: w.sorteo() })).sort((a, b) => a.g.partes - b.g.partes || a.azar - b.azar).map(({ g }) => g);
  // Quien repite pasa al otro personaje: solo pasa jugando tres.
  const [a, b] = orden.slice(0, 2).map((g) => g.id);
  const par = w.sorteo() < 0.5 ? [a, b] : [b, a];
  return par.some((id, i) => id === van[i]) ? par.reverse() : par;
}

export function cambiarMando(w: Mundo): void {
  if (!w.reglas.parejas || w.gente.length <= 2) return;
  const c = w.cambios, nuevo = pasoAlgo(w);
  for (const j of w.jugadores) if (w.teclas(j)) c.tocaron.add(j.id);
  c.faltan += nuevo;
  if (!c.faltan || w.tick - c.ultimo < PARTE) return;
  // Si tuvo que esperar, no los agarra en el aire, ni antes de que los dos hayan jugado algo.
  if (!nuevo && w.jugadores.some((j) => (!j.piso && !j.muerto && !j.dentro) || !c.tocaron.has(j.id))) return;
  c.faltan--; c.ultimo = w.tick; c.tocaron.clear();
  const nuevos = elegir(w), pasa = new Map(w.jugadores.map((j, i) => [j.id, nuevos[i]]));
  const de = (id: number) => pasa.get(id) ?? id;
  for (const g of w.gente) if (nuevos.includes(g.id)) g.partes++;
  w.jugadores.forEach((j, i) => {
    j.id = nuevos[i];
    // Lo que ya venía apretando no cuenta como un salto nuevo.
    j.previo = w.teclas(j);
    j.salto = 0; j.buffer = 0;
  });
  w.farol.de = de(w.farol.de);
  for (const m of w.medidas) m.de = de(m.de);
  for (const b of w.bloques) b.empujan = b.empujan.map(de);
  w.pegados = new Set([...w.pegados].map((k) => k.split('-').map((x) => de(+x)).sort((a, b) => a - b).join('-')));
}
