// runs in the page: an autopilot that plays with the same controls a person has
window.BOT={log:[],shots:[],pick:{},wrong:0};
(()=>{const{G,bowl,zones,bg}=FC;const P=G.player;const K=G.keys;K._t=1;let stuck=0,lp=null;
const LOOP=['F','B','D','E','A','C'];let rel=0,lastInter=null,st=0,lastDed=0;let obs=0;
const DED={'What is the weapon?':[2,['permit','cues']],'Who changed the doors?':[3,['tape','relay','repeater']]};
BOT.goal=()=>{ // nearest active use, else waypoint
  const U=G.uses.filter(u=>!u.on||u.on());const w=G.wayNow();const wp=w&&w.pos();if(U.length){let b=null,bd=1e9;for(const u of U){const p=u.pos();const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z)+(Math.abs(p.y-P.y-1.1)>2.4?500:0);const t=wp?Math.hypot(p.x-wp.x,p.z-wp.z):0;{const L=typeof u.label=='function'?u.label():u.label;if(!BOT.thirsty&&/^(Buy|Eat) /.test(L))continue;if(/^Accuse/.test(L)&&!/Hannah/.test(L))continue;if(BOT.skip&&BOT.skip(u))continue;}const s=d+t*(BOT.near?0:3);if(s<bd){bd=s;b=u;}}if(b)return{p:b.pos(),u:b};}return wp?{p:wp}:null;};
const face=(x,z)=>{P.yaw=G.faceTo({x,z});};
BOT.steer=(p,stop)=>{const d=Math.hypot(p.x-P.pos.x,p.z-P.pos.z);K.KeyW=false;K.ShiftLeft=false;if(d<stop){face(p.x,p.z);P.pitch=Math.atan2(p.y-(P.y+1.68),d);return true;}P.pitch=0;let tx=p.x,tz=p.z;
  if(P.zone=='bowl'){const q=bowl.inv(p.x,p.z);const me=bowl.inv(P.pos.x,P.pos.z);const ds=q.s-me.s;const lane=26;let s,dd;if(me.d<20&&q.d<20){s=q.s;dd=q.d;}else if(me.d<20&&Math.abs(ds)>1.2){s=me.s;dd=me.d+2;}else if(Math.abs(ds)>5){s=me.s+Math.sign(ds)*3;dd=lane;if(BOT.jit>0)dd=lane+Math.sin(G.time)*4;}else if(q.d<19){const a=FC.secA(q.s);if(Math.abs(me.s-a)>.35&&me.d>=20){s=a;dd=21;}else{s=a;dd=Math.max(q.d,me.d-2);if(me.d<=q.d+.6){s=q.s;dd=q.d;}}}else{s=q.s;dd=q.d;}const t=bowl.at(s,dd);tx=t.x;tz=t.z;}
  else if(P.zone=='service'||P.zone=='suite'){const Z=zones[P.zone],me=Z.l(P.pos),q=Z.l(p),hz=P.zone=='service'?0:43.5,ed=P.zone=='service'?1.6:-1.6;const doors=P.zone=='service'?[[3.5,13.2,8.25],[17,25.2,21.05],[29,35.2,32.05],[35.8,44.6,40]]:[[-14,-2.5,-8],[3,14.5,8.4],[16,24.5,20]];const room=v=>{const inHall=P.zone=='service'?Math.abs(v.z)<1.45:v.z>42;if(inHall)return-1;return doors.findIndex(r=>v.x>r[0]&&v.x<r[1]);};const a=room(me),b=room(q);let x=q.x,z=q.z;if(a!=b){if(a>=0){x=doors[a][2];z=Math.abs(me.x-x)<.35?hz:(P.zone=='service'?(me.z<0?-2.2:2.2):41.2);if(Math.abs(me.x-x)>.35&&Math.abs(me.z-z)>2.5)x=me.x+(x-me.x)*.5;}else if(b>=0){x=doors[b][2];z=Math.abs(me.x-x)<.3?(P.zone=='service'?(q.z<0?-2.6:2.6):40.9):hz;}}const w=Z.w(x,0,z);tx=w.x;tz=w.z;}
  face(tx,tz);K.KeyW=true;K.ShiftLeft=d>6&&!P.dress;if(!lp||Math.hypot(lp.x-P.pos.x,lp.z-P.pos.z)>.6){lp={x:P.pos.x,z:P.pos.z};stuck=G.time;}if(G.time-stuck>2.5){K.KeyA=Math.sin(G.time*1.7)>0;K.KeyD=!K.KeyA;}else{K.KeyA=K.KeyD=false;}return false;};
FC.secA=s=>{let b=0,bd=1e9;for(const q of FC.SECS){for(const a of[q.a]){const d=Math.abs(a-s);if(d<bd){bd=d;b=a;}}}return b;};
BOT.tick=()=>{const o=G.s&&G.s.obj;if(o!=BOT.lo){BOT.lo=o;BOT.log.push([+(G.s?.clock||0).toFixed(0),o]);}
  if(G.choice){st+=1;if(st>20){st=0;const k=BOT.pick[G.choice.opts[0].t||G.choice.opts[0]]??BOT.def??0;G.choice.pick(Math.min(k,G.choice.n-1));}return;}
  if(G.insp){if(++st>16){st=0;const I=G.insp;if(I.find){const k=['gate','opp','holo','stain'].filter(k=>I.wrong[k]);I.hit(k[BOT.ik=((BOT.ik??-1)+1)%k.length]);}else I.ans(BOT.wrongT?(Object.values(I.wrong).some(Boolean)?'real':'fake'):Object.values(I.wrong).some(Boolean)?'fake':'real');}return;}
  if(G.serve){if(++st>8){st=0;const V=G.serve,O=V.O;if(BOT.badServe)return V.act(V.have[0]?'e':0);if(O.bad)return V.act('r');const k=O.w.findIndex((w,i)=>V.have[i]<w);V.act(k<0?'e':k);}return;}
  if(G.danceQ){if(++st>6){st=0;if(!BOT.badDance)G.danceQ.hit(G.danceQ.want);}return;}
  if(G.relay){if(++st>25){st=0;G.relay(BOT.rel?BOT.rel[rel++]:LOOP[rel++]);}return;}
  if(G.ded){if(++st>30){st=0;const q=document.querySelector('#board h1').textContent;const d=DED[q];const pr=d[1].filter(k=>G.has(k));const all=BOT.proof?.[q]||pr;G.ded.set(d[0],all);}return;}
  if(G.inter){if(document.querySelector('#talk.hide'))return;if(++st>20){st=0;const I=G.inter,V=I.vis();const i=V.findIndex(s=>!s.done&&(s.with||[]).some(k=>G.has(k)));if(i<0){BOT.log.push(['STUCK INTER',V.map(s=>s.id+(s.done?'+':'-'+s.with)).join()]);I.act(['press']);BOT.stop=1;return;}const s=V[i];if(!s._b){s._b=1;I.act(['sel',i]);return;}if(!s._p){s._p=1;I.act(['press']);return;}s._b=0;I.act(['ev',BOT.lose?'none':BOT.alt?s.with.filter(k=>G.has(k)).at(-1):s.with.find(k=>G.has(k))]);}return;}
  if(BOT.special&&BOT.special())return;
  if(G.mode!='play'||P.frozen){K.KeyW=false;return;}
  const g=BOT.goal();if(!g){K.KeyW=false;K.ShiftLeft=false;return;}const ok=BOT.steer(g.p,g.u?Math.min(1.35,g.u.r*.7):1);if(g.u&&(ok||document.querySelector('#prompt:not(.hide)'))){if(!document.querySelector('#prompt').classList.contains('hide'))G.input.e=true;}};
BOT.run=async(sec,dt=1/20,cond)=>{const N=Math.ceil(sec/dt);for(let n=0;n<N;n++){if(BOT.fast&&FC.UI.saying()&&n%8==0)FC.UI.askSkip();BOT.tick();FC.step(dt);for(let k=0;k<6;k++)await null;if(n%40==0)await new Promise(r=>setTimeout(r,0));if(window.__err||BOT.stop)return'err';if(cond&&cond())return'ok';}return'time';};
})();
// bat on the game's own mouse path
