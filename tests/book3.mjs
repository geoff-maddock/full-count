// does each catch show its pop-up, and for how long
import {boot} from './play.mjs';const {b,p}=await boot('',1280,720);const ev=f=>p.evaluate(f),run=(s,c)=>p.evaluate(([s,c])=>FC.run(s,1/60,c?eval('()=>'+c):null),[s,c]);
await ev(()=>{FC.title();document.querySelector('#title').remove();FC.G.fieldTest();});
for(let i=0;i<3;i++){await run(70,'FC.G.flyT');await run(2.6);await ev(()=>{const T=FC.G.flyT,P=FC.G.player;P.pos.x=T.x;P.pos.z=T.z;});await run(10,'!FC.G.flyT');const L=[];let was='';for(let k=0;k<60;k++){await run(.1);const s=await ev(()=>{const e=document.querySelector('#play');return e.classList.contains('hide')?'':e.innerText.replace('\n',' / ');});if(s!=was)L.push((k/10).toFixed(1)+': '+(s||'gone'));was=s;}console.log('ball',i+1,L.join(' | '),await ev(()=>window.__err||''));}
await b.close();
