// pictures of the new places: node tests/areas.mjs [name...]
import {boot} from './play.mjs';const {b,p}=await boot();const want=process.argv.slice(2);
const V={street1:['street',3,2,[60,1,0]],street2:['street',20,0,[24,2,7]],street3:['street',30,3,[8,2,-9]],street4:['street',14,1,[13,4,9]],street5:['street',48,2,[28,2,-12]],street6:['street',40,0,[0,3,-1]],
 kit1:['kitchen',.8,0,[14,1,.5]],kit2:['kitchen',14,-2.5,[2,1,3]],kit3:['kitchen',7,-1.8,[10,1,-4.5]],mas1:['mascot',14.5,0,[2,1.2,-1]],mas2:['mascot',2,2,[8,1.4,-5]],mas3:['mascot',8,-2,[6,1.2,5]],riv1:['river',.9,14,[.7,14]],riv2:['river',.62,13,[.75,17]],riv3:['river',.75,17,[.6,9]],riv4:['river',.8,12,[.8,60]]};
await p.evaluate(()=>{FC.G.mode='cut';document.querySelector('#title').remove();});
for(const n in V){if(want.length&&!want.some(w=>n.startsWith(w)))continue;const [z,x,d,t]=V[n];await p.evaluate(([z,x,d,t])=>{const L=FC.wall.L;let c,l;if(z=='river'){const a=FC.wall.at(L*x,d),q=FC.wall.at(L*t[0],t[1]);c=[a.x,1.7,a.z];l=[q.x,1.6,q.z];FC.G.player.zone='field';}else{const Z=FC.zones[z],a=Z.w(x,1.7,d),q=Z.w(...t);c=[a.x,a.y,a.z];l=[q.x,q.y,q.z];}FC.G.cutCam(k=>{k.position.set(...c);k.lookAt(...l);k.fov=70;});FC.step(1/30);FC.step(1/30);},[z,x,d,t]);await p.shot('ar-'+n);}
console.log(await p.evaluate(()=>JSON.stringify(window.__err||'no errors')));await b.close();
