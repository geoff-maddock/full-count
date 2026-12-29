// stills for the Dec 29 pass: node tests/pass.mjs
import {boot} from './play.mjs';const {b,p}=await boot();
await p.evaluate(()=>{FC.G.mode='cut';document.querySelector('#title').remove();});
const look=(z,c,l,f=60)=>p.evaluate(([z,c,l,f])=>{const Z=FC.zones[z],a=Z.w(...c),q=Z.w(...l);FC.G.player.zone=z;FC.G.cutCam(k=>{k.position.set(a.x,a.y,a.z);k.lookAt(q.x,q.y,q.z);k.fov=f;});FC.step(1/30);FC.step(1/30);},[z,c,l,f]);
await look('street',[28,1.7,-8.5],[28,1.6,-16]);await p.shot('ps-alley');
await p.evaluate(()=>{const l=FC.npc('lind');FC.G.putR(l,'street',20,0,0);l.setPose('idle');for(let i=0;i<30;i++)l.update(1/30);});await look('street',[4,1.7,2],[14,3,-12],70);await p.shot('ps-gap');await look('street',[38,1.7,2],[46,3,-12],70);await p.shot('ps-gap2');
await look('street',[20.3,1.5,2.2],[20,1.3,0],50);await p.shot('ps-lind');
await p.evaluate(()=>{const l=FC.npc('lind');l.setPose('sitlean');for(let i=0;i<60;i++)l.update(1/30);});await look('street',[20.2,1.4,1.6],[20,1.1,0],50);await p.shot('ps-lind2');
await look('street',[20.5,1.6,-2],[20,1.2,0],50);await p.shot('ps-lind3');
// the relay cabinet at two sizes, with the toast and the clock on screen
for(const[w,h]of[[1280,720],[1024,700],[1720,960]]){await p.setViewportSize({width:w,height:h});await p.evaluate(()=>{document.querySelector('#stage').innerHTML='';FC.UI.hud(true);FC.UI.objective('Pull the six relays in the right order','Use Walt’s sketch.');FC.UI.meter('First pitch in 2:58',.8);const s=document.querySelector('#stage');s.innerHTML='<div id="diag" style="position:absolute"><b>Walt’s sketch</b><br>One loop. It starts at the plant and runs<br><span style="font-size:25px">C, A, E, B, D, F</span><br>and back.<br><br>Pull the LAST gate on the loop first, then work back to the plant. Pull one with a live gate behind it and the whole loop trips.</div><div id="relay" class="on" style="position:absolute">'+'ABCDEF'.split('').map(k=>'<button class="rl"><div class="tg">'+k+'</div><div class="lm"></div><div class="hd"></div></button>').join('')+'</div>';FC.step(1/30);});await p.shot('ps-relay'+w);}
console.log(await p.evaluate(()=>JSON.stringify(window.__err||'no errors')));await b.close();
