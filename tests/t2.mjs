import {boot} from './play.mjs';import fs from 'fs';const {b,p}=await boot();await p.run(2);await p.shot('q-title');
await p.evaluate(fs.readFileSync('tests/bot.js','utf8'));await p.evaluate(()=>{FC.begin(7);FC.G.s.flags={ch4:1,walt:1};BOT.fast=1;});
await p.evaluate(()=>BOT.run(60,1/30,()=>FC.G.fp));await p.shot('q-bat0');await p.evaluate(()=>BOT.run(.6,1/30));await p.shot('q-bat');console.log(await p.evaluate(()=>[document.querySelector('#stage').innerHTML.slice(0,900),FC.G.mode]));await b.close();
