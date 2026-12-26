// Las cajas que saltan: cada pisada nueva del botón de su canal les da un saltito, con quien tengan encima. Tenerlo apretado no las sostiene.
import { GRAVEDAD, T } from '../constantes';
import { libre } from './choques';
import { activo } from './mecanismos';
import type { Mundo } from '../mundo';

/** Con esto sube una casilla justa. */
const IMPULSO = GRAVEDAD / 2 + Math.sqrt(2 * GRAVEDAD * T);

export function saltarCajas(w: Mundo): void {
  for (const b of w.bloques) if (b.salta) {
    const va = activo(w, b.salta.canal);
    // En el aire no vuelve a saltar: esa pisada se pierde.
    if (va && !b.salta.antes && !libre(w, b, 0, b.s)) Object.assign(b, { vy: -IMPULSO * b.s, restoY: 0 });
    b.salta.antes = va;
  }
}
