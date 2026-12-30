import {G,clamp,lerp} from './core.js';
let ac,master,bus={},crowdN,noise,started=false;const VO=()=>window.__VO||{},DUR=()=>window.__VD||{};
const mk=(n,dest)=>{const g=ac.createGain();g.gain.value=1;g.connect(dest||master);bus[n]=g;return g;};
export function initAudio(){if(started||G.mute)return;started=true;ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=3.5;master.connect(cp).connect(ac.destination);
  mk('sfx');mk('music');mk('amb');mk('voice');const N=ac.sampleRate*6;noise=ac.createBuffer(2,N,ac.sampleRate);for(let c=0;c<2;c++){const d=noise.getChannelData(c);for(let i=0;i<N;i++)d[i]=Math.random()*2-1;}
  // crowd bed: several detuned noise bands with slow independent swells
  const bed=ac.createGain();bed.gain.value=0;bed.connect(bus.amb);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3000;lp.connect(bed);const roar=ac.createGain();roar.gain.value=0;const rl=ac.createBiquadFilter();rl.type='lowpass';rl.frequency.value=3400;roar.connect(rl).connect(bus.amb);
  [[320,.7,.9],[620,.9,.8],[1050,1.1,.45],[1700,1.2,.18],[190,.8,.6]].forEach(([f,q,a],i)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.loopStart=i*.7;s.loopEnd=6-i*.13;s.playbackRate.value=.8+i*.09;const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=a;const l=ac.createOscillator();l.frequency.value=.09+i*.057;const lg=ac.createGain();lg.gain.value=a*.35;l.connect(lg).connect(g.gain);s.connect(b).connect(g);g.connect(lp);g.connect(roar);s.start(0,i);l.start();});
  crowdN={bed,roar,lp};music();
}
export const audioReady=()=>started;
export function resumeAudio(){ac&&ac.state=='suspended'&&ac.resume();}export function pauseAudio(p){if(ac)p?ac.suspend():ac.resume();}
export function volumes(){if(!ac)return;const o=G.opt;master.gain.value=o.vol;bus.voice.gain.value=1.02*o.voice;bus.music.gain.value=1.15*o.music;}
let inside=0;export function setInside(v){inside=v;}
export function audioTick(dt){if(!ac)return;const e=G.uniforms.uExcite.value,t=ac.currentTime,duck=speaking>t?.45:1;const base=[.27,.05,.11,.36][inside];crowdN.bed.gain.setTargetAtTime(base*(1+e*.8)*duck,t,.35);crowdN.roar.gain.setTargetAtTime(base*1.9*Math.pow(e,1.5)*duck,t,.25);crowdN.lp.frequency.setTargetAtTime([2600,420,900,3800][inside],t,.3);bus.amb.gain.value=1;mus(dt);}
// ---- helpers
function env(g,a,d,p=1,t=ac.currentTime){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function osc(type,f,dur,vol,o={}){const t=ac.currentTime+(o.at||0),s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+dur);env(g,o.a||.004,dur,vol,t);let n=s;if(o.lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;s.connect(l);n=l;}n.connect(g).connect(bus[o.bus||'sfx']);s.start(t);s.stop(t+dur+.1);}
function nz(f,q,dur,vol,o={}){const t=ac.currentTime+(o.at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=o.type||'bandpass';b.frequency.setValueAtTime(f,t);if(o.to)b.frequency.exponentialRampToValueAtTime(o.to,t+dur);b.Q.value=q;env(g,o.a||.002,dur,vol,t);s.connect(b).connect(g).connect(bus[o.bus||'sfx']);s.start(t,Math.random()*4);s.stop(t+dur+.1);}
export function sfx(n,v=1){if(!ac)return;const S={
  siren(){for(let i=0;i<4;i++){osc('sine',i%2?620:830,.9,.035*v,{at:i*.85,a:.15,lp:900,bus:'amb'});}},
  train(){nz(130,.6,9,.3*v,{a:.6});for(let i=0;i<7;i++)for(const d of[0,.16])nz(420,1.2,.09,.16*v,{at:.4+i*1.25+d});},
  step(){nz(lerp(180,320,Math.random()),1.2,.07,.16*v);nz(1900,1,.03,.02*v);},
  dirt(){nz(700,.8,.08,.1*v);},
  tick(){osc('square',1650,.018,.022*v);nz(4200,3,.012,.05*v);},
  tock(){osc('square',1180,.02,.022*v);nz(3100,3,.012,.05*v);},
  beat(){osc('triangle',v>1?1180:v>0?640:520,v>1?.11:.06,v>1?.2:.13);nz(v>1?3000:1900,2.5,.02,.12);},
  bigtick(){osc('sine',92,.32,.5*v,{to:48});nz(2400,2,.05,.12*v);osc('square',880,.03,.03*v);},
  on(){nz(2600,.8,.09,.12*v);osc('square',1320,.04,.03*v,{at:.05});},off(){nz(2200,.7,.16,.1*v,{to:600});},
  bat(){nz(1500,1.3,.09,1.1*v);osc('triangle',430,.1,.8*v,{to:210});nz(4200,2,.03,.5*v);},foul(){nz(2100,1.6,.07,.7*v);osc('triangle',560,.06,.45*v,{to:300});},
  mitt(){nz(520,1,.08,.8*v);nz(1900,1.5,.03,.35*v);},swing(){nz(500,1.3,.2,.28*v,{a:.07,to:1500});},
  ui(){osc('triangle',660,.06,.09*v);},pick(){osc('triangle',520,.07,.1*v);osc('triangle',780,.1,.1*v,{at:.06});},
  good(){[392,494,587].forEach((f,i)=>osc('triangle',f,.35,.11*v,{at:i*.07}));},bad(){osc('sawtooth',150,.35,.16*v,{to:92,lp:700});osc('sawtooth',159,.35,.14*v,{to:97,lp:700});},
  clue(){[330,440,659].forEach((f,i)=>osc('sine',f,.8,.09*v,{at:i*.09,a:.02}));nz(5200,2,.4,.015*v);},
  door(){nz(180,1,.25,.5*v);osc('sine',70,.2,.4*v);nz(1200,2,.05,.2*v,{at:.16});},lock(){osc('square',210,.05,.2*v,{lp:900});nz(900,2,.08,.5*v);osc('sine',62,.3,.5*v);},
  bang(){nz(120,.6,.9,2*v,{type:'lowpass',to:40});osc('sine',70,.7,1.2*v,{to:28});nz(1800,.6,.15,.7*v);},
  heart(){osc('sine',58,.12,.55*v,{to:40});osc('sine',52,.14,.4*v,{at:.17,to:36});},blip(){osc('sine',v>1?1400:900,.05,.12);},
  sting(){osc('sawtooth',55,2.4,.35*v,{lp:380,a:.01});osc('sawtooth',58.3,2.4,.3*v,{lp:420,a:.01});nz(90,.6,1.6,.7*v,{type:'lowpass'});osc('sine',880,1.8,.03*v,{to:830,a:.3});},
  zap(){nz(3000,2,.18,.4*v);osc('square',120,.2,.2*v,{lp:1500});},catch(){nz(420,1,.1,1*v);nz(1700,1,.04,.4*v);},whoosh(){nz(400,.8,.5,.25*v,{a:.2,to:1800});},
  // the home run show. Shells are heard late, the way they are from across a river
  cannon(){nz(95,.5,1.5,2.6*v,{type:'lowpass',to:32});osc('sine',62,1.1,1.5*v,{to:24});nz(2400,.5,.12,1*v);nz(420,.7,.5,.8*v,{to:90});nz(120,.6,1.6,.5*v,{type:'lowpass',to:40,at:.42});nz(110,.6,1.8,.25*v,{type:'lowpass',to:40,at:.85});},
  launch(){nz(260,.8,.16,.45*v,{to:90,at:.1});nz(900,2.5,.9,.05*v,{a:.3,to:2600,at:.1});},
  burst(){const d=.22+Math.random()*.1;nz(150,.6,1.3,1.15*v,{type:'lowpass',to:45,at:d});osc('sine',74,.6,.7*v,{to:30,at:d});nz(1500,.6,.1,.4*v,{at:d});nz(140,.6,1.3,.28*v,{type:'lowpass',to:50,at:d+.5});},
  crackle(){this.burst();for(let i=0;i<26;i++)nz(2600+Math.random()*2600,2,.03+Math.random()*.03,(.1+Math.random()*.12)*v,{at:.75+Math.random()*1.3});},
  horn(){for(const[f,g]of[[196,.16],[247,.12],[294,.12],[392,.06]]){osc('sawtooth',f,1.5,g*v,{a:.12,lp:1300,bus:'amb'});osc('sawtooth',f*1.005,1.5,g*.7*v,{a:.12,lp:1100,bus:'amb'});}nz(1300,.7,1.4,.07*v,{a:.1,bus:'amb'});},
  gulp(){osc('sine',190,.11,.32*v,{to:95});osc('sine',150,.12,.25*v,{at:.12,to:80});},hic(){osc('triangle',310,.09,.3*v,{to:640});nz(900,1,.05,.12*v,{at:.05});},munch(){for(let i=0;i<4;i++)nz(1500,1,.06,.25*v,{at:i*.16});},pop(){osc('sine',420,.07,.3*v,{to:900});},
  squawk(){osc('sawtooth',720,.13,.13*v,{to:1250,lp:3200});osc('sawtooth',1180,.2,.13*v,{at:.12,to:520,lp:3000});nz(2400,3,.24,.12*v);},flap(){nz(420,.8,.13,.3*v,{a:.04,to:900});nz(420,.8,.13,.26*v,{at:.17,a:.04,to:900});},
  sizzle(){nz(5200,.7,1.1,.09*v,{a:.1});},ding(){osc('sine',1568,.7,.16*v);osc('sine',2350,.5,.07*v);},till(){nz(3000,2,.05,.2*v);osc('sine',2093,.5,.12*v,{at:.07});},splat(){nz(300,.8,.18,.9*v);osc('sine',120,.16,.5*v,{to:50});},whistle(){osc('square',2300,.5,.05*v,{lp:4000});osc('square',2360,.5,.05*v,{lp:4000});},
  organ(){const T=[[392,0],[392,.16],[523,.32],[659,.48],[784,.7],[659,.95],[784,1.12]];T.forEach(([f,a],i)=>{for(const[m,g]of[[1,.05],[2,.03],[3,.014]])osc('sine',f*m,i==6?.7:.16,g*v,{at:a,a:.012,bus:'amb'});});},
  organ2(){[262,330,392,523,392,523].forEach((f,i)=>{for(const[m,g]of[[1,.045],[2,.026],[4,.01]])osc('sine',f*m,.2,g*v,{at:i*.2,a:.012,bus:'amb'});});}
  };S[n]&&S[n]();}
// ---- voice
let speaking=0,cur=null;export function voiceDur(key,text){const d=DUR()[key];return d||Math.max(1.1,text.split(/\s+/).length*.34+.35);}
const cacheB=new Map();async function buf(k){if(cacheB.has(k))return cacheB.get(k);const b=VO()[k];if(!b)return null;const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);const a=await ac.decodeAudioData(u.buffer);cacheB.set(k,a);if(cacheB.size>40)cacheB.delete(cacheB.keys().next().value);return a;}
export function stopVoice(){if(cur){try{cur.stop();}catch{}cur=null;speaking=0;}}
let an=null,curM=null;const anB=new Float32Array(512);G.vox=()=>{if(!ac||!an||curM=='radio'||speaking<ac.currentTime)return-1;an.getFloatTimeDomainData(anB);let q=0;for(let i=0;i<512;i+=2)q+=anB[i]*anB[i];return Math.min(1,Math.sqrt(q/256)*6);};
export async function voice(key,mode,vol=1,wob=0){if(!ac||!VO()[key])return;const tok={};voice.tok=mode=='pa'?voice.tok:tok;const b=await buf(key);if(!b||(mode!='pa'&&voice.tok!=tok))return;const s=ac.createBufferSource();s.buffer=b;if(wob>0){s.playbackRate.value=1-wob*.16;const o=ac.createOscillator(),k=ac.createGain();o.frequency.value=1.7;k.gain.value=wob*70;o.connect(k).connect(s.detune);o.start();o.stop(ac.currentTime+30);}const g=ac.createGain();g.gain.value=vol;let n=s;
  if(mode=='radio'){const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=420;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=2900;const p=ac.createBiquadFilter();p.type='peaking';p.frequency.value=1500;p.gain.value=7;const w=ac.createWaveShaper();const c=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;c[i]=Math.tanh(x*3.2);}w.curve=c;s.connect(h).connect(p).connect(w).connect(l);n=l;g.gain.value=vol*.62;const hs=ac.createBufferSource();hs.buffer=noise;const hb=ac.createBiquadFilter();hb.type='bandpass';hb.frequency.value=2300;const hg=ac.createGain();hg.gain.value=.012;hs.connect(hb).connect(hg).connect(bus.voice);hs.start();hs.stop(ac.currentTime+b.duration+.12);}
  if(mode=='pa'){const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=260;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=2400;s.connect(h).connect(l);n=l;g.gain.value=vol*.3;const d=ac.createDelay(1);d.delayTime.value=.19;const f=ac.createGain();f.gain.value=.38;l.connect(d);d.connect(f).connect(d);f.connect(g);}
  n.connect(g).connect(bus.voice);if(mode!='pa'&&mode!='radio'){an??=Object.assign(ac.createAnalyser(),{fftSize:512});s.connect(an);}s.start();if(mode!='pa'){cur=s;curM=mode;speaking=ac.currentTime+b.duration;}else{if(voice.pa)try{voice.pa.stop();}catch{}voice.pa=s;}}
// ---- score: a pulse, a low drone and a rising figure, layered by tension 0..4
let M={t:0,step:0,lvl:0,want:0,dr:null};export function tension(v){M.want=v;}
function music(){const g=ac.createGain();g.gain.value=0;const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=240;l.Q.value=4;const o=[55,55.35,82.4,110.2].map((f,i)=>{const s=ac.createOscillator();s.type='sawtooth';s.frequency.value=f;const k=ac.createGain();k.gain.value=[.4,.4,.22,.1][i];s.connect(k).connect(l);s.start();return s;});l.connect(g).connect(bus.music);M.dr={g,l,o};}
const ROOT=[55,55,43.65,49];function mus(dt){M.lvl=lerp(M.lvl,M.want,1-Math.exp(-dt*.7));const L=M.lvl,t=ac.currentTime;M.dr.g.gain.setTargetAtTime(clamp(L)*.16,t,.4);M.dr.l.frequency.setTargetAtTime(150+L*130+Math.sin(G.time*.25)*50,t,.3);if(L<.4)return;M.t-=dt;if(M.t>0)return;const bpm=60/(L>3?132:L>2?116:104)/2;M.t+=bpm;if(M.t<0)M.t=0;const s=M.step++,bar=Math.floor(s/16)%4,r=ROOT[bar];M.dr.o.forEach((o,i)=>o.frequency.setTargetAtTime(r*[1,1.006,1.5,2.004][i],t,.2));
  if(L>.8&&s%2==0)osc('triangle',r*2,.16,.16,{bus:'music',lp:500});if(L>1.4&&s%8==0){osc('sine',95,.28,.5,{to:42,bus:'music'});}if(L>1.8&&s%8==4)nz(1700,1,.09,.1,{bus:'music'});if(L>1.6)nz(7200,2,.03,s%2?.02:.045,{bus:'music'});
  if(L>2.2&&s%4==2)osc('sawtooth',r*4*[1,1.189,1.498,1.782][(s>>2)%4],.24,.055,{bus:'music',lp:1100+L*250});if(L>3&&s%16==0)osc('sawtooth',r*8,1.7,.028,{bus:'music',lp:1700,a:.5,to:r*8*1.06});}
export const dbg=()=>({ac,bus,master});
