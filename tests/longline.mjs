// The longest subtitles still fit: node tests/longline.mjs
import {boot} from './play.mjs';import fs from 'fs';const {b,p}=await boot('',1280,720);await p.evaluate(()=>FC.begin(1));await p.run(3);
const src=['script','prologue','atbats','fieldplay','beer'].map(f=>fs.readFileSync(`src/${f}.js`,'utf8')).join('');const L=[...src.matchAll(/\b[A-Z][A-Z1-4]`([^`$]+)`/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length);
console.log(await p.evaluate(t=>{const e=document.querySelector('#sub');e.classList.remove('hide');const w=document.createTreeWalker(e,4);let n,l;while(n=w.nextNode())if(n.data.trim())l=n;if(l)l.data=t;const r=e.getBoundingClientRect();return {n:t.length,top:r.top,bottom:r.bottom,w:r.width,view:innerHeight,text:!!l};},L[0]));await p.shot('long');await b.close();
