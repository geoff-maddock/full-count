// frame rate in the areas added for the side chapters: node tests/fps2.mjs
import {open} from './shot.mjs';const {b,p}=await open('file://'+(process.argv[2]||process.cwd()+'/dist/full-count.html'),1512,860,{dpr:2});await p.waitForFunction('window.READY',{timeout:30000});await p.mouse.click(1200,300);
const m=()=>p.evaluate(()=>new Promise(r=>{const t=[];let l=performance.now();const T=l;const f=()=>{const q=performance.now();t.push(q-l);l=q;q-T<4000?requestAnimationFrame(f):r(t);};requestAnimationFrame(f);}));
for(const[n,c]of[['street',8],['counter',9],['race',11]]){await p.evaluate(c=>FC.begin(c),c);for(let i=0;i<14;i++){await p.keyboard.press('Space');await p.waitForTimeout(250);}const r=(await m()).sort((a,b)=>a-b);console.log(n,'fps',(1000*r.length/r.reduce((a,c)=>a+c)).toFixed(0),'95% frame',r[r.length*.95|0].toFixed(1),'worst',r.at(-1).toFixed(0),await p.evaluate(()=>[FC.G.mode,FC.G.player.zone,window.__err]));}
await b.close();
