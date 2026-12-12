// Incident pages: the only script there. It fills in the citation date and wires Copy.
import { copyCite, fillCites } from './cite';

fillCites(document);
document.addEventListener('click', (e) => { void copyCite(e.target as HTMLElement); });
