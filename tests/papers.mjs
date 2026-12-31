// close-ups of the papers and screens that carry the plot: node tests/papers.mjs [names]
import {boot} from './play.mjs';const {b,p}=await boot('',1280,800);const only=process.argv.slice(2);
// zone, camera x h z, target x h z, field of view, chapter
const V={laptop:['suite',-4.25,1.12,39.35,-4.32,.88,38.9,42],release:['suite',-4.1,1.35,39.95,-4.1,.8,39.79,30],white:['suite',5.3,1.68,39.4,3.1,1.68,39.4,34],posts:['suite',4.2,1.65,37,3.1,1.65,37,44],sketch:['service',20.05,1.5,-7.6,20.05,.94,-7.81,42],calendar:['service',18.2,1.6,-5.4,17.1,1.6,-5.4,34],load:['service',5.45,1.55,-5.1,5.45,.83,-5.32,52]};
await p.evaluate(()=>{FC.begin(2);});await p.run(1);
for(const[n,v]of Object.entries(V)){if(only.length&&!only.includes(n))continue;await p.evaluate(v=>{const G=FC.G,a=G.roomPos(v[0],v[1],v[3],v[2]),t=G.roomPos(v[0],v[4],v[6],v[5]);FC.place?.(v[0],v[1],v[3]+1.2,0);G.cutCam(c=>{c.position.copy(a);c.lookAt(t);c.fov=v[7];});},v);await p.run(.2);await p.evaluate(()=>{document.querySelectorAll('#stage .over,#fade').forEach(e=>e.style.opacity=0);});await p.shot('paper-'+n);}
await b.close();
