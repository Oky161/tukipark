// Lo que lleva cada uno adelante en los niveles de "Clásicos" con pistola o aspiradora: el caño, el tiro y el aire que trae.
import type { Cuadro } from './cuadro';

const CANO = 0x5a6b8c, PUNTA = 0x9fb0c8, AIRE = 0x7cc6ff;

/** Cuántos lo llevan, uno adentro del otro: cada uno se ve un poco más arriba que el anterior. */
export function hondo({ f }: Pick<Cuadro, 'f'>, id: number): number {
  let k = 0;
  for (let j = f.js.find((q) => q.id === id); j && j.en && k < 8; k++) { const de = j.en; j = f.js.find((q) => q.id === de); }
  return k;
}

/** Quien va guardado no lleva nada a la vista. */
export function manos(c: Cuadro): void {
  const { a, f, mezcla, frente: g, color, ahora, nivel: { reglas } } = c;
  if (!reglas?.pistola && !reglas?.aspira) return;
  for (const j of f.js) {
    if (j.en || j.muerto || j.dentro) continue;
    const p = a.js.find((q) => q.id === j.id) ?? j, x = mezcla(p.x, j.x), y = mezcla(p.y, j.y), s = j.dir, frente = x + (s > 0 ? j.w : 0);
    /** Un rectángulo adelante del cuerpo: `dx`, desde el borde. */
    const caja = (tono: number, dx: number, dy: number, w: number, h: number, alfa = 1) => g.fillStyle(tono, alfa).fillRect(s > 0 ? frente + dx : frente - dx - w, y + dy, w, h);
    if (reglas.pistola) {
      const lleva = f.js.find((q) => q.en === j.id);
      caja(CANO, -4, 9, 3, 4); caja(CANO, -4, 5, 8, 4); caja(lleva ? color(lleva.id) : PUNTA, 2, 5, 2, 4);
      continue;
    }
    const soplo = f.soplos?.find((q) => q.de === j.id);
    caja(CANO, -4, 6, 4, 4); caja(PUNTA, 0, 4, 2, 8);
    // El aire viene para acá: rayas cortas que se afinan al llegar.
    if (soplo) for (let i = 0; i < 6; i++) {
      const largo = Math.max(10, soplo.largo), t = 1 - ((ahora / 420 + i / 6) % 1), d = 2 + t * largo;
      caja(AIRE, d, 7 + (i % 3 - 1) * 5 * Math.min(1, 0.3 + t), 5, 2, 0.25 + 0.55 * (1 - t));
    }
  }
  for (const d of f.disparos ?? []) {
    const p = a.disparos?.find((q) => q.de === d.de && q.dir === d.dir) ?? d, lleva = f.js.find((q) => q.en === d.de);
    const x = mezcla(p.x, d.x) + 2, y = mezcla(p.y, d.y) + 2, tono = lleva ? color(lleva.id) : PUNTA;
    g.fillStyle(tono, 0.35).fillRect(d.dir > 0 ? x - 12 : x + 2, y - 1, 10, 2);
    g.fillStyle(tono).fillCircle(x, y, lleva ? 4 : 3);
  }
}
