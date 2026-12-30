// the swing cue at five moments of one pitch: node tests/cue.mjs [level]
import {boot} from './play.mjs';import {execFileSync} from 'child_process';const lv=+(process.argv[2]??1);const{b,p}=await boot('',1280,720);
await p.evaluate(lv=>{FC.G.opt.level=lv;FC.G.forcePitch={ty:'fast',x:.05,y:.85};FC.G.startPractice('free');},lv);
let n=0;for(const k of[.3,.6,.9,1,1.12]){for(let i=0;i<4000;i++){const ok=await p.evaluate(k=>{const s=FC.G.fp?.st;const now=s&&!s.done?(FC.G.time-s.t0)/(s.Tc-.1):-1;if(now>=k&&now<k+.2)return 1;FC.step(1/120);return 0;},k);if(ok)break;}
 await p.evaluate(()=>{FC.render();FC.render();});await p.screenshot({path:`/tmp/full-count/cue${n++}.png`});}
console.log(await p.evaluate(()=>String(window.__err||'no errors')));await b.close();
execFileSync('ffmpeg',['-v','error','-y','-i','/tmp/full-count/cue%d.png','-vf','crop=900:620:190:60,scale=640:-1,tile=3x2','-frames:v','1',`/tmp/full-count/cue-${lv}.jpg`]);
