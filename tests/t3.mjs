import {boot} from './play.mjs';import fs from 'fs';const {b,p}=await boot();
await p.evaluate(fs.readFileSync('tests/bot.js','utf8'));await p.evaluate(()=>{FC.begin(1);BOT.fast=1;});await p.evaluate(fs.readFileSync('tests/special.js','utf8'));
await p.evaluate(()=>BOT.run(200,1/20,()=>(FC.G.s.obj||'').startsWith('Talk to the man')&&FC.G.mode=='talk'));await p.evaluate(()=>{FC.G.manual=1;});await p.run(1.5);await p.shot('q-duke');
await p.evaluate(()=>{FC.UI.askSkip();});await p.evaluate(()=>{FC.place('bowl',118,24,'field');});
await p.evaluate(()=>{BOT.fast=1;FC.begin(7);FC.G.s.flags={ch4:1,walt:1};});await p.evaluate(()=>BOT.run(60,1/30,()=>FC.G.fp));await p.evaluate(()=>BOT.run(.35,1/30));await p.shot('q-bat');
await p.evaluate(()=>{FC.begin(2);});await p.run(12);await p.evaluate(()=>{const w=FC.G.walkers.w[3];FC.G.player.frozen=true;w.stop=true;w.s=60;w.d=25;w.yaw=0;FC.G.cutCam(c=>{const q=FC.bowl.at(60,25);c.position.set(q.x+.3,FC.G.bowlPos(60,25).y+1.6,q.z+1.8);c.lookAt(q.x,FC.G.bowlPos(60,25).y+1.4,q.z);c.fov=40;});});await p.run(.5);await p.shot('q-walk');
await p.evaluate(()=>{FC.G.cutCam(c=>{const q=FC.G.bowlPos(70,12);const r=FC.G.bowlPos(70,4,1);c.position.copy(r);c.lookAt(q.x,q.y+1,q.z);c.fov=40;});});await p.run(.2);await p.shot('q-crowd');await b.close();
