// title screen and opening shot: node tests/title.mjs
import {boot} from './play.mjs';const {b,p}=await boot();await p.run(6);await p.shot('ti-0');await p.evaluate(()=>FC.begin(1));await p.run(2.5);await p.shot('ti-1');await p.run(6);await p.shot('ti-2');await b.close();
