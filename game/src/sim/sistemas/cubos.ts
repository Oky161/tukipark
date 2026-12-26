// Cubos sueltos en el aire: algunos se caen un rato después de que los pisan, y no vuelven.
import { solapeX } from '../geometria';
import { cuerpos } from './choques';
import type { Mundo } from '../mundo';
import type { Cubo, Foto } from '../tipos';

/** Píxeles por paso, en cada paso, que se acelera al caer. */
const PESO = 0.16;
/** Lo que tarda en irse de la vista: después no hace falta seguir contando. */
const SE_FUE = 90;

export function soltarCubos(w: Mundo): void {
  if (!w.cubos.some((c) => c.cae)) return;
  const todos = cuerpos(w);
  for (const c of w.cubos) {
    if (!c.cae) continue;
    if (c.t) c.t = Math.min(c.t + 1, c.cae + SE_FUE);
    else if (todos.some((m) => m.y + m.h === c.y && solapeX(m, c) > 0)) c.t = 1;
  }
}

export function fotoCubo({ x, y, cae, t }: Cubo): NonNullable<Foto['cubos']>[number] {
  const cayendo = cae ? Math.max(0, t - cae) : 0;
  return { x, y: Math.round(y + PESO * cayendo * cayendo / 2), e: !t ? 0 : t < cae ? 1 : 2 };
}
