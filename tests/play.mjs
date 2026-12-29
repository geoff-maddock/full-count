// helpers for driving the game quickly. All game time is stepped by the test.
import {open,SP} from './shot.mjs';export {SP};
export async function boot(q='',w=1280,h=720){const {b,p}=await open('file://'+process.cwd()+'/'+(process.env.PAGE||'dist/full-count.html')+'?test&mute'+q,w,h);await p.waitForFunction('window.READY',{timeout:30000});
  p.shot=async(n)=>{if(process.env.T0)return;await p.evaluate(()=>{FC.tvTick(1/30);FC.tvTick(1/30);FC.render();FC.render();FC.UI.drawClock(document.querySelector('#clock canvas'),FC.G.s?FC.G.s.clock:0);FC.UI.bug(FC.bg);});await p.screenshot({path:SP+n+'.png'});};
  p.run=(s,dt=1/30)=>p.evaluate(([s,dt])=>FC.run(s,dt),[s,dt]);p.st=()=>p.evaluate(()=>({mode:FC.G.mode,clock:FC.G.s?.clock,ch:FC.G.s?.chapter,obj:FC.G.s?.obj,ev:FC.G.s?.evidence,err:window.__err,sub:document.querySelector('#sub')?.innerText,pr:document.querySelector('#prompt')?.innerText}));
  return{b,p};}
