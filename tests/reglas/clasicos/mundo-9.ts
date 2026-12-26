// "Clásicos", mundo 9: lo que se le pide a sus niveles.
import { MUNDO_9 } from '../../personas-clasicos/mundo-9';
import { deciden } from './comun';

// Solo en 9-3 se puede perder, y es de puntería: se le dan varios intentos, y más a quien juega mal.
deciden(MUNDO_9, (id, como) => ({ bots: [1, 4], intentos: id !== 'clasico-9-3' ? 1 : /^(sabe|piensa)/.test(como) ? 3 : 6, segundos: id === 'clasico-9-3' ? 540 : 120 }));
