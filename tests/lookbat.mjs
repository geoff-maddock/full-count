// batting aim follows the mouse when the page cannot capture it
import {open} from './shot.mjs';const {b,p}=await open('file://'+process.cwd()+'/dist/full-count.html',1280,720);await p.waitForFunction('window.READY');await p.evaluate(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('no'));});
await p.click('#ng');await p.evaluate(()=>{FC.begin(7);});for(let i=0;i<120;i++){await p.keyboard.press('Space');await p.waitForTimeout(200);if(await p.evaluate(()=>FC.G.mode=='bat'&&!!FC.G.fp))break;}
const cur=()=>p.evaluate(()=>[FC.G.mode,!!FC.G.locked,window.__err,document.querySelector('#pc').getAttribute('transform')]);
for(const [x,y] of [[600,400],[640,400],[640,440],[600,440],[560,420]]){await p.mouse.move(x,y,{steps:6});await p.waitForTimeout(250);console.log(x,y,(await cur()).join(' '),await p.evaluate(()=>[FC.G.paused,FC.G.input.inside].join()));}await b.close();
