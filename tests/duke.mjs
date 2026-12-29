// what the binoculars show from the rail
import {boot} from './play.mjs';import fs from 'fs';const {b,p}=await boot();await p.evaluate(fs.readFileSync('tests/bot.js','utf8'));await p.evaluate(()=>{FC.begin(1);BOT.fast=1;});await p.evaluate(fs.readFileSync('tests/special.js','utf8'));
await p.evaluate(()=>{const s=BOT.special;window.S0=s;return BOT.run(300,1/20,()=>(FC.G.s.obj||'').startsWith('Find the man')&&FC.G.mode=='play');});
const names=await p.evaluate(()=>[...FC.G.npcs].map(n=>[n.id,n.root.position.toArray().map(v=>+v.toFixed(1))]));console.log(JSON.stringify(names));
const aim=(who)=>p.evaluate(who=>{const G=FC.G,d=[...G.npcs].find(n=>n.id==who);const P=G.player;const h=d.headPos(G.cam.position.clone());const c=G.cam.position;P.yaw=Math.atan2(-(h.x-c.x),-(h.z-c.z));P.pitch=Math.atan2(h.y-c.y,Math.hypot(h.x-c.x,h.z-c.z));},who);
await p.evaluate(()=>{BOT.tick=()=>{};const P=FC.G.player;P.s0=P.s;for(const k in FC.G.keys)FC.G.keys[k]=false;});
let i=0;for(const [ds,bino,who] of [[0,0,'duke'],[0,1,'decoy1'],[0,1,'decoy3'],[0,1,'duke']]){await p.evaluate(([ds,bi])=>{const P=FC.G.player;const w=FC.G.bowlPos(P.s0+ds,19.5);P.pos.x=w.x;P.pos.z=w.z;FC.G.keys.KeyF=!!bi;},[ds,bino]);for(let k=0;k<4;k++){await aim(who);await p.run(.2);}await p.shot('s9-'+i++);}
await b.close();
