import { initRenderer } from './scene/renderer';
import { initSky } from './scene/sky';
import { initCity } from './scene/city';
import { initRooftop } from './scene/rooftop';
import { initPerson } from './scene/person';
import { initPaper, showPaper } from './scene/paper';
import { initOverlay } from './ui/overlay';
import { initWriter } from './ui/writer';
import { initReader } from './ui/reader';
import { initStatus } from './ui/status';

// Boot
initRenderer();
initSky();
initCity();
initRooftop();
initPerson();
initPaper();
initOverlay();
initWriter();
initReader();
initStatus();

// Paper fades in after 1.5s
setTimeout(() => showPaper(), 1500);
