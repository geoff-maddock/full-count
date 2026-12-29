// the home run show, frame by frame: node tests/hoopla.mjs [runs on base 0-3]
import {boot} from './play.mjs';const on=+(process.argv[2]||0);const {b,p}=await boot('',1280,720);p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()=='error')console.log(m.text().slice(0,900));});
const run=(s,c)=>p.evaluate(([s,c])=>FC.run(s,1/60,c?eval('()=>'+c):null),[s,c]);
await p.evaluate(()=>{FC.G.forcePitch={ty:'fast',x:.05,y:.8};FC.G.startPractice('free');});await run(30,'FC.G.fp&&FC.G.fp.st');await p.evaluate(on=>{const g=FC.G.bg;g.bases=[on>0,on>1,on>2];const f=FC.G.fp;f.st.sw={t:f.st.t0+f.st.Tc-.1,kind:'power',ax:f.x,ay:f.y-.05};},on);
await run(12,'FC.G.hooplaState().upT>0');console.log(JSON.stringify(await p.evaluate(()=>FC.G.lastHit)));
const T=(process.argv[3]||'.25,1.2,1.65,2.4,4.2,5.4,6.6,8.2,9.6').split(',').map(Number);let t=0,i=0;for(const x of T){await run(x-t);t=x;await p.shot('ho-'+i++);}
await p.evaluate(()=>FC.G.forcePitch=null);await run(8);await p.shot('ho-end');console.log(await p.evaluate(()=>window.__err||'no errors'));await b.close();
