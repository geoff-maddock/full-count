// PPG Place and the Gulf Tower: node tests/sky.mjs [names]. Each look is [camera, target, lens, show, seconds into it, night cooled]
import {boot} from './play.mjs';const {b,p}=await boot('',1600,900);const g=[0,14,20,-110,126,-580,9],V={wide:[0,14,20,60,24,-350,26],ppg:[0,14,20,238,70,-424,17],ppgtop:[0,14,20,238,118,-424,6],ppgcorner:[120,150,-300,238,112,-424,13],ppgunder:[190,60,-330,238,108,-424,22],ppgleft:[-60,18,-40,238,80,-424,17],beacon:g,cool:g,gold:g,run:g,hr:g,hr2:g,win:g};
const S={beacon:[0,10,.1],cool:[0,10,1],gold:[0,34,1],run:[1,3,1],hr:[2,3,1],hr2:[2,3.5,1],win:[3,5,1]};
await p.evaluate(()=>FC.begin(1));await p.run(1);const only=process.argv.slice(2);
for(const[n,v]of Object.entries(V)){if(only.length&&!only.includes(n))continue;await p.evaluate(v=>{document.querySelector('#stage').style.opacity=0;FC.G.cutCam(c=>{c.position.set(...v.slice(0,3));c.lookAt(...v.slice(3,6));c.fov=v[6];});},v);await p.run(.1);
 await p.evaluate(s=>{const u=FC.G.uniforms;if(s){u.uGulf.value.set(s[0],s[1],s[2],0);u.uTime.value=s[1];}document.querySelectorAll('#stage .over,#fade').forEach(e=>e.style.opacity=0);},S[n]);await p.shot('s-'+n);}
await b.close();
