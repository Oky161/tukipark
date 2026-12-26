// Lo que lleva cada uno adelante en los niveles de "Clásicos" con pistola o aspiradora, y el tiro que sale.
import type { Cuadro } from './cuadro';
import { hex, mezclar, TONOS } from './sprites';

const AIRE = 0x3f9be0, BLANCO = 0xffffff;
const hacia = (tono: number, a: string, k: number) => parseInt(mezclar(hex(tono), a, k).slice(1), 16);
/** Los tres tonos de cada cosa: el del cuerpo, más oscuro para que se despegue de él. */
export const tonosDe = (color: number) => { const t = TONOS[color]; return { base: hacia(t, '#1b1730', 0.36), hondo: hacia(t, '#1b1730', 0.62), claro: hacia(t, '#ffffff', 0.3) }; };

type Caja = (tono: number, dx: number, dy: number, w: number, h: number) => void;
/** Mira a la derecha, desde el borde del cuerpo y con la mano en `dy` 9. `carga`: el tono de quien va guardado. */
export function pistola(caja: Caja, color: number, carga?: number): void {
  const { base, hondo, claro } = tonosDe(color);
  // Culata, guarda del gatillo y cuerpo; adelante, la boca ancha.
  caja(hondo, -2, 8, 3, 5); caja(hondo, 1, 9, 2, 1);
  caja(base, -3, 4, 9, 4); caja(hondo, 6, 3, 2, 6);
  // El depósito: vacío es una ventanita clara, y lleno toma el color de quien va adentro.
  if (carga === undefined) caja(claro, -1, 5, 4, 1);
  else { caja(TONOS[carga], -2, 2, 6, 4); caja(BLANCO, -1, 3, 2, 1); }
}
/** El tanque en la espalda, la manguera por abajo del ojo, y la boca que se abre hacia adelante. */
export function aspiradora(caja: Caja, color: number): void {
  const { base, hondo, claro } = tonosDe(color);
  caja(base, -16, 3, 5, 9); caja(claro, -15, 4, 1, 4); caja(hondo, -15, 2, 3, 1);
  caja(hondo, -12, 10, 12, 2);
  caja(base, -1, 9, 3, 4); caja(base, 2, 8, 2, 6); caja(hondo, 4, 6, 1, 8);
}

/** Quien va guardado no lleva nada a la vista. */
export function manos(c: Cuadro): void {
  const { a, f, mezcla, frente: g, color, ahora, nivel: { reglas } } = c;
  if (!reglas?.pistola && !reglas?.aspira) return;
  for (const j of f.js) {
    if (j.en || j.muerto || j.dentro) continue;
    const p = a.js.find((q) => q.id === j.id) ?? j, x = mezcla(p.x, j.x), y = mezcla(p.y, j.y), s = j.dir, frente = x + (s > 0 ? j.w : 0);
    const caja = (tono: number, dx: number, dy: number, w: number, h: number, alfa = 1) => { g.fillStyle(tono, alfa).fillRect(s > 0 ? frente + dx : frente - dx - w, y + dy, w, h); };
    if (reglas.pistola) {
      const lleva = f.js.find((q) => q.en === j.id);
      pistola(caja, color(j.id), lleva && color(lleva.id));
      continue;
    }
    aspiradora(caja, color(j.id));
    const soplo = f.soplos?.find((q) => q.de === j.id);
    // Rayitas que vienen de más lejos y se juntan en la boca.
    if (soplo && soplo.largo >= 8) for (let i = 0; i < 6; i++) {
      const t = 1 - ((ahora / 420 + i / 6) % 1), d = 4 + t * (soplo.largo - 9);
      caja(AIRE, d + 2, 9 + (i % 3 - 1) * 5 * Math.min(1, 0.3 + t), 5, 2, 0.4 + 0.55 * (1 - t));
    }
  }
  for (const d of f.disparos ?? []) {
    const p = a.disparos?.find((q) => q.de === d.de && q.dir === d.dir) ?? d, lleva = f.js.find((q) => q.en === d.de);
    const x = mezcla(p.x, d.x) + 2, y = mezcla(p.y, d.y) + 2, tono = lleva ? TONOS[color(lleva.id)] : tonosDe(color(d.de)).base;
    // Una bolita con brillo, del color de quien va adentro o, vacía, del arma.
    g.fillStyle(tono).fillCircle(x, y, 2.5);
    g.fillStyle(BLANCO, 0.85).fillRect(x - 1.2, y - 1.4, 1.2, 1.2);
  }
}
