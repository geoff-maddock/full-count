import {boot} from './play.mjs';const {b,p}=await boot();
console.log(await p.evaluate(()=>{const o={};o.stands=FC.S.stands.map(s=>[s.name,+s.s.toFixed(1)]);o.L=FC.bowl.L;o.wallL=FC.wall.L;o.w=[0,.1,.3,.5,.7,.9,1].map(u=>{const a=FC.wall.at(FC.wall.L*u,0);return[a.x|0,a.z|0]});o.g=FC.GATES.map(g=>[g.id,g.s|0]);return JSON.stringify(o);}));
const v=[['rf',[60,2,-85],[90,1,-120]],['rw',[70,2,-100],[30,3,-125]],['rw2',[95,2,-90],[60,2,-120]],['top',[60,60,-60],[70,0,-105]]];
await p.evaluate(()=>{FC.G.mode='cut';document.querySelector('#title').remove();});
for(const [n,c,t] of v){await p.evaluate(([c,t])=>{FC.G.cutCam((k)=>{k.position.set(...c);k.lookAt(...t);k.fov=70;});FC.step(1/30);},[c,t]);await p.shot('rc-'+n);}
await b.close();
