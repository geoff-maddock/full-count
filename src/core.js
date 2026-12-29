import * as THREE from 'three';
export { THREE };
export const V3 = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
export const pick=(arr,r=Math.random)=>arr[Math.floor(r()*arr.length)];

// Shared game state. Everything the save file needs is in G.s
export const G={
  time:0, dt:0, paused:true, mode:'title', // title | play | talk | board | field | bat | cut | over
  s:null, input:null, player:null, cam:null, scene:null, updaters:new Set(), temp:[], quality:'high',
  uniforms:{uTime:{value:0},uExcite:{value:0},uWave:{value:-1},uStand:{value:0},uBlack:{value:0},uGulf:{value:new THREE.Vector4(0,0,0,0)},uBurst:{value:new THREE.Color(0,0,0)}},
  opt:{sens:1,invert:false,vol:.8,voice:1,music:.6,subs:true,quality:'high',level:1},
};
// Difficulty. fly: fastball flight time; wt, wd: how far off the swing can be in time and aim; mark: when the landing spot of a pitch shows
export const LEVELS=[
  {id:0,t:'Rookie',d:'Slower pitches with their spot marked early. Patient suspects, longer clocks, and no limit on wrong answers.',fly:1.02,wt:.125,wd:.31,mark:.25,ring:1,green:1,edge:0,brk:.7,pips:7,tries:99,sus:.7,see:11,far:32,evac:60,relay:270,lind:-.35,grab:1.9,air:1.1,spread:0,signal:75,way:1e9,gate:15,cage:3,pro:1.45},
  {id:1,t:'Pro',d:'The intended game. Real break on the ball, sharper eyes on you, and four chances to name the answer.',fly:.82,wt:.1,wd:.28,mark:.52,ring:1,green:0,edge:.5,brk:1,pips:4,tries:4,sus:1.15,see:14,far:25,evac:42,relay:200,lind:.1,grab:1.55,air:1,spread:.7,signal:110,way:1e9,gate:20.5,cage:5,pro:1.1},
  {id:2,t:'All-Star',d:'Big-league speed and nothing on screen but the ball. Three mistakes and a suspect is done with you. Markers fade, and come back when you check the case file.',fly:.68,wt:.084,wd:.235,mark:9,ring:0,green:0,edge:1,brk:1.15,pips:3,tries:3,sus:1.6,see:16,far:23,evac:30,relay:150,lind:.3,grab:1.3,air:.95,spread:1,signal:1e9,way:7,gate:23,cage:6,pro:1.08}];
export const LV=()=>LEVELS[G.opt.level]||LEVELS[1];
export function newState(){return{chapter:1,clock:0,trust:70,evidence:[],flags:{},mistakes:0,startReal:0,inter:{}};}

// --- cooperative script scheduler, driven by game time so that tests can run fast -------------
export class Abort extends Error{}
let token={dead:false};
export function newToken(){token.dead=true;token={dead:false};waiters.length=0;return token;}
export const curToken=()=>token;
const waiters=[];
export function until(fn){const t=token;return new Promise((res,rej)=>waiters.push({t,fn,res,rej}));}
export function wait(sec){const end=G.time+sec;return until(()=>G.time>=end);}
export function tickWaiters(){
  for(let i=0;i<waiters.length;i++){const w=waiters[i];
    if(w.t.dead){waiters.splice(i--,1);continue;}
    let r;try{r=w.fn();}catch(e){waiters.splice(i--,1);w.rej(e);continue;}
    if(r){waiters.splice(i--,1);w.res(r);}
  }
}
// run a parallel strand; errors surface on the page
export function fork(fn){const p=fn();p&&p.catch&&p.catch(e=>{if(!(e instanceof Abort)){console.error(e);window.__err=(window.__err||[]).concat(String(e.stack||e));}});return p;}

// --- textures ------------------------------------------------------------------------------
export function canvasTex(w,h,draw,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=o.data?THREE.NoColorSpace:THREE.SRGBColorSpace;t.anisotropy=8;
  if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1]);}t.g=g;t.c=c;return t;}
export function noiseFill(g,w,h,amt,r=Math.random){const im=g.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(r()-.5)*amt;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}g.putImageData(im,0,0);}
export const FONT='"Barlow Condensed","Arial Narrow",sans-serif';
