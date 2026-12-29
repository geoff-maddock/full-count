// pictures of the costumes: node tests/masc.mjs
import {boot} from './play.mjs';const {b,p}=await boot();
await p.evaluate(()=>{FC.G.mode='cut';FC.G.noWalk=true;document.querySelector('#title').remove();const ids=['hannah','chester','saul','oliver','burt','parrot'];window.M=ids.map((id,i)=>{const m=FC.mascot(id);m.at(-4+i*1.6,0,-60,Math.PI*0);m.setPose('idle');return m;});});
const cam=(c,l,f=40)=>p.evaluate(([c,l,f])=>FC.G.cutCam(k=>{k.position.set(...c);k.lookAt(...l);k.fov=f;}),[c,l,f]);
await cam([0,1.6,-52],[0,1,-60]);await p.run(1);await p.shot('m-idle');
await p.evaluate(()=>{for(const m of M)m.setPose('run');window.go=()=>{for(const m of M){m.root.position.z+=6/30;}};FC.G.updaters.add(window.go);});await cam([5,1.6,-52],[0,1,-57.5]);await p.run(.55);await p.shot('m-run');
await p.evaluate(()=>{FC.G.updaters.delete(window.go);for(const m of M){m.setPose('cheer');m.root.rotation.y=2.6;m.yaw=2.6;}M[5].dance=1;});await cam([0,1.6,-50],[0,1,-56.5]);await p.run(.8);await p.shot('m-back');
await p.evaluate(()=>{for(const m of M){m.root.rotation.y=.3;m.yaw=.3;m.setPose('talk');}});await cam([4.6,1.9,-53.6],[4,1.45,-56.5],38);await p.run(.6);await p.shot('m-parrot');
await cam([-3.6,1.7,-53.8],[-4,1.1,-56.5],42);await p.run(.2);await p.shot('m-hannah');
console.log(await p.evaluate(()=>JSON.stringify(window.__err||'no errors')));await b.close();
