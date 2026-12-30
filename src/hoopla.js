import {THREE,G,V3,clamp,lerp,canvasTex,FONT,wait} from './core.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as A from './audio.js';
import {wall} from './stadium.js';
// What happens after a Pittsburgh home run: ship's cannons on the center-field terrace, fireworks over the river, confetti, a flag and the boards.
// Every spark, puff and scrap of paper is moved by its shader from the moment it was fired, so a show costs a few small uploads and four draw calls.
const N=26000,NS=150,NC=1800,R=Math.random;let H=null;
const T={value:0},FL={value:.03},UH={value:720};
const attr=(g,k,n,w,inst)=>{const a=new(inst?THREE.InstancedBufferAttribute:THREE.BufferAttribute)(new Float32Array(n*w),w);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;};
// place in the air after t seconds with drag k and pull g
const FLY='vec3 fly(vec3 o,vec3 v,float t,float k,float g){float e=(1.-exp(-k*t))/k;return o+v*e-vec3(0.,g/k*(t-e),0.);}';
function sparks(){const g=new THREE.BufferGeometry();attr(g,'position',N,3);attr(g,'aV',N,3);attr(g,'aT',N,4);attr(g,'aC',N,3);attr(g,'aK',N,3);for(let i=0;i<N;i++)g.attributes.aT.array[i*4]=-99;
  const m=new THREE.ShaderMaterial({uniforms:{uT:T,uH:UH},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec3 aV,aC,aK;attribute vec4 aT;uniform float uT,uH;varying vec3 vC;${FLY}
     void main(){float age=uT-aT.x-aT.z,u=age/aT.y;if(age<=0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;vC=vec3(0.);return;}
      vec4 q=viewMatrix*vec4(fly(position,aV,age,aK.x,aK.y),1.);gl_Position=projectionMatrix*q;float px=aK.z*projectionMatrix[1][1]*uH*.5/max(-q.z,1.),s=clamp(px,2.2,60.);gl_PointSize=s;
      float f=pow(1.-u,1.25)*exp(-aT.z*7.);if(aT.w>1.)f*=mix(1.,step(.55,fract(sin(floor(uT*22.)*7.1+aT.w*91.7)*437.5))*2.4,smoothstep(.35,.6,u));
      vC=mix(aC,vec3(2.2,2.,1.7),exp(-age*9.)*.8)*f*max(min(1.,px*px/(s*s)),.3);}`,
    fragmentShader:`varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*(smoothstep(.55,.1,d)+.25*pow(max(1.-d,0.),2.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const o=new THREE.Points(g,m);o.renderOrder=8;o.frustumCulled=false;const v=new THREE.Vector4();o.onBeforeRender=r=>{r.getCurrentViewport(v);UH.value=v.w;m.uniformsNeedUpdate=true;};return o;}
// smoke and flashes: billboards. Alpha 0 adds light, alpha 1 covers
function smoke(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);attr(g,'iO',NS,3,1);attr(g,'iV',NS,3,1);attr(g,'iA',NS,4,1);attr(g,'iC',NS,4,1);attr(g,'iK',NS,2,1);for(let i=0;i<NS;i++)g.attributes.iA.array[i*4]=-99;g.instanceCount=NS;
  const m=new THREE.ShaderMaterial({uniforms:{uT:T},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:`attribute vec3 iO,iV;attribute vec4 iA,iC;attribute vec2 iK;uniform float uT;varying vec2 vU;varying vec4 vC;varying float vS,vN;${FLY}
     void main(){float t=uT-iA.x,u=t/iA.y;vU=position.xy;vS=iK.y;vN=t;if(t<=0.||u>=1.){gl_Position=vec4(2.,2.,2.,1.);vC=vec4(0.);return;}
      float s=mix(iA.z,iA.w,1.-pow(1.-u,2.5));vec4 q=viewMatrix*vec4(fly(iO,iV,t,iK.x,-.25),1.);q.xy+=position.xy*s;gl_Position=projectionMatrix*q;vC=iC*(iC.a<.01?pow(1.-u,2.):smoothstep(0.,.05,u)*pow(1.-u,1.4));}`,
    fragmentShader:`varying vec2 vU;varying vec4 vC;varying float vS,vN;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
     void main(){float d=length(vU);if(d>1.)discard;float q=n(vU*2.1+vS*37.+vN*.12)*.6+n(vU*5.3-vS*19.)*.4,a=vC.a<.01?pow(1.-d,2.2):smoothstep(1.,.15,d+(q-.5)*.9);vec4 c=vC*a;if(vC.a>.01)c.rgb*=.7+.6*q+.25*vU.y;gl_FragColor=c;
      vec3 k=gl_FragColor.rgb;gl_FragColor.rgb=k;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`});
  const o=new THREE.Mesh(g,m);o.renderOrder=7;o.frustumCulled=false;return o;}
function paper(){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);attr(g,'iO',NC,3,1);attr(g,'iV',NC,3,1);attr(g,'iA',NC,4,1);attr(g,'iC',NC,3,1);for(let i=0;i<NC;i++)g.attributes.iA.array[i*4]=-99;g.instanceCount=NC;
  const m=new THREE.ShaderMaterial({uniforms:{uT:T,uF:FL},side:THREE.DoubleSide,
    vertexShader:`attribute vec3 iO,iV,iC;attribute vec4 iA;uniform float uT,uF;varying vec3 vC;${FLY}
     void main(){float t=uT-iA.x;if(t<=0.||t>iA.y){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 p=fly(iO,iV,t,1.7,3.1);p.x+=sin(t*2.1+iA.z*40.)*.35;p.z+=cos(t*1.7+iA.z*70.)*.35;float a=t*(3.+iA.z*6.)+iA.z*50.,b=t*(2.+iA.w*5.);
      vec3 q=vec3(position.x*.06,position.y*.036,0.);q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz;p.y=max(p.y,uF);gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.);vC=iC*(.55+.6*abs(cos(a)));}`,
    fragmentShader:`varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
function gun(){const tint=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
  const P=[[0,-1.12],[.07,-1.1],[.1,-1.03],[.06,-.97],[.13,-.93],[.25,-.88],[.27,-.8],[.24,-.74],[.235,-.3],[.255,-.28],[.255,-.2],[.215,-.17],[.2,.35],[.215,.37],[.215,.43],[.185,.46],[.165,1.02],[.2,1.12],[.215,1.18],[.2,1.24],[.115,1.25],[.11,.7],[0,.7]].map(p=>new THREE.Vector2(...p));
  const brl=tint(new THREE.LatheGeometry(P,28).rotateX(Math.PI/2),'#2b2a28'),ring=z=>tint(new THREE.TorusGeometry(.236,.022,8,30).translate(0,0,z),'#c8922e');
  const barrel=mergeGeometries([brl,ring(-.24),ring(-.77),tint(new THREE.TorusGeometry(.203,.02,8,30).translate(0,0,1.18),'#c8922e'),tint(new THREE.CylinderGeometry(.05,.05,.78,12).rotateZ(Math.PI/2),'#2b2a28')].map(g=>{g.deleteAttribute('uv');return g;}));
  const box=(x,y,z,w,h,d,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),W='#6d4220',L=[];for(const s of[-1,1]){L.push(box(s*.33,.42,.3,.11,.5,.62,W),box(s*.33,.34,-.28,.11,.34,.56,W),box(s*.33,.26,-.72,.11,.2,.4,W));for(const z of[.42,-.62])L.push(tint(new THREE.CylinderGeometry(.19,.19,.11,20).rotateZ(Math.PI/2).translate(s*.46,.19,z),'#4a2c15'),tint(new THREE.CylinderGeometry(.06,.06,.15,10).rotateZ(Math.PI/2).translate(s*.46,.19,z),'#c8922e'));}
  L.push(box(0,.2,.42,.9,.1,.12,W),box(0,.2,-.62,.9,.1,.12,W),box(0,.26,-.1,.6,.08,1,W));const cart=mergeGeometries(L.map(g=>{g.deleteAttribute('uv');return g;}));return{barrel,cart};}
export function buildHoopla(scene){const h=H={sp:sparks(),sm:smoke(),cf:paper(),i:{sp:0,sm:0,cf:0},q:[],guns:[],glow:[],end:-1};scene.add(h.sp,h.sm,h.cf);
  const geo=gun(),iron=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.55}),wood=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});
  for(const f of[.592,.617,.642,.667]){const s=wall.L*f,a=wall.at(s,2.2),b=wall.at(s,3.2),g=new THREE.Group(),r=new THREE.Group();g.position.set(a.x,3.05,a.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);g.scale.setScalar(1.35);const br=new THREE.Mesh(geo.barrel,iron),ca=new THREE.Mesh(geo.cart,wood);br.position.set(0,.72,.12);br.rotation.x=-.5;for(const m of[br,ca]){m.castShadow=true;m.receiveShadow=true;}r.add(br,ca);g.add(r);scene.add(g);h.guns.push({g,r,br,t:-9});}
  // the flag goes up its pole at the end of the terrace
  {const a=wall.at(wall.L*.69,3.6),pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,17,12).translate(0,8.5,0),new THREE.MeshStandardMaterial({color:'#d9d5ca',roughness:.4}));pole.position.set(a.x,3.05,a.z);scene.add(pole);
    const tx=canvasTex(768,512,g=>{g.fillStyle='#0b0b0d';g.fillRect(0,0,768,512);g.strokeStyle='#fdb827';g.lineWidth=14;g.strokeRect(22,22,724,468);for(const s of[-1,1]){g.save();g.translate(384,262);g.rotate(s*.82);g.fillStyle='#fdb827';g.beginPath();g.moveTo(-10,205);g.lineTo(-13,60);g.quadraticCurveTo(-27,-60,-26,-175);g.quadraticCurveTo(0,-222,26,-175);g.quadraticCurveTo(27,-60,13,60);g.lineTo(10,205);g.closePath();g.fill();g.fillRect(-19,200,38,15);g.strokeStyle='#0b0b0d';g.lineWidth=5;g.stroke();g.restore();}
      g.fillStyle='#f6f1e4';g.beginPath();g.arc(384,118,58,0,7);g.fill();g.strokeStyle='#b3261e';g.lineWidth=6;for(const s of[-1,1]){g.beginPath();g.arc(384+s*82,118,58,s<0?-.85:Math.PI-.85,s<0?.85:Math.PI+.85);g.stroke();}});
    const fm=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,emissive:'#fff',emissiveMap:tx,emissiveIntensity:.25});fm.onBeforeCompile=s=>{s.uniforms.uT=T;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float fx=position.x/6.6;transformed.z+=sin(position.x*1.25-uT*6.5+position.y*.35)*.55*fx;transformed.y+=sin(position.x*.8-uT*4.)*.16*fx-fx*fx*.35;');};
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(6.6,4.4,36,12).translate(3.3,0,0),fm);fl.position.set(a.x,5,a.z);fl.rotation.y=.12;fl.frustumCulled=false;scene.add(fl);h.fl=fl;h.up=0;h.upT=-1;}
  // parts nobody sees yet stay visible until the first frame of play, so that their shaders are ready before the first home run
  return h;}
const put=(o,k,n,w)=>{const g=o.geometry,L=Object.values(g.attributes).filter(a=>a.usage==THREE.DynamicDrawUsage),i0=H.i[k]+w.length>n?0:H.i[k];w.forEach((q,j)=>L.forEach((a,m)=>a.array.set(q[m],(i0+j)*a.itemSize)));for(const a of L){a.addUpdateRange(i0*a.itemSize,w.length*a.itemSize);a.needsUpdate=true;}H.i[k]=i0+w.length;};
const dir=()=>{const z=R()*2-1,a=R()*6.283,r=Math.sqrt(1-z*z);return[r*Math.cos(a),z,r*Math.sin(a)];};
const COL={gold:[2.8,1.2,.14],white:[1.9,1.85,1.7],amber:[2.8,.6,.05],red:[2.8,.14,.1],blue:[.12,.5,3],green:[.12,2.4,.35]};
// one shell in the air: a ball, a ring, a slow gold willow or a crackling one
function burst(p,kind,c1,c2,k=1){const w=[],t=T.value,n=kind=='willow'?130:kind=='ring'?90:170,tails=kind=='willow'?12:8,A1=COL[c1],B1=COL[c2||c1];const ax=dir();for(let i=0;i<n;i++){let d=dir(),v=(kind=='willow'?66:92)*k*(.93+R()*.14),c=A1;if(kind=='ring'){const l=d[0]*ax[0]+d[1]*ax[1]+d[2]*ax[2];d=d.map((x,j)=>x-ax[j]*l);const m=Math.hypot(...d)||1;d=d.map(x=>x/m);v*=1.05;}else if(c2&&i%3==0){v*=.55;c=B1;}
    const life=(kind=='willow'?4.2:2.5)*(.8+R()*.4),sd=R()+(kind=='crackle'?1.01:0);for(let j=0;j<tails;j++)w.push([p,d.map(x=>x*v),[t,life,j*(kind=='willow'?.075:.042),sd],c,[1.55,kind=='willow'?8:5,1.35*k]]);}put(H.sp,'sp',N,w);
  H.glow.push({t,c:A1,k:1.1*k});puff(p,[0,0,0],.42,24*k,60*k,[A1[0]*.3,A1[1]*.3,A1[2]*.3,0]);for(let i=0;i<3;i++)puff([p[0]+(R()-.5)*30,p[1]+(R()-.5)*24,p[2]-6],[4,0,0],5.5,14*k,38*k,[.028+A1[0]*.012,.027+A1[1]*.012,.03+A1[2]*.012,.13]);A.sfx(kind=='crackle'?'crackle':'burst',.55+.45*k);}
const puff=(o,v,life,s0,s1,c,k=1.2)=>put(H.sm,'sm',NS,[[o,v,[T.value,life,s0,s1],c,[k,R()]]]);
function rocket(x,y,z,f,T0=1.05){const w=[],t=T.value,vy=y/T0*1.02;for(let i=0;i<70;i++){const u=i/70*T0;w.push([[x+(R()-.5)*.5,vy*u,z],[(R()-.5)*3,-6-R()*6,(R()-.5)*3],[t+u,.35+R()*.4,0,R()],COL.gold,[2,5,.7]]);}put(H.sp,'sp',N,w);A.sfx('launch',.5);H.q.push({t:t+T0,f:()=>f([x,y,z])});}
function fire(i){const c=H.guns[i];if(!c)return;c.t=T.value;c.g.updateMatrixWorld(true);const m=c.br.localToWorld(V3(0,0,1.3)),d=V3(0,0,1).transformDirection(c.br.matrixWorld),o=m.toArray();
  puff(o,[0,0,0],.15,2.4,3.6,[3.6,1.9,.6,0]);puff(o,d.clone().multiplyScalar(10).toArray(),.22,1.2,3.4,[4.5,1.9,.5,0],2);for(let j=0;j<9;j++){const v=d.clone().multiplyScalar(5+j*3.4+R()*3).add(V3(R()-.5,R()-.2,R()-.5).multiplyScalar(2.4));puff(o,v.toArray(),2.6+R()*2.2,.45+j*.07,2.4+R()*2.2,[.34,.31,.29,.62],1.9);}
  const w=[];for(let j=0;j<130;j++){const v=d.clone().multiplyScalar(12+R()*34).add(V3(R()-.5,R()-.5,R()-.5).multiplyScalar(9)).toArray();for(let q=0;q<3;q++)w.push([o,v,[T.value,.3+R()*.75,q*.02,R()],COL.amber,[2.4,7,.09]]);}put(H.sp,'sp',N,w);
  H.glow.push({t:T.value,c:COL.amber,k:.55});A.sfx('cannon');G.shake(.55);}
function confetti(o,n,sp,up){const w=[],C=[[.95,.52,.04],[.03,.03,.035],[.85,.82,.74],[.95,.52,.04]];for(let i=0;i<n;i++){const a=R()*6.283,r=Math.sqrt(R())*sp;w.push([[o[0]+(R()-.5)*2,o[1],o[2]+(R()-.5)*2],[Math.cos(a)*r,up*(.45+R()*.75),Math.sin(a)*r],[T.value+R()*.12,6+R()*2,R(),R()],C[i%4]]);}put(H.cf,'cf',NC,w);}
// called every frame, before drawing. hemi is the sky light: a shell colours the whole park for a moment
const base=new THREE.Color('#aebfe2'),tmp=new THREE.Color();
export function hooplaTick(dt){if(!H)return;T.value+=dt;const t=T.value;for(let i=H.q.length-1;i>=0;i--)if(H.q[i].t<=t){const f=H.q[i].f;H.q.splice(i,1);f();}
  const on=t<H.end;H.sp.visible=H.sm.visible=H.cf.visible=on;for(const c of H.guns){const u=t-c.t,k=u<0||u>1.6?0:u<.07?u/.07:Math.pow(1-(u-.07)/1.53,2);c.r.position.z=-.62*k;c.br.rotation.x=-.5-.1*k;}
  H.up=clamp(H.up+(t<H.upT?dt/2.2:-dt/4));H.fl.visible=H.up>0;H.fl.position.y=lerp(4.8,17.6,H.up*H.up*(3-2*H.up));}
export function hooplaLight(hemi){hemi.color.copy(base);const bu=G.uniforms.uBurst.value.setRGB(0,0,0);if(!H||!H.glow.length)return;const t=T.value;let k=0;for(let i=H.glow.length-1;i>=0;i--){const q=H.glow[i],u=t-q.t;if(u>1.1){H.glow.splice(i,1);continue;}const a=q.k*Math.exp(-u*3.6);k+=a;tmp.setRGB(...q.c.map(x=>Math.min(1,x/2.6)));hemi.color.lerp(tmp,Math.min(.85,a*.8));bu.r+=tmp.r*a;bu.g+=tmp.g*a;bu.b+=tmp.b*a;}hemi.intensity+=Math.min(1.3,k*.9);}
export function hooplaStop(){if(!H)return;FL.value=.03;H.q.length=0;H.end=H.upT=-1;H.up=0;H.glow.length=0;for(const o of[H.sp,H.sm,H.cf]){const a=o.geometry.attributes.aT||o.geometry.attributes.iA;for(let i=0;i<a.count;i++)a.array[i*4]=-99;a.clearUpdateRanges();a.needsUpdate=true;}for(const c of H.guns)c.t=-9;}
const at=(d,f)=>H.q.push({t:T.value+d,f});
// the scoreboard for one frame of the show
function board(b,r,t,runs){const g=b.S.board.g,on=Math.floor(t*3.2)%2;g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle=on?'#fdb827':'#0a0a0c';g.fillRect(0,0,1024,768);const X=(-t*260)%128;g.fillStyle=on?'#0a0a0c':'#fdb827';for(const y of[0,700])for(let i=-1;i<10;i++){g.beginPath();g.moveTo(X+i*128,y);g.lineTo(X+i*128+64,y);g.lineTo(X+i*128+104,y+68);g.lineTo(X+i*128+40,y+68);g.fill();}
  g.font=`800 ${runs==4?200:268}px ${FONT}`;const z=1+.05*Math.sin(t*9);g.translate(512,240);g.scale(z,z);g.fillText(runs==4?'GRAND':'HOME',0,0);g.fillText(runs==4?'SLAM':'RUN',0,runs==4?185:235);g.setTransform(1,0,0,1,0,0);g.font=`700 92px ${FONT}`;g.fillText(`ROURKE  ${r.ft} FT`,512,632);g.restore();b.S.board.needsUpdate=true;}
// shells for the last pages, or paper alone over a street
export function show(sec,o={}){if(!H)return;H.end=T.value+sec+6;FL.value=o.street?o.street.y+.04:.03;if(o.street){for(let i=0;i<sec*4;i++)at(i*.25,()=>confetti([o.street.x-10+((i*7)%22),o.street.y+5.5,o.street.z+((i*5)%9)-4],56,6,3));return;}const far=o.far||1;H.upT=T.value+sec+9;const C=['gold','white','gold','red','amber'],K=['ball','willow','ring','ball','crackle'];for(let i=0;i<sec*1.5;i++)at(.4+i*.66,()=>rocket((-52+((i*53)%150))*(o.w||1)+(o.x||0),(84+((i*37)%30))*(o.y||1),-(205+((i*17)%30))*far,p=>burst(p,K[i%5],C[i%5],C[(i+2)%5],.9+R()*.3)));for(const d of[.2,3,6])at(d,()=>confetti([0,1,-12],160,9,11));}
// one charge going off: a flash, sparks and smoke that hangs. For the nights that end badly
export function blast(p,k=1){if(!H)return;H.end=Math.max(H.end,T.value+7);const o=[p.x,p.y,p.z];puff(o,[0,0,0],.22,3*k,9*k,[5,2.6,.9,0]);for(let i=0;i<9;i++)puff([o[0]+(R()-.5)*2*k,o[1]+R()*k,o[2]+(R()-.5)*2*k],[(R()-.5)*7*k,3*k+R()*5*k,(R()-.5)*7*k],3.5+R()*2.5,1.2*k,(4+R()*3)*k,[.13,.115,.105,.5],1.1);
  const w=[];for(let i=0;i<60;i++){const d=dir(),v=(7+R()*15)*k;for(let j=0;j<4;j++)w.push([o,[d[0]*v,Math.abs(d[1])*v,d[2]*v],[T.value,.5+R()*.9,j*.02,R()],COL.amber,[2,8,.09*k]]);}put(H.sp,'sp',N,w);H.glow.push({t:T.value,c:COL.amber,k:.5*k});}
// the whole show. quiet: no cannons and no shells. A click or Space cuts it short
export async function hoopla(b,r,o={}){const runs=o.runs||1,big=o.big||runs>1||r.ft>=430,loud=!o.quiet,t0=T.value,U=G.uniforms,st0=U.uStand.value,eb=G.exBase,msg=b.msg,E=loud?big?10.4:8.8:5.2,A0=loud?.95:.6,B0=loud?3.1:.6,C0=E-2.9;let skip=false,bt=-1,shot=0;FL.value=.03;G.gulf('hr');H.end=t0+E+6;H.upT=t0+E+9;
  const c0=H.guns[1].g.position,c3=H.guns[3].g.position,out=V3(0,0,1).applyQuaternion(H.guns[1].g.quaternion),side=V3(out.z,0,-out.x);if(side.x<0)side.negate();
  const f=()=>{const t=T.value-t0;U.uExcite.value=Math.max(U.uExcite.value,1.45);U.uStand.value=1;if(t-bt>.15){bt=t;board(b,r,t,runs);}if(t>.5&&(G.input.click||G.input.space)&&!G.paused)skip=true;};
  G.updaters.add(f);b.boards({t:runs==4?['GRAND SLAM','PITTSBURGH','SEE YOU LATER']:['HOME RUN','PITTSBURGH','SEE YOU LATER']});A.sfx('horn');
  if(loud){fire(0);at(1.12,()=>fire(1));at(1.5,()=>fire(2));at(1.88,()=>fire(3));if(big)for(let i=0;i<4;i++)at(E-3.3+i*.12,()=>fire(i));
    const K=['ball','ring','ball','willow','crackle','ball','willow','ring','crackle','ball','willow','ball','crackle','willow','ball','ball'],C=[['gold','white'],['white'],['red','gold'],['gold'],['white'],['blue','white'],['gold'],['amber'],['gold'],['green','gold'],['gold'],['gold','red'],['white'],['gold'],['white','blue'],['amber','white']],n=big?16:11;
    for(let i=0;i<n;i++){const last=i>=n-(big?5:3),d=last?E-3.9+(i-n+5)*.16:2.05+i*.44;at(d,()=>rocket(-52+((i*53)%150)+(R()-.5)*14,(last?96:78)+((i*37)%34),-205-((i*17)%30),p=>burst(p,K[i],C[i][0],C[i][1],last?1.2:.85+R()*.3)));}}
  at(C0-1.1,()=>{for(const x of[-7,7])confetti([x,1.2,-1],300,9,12);A.sfx('pop',2);});at(C0+.5,()=>confetti([0,.8,-3],290,9,9));at(.7,()=>A.sfx('organ'));at(4.4,()=>A.sfx('organ2'));
  const hero=()=>{const B=b.bat[b.off],q=b.S.bases;B.root.visible=true;B.bat.visible=false;B.at(q[3].x*.42,0,q[3].z*.42,0);B.go={x:-.25,z:-.1,v:5,run:true,pose:'cheer'};b.run[b.off].forEach((p,i)=>{p.root.visible=true;p.go=null;p.at([1.35,2.3,1.9][i],0,[1.0,.1,-1.3][i],[-2.3,-1.6,-1.0][i]);p.setPose('cheer');});};
  while(!skip){const t=T.value-t0;if(t>=E)break;const s=t<A0?0:t<B0?1:t<C0?2:3;if(s!=shot){shot=s;
      if(s==1){const m=c0.clone().lerp(c3,.35);G.cutCam((c,u)=>{c.position.copy(m).addScaledVector(side,-9.5+u*.5).addScaledVector(out,-2.4);c.position.y=5.2+u*.1;c.lookAt(m.x+side.x*3+out.x*4,6.6,m.z+side.z*3+out.z*4);c.fov=50;});}
      if(s==2)G.cutCam((c,u)=>{c.position.set(-6+u*.4,3.4+u*.3,8.4-u*.25);c.lookAt(6,52,-190);c.fov=54;});
      if(s==3){hero();G.cutCam((c,u)=>{c.position.set(-3.4+u*.35,1.15+u*.12,6.6);c.lookAt(.6,3.1,-14);c.fov=54;});}}
    await wait(.03);}
  G.updaters.delete(f);if(skip){H.q.length=0;}U.uStand.value=st0;G.exBase=eb;b.boards(msg||{t:['LET’S GO BUCS','GAME SEVEN','MAKE SOME NOISE']});return{skip};}
G.hooplaState=()=>H;
