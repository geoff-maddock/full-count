// The kitchen objective and marker follow the two clues: node tests/kitchen.mjs
import {boot} from './play.mjs';import fs from 'fs';const {b,p}=await boot();await p.evaluate(fs.readFileSync('tests/bot.js','utf8'));
await p.evaluate(()=>{FC.CHAPTERS.forEach(c=>c._f=c.f);FC.begin(9);FC.G.s.evidence=['fake','phrase'];FC.G.s.flags={pro:1,stan:1};BOT.fast=1;});await p.evaluate(fs.readFileSync('tests/special.js','utf8'));
let last='',n=0;const T=Date.now();while(Date.now()-T<50000){await p.evaluate(()=>BOT.run(.5,1/20,()=>FC.G.s.chapter!=9));const s=await p.evaluate(()=>FC.G.player.zone=='kitchen'&&FC.G.mode=='play'?document.querySelector('#obj').innerText.replace(/\n/g,' | ')+' >> '+FC.G.wayNow()?.label:'');if(s&&s!=last){last=s;console.log(s);if(n<4)await p.shot('kit'+n++);}if(await p.evaluate(()=>FC.G.s.chapter!=9||window.__err))break;}
console.log(await p.evaluate(()=>[FC.G.s.chapter,FC.G.s.evidence,window.__err]));await b.close();
