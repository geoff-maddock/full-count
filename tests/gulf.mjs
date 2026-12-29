// the Gulf Tower answers the scoreboard: node tests/gulf.mjs
import {boot} from './play.mjs';const {b,p}=await boot();const st=()=>p.evaluate(()=>{const u=FC.G.uniforms.uGulf.value;return[u.x,+u.y.toFixed(1),+u.z.toFixed(2)].join(' ');});
await p.run(2);console.log('title (0)',await st());await p.evaluate(()=>FC.begin(1));await p.run(3);console.log('chapter start (0)',await st());
await p.evaluate(()=>{FC.G.bg.score.h++;});await p.run(1);console.log('a run (1)',await st());await p.evaluate(()=>FC.G.gulf('hr'));await p.run(1);await p.evaluate(()=>{FC.G.bg.score.h++;});await p.run(1);console.log('homer keeps its show (2)',await st());await p.run(61);console.log('a minute later (0)',await st());
await p.evaluate(()=>FC.G.gulf('win'));await p.run(70);console.log('win stays (3)',await st());await p.evaluate(()=>FC.G.bg.set({score:{a:2,h:3}}));await p.run(1);console.log('new game (0)',await st(),'errors',await p.evaluate(()=>String(window.__err||'none')));await b.close();
