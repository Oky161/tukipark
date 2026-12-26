// Lo que rompen o pintan las pelotas, y el bloque que rompe el casco.
import { Nivel, T } from '../../../sim/mundo';
import type { ColorLadrillo } from '../../../sim/tipos';
import { COLORES } from '../sprites';
import { METAL, Pintor, TINTA, bloque, disco, r, tonos } from './comun';

const TONOS: Record<ColorLadrillo, [string, string, string]> = {
  azul: ['#5b9be0', '#93c2f2', '#3f74b3'], rojo: ['#d9775f', '#f0a48f', '#ad5444'], amarillo: ['#e8bd3c', '#f7dc85', '#b98f22'], verde: ['#6fbf6a', '#a5dd9f', '#4b9350'],
};
/** `golpes`: los que le faltan. Cada uno de más es una franja clara. Con `apura` lleva un signo de admiración. */
export const pintarLadrillo = (golpes: number, color: ColorLadrillo = 'rojo', apura = false): Pintor => (g, w, h) => {
  bloque(g, 0, 0, w - 1, h - 1, TONOS[color], 3);
  for (let i = 1; i < golpes; i++) r(g, TONOS[color][1], 3, i * 5 - 1, w - 7, 2);
  if (apura) { r(g, '#fff6e0', w / 2 - 2, 3, 3, 5); r(g, '#fff6e0', w / 2 - 2, 10, 3, 2); }
};
/** De qué color es el de esa casilla y si apura: no viaja en la foto, lo dice el nivel. */
export function ladrilloDe(n: Nivel, x: number, y: number): { color?: ColorLadrillo; apura?: boolean } {
  const o = n.objetos[n.mapa[y / T]?.[x / T]];
  return o?.tipo === 'ladrillo' ? o : {};
}

/** Bloque agrietado: solo lo rompe quien tiene el casco. */
export const pintarGrieta: Pintor = (g, w, h) => {
  bloque(g, 0, 0, w - 1, h - 1, ['#a9b7b4', '#cfdad7', '#7f908d'], 3);
  const rajas = [[7, 1, 1, 3], [6, 4, 1, 2], [5, 6, 1, 1], [7, 5, 3, 1], [10, 6, 1, 3], [4, 7, 1, 3], [11, 9, 2, 1], [9, 9, 1, 2]];
  for (const [x, y, a, b] of rajas) r(g, '#4f6360', x, y, a, b);
};

/** El que tira pelotas: más ancho de boca que el de los tiros. `abajo`: cuelga del techo. */
export const pintarLanza = (abajo: boolean): Pintor => (g) => {
  const cuerpo: [string, string, string] = ['#8a6bd1', '#b39be6', '#654aa6'];
  if (abajo) { bloque(g, 1, 0, 14, 10, cuerpo, 3); bloque(g, 2, 9, 12, 6, METAL); r(g, TINTA, 3, 14, 10, 2); return; }
  bloque(g, 0, 1, 10, 15, cuerpo, 3); bloque(g, 9, 2, 6, 12, METAL); r(g, TINTA, 14, 3, 2, 10);
};

/** Una viga de la balanza, con el eje en el medio. */
export const pintarViga: Pintor = (g, w, h) => { bloque(g, 0, 0, w, h, METAL, 3); disco(g, '#ffd76a', w / 2, h / 2 - 0.5, 2); };

/** El jarrón que guarda la lámpara. `rajas`: cuántos golpes lleva. */
export const pintarJarron = (rajas: number): Pintor => (g) => {
  const [base, luz, sombra] = ['#d9775f', '#f0a48f', '#ad5444'];
  r(g, base, 3, 0, 6, 2); r(g, luz, 3, 0, 6, 1); r(g, sombra, 4, 2, 4, 2);
  r(g, base, 2, 4, 8, 1); r(g, base, 1, 5, 10, 2); r(g, base, 0, 7, 12, 5); r(g, base, 1, 12, 10, 2); r(g, sombra, 2, 14, 8, 2);
  r(g, luz, 2, 5, 2, 5);
  const oscuro = '#5e2b2a';
  if (rajas > 0) for (const [x, y, a, b] of [[7, 4, 1, 3], [8, 7, 1, 2], [7, 9, 1, 1]]) r(g, oscuro, x, y, a, b);
  if (rajas > 1) for (const [x, y, a, b] of [[9, 9, 2, 1], [6, 10, 1, 3], [3, 8, 2, 1], [2, 9, 1, 3], [5, 7, 1, 1]]) r(g, oscuro, x, y, a, b);
};

/** Casilla de suelo del color de quien la pintó. */
export const pintarManchada = (color: number): Pintor => (g, w, h) => bloque(g, 1, 1, w - 2, h - 2, tonos(COLORES[color]), 3);
