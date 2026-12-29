// Beer. Every tap in the building sells it, nobody stops you, and the game takes it personally.
import {add,feat} from './scorebook.js';import {THREE,G,V3,clamp,lerp,damp,wait,until,fork} from './core.js';import {CONC_Y,wall,D0} from './stadium.js';import {river} from './areas.js';
import * as UI from './ui.js';import {say,r,ME,MA,PR,AN,SL,BV} from './ui.js';import * as A from './audio.js';
import {use,npc,mascot,bowlPos,roomPos,reset,load,begin,cutCam,walkB,trust,place} from './main.js';
const P=()=>G.player;G.drunk=0;
const free=()=>G.mode=='play'&&!P().frozen&&!UI.saying()&&!G.noBeer&&!G.sipping;
// ---- what everybody says about it. Marlow until he can't, then Priya
const EARLY=()=>G.s.chapter<5||G.s.chapter>7;
const LINES=[
 ()=>[ME`One. It’s practically part of the uniform.`],
 ()=>[ME`Two. For balance.`,EARLY()?r(MA`Rourke, are you eating something?`):r(PR`Casey, are you eating something?`)],
 ()=>[EARLY()?r(MA`Rourke, I have you on camera nine. You’re walking in a zigzag.`):r(PR`I have you on camera nine. You’re walking in a zigzag.`),ME`I’m being unpredictable.`],
 ()=>[ME`You know what? You have a very nice radio voice. I never said.`,EARLY()?r(MA`How many have you had?`):r(PR`How many have you had?`),ME`Yes.`],
 ()=>[ME`I love this ballpark. I love this stand. I love you, specifically.`,BV`That’s sixteen dollars.`],
];
let cup=null;function glass(){if(cup)return cup;const g=new THREE.Group();const L=(pts,m)=>g.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),24),m));
  L([[0,0],[.034,0],[.044,.135]],new THREE.MeshStandardMaterial({color:'#d98e1c',roughness:.25,transparent:true,opacity:.93,emissive:'#5a3206',emissiveIntensity:.5}));L([[.036,-.003],[.047,.158]],new THREE.MeshStandardMaterial({color:'#eef4f6',roughness:.08,transparent:true,opacity:.28,side:2}));L([[.0445,.133],[.042,.152],[.025,.16],[0,.158]],new THREE.MeshStandardMaterial({color:'#fff8e6',roughness:.9}));
  return cup=g;}
async function sip(){G.sipping=true;const g=glass();G.cam.add(g);const t0=G.time;const f=()=>{const t=G.time-t0,u=clamp(t/.45),d=clamp((t-.45)/1.1),o=clamp((t-1.7)/.35);g.position.set(lerp(.2,.03,u),lerp(-.42,-.17,u)+d*.035-o*.35,-.3+d*.06);g.rotation.set(d*(1-o)*1.05,0,.1*(1-u));};f();G.updaters.add(f);
  try{await wait(.55);A.sfx('gulp');await wait(.45);A.sfx('gulp');await wait(1.05);}finally{G.updaters.delete(f);g.removeFromParent();G.sipping=false;}}
export async function drink(){if(!free())return;const s=G.s;s.beers=(s.beers||0)+1;add('beer');s.buzz=Math.min(1.1,(s.buzz||0)+.19);await sip();const n=Math.round(s.buzz/.19);trust(-1);
  if(s.buzz>=.98)return derail();
  const L=LINES[Math.min(LINES.length,Math.max(1,n))-1]();if(!UI.saying())for(const l of L)await say(l);
  if(n>=4&&!G.pal)friend();}
async function eat(what){if(!free())return;A.sfx('munch');G.s.buzz=Math.max(0,(G.s.buzz||0)-.36);await wait(.3);if(!UI.saying())await say(G.s.buzz>.2?ME`Better. The floor has mostly stopped.`:ME`There. A professional again.`);}
// ---- a friend who may not be there
async function friend(){const p=P();if(p.zone!='bowl'||G.s.chapter==11)return;const m=G.pal=mascot('saul',{solid:false});const at=()=>bowlPos(p.s+3,clamp(p.d+1.2,D0+1.5,30));let q=at();m.at(q.x,q.y,q.z,0);m.s=p.s+3;m.d=clamp(p.d+1.2,D0+1.5,30);
  const f=()=>{if(!m.root.parent||p.zone!='bowl'){G.updaters.delete(f);m.remove();G.pal=null;return;}const d=Math.hypot(p.pos.x-m.root.position.x,p.pos.z-m.root.position.z);if(d>3&&!m.path)walkB(m,[[p.s+Math.sign(m.s-p.s)*1.6,clamp(p.d+1,D0+1.5,30.5)]],d>8?5:2.6);m.look=p.pos;if((G.s.buzz||0)<.45){A.sfx('pop');G.updaters.delete(f);m.remove();G.pal=null;}};G.updaters.add(f);
  feat('saul');await wait(1.5);if(UI.saying()||G.mode!='play')return;await say(SL`Casey. Hey. You’re doing great.`,{npc:m});await say(ME`You’re a pierogi.`);await say(SL`Sauerkraut. We prefer sauerkraut.`,{npc:m});}
// ---- one too many
export function derail(){const ch=G.s.chapter,n=G.s.beers;const sv=load();fork(async()=>{reset();G.s=sv?.s||G.s;const s=G.s;s.derails=(s.derails||0)+1;feat('tossed');s.beers=n;s.buzz=0;s.chapter=ch;try{localStorage.setItem('fullcount.save',JSON.stringify({s,at:Date.now()}));}catch{}
  G.drunkHold=1;G.mode='cut';P().frozen=true;UI.fadeSet(1,true);G.noWalk=true;const b=G.bg;b.auto=false;place('field',22,-6,0);const home=G.S.dug.filter(q=>q.home),cx=home.reduce((a,q)=>a+q.x,0)/home.length,cz=home.reduce((a,q)=>a+q.z,0)/home.length,l=Math.hypot(cx,cz),ux=cx/l,uz=cz/l;
  // on the dugout roof, facing the seats, conducting
  const Y=2.48,pr=mascot('parrot',{solid:false}),sl=mascot('saul',{solid:false}),hn=mascot('chester',{solid:false});const S1=[-uz,ux];[[pr,1.5,1.5],[sl,-1.6,1.3],[hn,4.2,1.1]].forEach(([m,a,d])=>{m.at(cx+ux*d+S1[0]*a,Y,cz+uz*d+S1[1]*a,Math.atan2(-ux,-uz));m.setPose('cheer');m.dance=1;});
  cutCam((c,t)=>{c.position.set(cx-ux*1.6+Math.sin(t*1.7)*.18,Y+1.7+Math.sin(t*2.6)*.06,cz-uz*1.6);c.lookAt(cx+ux*14+Math.sin(t*.9)*2.6,5+Math.sin(t*1.3)*.5,cz+uz*14);c.rotateZ(Math.sin(t*1.1)*.13);c.fov=68;});G.uniforms.uExcite.value=1;G.exBase=.9;G.uniforms.uStand.value=1;A.tension(0);A.sfx('organ');await UI.fade(0,1);
  await say(ME`This side! Let’s go! That side! Bucs! I can’t hear you, section one twenty-two!`);await say(AN`Folks, there is a security agent on the roof of the Pirates’ dugout.`);A.sfx('organ2');await say(AN`They appear to be conducting.`);await say(s.derails>1?AN`I’m told this is not the first time tonight.`:AN`And I have to say, the section is responding.`);await say(EARLY()?r(MA`Rourke. Put the parrot down.`):r(PR`Casey? Casey. Put the parrot down.`));
  await UI.fade(1,.8);G.drunkHold=0;cutCam(null);UI.hud(false);UI.objective(null);const T=[['You had one too many.','You were escorted out '+(ch==8?'before the first pitch':'in the '+['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth'][b.inning]+' inning')+', to a standing ovation. Whatever was going to happen tonight happened without you.'],['Again?','The same two ushers walked you out. One of them has started a tally on the back of a scorecard.'],['The usual, then.','They’ve named the bench outside Gate A after you.']][Math.min(2,s.derails-1)];
  const e=UI.el(`<div id="end" class="over" style="position:absolute;justify-content:center;background:rgba(0,0,0,.9)"><h1>${T[0]}</h1><p style="font-size:24px;line-height:1.35;margin:14px 0 22px">${T[1]}</p><div class="grid"><span>Beers tonight</span><b>${n}</b><span>Spent on beer</span><b>$${n*16}</b></div><div class="acts"><button class="btn p" data-r>Splash some water on your face</button></div></div>`);UI.$('#stage').append(e);UI.fadeSet(0,true);let go=false;e.querySelector('[data-r]').onclick=()=>go=true;G.failed=()=>go=true;G.release();await until(()=>go);begin(ch,true);});}
// ---- wired into every chapter
export function wireBeer(){const S=G.S;G.sipping=false;G.noBeer=false;G.pal=null;const label=()=>['Buy a beer, $16','Buy another beer, $16','Buy a third beer','Buy a beer. It’s fine','Buy a beer for a pierogi','Buy one more. What could happen'][Math.min(5,Math.round((G.s.buzz||0)/.19))];
  const tap=p=>use(label,p,()=>fork(drink),{once:false,r:1.9,on:free});const food=(p,n)=>use('Eat '+n+', slowly',p,()=>fork(()=>eat(n)),{once:false,r:1.9,on:()=>free()&&(G.s.buzz||0)>.05});
  for(const q of S.stands){const p=V3(q.v.x+Math.sin(q.v.yaw)*1.5,CONC_Y+1.2,q.v.z+Math.cos(q.v.yaw)*1.5);if(q.name.includes('TAP'))tap(p);else if(/COOKIE|NACHO|FRIES/.test(q.name))food(p,/COOKIE/.test(q.name)?'a cookie':/NACHO/.test(q.name)?'some nachos':'a sandwich');}
  tap(roomPos('street',8,-5.6,1.2));{const a=wall.at(...river.tap),b=wall.at(wall.L*.79,11);tap(V3(a.x,1.2,a.z));food(V3(b.x,1.2,b.z),'a soft pretzel');}
  let hic=5;G.drunk=G.s.buzz||0;G.updaters.add(dt=>{const s=G.s;if(!s)return;s.buzz=Math.max(0,(s.buzz||0)-dt/900);G.drunk=damp(G.drunk,s.buzz,.8,dt);if(G.drunk>.5&&G.mode!='cut'){hic-=dt;if(hic<0){hic=5+Math.random()*9;A.sfx('hic');G.shake(.5);}}});}
