import {loadHumans} from './humans.js';
loadHumans().then(()=>import('./main.js'));
