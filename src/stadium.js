import {THREE,G,canvasTex,noiseFill,rng,clamp,FONT,V3} from './core.js';
import {Path,Builder,Shade} from './geo.js';import {surf} from './surface.js';import {buildCity} from './city.js';import {concourse,stand,gate,facade} from './dress.js';import {txt,batter} from './art.js';

export const ROW=.85,RISE=.36,ROWS=22,BASEY=1.2,CONC_Y=BASEY+ROWS*RISE,D0=ROWS*ROW; // lower bowl
export const CD0=D0+.2,CD1=32; // concourse walkable depth range
export const UROWS=24,URISE=.5,UD0=17,UY=17.6;
const O='#fdb827',K='#15161a',STONE='#b9a67f',STEEL='#24416b'; // black, gold, Kasota-style limestone, blue steel
export const bowl=new Path([[-79,-66],[-59,-45],[-39,-23],[-22,-3],[-11,10.5],[0,15],[11,10.5],[22,-3],[39,-23],[59,-45],[79,-66]],260,true);
// PNC Park's posted distances: 325 down the left-field line, 389, 410 in the notch, 399 to centre, 375, 320 down the right-field line
const FENCE=[[-45,99.1],[-24,118.6],[-11,125],[0,121.6],[22,114.3],[45,97.5]];
export function wallR(a){const d=Math.max(-45,Math.min(45,a*180/Math.PI));let i=0;while(i<FENCE.length-2&&d>FENCE[i+1][0])i++;const[A,r0]=FENCE[i],[B,r1]=FENCE[i+1],p=(d-A)*Math.PI/180,q=(B-A)*Math.PI/180;return r0*r1*Math.sin(q)/(r0*Math.sin(p)+r1*Math.sin(q-p));}
const wp=[];for(let i=0;i<=24;i++){const a=(-45+90*i/24)*Math.PI/180,r=wallR(a);wp.push([Math.sin(a)*r,-Math.cos(a)*r]);}
export const wall=new Path(wp,200,false);
export const SECW=11;export const NSEC=Math.floor(bowl.L/SECW);export const SECS=[];
const pad=(bowl.L-NSEC*SECW)/2;for(let i=0;i<NSEC;i++)SECS.push({n:101+i,s:pad+i*SECW+SECW/2,a:pad+i*SECW}); // aisle at a (left edge)
export const secS=n=>SECS[n-101];
export const GATES='ABCDEF'.split('').map((id,i)=>({id,s:bowl.L*[.09,.25,.405,.6,.755,.915][i],state:'normal'}));
export const colliders=[]; // concourse obstacles {s,d,r}
export const fixtures=[];  // light fixtures {p:Vector3, c, i}
export const rowY=r=>BASEY+r*RISE;
export function floorY(s,d){if(d<=0)return 0;if(d>=D0)return CONC_Y;return BASEY+Math.floor(d/ROW)*RISE*1;}
export const aisleAt=s=>{let b=null,bd=9;for(const x of SECS){const q=Math.abs(s-x.a);if(q<bd){bd=q;b=x;}}return{sec:b,off:bd};};

export function buildStadium(scene){
  const S={group:new THREE.Group(),screens:{}};scene.add(S.group);const g=S.group;const R=rng(7);
  const mConc=surf(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.85}),2),mFloor=surf(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.8}),13),mFlat=surf(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.7,metalness:.05}),0),mSteel=surf(new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.6,metalness:.6}),4);
  S.mats={mConc,mFloor,mFlat,mSteel};
  // ---- lower bowl steps
  let b=new Builder();const prof=[[-.05,0,'#1a2420'],[-.05,1.15,'#2b2d31','rubber'],[.12,1.15,'#777'],[.12,BASEY-.02,'#777']];
  prof[0][2]='#14161c';prof[0][3]='rubber';prof[1][2]='#fdb827';
  for(let r=0;r<ROWS;r++){prof.push([.12+r*ROW,rowY(r),'#8b8984']);prof.push([(r+1)*ROW+(r==ROWS-1?0:.12),rowY(r),'#1f3260']);}
  prof.push([D0,CONC_Y,null]);b.sweep(bowl,prof);g.add(b.mesh(mConc,true,true));
  // aisle strips (yellow nosing)
  b=new Builder();for(const x of SECS)for(let r=0;r<ROWS;r++){const p=bowl.at(x.a,.14+r*ROW);b.box(p.x,rowY(r)+.012,p.z,1.2,.02,.07,'#e9b52c',p.yaw);}
  g.add(b.mesh(mFlat,false,true));
  // ---- concourse: floor, ceiling, outer wall
  b=new Builder();b.sweep(bowl,[[D0,CONC_Y,'#a5a199'],[CD1+6,CONC_Y,null]],0,bowl.L,1.6);g.add(b.mesh(mFloor,true,true));
  b=new Builder();b.sweep(bowl,[[D0-1.2,13.3,'#d5d1c8'],[D0-1.2,14.2,null]].map(x=>x),0,bowl.L,2);
  b.sweep(bowl,[[CD1+6,13.3,'#7a766e','concrete'],[D0-1.2,13.3,null]],0,bowl.L,2);g.add(b.mesh(mConc,true,true));
  // suite level fascia with lit windows
  const win=canvasTex(1024,128,(c,w,h)=>{c.fillStyle='#17181b';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const on=i%5!=3;const gr=c.createLinearGradient(0,20,0,110);gr.addColorStop(0,on?'#ffd9a0':'#26303a');gr.addColorStop(1,on?'#8a5a2c':'#151b22');c.fillStyle=gr;c.fillRect(i*128+6,22,116,88);if(on)for(let k=0;k<4;k++){const x=i*128+18+R()*92;c.fillStyle='rgba(20,14,10,.85)';c.beginPath();c.arc(x,74,6,0,7);c.fill();c.fillRect(x-9,80,18,30);}c.fillStyle='#0c0d10';c.fillRect(i*128+62,22,4,88);}},{});
  win.wrapS=THREE.RepeatWrapping;win.repeat.set(1/28,1/3.6);
  const mWin=new THREE.MeshStandardMaterial({color:'#000',emissive:'#fff',emissiveMap:win,emissiveIntensity:.8,roughness:.2,side:2});
  const cx=bowl.L/2,half=21; // the real rooms sit here
  for(const[a,z]of[[0,cx-half],[cx+half,bowl.L]]){b=new Builder();b.sweep(bowl,[[D0-.4,13.6,'#fff'],[D0-.4,17.2,null]],a,z,2);g.add(b.mesh(mWin,false,false));}
  // ribbon board
  S.ribbon=canvasTex(2048,64,()=>{},{});S.ribbon.wrapS=THREE.RepeatWrapping;S.ribbon.repeat.set(1/40,1/1.15);
  const mRib=new THREE.MeshBasicMaterial({map:S.ribbon,side:2,toneMapped:false});
  b=new Builder();b.sweep(bowl,[[UD0-.12,17.1,'#fff'],[UD0-.12,18.25,null]],0,bowl.L,1.5);for(let i=0;i<b.uv.length;i+=2)b.uv[i]=-b.uv[i];g.add(b.mesh(mRib,false,false));
  // ---- upper deck
  b=new Builder();const up=[[UD0-.05,16.95,'#2a2c31'],[UD0-.05,18.5,'#777'],[UD0+.12,18.5,'#777'],[UD0+.12,UY,'#777']];
  for(let r=0;r<UROWS;r++){up.push([UD0+.12+r*ROW,UY+r*URISE,'#84827d']);up.push([UD0+(r+1)*ROW+.12,UY+r*URISE,'#1f3260']);}
  const ud1=UD0+UROWS*ROW,uy1=UY+UROWS*URISE;up.push([ud1+.12,uy1,STONE,'stone'],[ud1+.12,uy1+7,null]);b.sweep(bowl,up,0,bowl.L,2);
  b.sweep(bowl,[[ud1+1,uy1-.6,'#393b40'],[UD0-.05,16.95,null]],0,bowl.L,3);
  b.sweep(bowl,[[ud1+1,uy1+7,'#33363b'],[ud1-11,uy1+8.6,'#d2d0ca'],[ud1-11.1,uy1+9.2,'#44474d'],[ud1+1,uy1+7.7,null]],0,bowl.L,3);
  // end caps
  for(const s of[0,bowl.L]){const q=(d,y)=>{const p=bowl.at(s,d);return[p.x,y,p.z];};
    for(const f of[0,1]){b.t('stone');const o=(a,b2,c,d,k)=>f?b.quad(a,b2,c,d,k):b.quad(d,c,b2,a,k);
    o(q(0,0),q(D0,0),q(D0,CONC_Y),q(0,BASEY),STONE);o(q(D0,0),q(38,0),q(38,CONC_Y),q(D0,CONC_Y),STONE);o(q(31,CONC_Y),q(38,CONC_Y),q(38,30),q(31,24),STONE);o(q(UD0,17),q(ud1,17),q(ud1,uy1),q(UD0,UY),STONE);b.t();}}
  g.add(b.mesh(mConc,true,true));
  // ---- columns, beams, rails
  b=new Builder();for(const x of SECS){const s=x.a+SECW/2,p=bowl.at(s,D0+1.1);colliders.push({s,d:D0+1.1,r:.55});
    const q=bowl.at(s,25);b.box(q.x,13.05,q.z,.35,.5,13,STEEL,q.yaw);
    for(let k=0;k<2;k++){const e=bowl.at(x.a+2.8+k*5.4,D0+.12);b.box(e.x,CONC_Y+1.05,e.z,4.1,.06,.06,'#aab',e.yaw);b.box(e.x,CONC_Y+.55,e.z,4.1,.04,.04,'#889',e.yaw);b.box(e.x,CONC_Y+.5,e.z,.06,1,.06,'#889',e.yaw);}
    const u=bowl.at(s,ud1-7);b.box(u.x,uy1+4,u.z,.4,9,.4,STEEL,u.yaw);}
  g.add(b.mesh(mSteel,true,true));
  // ---- light fixtures (strips) in the concourse
  b=new Builder();for(let i=0;i<NSEC*2;i++){const s=pad+i*SECW/2+SECW/4;for(const d of[24,29.4]){const p=bowl.at(s,d);b.box(p.x,13.08,p.z,2.5,.04,.16,'#fff',p.yaw);}
    if(i%1==0){const p=bowl.at(s,26.5);fixtures.push({p:V3(p.x,12.5,p.z),c:0xffe2b8,i:26,r:13});}}
  S.mStrip=new THREE.MeshBasicMaterial({color:new THREE.Color(1.9,1.68,1.36)});g.add(b.mesh(S.mStrip,false,false));
  buildCity(S,g);
  buildConcourseFronts(S,g,R,mFlat,mConc,mSteel);concourse(S,g,{NSEC,SECW,pad,textSign,colliders,fixtures});
  buildField(S,g,R,mFlat,mConc);
  buildOutfield(S,g,R,mFlat,mConc,mSteel);
  // Riverwalk lamps
  {const f=new Builder();for(let i=0;i<16;i++){const q=wall.at(wall.L*(.44+.56*i/15),20.5);f.box(q.x,2,q.z,.12,4,.12,'#1a1d22');f.box(q.x,4.1,q.z,.45,.45,.45,'#ffdf9e');}g.add(f.mesh(new THREE.MeshBasicMaterial({side:2,vertexColors:true,fog:false}),false,false));}
  return S;
}

function sign(w,h,draw,W,H,I=1.3){const t=canvasTex(W,H,draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,color:new THREE.Color(I,I,I)}));m.tex=t;return m;}
export function textSign(txt,{w=3,h=.6,bg='#15171b',fg='#ffd38a',W=512,sub,I=1.2,font=700,border}={}){const H=Math.round(W*h/w);return sign(w,h,(c)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H);}if(border){c.strokeStyle=border;c.lineWidth=H*.06;c.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);}c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let fs=H*(sub?.5:.7);c.font=`${font} ${fs}px ${FONT}`;const mw=c.measureText(txt).width;if(mw>W*.92){fs*=W*.92/mw;c.font=`${font} ${fs}px ${FONT}`;}c.fillText(txt,W/2,sub?H*.38:H*.54);if(sub){let f2=H*.2;c.font=`500 ${f2}px ${FONT}`;const m2=c.measureText(sub).width;if(m2>W*.92){f2*=W*.92/m2;c.font=`500 ${f2}px ${FONT}`;}c.fillText(sub,W/2,H*.78);}},W,H,I);}

const STANDS=[['PIEROGI YARD','Potato · Kraut · Jalapeño','#7a2f1d','#ffe3a8'],['STRIP DISTRICT BBQ','Brisket · Pulled pork · Slaw','#2b2320','#ffb84d'],['KIELBASA & CO.','Footlongs · Kielbasa · Kraut','#f0c21e','#1b1b1b'],['THREE RIVERS TAP','Local drafts · Cider','#1f3f38','#ffe9bf'],['PIRATES TEAM STORE','Series caps and jerseys','#15161a','#fdb827'],['HOT CORNER NACHOS','Loaded · Plain · Regret','#5b1f4a','#ffd76a'],['THE COOKIE TABLE','Pizzelles · Lady locks · Buckeyes','#e88aa8','#fffaf0'],['FRIES ON IT','Slaw and fries, on the sandwich','#1d3f66','#ffe08a']];
function buildConcourseFronts(S,g,R,mFlat,mConc,mSteel){
  const L=bowl.L;let b=new Builder(),st=new Builder();const occ=GATES.map(q=>{const k=5.25/bowl.stretch(q.s,CD1);return[q.s-k,q.s+k];});S.stands=[];S.gateParts={};
  // gates
  for(const q of GATES){const p=bowl.at(q.s,CD1),W=9;const P=(x,z)=>({x:p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),z:p.z-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)});
    const at=(x,y,z,w,h,d,c,B=st)=>{const e=P(x,z);B.box(e.x,CONC_Y+y,e.z,w,h,d,c,p.yaw);};
    at(-W/2-.35,2.1,0,.7,4.2,.8,'#2b2f35');at(W/2+.35,2.1,0,.7,4.2,.8,'#2b2f35');at(0,3.65,0,W,1.1,.7,'#2b2f35');
    for(let i=0;i<=6;i++)at(-W/2+i*W/6,1.55,0,.12,3.1,.16,'#8d949c');at(0,1.05,.02,W,.08,.1,'#8d949c');
    for(let i=0;i<6;i++)at(-W/2+(i+.5)*W/6,2.98,.1,.34,.16,.12,'#d5d8dc'); // magnet locks
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(W,3.1),new THREE.MeshStandardMaterial({color:'#1a2632',roughness:.04,metalness:.95,transparent:true,opacity:.3}));const e=P(0,0);gl.position.set(e.x,CONC_Y+1.55,e.z);gl.rotation.y=p.yaw;g.add(gl);(S.gateGlass??={})[q.id]=gl;
    const sg=textSign('GATE '+q.id,{w:3.4,h:.86,bg:'#15161a',fg:'#fdb827',sub:{A:'Stargell statue · General Robinson St',B:'General Robinson St',C:'Wagner statue · Home plate',D:'Mazeroski Way',E:'Mazeroski Way',F:'Mazeroski statue · Riverwalk'}[q.id]});let v=P(0,.38);sg.position.set(v.x,CONC_Y+3.72,v.z);sg.rotation.y=p.yaw;g.add(sg);
    const lt=new THREE.Mesh(new THREE.BoxGeometry(W,.07,.06),new THREE.MeshBasicMaterial({color:new THREE.Color(.2,1.6,.6)}));v=P(0,.12);lt.position.set(v.x,CONC_Y+3.14,v.z);lt.rotation.y=p.yaw;g.add(lt);S.gateParts[q.id]=lt;
    const hal=textSign('HALCYON',{w:.9,h:.16,bg:null,fg:'#9fc4d8',W:256,I:.8});v=P(W/2-.75,.1);hal.position.set(v.x,CONC_Y+2.62,v.z);hal.rotation.y=p.yaw;g.add(hal);
    for(let i=0;i<5;i++){const c=P(-3.4+i*1.7,1.9),k=bowl.inv(c.x,c.z);colliders.push({s:k.s,d:k.d,r:.42});}
    gate(S,g,{P,p,id:q.id,W});
  }
  // stand fronts fill the rest of the outer wall
  let s=2.2,i=0;while(s<L-3){const sx=bowl.stretch(Math.min(L-1,s+2.5),CD1);const hit=occ.find(o=>s<o[1]&&s+7.4/sx>o[0]);if(hit){ // plain wall up to the gate
      if(hit[0]-s>.4){wallSeg(s,hit[0]);}s=hit[1];continue;}
    const kind=i%5==4?'rest':'stand';const w=kind=='rest'?6:7.4,c=s+w/2/sx,p=bowl.at(c,CD1);
    const P=(x,z)=>({x:p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),z:p.z-x*Math.sin(p.yaw)+z*Math.cos(p.yaw)});
    const at=(x,y,z,ww,h,d,col,B=b)=>{const e=P(x,z);B.box(e.x,CONC_Y+y,e.z,ww,h,d,col,p.yaw);};
    if(kind=='stand'){const T=STANDS[(S.stands.length+(s>L*.4?3:0))%STANDS.length];stand(S,g,b,{T,w,P,p,at,R,textSign});
      const fx=P(0,-1);fixtures.push({p:V3(fx.x,CONC_Y+3.0,fx.z),c:0xffc98a,i:11,r:8});{const v=P(i%2?-.5:.6,-.85);S.stands.push({s:c,name:T[0],v:{x:v.x,z:v.z,yaw:p.yaw}});}
    }else{facade(S,g,b,{w,P,p,at,textSign,n:i});(S.rest??=[]).push(c);}
    s+=w/sx;i++;}
  function wallSeg(a,z){b.t('stone');b.sweep(bowl,[[CD1,CONC_Y,STONE],[CD1,CONC_Y+4.2,null]],a,z,1.5);b.t();}
  g.add(b.mesh(mFlat,false,true));g.add(st.mesh(mSteel,false,true));
  // section signs over each aisle, facing the concourse
  for(const x of SECS){const p=bowl.at(x.a,D0+.9);const m=textSign(String(x.n),{w:1.3,h:.75,bg:'#16181c',fg:'#ffb347',W:256,I:1.4});const q=m.clone();m.position.set(p.x,CONC_Y+3.45,p.z);m.rotation.y=p.yaw+Math.PI;g.add(m);q.position.set(p.x-p.nx*.04,CONC_Y+3.45,p.z-p.nz*.04);q.rotation.y=p.yaw;g.add(q);}
}
const pick2=(R,a)=>a[Math.floor(R()*a.length)];

function buildField(S,g,R,mFlat,mConc){
  const N=4096,W=290,ox=0,oz=-58,px=v=>(v-ox+W/2)/W*N,pz=v=>(v-oz+W/2)/W*N,k=N/W;
  const base=27.43,D=base/Math.SQRT2;S.bases=[V3(0,0,0),V3(D,0,-D),V3(0,0,-2*D),V3(-D,0,-D)];S.mound=V3(0,.25,-18.44);
  const paint=(N,W,ox,oz,full)=>canvasTex(N,N,(c)=>{const k=N/W,px=v=>(v-ox+W/2)*k,pz=v=>(v-oz+W/2)*k;c.fillStyle='#365a2a';c.fillRect(0,0,N,N);
    c.save();c.translate(px(0),pz(0));c.rotate(Math.PI/4);for(let i=-40;i<40;i++)for(let j=-40;j<40;j++){const l=((i&1)?6:0)+((j&1)?6:0);c.fillStyle=`rgb(${45+l*1.5},${80+l*1.9},${34+l*.9})`;c.fillRect(i*6.1*k,j*6.1*k,6.1*k+1,6.1*k+1);}c.restore();
    const dirt='#8a5f42';c.fillStyle=dirt;
    // warning track: everything outside an inset of the fair wall and the stands
    c.save();c.strokeStyle=dirt;c.lineWidth=9*k;c.lineJoin='round';c.beginPath();wall.p.forEach((p,i)=>i?c.lineTo(px(p[0]),pz(p[1])):c.moveTo(px(p[0]),pz(p[1])));c.stroke();c.beginPath();bowl.p.forEach((p,i)=>i?c.lineTo(px(p[0]),pz(p[1])):c.moveTo(px(p[0]),pz(p[1])));c.stroke();c.restore();
    if(full)// everything outside the park is paving; past the Riverwalk, behind centre and right, it is cut away to show the river
    {const J=(P,mv)=>P.forEach((p,i)=>i||!mv?c.lineTo(px(p[0]),pz(p[1])):c.moveTo(px(p[0]),pz(p[1])));c.save();c.fillStyle='#34343a';c.beginPath();c.rect(0,0,N,N);J([...wall.p,...[...bowl.p].reverse()],true);c.closePath();c.fill('evenodd');
      const E=[];for(let i=0;i<=20;i++){const q=wall.at(wall.L*(.42+.58*i/20),22);E.push([q.x,q.z]);}E.push([146,E[20][1]],[146,-204],[E[0][0],-204]);c.globalCompositeOperation='destination-out';c.beginPath();J(E,true);c.closePath();c.fill();c.restore();}
    // infield skin
    c.save();c.beginPath();c.moveTo(px(0),pz(0));c.arc(px(0),pz(-18.44),29*k,Math.PI*.999,Math.PI*2.001);c.closePath();c.clip();c.beginPath();c.moveTo(px(-3),pz(3));c.lineTo(px(-40),pz(-37));c.lineTo(px(-40),pz(-60));c.lineTo(px(40),pz(-60));c.lineTo(px(40),pz(-37));c.lineTo(px(3),pz(3));c.fill();c.restore();
    c.save();c.translate(px(0),pz(-D));c.rotate(Math.PI/4);const q=(base/2-1.6)*k;c.fillStyle='#385f2c';c.beginPath();c.roundRect(-q,-q,2*q,2*q,8*k*.4);c.fill();for(let i=0;i<6;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';c.fillRect(-q+i*q/3,-q,q/3,2*q);}c.restore();
    c.fillStyle=dirt;c.beginPath();c.arc(px(0),pz(0),4*k,0,7);c.fill();c.beginPath();c.arc(px(0),pz(-18.44),2.75*k,0,7);c.fill();for(const b2 of S.bases.slice(1)){c.beginPath();c.arc(px(b2.x),pz(b2.z),3.6*k,0,7);c.fill();}
    // dirt texture
    for(let i=0;i<(full?9000:0);i++){const a=R()*7,r=R()*34*k;c.fillStyle=`rgba(${R()<.5?'60,30,15':'220,170,130'},.05)`;c.fillRect(px(0)+Math.cos(a)*r,pz(-18)+Math.sin(a)*r,4,3);}
    c.strokeStyle='#f4f1ea';c.lineWidth=.12*k;const line=(a,b2,x,z)=>{c.beginPath();c.moveTo(px(a),pz(b2));c.lineTo(px(x),pz(z));c.stroke();};
    line(-1.1,-1.1,-70,-70);line(1.1,-1.1,68.9,-68.9);
    for(const sx of[-1,1]){c.strokeRect(px(sx*.95-.6),pz(-.9),1.2*k,1.8*k);}
    c.strokeStyle='#f4f1ea';line(-.6,.9,-.6,2.6);line(.6,.9,.6,2.6);
    c.save();c.globalAlpha=.9;c.translate(px(0),pz(7.6));c.fillStyle='#fdb827';c.font=`800 ${3.2*k}px ${FONT}`;c.textAlign='center';c.fillText('GAME SEVEN',0,0);c.restore();
  });
  const tex=paint(N,W,ox,oz,true);
  tex.anisotropy=16;S.fieldTex=tex;
  const turf=(map,o={})=>{const m=new THREE.MeshStandardMaterial({map,roughness:.95,...o});surf(m,2);const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('vSf=uv;vMt=mt;','vSf=(modelMatrix*vec4(position,1.)).xz;vMt=0.;');
      s.fragmentShader=s.fragmentShader.replace(/#include <color_fragment>\s[\s\S]*?float mac=/,`#include <color_fragment>
        const int mi=5;float gr=smoothstep(.0,.06,diffuseColor.g-diffuseColor.r*1.02);float wh=step(.55,min(diffuseColor.r,diffuseColor.b));vec2 w2=mat2(.8,-.6,.6,.8)*vSf;
        vec4 ga=mix(texture(uSurf,vec3(vSf/.83,5.)),texture(uSurf,vec3(w2/.47,8.)),.5);vec4 gb=texture(uSurf,vec3(w2/3.1,2.)),da=texture(uSurf,vec3(vSf/1.7,2.)),db=texture(uSurf,vec3(w2/.55,2.));
        vec4 sf=mix(vec4(da.r*db.r*2.,(da.gb+db.gb)*.5,.9),vec4(ga.r*mix(1.,gb.r*2.,.5),mix(ga.gb,gb.gb,.3),.86),gr);if(gr>.5)diffuseColor.rgb*=mix(vec3(1.12,1.04,.7),vec3(.92,1.,1.),clamp(gb.r*1.6-.3,0.,1.));sf.r=mix(sf.r,.5,wh*.6);float mac=`).replace(/if\(mi==13\)\{[\s\S]*?tone\*=1\.-\.6\*j;\}/,'').replace('if(mi==3||mi==9)diffuseColor','if(false)diffuseColor').replace('SZ[mi]','1.');};m.customProgramCacheKey=()=>'turf'+(o.alphaTest||0);return m;};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(W,W),turf(tex,{alphaTest:.5}));m.rotation.x=-Math.PI/2;m.position.set(ox,0,oz);m.receiveShadow=true;m.castShadow=true;g.add(m);S.fieldMesh=m;
  // sharper patches where the camera gets close: the plate, the mound and each base
  const inset=(x,z,w,n,y=.006,pad=0)=>{const t=paint(n,w,x,z,false);t.anisotropy=16;if(pad)pad(t.g,n/w,n);t.needsUpdate=true;const q=new THREE.Mesh(new THREE.PlaneGeometry(w,w),turf(t,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}));q.rotation.x=-Math.PI/2;q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q;};
  const scuff=(c,k,n,x,y,r,a)=>{for(let i=0;i<a;i++){const t=R()*6.3,d=Math.sqrt(R())*r*k;c.save();c.translate(n/2+x*k+Math.cos(t)*d,n/2+y*k+Math.sin(t)*d);c.rotate(R()*6.3);c.fillStyle=`rgba(${R()<.6?'58,34,20':'190,140,100'},${.05+R()*.14})`;c.beginPath();c.ellipse(0,0,k*(.05+R()*.05),k*(.03+R()*.02),0,0,7);c.fill();c.restore();}};
  inset(0,0,17,2048,.006,(c,k,n)=>{scuff(c,k,n,0,.4,2.8,500);for(const s of[-1,1])scuff(c,k,n,s*.95,0,.55,160);});inset(0,-18.44,7,1024,.004,(c,k,n)=>scuff(c,k,n,0,0,2.4,260));for(const q of S.bases.slice(1))inset(q.x,q.z,11,1024,.005,(c,k,n)=>scuff(c,k,n,0,0,2.4,260));
  const md=new THREE.Mesh(new THREE.LatheGeometry([[2.74,-.135],[2.2,-.07],[1.5,.04],[.9,.115],[.001,.125]].map(v=>new THREE.Vector2(...v)),48),surf(new THREE.MeshStandardMaterial({color:'#8a5f42',roughness:1}),2));md.position.set(0,.13,-18.44);md.receiveShadow=true;g.add(md);
  const b=new Builder();b.bev=.03;b.t('fabric');S.bases.slice(1).forEach(q=>b.box(q.x,.05,q.z,.42,.1,.42,'#fbf9f4',Math.PI/4));b.box(0,.02,-.2,.43,.04,.43,'#fbf9f4');b.box(0,.28,-18.44,.6,.05,.15,'#fbf9f4');
  // dugouts: roof, padded rail, bench, helmet cubbies, bats and a row of players
  S.dug=[];for(const s of[-1,1]){const o=bowl.at(bowl.inv(s*25,-9).s,-1.75),yaw=Math.atan2(o.nx,o.nz),cx=o.x,cz=o.z,cs=Math.cos(yaw),sn=Math.sin(yaw);const P=(x,z)=>[cx+x*cs+z*sn,cz-x*sn+z*cs],B=(x,y,z,w,h,d,c,t)=>{const p=P(x,z);b.t(t);b.box(p[0],y,p[1],w,h,d,c,yaw);};
    B(0,2.36,-.1,19.4,.22,3.9,'#22252c','metal');B(0,2.36,-2.06,19.4,.3,.05,s<0?'#e0581a':'#fdb827','paint');B(0,1.15,1.4,19,2.3,.2,'#23262d','block');for(const e of[-1,1])B(e*9.5,1.15,-.2,.2,2.3,3.2,'#23262d','block');B(0,.42,.75,17.4,.07,.5,'#8a5b34','wood');B(0,.75,1.02,17.4,.35,.05,'#8a5b34','wood');for(let i=0;i<9;i++)B(-8.4+i*2.1,.2,.78,.07,.4,.4,'#3a3f46','metal');
    B(0,1.02,-1.85,18.6,.13,.13,'#15161a','rubber');B(0,.55,-1.85,18.6,.05,.05,'#8b9298','metal');for(let i=0;i<10;i++)B(-9.2+i*2.05,.55,-1.85,.06,1.1,.06,'#8b9298','metal');for(let i=0;i<5;i++)B(-8+i*4,1.2,-1.7,.1,2.3,.1,'#3a4a66','metal');
    B(0,1.75,1.25,17,.04,.3,'#5b6167','metal');for(let i=0;i<26;i++){const p=P(-8.2+i*.66,1.22);b.t('plastic');b.ball(p[0],1.86,p[1],.115,s<0?'#d8551c':'#17181c',{n:10,k:6,sy:.85});}for(let i=0;i<9;i++){const p=P(8.7,-1.2+i*.12),q=P(8.95,-1.2+i*.12);b.t('wood');b.pipe([[p[0],.3,p[1]],[q[0],1.05,q[1]]],.026,'#b98d55',6);}
    for(let i=0;i<9;i++){const p=P(-7.4+i*1.75+(i%3)*.2,i%4==1?-1.35:.66);S.dug.push({x:p[0],z:p[1],yaw:yaw+Math.PI,stand:i%4==1,home:s>0});}}
  b.t();
  // foul poles + net posts
  for(const s of[-1,1]){const v=s<0?70.2:69;b.cyl(s*v,9,-v,.13,18,'#ffd21f');}
  g.add(b.mesh(mFlat,true,true));backstop(g,S.mats.mSteel);
}
// the net behind the plate, the pads under it and the lit board set into them
// blades of grass that follow the camera: a wrapped patch, coloured and masked by the painted field
export function buildGrass(scene,S){const N=24000,A=9,R=rng(31);const g=new THREE.InstancedBufferGeometry(),p=[],h=[];for(let i=0;i<4;i++){const a=i*1.7+.3,x=Math.cos(a)*.012,z=Math.sin(a)*.012,ox=Math.cos(a*2.3)*.022,oz=Math.sin(a*2.3)*.022,lx=Math.sin(a)*.02,lz=Math.cos(a)*.02;p.push(ox-x*.32,0,oz-z*.32,ox+x*.32,0,oz+z*.32,ox+lx,.05*(.8+.1*i),oz+lz);h.push(0,0,1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setAttribute('hh',new THREE.Float32BufferAttribute(h,1));const o=new Float32Array(N*4);for(let i=0;i<N;i++)o.set([R()*A,R()*A,R()*6.28,.55+R()*.75],i*4);g.setAttribute('gi',new THREE.InstancedBufferAttribute(o,4));g.instanceCount=N;
  const u={uC:{value:new THREE.Vector3()},uF:{value:S.fieldTex},uTime:G.uniforms.uTime};const m=new THREE.MeshLambertMaterial({side:2});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec4 gi;attribute float hh;uniform vec3 uC;uniform sampler2D uF;uniform float uTime;varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec2 w=uC.xz+mod(gi.xy-uC.xz,${A.toFixed(1)})-${(A/2).toFixed(1)};vec3 fc=texture2D(uF,vec2((w.x)/290.+.5,.5-(w.y+58.)/290.)).rgb;float ok=step(fc.r*1.25,fc.g)*step(fc.r,.45);float dd=length(w-uC.xz)/${(A/2).toFixed(1)};float sz=ok*gi.w*(1.-smoothstep(.55,1.,dd));float cc=cos(gi.z),ss=sin(gi.z);vec3 q=position;q.x+=hh*sin(uTime*1.4+w.x*1.3+w.y)*.004;vec3 transformed=vec3((q.x*cc+q.z*ss)*sz+w.x,q.y*sz-.002,(-q.x*ss+q.z*cc)*sz+w.y);vG=fc*(.95+.75*hh)*(.8+.45*fract(gi.z*7.3));`);s.fragmentShader='varying vec3 vG;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vG;').replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 nonPerturbedNormal=normal;');};
  const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.receiveShadow=true;scene.add(q);q.tick=c=>{const f=new THREE.Vector3();c.getWorldDirection(f);f.y=0;f.normalize();u.uC.value.copy(c.position).addScaledVector(f,3.1);q.visible=c.position.y<3&&c.position.y>-1&&bowl.inv(c.position.x,c.position.z).d<0;};return q;}
function backstop(g,mSteel){const a=bowl.L/2-24,z=bowl.L/2+24;const t=canvasTex(64,64,c=>{c.clearRect(0,0,64,64);c.strokeStyle='rgba(12,13,15,1)';c.lineWidth=2.2;c.strokeRect(0,0,64,64);});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,9);const n=new Builder();n.sweep(bowl,[[.03,1.15,'#fff'],[.03,9.2,null]],a,z,1.5);const m=n.mesh(new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.42,side:2,depthWrite:false,color:'#0c0d10'}),false,false);m.renderOrder=3;g.add(m);
  const b=new Builder();for(let i=0;i<=8;i++){const p=bowl.at(a+(z-a)*i/8,.1);b.pipe([[p.x,1.1,p.z],[p.x,9.25,p.z]],.045,'#1d2024');if(i<8){for(let k=0;k<4;k++){const u=bowl.at(a+(z-a)*(i+k/4)/8,.1),v=bowl.at(a+(z-a)*(i+(k+1)/4)/8,.1);b.pipe([[u.x,9.22,u.z],[v.x,9.22,v.z]],.018,'#1d2024',5);}}}g.add(b.mesh(mSteel,false,false));
  const W=2048,led=canvasTex(W,128,c=>{c.fillStyle='#07090c';c.fillRect(0,0,W,128);[['HALCYON',"Every door opens.",'#0d2b3a','#cfeaf6'],['GAME SEVEN','Pittsburgh','#15161a','#fdb827'],['FRIES ON IT','Section 114','#1d3f66','#ffe08a'],['THREE RIVERS TAP','Local drafts','#1f3f38','#ffe9bf']].forEach(([x,y,k,f],i)=>{c.fillStyle=k;c.fillRect(i*512,0,510,128);txt(c,x,i*512+256,52,64,f,{w:800});txt(c,y,i*512+256,102,30,f,{w:500});});});led.wrapS=THREE.RepeatWrapping;const q=new Builder();q.sweep(bowl,[[-.08,.16,'#fff'],[-.08,1.02,null]],bowl.L/2-13,bowl.L/2+13,1);for(let i=0;i<q.uv.length;i+=2){q.uv[i]=-q.uv[i]/14;q.uv[i+1]/=.86;}g.add(q.mesh(new THREE.MeshBasicMaterial({map:led,side:2,color:new THREE.Color(.95,.95,.95)}),false,false));}

export const LFW=[wall.L*.1,wall.L*.36]; // extent of the hand-operated scoreboard in the left-field wall
export const DOOR_S=wall.L*.315;const RFR=7;
function buildOutfield(S,g,R,mFlat,mConc,mSteel){
  const L=wall.L;let b=new Builder();const pad2='#17493a';
  const seg=(a,z,h,col)=>{b.t('rubber');b.sweep(wall,[[.02,0,col],[.02,h-.12,'#ffd21f'],[.02,h,col],[.7,h,null]],a,z,1.6);b.t();};
  seg(0,LFW[0],7,pad2);seg(LFW[1],L*.7,3.05,pad2);seg(L*.7,L,6.4,pad2);{const e=wall.at(L*.7,0),f=wall.at(L*.7,.7);b.quad([e.x,3.05,e.z],[f.x,3.05,f.z],[f.x,6.4,f.z],[e.x,6.4,e.z],pad2);}b.sweep(wall,[[.02,5.4,pad2],[.02,6.88,'#ffd21f'],[.02,7,pad2],[.7,7,null]],LFW[0],LFW[1],1.6);
  // left-centre bleachers
  const pr=[[1,4.2,'#777'],[1,6.2,'#777']];for(let r=0;r<16;r++){pr.push([1+r*.9,6.2+r*.42,'#8b8984']);pr.push([1+(r+1)*.9,6.2+r*.42,'#4c4b4a']);}pr.push([15.4,13,STONE,'stone'],[15.4,0,null]);
  b.sweep(wall,pr,0,L*.44,1.8);for(const s of[L*.44]){const q=(d,y)=>{const p=wall.at(s,d);return[p.x,y,p.z];};b.quad(q(.2,0),q(15.4,0),q(15.4,13),q(1,6.2),STONE);}
  // batter's eye
  b.sweep(wall,[[.8,2.9,'#0f2a20'],[7,4,'#0d231b'],[7,15,'#0d231b'],[8,15,null]],L*.445,L*.565,2);
  // right-field: low terrace
  b.sweep(wall,[[.7,3.05,'#5d5b57'],[5,3.05,'#5d5b57'],[5,4,'#777'],[5.3,4,STONE],[5.3,-3,null]],L*.565,L*.7,2);
  // seats on top of the 21-foot Clemente Wall, then the river
  {const rr=[[.7,6.4,'#777']];for(let r=0;r<RFR;r++){rr.push([1+r*.9,6.4+r*.42,'#8b8984']);rr.push([1+(r+1)*.9,6.4+r*.42,'#1f3260']);}const y=6.4+RFR*.42;rr.push([1+RFR*.9,y+.9,STONE],[1.4+RFR*.9,y+.9,STONE],[1.4+RFR*.9,-3,null]);b.sweep(wall,rr,L*.7,L,2);for(const s of[L*.7,L]){const q=(d,y2)=>{const p=wall.at(s,d);return[p.x,y2,p.z];};b.quad(q(.7,-3),q(1.4+RFR*.9,-3),q(1.4+RFR*.9,y+.9),q(.7,6.4),STONE);}}
  g.add(b.mesh(mConc,true,true));S.bleach={s0:0,s1:L*.44};
  // hand-operated board: a canvas face over the slot area, with a real door
  S.manual=canvasTex(2048,512,()=>{});const face=new Builder();const s0=LFW[0],s1=LFW[1];
  const n=24;for(let i=0;i<n;i++){const a=s0+(s1-s0)*i/n,z=s0+(s1-s0)*(i+1)/n,p=wall.at(a,.02),q=wall.at(z,.02);face.quad([p.x,0,p.z],[q.x,0,q.z],[q.x,5.4,q.z],[p.x,5.4,p.z],'#fff',[i/n,0,(i+1)/n,0,(i+1)/n,1,i/n,1]);}
  g.add(face.mesh(new THREE.MeshStandardMaterial({map:S.manual,side:2,roughness:.8,emissive:'#fff',emissiveMap:S.manual,emissiveIntensity:.12}),true,true));
  const dp=wall.at(DOOR_S,-.03);const door=new THREE.Group();door.position.set(dp.x,0,dp.z);door.rotation.y=dp.yaw;const dm=new THREE.Mesh(new THREE.BoxGeometry(1.1,2.1,.06),new THREE.MeshStandardMaterial({color:'#123b2f',roughness:.7}));dm.position.set(0,1.05,0);door.add(dm);const kn=new THREE.Mesh(new THREE.BoxGeometry(.08,.2,.1),new THREE.MeshStandardMaterial({color:'#caa24a',metalness:.8,roughness:.3}));kn.position.set(.4,1.05,.05);door.add(kn);g.add(door);S.door=door;
  // the Clemente Wall: the Series so far, posted game by game
  {const W=2048,H=440,t=canvasTex(W,H,(c)=>{c.fillStyle='#0f3528';c.fillRect(0,0,W,H);c.strokeStyle='#fdb827';c.lineWidth=6;c.strokeRect(14,14,W-28,H-28);c.textBaseline='middle';c.textAlign='left';c.fillStyle='#fdb827';c.font=`800 56px ${FONT}`;c.fillText('WORLD SERIES',50,76);c.fillStyle='#efe8d2';c.font=`700 60px ${FONT}`;c.fillText('BALTIMORE',50,212);c.fillText('PITTSBURGH',50,334);
      const G7=[[5,2],[1,4],[3,6],[7,0],[4,3],[2,8],['','']];c.textAlign='center';G7.forEach((v,i)=>{const x=590+i*132;c.fillStyle='#efe8d2';c.font=`700 54px ${FONT}`;c.fillText('G'+(i+1),x,82);v.forEach((n,j)=>{c.fillStyle='#07140f';c.fillRect(x-48,158+j*122,96,104);c.fillStyle=v[j]>v[1-j]?'#fdb827':'#efe8d2';c.font=`800 84px ${FONT}`;c.fillText(n,x,214+j*122);});});
      c.fillStyle='#fdb827';c.font=`800 330px ${FONT}`;c.fillText('21',1770,236);});
    const f2=new Builder(),a0=L*.73,a1=L*.96,n2=20;for(let i=0;i<n2;i++){const p=wall.at(a0+(a1-a0)*i/n2,-.03),q=wall.at(a0+(a1-a0)*(i+1)/n2,-.03);f2.quad([p.x,.5,p.z],[q.x,.5,q.z],[q.x,6,q.z],[p.x,6,p.z],'#fff',[i/n2,0,(i+1)/n2,0,(i+1)/n2,1,i/n2,1]);}
    g.add(f2.mesh(new THREE.MeshStandardMaterial({map:t,side:2,roughness:.8,emissive:'#fff',emissiveMap:t,emissiveIntensity:.14}),true,true));}
  // the clock on top of the Forbes Field board. It keeps the night's time.
  {const p=wall.at(L*.25,.3),k=new THREE.Group();k.position.set(p.x,0,p.z);k.rotation.y=p.yaw;S.clock=canvasTex(256,256,()=>{});const bx=new THREE.Mesh(new THREE.BoxGeometry(2.9,2.9,.5),new THREE.MeshStandardMaterial({color:'#123b2f',roughness:.7}));bx.position.y=8.4;k.add(bx);const fc=new THREE.Mesh(new THREE.CircleGeometry(1.25,40),new THREE.MeshBasicMaterial({map:S.clock}));fc.position.set(0,8.4,.27);k.add(fc);g.add(k);}
  // left-field rotunda: open ramps in blue steel and stone
  {const rb=new Builder(),X=-104,Z=-92;for(let l=0;l<6;l++)for(let i=0;i<28;i++){const a=i/28*Math.PI*2,y=1+l*4.4+i/28*0;rb.box(X+Math.cos(a)*10.5,y,Z+Math.sin(a)*10.5,2.5,1.15,.5,l==5?STONE:'#cbb88f',-a+Math.PI/2);rb.box(X+Math.cos(a)*7,y-.4,Z+Math.sin(a)*7,1.7,.3,7,'#6d6a62',-a+Math.PI/2);if(i%4==0&&l<5)rb.box(X+Math.cos(a)*10,y+2.2,Z+Math.sin(a)*10,.45,4.4,.45,STEEL,-a);}
    rb.box(X,12,Z,3,24,3,STONE);g.add(rb.mesh(mFlat,true,true));for(let l=0;l<5;l++)fixtures.push({p:V3(X+6,3.6+l*4.4,Z+6),c:0xffd9a0,i:40,r:16});}
  // videoboard
  const vp=wall.at(L*.33,17);const vb=new THREE.Group();vb.position.set(vp.x,0,vp.z);vb.rotation.y=Math.atan2(-vp.x,-vp.z);g.add(vb);S.vb=vb;
  const bb=new Builder();bb.box(0,24,-.6,43,17,1,'#14161a');for(const x of[-14,0,14])bb.box(x,8,-1.4,1.1,17,1.1,'#2f343a');bb.box(0,33.6,-.6,30,2.4,1,'#15161a');vb.add(bb.mesh(mFlat,true,true));
  const nm=textSign('PNC PARK',{w:28,h:2.1,bg:'#15161a',fg:'#fdb827',W:1024});nm.position.set(0,33.6,0);vb.add(nm);
  ['1909','1925','1960','1971','1979'].forEach((y,i)=>{const f=textSign(y,{w:4.6,h:1.7,bg:'#15161a',fg:'#fdb827',sub:'WORLD CHAMPIONS',W:384,border:'#fdb827'});f.position.set(-11+i*5.5,14.1,.1);vb.add(f);});
  S.board=canvasTex(1024,768,()=>{});const bm=new THREE.Mesh(new THREE.PlaneGeometry(18,15.6),new THREE.MeshBasicMaterial({map:S.board,color:new THREE.Color(1.15,1.15,1.15)}));bm.position.set(11.6,24,0);vb.add(bm);
  S.liveRT=new THREE.WebGLRenderTarget(512,320,{colorSpace:THREE.SRGBColorSpace});S.mLive=new THREE.MeshBasicMaterial({map:S.liveRT.texture});const lv=new THREE.Mesh(new THREE.PlaneGeometry(22,15.6),S.mLive);lv.position.set(-9.2,24,0);vb.add(lv);S.liveMesh=lv;
  // concourse TVs
  S.tvs=[];for(let i=1;i<NSEC;i+=2){const p=bowl.at(SECS[i].a+SECW/2,D0+1.42);const tv=new THREE.Mesh(new THREE.PlaneGeometry(1.35,.8),S.mLive);tv.position.set(p.x+p.nx*.1,CONC_Y+2.9,p.z+p.nz*.1);tv.rotation.y=p.yaw+Math.PI;g.add(tv);const f=new THREE.Mesh(new THREE.BoxGeometry(1.45,.9,.08),mSteel);f.position.set(p.x+p.nx*.04,CONC_Y+2.9,p.z+p.nz*.04);f.rotation.y=p.yaw;g.add(f);}
  // light towers
  b=new Builder();S.lampMat=new THREE.MeshBasicMaterial({color:new THREE.Color(6,6.2,6.6)});const lm=new Builder();const glow=canvasTex(128,128,(c)=>{const q=c.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.2,'rgba(220,235,255,.35)');q.addColorStop(1,'rgba(200,220,255,0)');c.fillStyle=q;c.fillRect(0,0,128,128);});
  S.glows=[];const T=[];for(const f of[.07,.3,.7,.93]){const p=bowl.at(bowl.L*f,31);T.push([p.x,38,p.z]);}for(const f of[.06]){const p=wall.at(L*f,19);T.push([p.x,f>.3?0:0,p.z,1]);}
  for(const[x,y0,z,full]of T){const yaw=Math.atan2(-x,-55-z),h=full?44:12;b.box(x,y0+h/2-(full?0:2),z,1,h,1,'#3a3f46',yaw);const top=y0+h;b.box(x,top,z,15,5.6,.5,'#24272c',yaw);
    for(let i=0;i<10;i++)for(let j=0;j<4;j++){const ux=-6.6+i*1.47,uy=-2+j*1.33;lm.box(x+ux*Math.cos(yaw)+Math.sin(yaw)*.35,top+uy,z-ux*Math.sin(yaw)+Math.cos(yaw)*.35,1,.95,.3,'#fff',yaw);}
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.22,color:'#dbe8ff',fog:false}));sp.scale.set(38,24,1);sp.position.set(x+Math.sin(yaw)*1.5,top,z+Math.cos(yaw)*1.5);g.add(sp);S.glows.push(sp);}
  g.add(b.mesh(mFlat,false,true));g.add(lm.mesh(S.lampMat,false,false));
}

const h32=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};
export function seatList(S){const seats=[];for(const x of SECS){const fan=(d)=>bowl.stretch(x.a+SECW/2,d);
  for(let r=0;r<ROWS;r++){const d=.62+r*ROW,n=Math.floor((SECW-1.5)*fan(d)/.56);for(let i=0;i<n;i++){const s=x.a+.85+(i+.5)*(SECW-1.7)/n;const q=bowl.at(s,d);seats.push({x:q.x,y:rowY(r),z:q.z,yaw:q.yaw,k:Math.floor(x.n/3),lo:false,s,r,sec:x.n});}}
  for(let r=0;r<UROWS;r++){const d=UD0+.7+r*ROW,n=Math.floor((SECW-1.5)*fan(d)/.56);for(let i=0;i<n;i++){const q=bowl.at(x.a+.85+(i+.5)*(SECW-1.7)/n,d);seats.push({x:q.x,y:UY+r*URISE,z:q.z,yaw:q.yaw,k:Math.floor(x.n/3)+50,lo:true});}}}
  for(let r=0;r<16;r++)for(let s=1;s<S.bleach.s1-1;s+=.57){if(s%9<1.2)continue;const q=wall.at(s,1.6+r*.9);seats.push({x:q.x,y:6.2+r*.42,z:q.z,yaw:q.yaw,k:90+Math.floor(s/30),lo:true});}
  for(let r=0;r<RFR;r++)for(let s=wall.L*.7+1;s<wall.L-1;s+=.57){if(s%9<1.2)continue;const q=wall.at(s,1.6+r*.9);seats.push({x:q.x,y:6.4+r*.42,z:q.z,yaw:q.yaw,k:98+Math.floor(s/30),lo:true});}
  for(const q of S.dug)seats.push({x:q.x,y:.02,z:q.z,yaw:q.yaw,k:200+(q.home?1:0),lo:false,fix:q.home?['#e9e4da','#dcd8cc','#17181c']:['#8d9298','#7f858c','#d8551c']});
  return seats;}
// ---- drawing the boards
const DOTS={};'0:7E 81 81 7E|1:00 82 FF 80|2:C2 A1 91 8E|3:42 89 89 76|4:1F 10 10 FF|5:8F 89 89 71|6:7E 89 89 72|7:01 E1 19 07|8:76 89 89 76|9:4E 91 91 7E|-:10 10 10 10|::00 66 66 00'.split('|').forEach(e=>{const k=e[0];DOTS[k]=e.slice(2).split(' ').map(h=>parseInt(h,16));});
export function dotText(g,txt,x,y,u,on='#ffb52e',off){for(const ch of txt){const d=DOTS[ch];if(d){for(let i=0;i<4;i++)for(let j=0;j<8;j++){const lit=d[i]>>j&1;if(!lit&&!off)continue;g.fillStyle=lit?on:off;g.beginPath();g.arc(x+(i+.5)*u,y+(j+.5)*u,u*.42,0,7);g.fill();}}x+=(ch==':'?4:5)*u;}return x;}
export function drawBoards(S,b,msg){
  let g=S.board.g;const W=1024,H=768;g.fillStyle='#0a0d10';g.fillRect(0,0,W,H);g.fillStyle='#fdb827';g.fillRect(0,0,W,92);g.fillStyle='#111';g.font=`800 66px ${FONT}`;g.textAlign='left';g.textBaseline='alphabetic';g.fillText('GAME SEVEN',28,68);g.textAlign='right';g.font=`600 44px ${FONT}`;g.fillText((b.half=='top'?'TOP ':'BOTTOM ')+b.inning,W-28,64);
  const row=(y,n,c,sc)=>{g.fillStyle=c;g.fillRect(28,y,14,100);g.textAlign='left';g.fillStyle='#fff';g.font=`700 78px ${FONT}`;g.fillText(n,64,y+78);g.textAlign='right';g.font=`800 104px ${FONT}`;g.fillStyle='#ffcf6b';g.fillText(sc,W-40,y+88);};row(125,'BALTIMORE','#e0581a',b.score.a);row(250,'PITTSBURGH','#fdb827',b.score.h);
  const lamp=(x,y,l,n,t,c)=>{g.fillStyle='#9aa3ab';g.textAlign='left';g.font=`700 54px ${FONT}`;g.fillText(l,x,y+18);for(let i=0;i<t;i++){g.fillStyle=i<n?c:'#23292f';g.beginPath();g.arc(x+70+i*54,y,20,0,7);g.fill();}};lamp(40,440,'B',b.balls,3,'#4be08a');lamp(320,440,'S',b.strikes,2,'#ffd23f');lamp(560,440,'O',b.outs,2,'#ff5a3c');
  const D=(x,y,on)=>{g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=on?'#ffb52e':'#23292f';g.fillRect(-26,-26,52,52);g.restore();};D(900,432,b.bases[1]);D(858,474,b.bases[2]);D(942,474,b.bases[0]);
  g.fillStyle='#12181d';g.fillRect(28,540,W-56,200);g.fillStyle='#8f9aa3';g.font=`600 36px ${FONT}`;g.textAlign='left';g.fillText('AT BAT',52,588);g.fillStyle='#fff';g.font=`800 82px ${FONT}`;g.fillText(b.batterName||'',52,668);g.fillStyle='#ffb52e';g.font=`600 36px ${FONT}`;g.fillText(b.batterLine||'',52,718);if(msg?.big){g.fillStyle=msg.bg||'#0a0d10';g.fillRect(0,0,W,H);g.fillStyle=msg.fg||'#f4efe0';g.textAlign='center';msg.big.forEach((l,i)=>{let z=150;do g.font=`800 ${z}px ${FONT}`;while(g.measureText(l).width>W-70&&(z-=6)>40);g.fillText(l,W/2,H/2+(i-(msg.big.length-1)/2)*185+52);});}S.board.needsUpdate=true;
  g=S.manual.g;g.fillStyle='#123b2f';g.fillRect(0,0,2048,512);for(let i=0;i<=16;i++){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(i*128,0,3,512);}g.strokeStyle='#e9e2cc';g.lineWidth=5;g.strokeRect(40,60,1600,330);
  g.fillStyle='#e9e2cc';g.textAlign='center';g.font=`700 60px ${FONT}`;const cx=i=>560+i*88;for(let i=1;i<=9;i++)g.fillText(i,cx(i-1),122);g.fillText('R',1400,122);g.fillText('H',1490,122);g.fillText('E',1580,122);
  [['BALTIMORE',b.line.a,b.score.a,b.hits.a,'#f0905a'],['PITTSBURGH',b.line.h,b.score.h,b.hits.h,'#ffcf40']].forEach(([n,l,r,h,c],j)=>{const y=170+j*110;g.textAlign='left';g.fillStyle=c;g.font=`800 72px ${FONT}`;g.fillText(n,70,y+62);g.textAlign='center';for(let i=0;i<9;i++){g.fillStyle='#08110d';g.fillRect(cx(i)-36,y,72,84);if(l[i]!=null){g.fillStyle='#e8dfc4';g.fillRect(cx(i)-31,y+4,62,76);g.fillStyle='#16201b';g.font=`800 72px ${FONT}`;g.fillText(l[i],cx(i),y+68);}}[r,h,1].forEach((v,k)=>{g.fillStyle='#e8c95a';g.fillRect(1400+k*90-34,y+2,68,80);g.fillStyle='#16201b';g.font=`800 72px ${FONT}`;g.fillText(v,1400+k*90,y+68);});});
  g.fillStyle='#e9e2cc';g.font=`700 44px ${FONT}`;g.textAlign='left';g.fillText('AFTER THE BOARD AT FORBES FIELD, 1909 TO 1970',70,455);g.textAlign='right';g.fillText('PNC PARK',1980,455);
  const slot=(x,t,n)=>{g.fillStyle='#08110d';g.fillRect(x,180,90,150);g.fillStyle='#ffb52e';};['B','S','O'].forEach((t,i)=>{const n=[b.balls,b.strikes,b.outs][i],m=[3,2,2][i];g.fillStyle='#e9e2cc';g.textAlign='center';g.font=`700 52px ${FONT}`;g.fillText(t,1730+i*110,130);for(let k=0;k<m;k++){g.fillStyle=k<n?['#4be08a','#ffd23f','#ff5a3c'][i]:'#07130f';g.beginPath();g.arc(1730+i*110,180+k*70,26,0,7);g.fill();}});
  S.manual.needsUpdate=true;drawClockFace(S);
  g=S.ribbon.g;g.fillStyle=msg?.bg||'#0e0c06';g.fillRect(0,0,2048,64);g.textAlign='left';g.textBaseline='middle';g.font=`800 50px ${FONT}`;const t=msg?.t||['LET’S GO BUCS','GAME SEVEN','MAKE SOME NOISE'];let x=20;const L=Array.isArray(t)?t:[t];for(let i=0;i<8;i++){const k=L[i%L.length];g.fillStyle=i%2?'#f4efe0':'#fdb827';g.fillText(k,i*512+24,34);g.fillStyle='#fdb827';g.fillRect(i*512+490,12,8,40);}S.ribbon.needsUpdate=true;
}

function drawClockFace(S){if(!S.clock)return;const g=S.clock.g,t=((G.s?.clock||9*3600)%43200)/3600;g.fillStyle='#f3ead0';g.fillRect(0,0,256,256);g.translate(128,128);g.strokeStyle='#17191c';g.fillStyle='#17191c';g.lineWidth=7;g.beginPath();g.arc(0,0,121,0,7);g.stroke();for(let i=0;i<12;i++){g.save();g.rotate(i*Math.PI/6);g.fillRect(-5,-112,10,i%3?14:28);g.restore();}
  for(const[a,l,w]of[[t/12,62,13],[t%1,96,8]]){g.save();g.rotate(a*Math.PI*2);g.fillRect(-w/2,-l,w,l+14);g.restore();}g.setTransform(1,0,0,1,0,0);S.clock.needsUpdate=true;}
