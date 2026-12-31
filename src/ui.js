import {G,clamp,wait,until} from './core.js';import {dotText} from './stadium.js';import {sfx,voice,voiceDur,stopVoice} from './audio.js';
export const $=s=>document.querySelector(s);export const el=(h)=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild;};const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
export const CAST={MA:['MARLOW','am_michael'],WA:['WALT BRANDT','am_onyx'],LI:['THEO LIND','am_puck'],PE:['ADRIAN PELL','bm_george'],PR:['PRIYA','af_heart'],TA:['TAVARES','af_bella'],DU:['DUKE','am_eric'],DH:['DUTCH HALLORAN','am_adam'],RU:['RUTH CASTELLAN','bf_emma'],OL:['OLLIE','af_sky'],AN:['BROADCAST','am_fenrir'],PA:['PUBLIC ADDRESS','am_echo'],DA:['OLLIE’S DAD','am_liam'],ME:['ROURKE','af_kore','am_michael'],TP:['TIP LINE','am_onyx'],SN:['STAN'],JO:['JOSIE'],SK:['SKIP'],SE:['TICKET SELLER'],BE:['BERNIE'],C1:['CUSTOMER'],C2:['CUSTOMER'],C3:['CUSTOMER'],C4:['CUSTOMER'],JB:['JO, THE PARROT'],KT:['KIT'],DK:['DENNY KUBIAK'],SL:['SAUERKRAUT SAUL'],BV:['BEER VENDOR'],US:['USHER'],KD:['KID']};
export const r=l=>({...l,radio:true});const tag=who=>(s)=>({who,text:s[0]});export const[MA,WA,LI,PE,PR,TA,DU,DH,RU,OL,AN,PA,DA,ME,TP,SN,JO,SK,SE,BE,C1,C2,C3,C4,JB,KT,DK,SL,BV,US,KD]=['MA','WA','LI','PE','PR','TA','DU','DH','RU','OL','AN','PA','DA','ME','TP','SN','JO','SK','SE','BE','C1','C2','C3','C4','JB','KT','DK','SL','BV','US','KD'].map(tag);
export const keyOf=(who,t)=>{let h=2166136261;for(const c of who+t){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return who+(h>>>0).toString(36);};
const root=$('#ui');
root.innerHTML=`<div id="binomask" class="hide"></div><div id="way" class="hide"><div></div></div><div id="ret" class="hide"></div><div id="panels"></div>
<div id="bug" class="hide"><div class="t"></div><div class="i"></div></div><div id="obj" class="hide"></div><div id="gates" class="hide"></div><div id="note" class="hide"></div><div id="prompt" class="hide"></div><div id="look" class="hide"></div><div id="meter" class="hide"></div>
<div id="clock" class="hide"><canvas width="560" height="96"></canvas></div><div id="radio" class="hide"><canvas width="116" height="68"></canvas><div><div class="n"></div><div class="c"></div></div></div>
<div id="vig"></div><div id="flash"></div><div id="fade"></div><div id="stage"></div><div id="sub" class="hide"></div>`;
for(const e of root.querySelectorAll('#panels,#stage'))e.style.cssText='inset:0;pointer-events:none';
export const show=(s,v=true)=>$(s).classList.toggle('hide',!v);
export function drawClock(cv,sec,blink=true){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=Math.floor(sec)%60;const u=cv.height/8.6;const t=`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;let w=0;for(const c of t)w+=(c==':'?4:5)*u;dotText(g,t,(cv.width-w)/2,2,u,'#ffb52e','rgba(255,181,46,.09)');}
const chkMap=new Set();
export function hud(on){for(const s of['#clock','#bug','#ret'])show(s,on);show('#obj',on&&!!curObj);if(!on){show('#way',false);show('#prompt',false);}}
export function bug(b){$('#bug .t').innerHTML=`<span>BAL</span><b>${b.score.a}</b><span>PIT</span><b>${b.score.h}</b>`;const d=(n,m,c)=>Array.from({length:m},(_,i)=>`<i class="${i<n?c:''}"></i>`).join('');const B=b.bases;
  $('#bug .i').innerHTML=`<svg width="40" height="30" viewBox="0 0 40 30">${[[20,8,B[1]],[9,19,B[2]],[31,19,B[0]]].map(([x,y,o])=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" transform="rotate(45 ${x} ${y})" fill="${o?'#ffb52e':'#333a41'}"/>`).join('')}</svg><div><b>${b.half=='top'?'Top':'Bottom'} ${b.inning}</b><br><span class="dots">B${d(b.balls,3,'b')}</span>&nbsp; <span class="dots">S${d(b.strikes,2,'s')}</span>&nbsp; <span class="dots">O${d(b.outs,2,'o')}</span></div>`;}
let curObj=null;export function objective(o,s=''){curObj=o;const e=$('#obj');if(!o){show('#obj',false);return;}e.innerHTML=`<div class="h">Objective</div><div class="o">${esc(o)}</div><div class="s">${esc(s)}</div>`;show('#obj',!$('#clock').classList.contains('hide'));if(G.s)G.s.obj=o;}
export function objBack(){show('#obj',!!curObj&&!$('#clock').classList.contains('hide'));}
let noteT=null;export function note(h,x,t=5){$('#note').innerHTML=`<div class="h">${esc(h)}</div><div class="x">${esc(x)}</div>`;show('#note');noteT=G.time+t;}
export function prompt(t){if(!t){show('#prompt',false);return;}const e=$('#prompt');if(e.dataset.t!=t){e.dataset.t=t;e.innerHTML=`<kbd>E</kbd>${esc(t)}`;}show('#prompt');}
export function meter(label,v,col){if(label==null){show('#meter',false);return;}const e=$('#meter');if(e.dataset.l!=label){e.dataset.l=label;e.innerHTML=`<span>${esc(label)}</span><div class="bar"><i></i></div>`;}const i=e.querySelector('i');i.style.width=clamp(v)*100+'%';i.style.background=col||'';show('#meter');}
export function flash(v=.8){$('#flash').style.opacity=v;}let fadeTo=0,fadeV=0;export function fadeSet(v,now){fadeTo=v;if(now)fadeV=v;}export async function fade(v,t=.6){fadeTo=v;fadeSp=1/t;await wait(t);}let fadeSp=2;let vigV=0;export function hurt(v){vigV=v;}
let radioOn=null;
export function uiTick(dt){if(noteT!=null&&G.time>noteT){show('#note',false);noteT=null;}fadeV+=clamp(fadeTo-fadeV,-dt*fadeSp,dt*fadeSp);$('#fade').style.opacity=fadeV;const f=$('#flash');const o=+f.style.opacity||0;if(o>0)f.style.opacity=Math.max(0,o-dt*2.4);vigV=Math.max(0,vigV-dt*.5);$('#vig').style.opacity=vigV;
  if(radioOn){const c=$('#radio canvas'),g=c.getContext('2d');g.clearRect(0,0,116,68);g.fillStyle='#ffb52e';for(let i=0;i<11;i++){const h=6+Math.abs(Math.sin(G.time*(7+i*1.3)+i*2))*(radioOn.live?48:3);g.fillRect(i*10.5,34-h/2,6,h);}}}
// ---- speech. Lines wait for their own length; Space or click moves on early.
export let skip=false;export function askSkip(){skip=true;}
// one voice at a time: a new line waits for the one being spoken, and cuts in after a few seconds
let sayId=0;export const as=(name,line)=>({...line,as:name});
export async function say(line,o={}){if(!line)return;if(Array.isArray(line)){for(const l of line)await say(l,o);return;}
  const q0=G.time;while(G.time<sayEnd&&G.time-q0<3.5)await until(()=>G.time>=sayEnd||G.time-q0>=3.5);if(G.time<sayEnd)stopVoice();const id=++sayId;
  if(line.o)o={...o,...line.o};const c=CAST[line.who];let key=keyOf(line.who,line.text);if(line.who=='ME'&&G.opt.casey=='low')key+='L';const mute=line.who=='ME'&&G.opt.casey=='off';const rd=o.radio||line.radio;const name=line.as||(line.who=='AN'?'Radio broadcast':c[0]);
  if(rd){sfx('on');radioOn={live:true};$('#radio .n').textContent=c[0];$('#radio .c').textContent=(o.ch||line.ch||(G.s?.flags.ch4&&line.who!='MA'?4:1))==4?'Channel 4':'Channel 1';show('#radio');}
  const dr=line.who=='ME'?clamp((G.drunk||0)*1.2-.2):0;const d=voiceDur(key,line.text)/(1-dr*.16);if(!mute)voice(key,rd?'radio':line.who=='TP'?'radio':null,1,dr);if(o.npc){o.npc.talk=d;}
  if(G.opt.subs){$('#sub').innerHTML=`<div class="n">${name}</div><div class="x">${esc(dr>.15?slur(line.text,dr):line.text)}</div>`;show('#sub');}
  skip=false;const st=G.time,end=G.time+d+(o.gap??.22);sayEnd=end;await until(()=>G.time>=end||(skip&&G.time>st+.25&&!o.noskip));if(o.npc)o.npc.talk=0;if(id!=sayId){if(rd)sfx('off');return;}if(skip)stopVoice();skip=false;sayEnd=G.time;lastSay=G.time;show('#sub',false);if(rd){sfx('off');radioOn=null;const t=G.time;setTimeout(()=>{if(!radioOn)show('#radio',false);},350);}}
const slur=(t,k)=>t.split(' ').map((w,i)=>{const h=(w.length*7+i*13)%17/17;w=w.replace(/s(?=[a-z])/g,(c,j)=>h<k?'sh':c).replace(/S(?=[a-z])/g,h<k?'Sh':'S');if(h<k*.4&&/[aeo]/.test(w))w=w.replace(/[aeo]/,c=>c+c+c);return h>.8&&k>.6&&i%4==2?w+' *hic*':w;}).join(' ');
let sayEnd=0,lastSay=-9;export const saying=()=>G.time<sayEnd;
// somebody is in the middle of a conversation, even between two lines of it
export const talking=()=>G.busy>0||G.time<sayEnd||G.time-lastSay<.12;export function hush(){sayEnd=0;lastSay=-9;G.busy=0;}
export async function busy(fn){G.busy=(G.busy||0)+1;try{return await fn();}finally{G.busy=Math.max(0,G.busy-1);}}
export const rad=(l,o={})=>say(l,{...o,radio:true});
export function pa(line){voice(keyOf(line.who,line.text),'pa');}
// ---- choices
export async function choose(opts,o={}){const st=$('#stage');sfx('ui');G.release&&G.release();const e=el(`<div id="choice" class="on" style="position:absolute">${o.time?'<div id="timer"><i style="width:100%"></i></div>':''}${o.q?`<div style="font-weight:700;font-size:22px;text-shadow:0 0 5px #000">${esc(o.q)}</div>`:''}${opts.map((t,i)=>`<button class="btn" data-i="${i}"><kbd>${i+1}</kbd>${esc(t.t||t)}</button>`).join('')}</div>`);st.append(e);let r=null;e.onclick=v=>{const b=v.target.closest('button');if(b)r=+b.dataset.i;};G.pickKey=n=>{if(n>=1&&n<=opts.length)r=n-1;};G.choice={n:opts.length,opts,pick:i=>r=i};const t0=G.time;
  try{await until(()=>{if(o.time){const k=1-(G.time-t0)/o.time;e.querySelector('#timer i').style.width=clamp(k)*100+'%';if(k<=0){r=-1;return true;}}return r!=null;});}finally{e.remove();G.pickKey=null;G.choice=null;}sfx('pick');G.grab&&G.grab();return r;}
