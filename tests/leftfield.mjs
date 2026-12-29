// the score after every mix of catches and misses in left field: node tests/leftfield.mjs
import {boot} from './play.mjs';const {b,p}=await boot();let bad=0;
for(let m=0;m<8;m++){const r=await p.evaluate(async m=>{const G=FC.G;FC.begin(6);await FC.run(1,1/20);G.updaters.clear();G.bg.set({inning:9,half:'top',outs:0,score:{a:3,h:2},line:{a:[0,1,0,0,1,0,1,0],h:[0,0,2,0,0,0,0,0]},bases:[false,false,false]});const said=[];const pa=FC.UI.pa;G.fieldTest();let k=-1,T=null;const seq=[];
 await FC.run(140,1/20,()=>{G.stopSay;const t=G.flyT;if(t&&t!==T){T=t;k++;}if(t&&t.at-G.time<.3){const c=(m>>k)&1;G.player.pos.set(t.x+(c?0:-9),0,t.z+(c?0:9));}const s=G.bg.score.a+'/'+G.bg.outs+'/'+G.bg.bases.map(Number).join('');if(seq.at(-1)!=s)seq.push(s);return G.bg.outs==3&&!G.flyT&&k==2;});await FC.run(1,1/20);return{seq,a:G.bg.score.a,l:G.bg.line.a[8],err:window.__err};},m);
 let on=0,run=0;[m&1,m&2,m&4].forEach((c,i)=>{if(!c){if(i==0)on=1;if(i==1){run+=on;on=1;}if(i==2){run+=1;}}});const ok=r.a==3+run&&r.l==run;if(!ok)bad++;console.log([1,2,4].map(x=>m&x?'catch':'miss').join(' '),'runs',r.a-3,'want',run,ok?'ok':'BAD',r.err||'',r.seq.join(' '));}
console.log(bad?'FAILED':'all ok');await b.close();
