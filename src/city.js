// Downtown Pittsburgh as it stands from the North Shore on an October night.
// Everything here is drawn by code. The towers sit where they do from home plate, a little closer and a little lower than life.
// One merged mesh and one shader draw every building, so the whole skyline costs a handful of draw calls.
import {THREE,G,canvasTex,rng,FONT} from './core.js';
import {Builder} from './geo.js';
const GY=5,BANK=-300; // street level across the river, and the line of the far river wall
// facade kinds. The numbers are used in the shader.
const K={stone:0,glass:1,ribbon:2,rib:3,brick:4,steel:5,ppg:6,flat:7,emit:8,granite:9,flood:10,paint:11,ground:12,hill:13,quay:14,gulf:15};
const CELL=[[3.1,3.7],[1.55,3.9],[3,3.8],[2.6,3.9],[3.7,3.1],[2.4,3.5],[1.35,3.9],[4,4],[4,4],[2.9,3.8],[4,4],[4,4],[4,4],[4,4],[4,4],[4,4]];
const pick=(R,a)=>a[Math.floor(R()*a.length)];

// ---- light that everything out there shares: cloud glow above, sodium and LED street light below, haze between
const COMMON=`uniform float uTime;
 float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 vec3 haze(vec3 c,float d,float y){float f=1.-exp(-max(d-120.,0.)*.00062);vec3 a=mix(vec3(.026,.025,.036),vec3(.082,.055,.038),exp(-max(y,0.)/70.));return mix(c,a,f);}`;
// The Gulf Tower's pyramid, as KDKA and the Pirates run it. Six lit floors: 39 wind (pink calm, magenta windy), 40 humidity (green), 41 rain (purple), 42 to 44 temperature.
// uGulf: x is the show (0 weather with black and gold in between, 1 a run, 2 a home run, 3 a win), y seconds into it, z how far the night has cooled.
const GULF=`uniform vec4 uGulf;
 vec3 gGold(float l,float t){float k=fract((l+.5)/3.-t*.42);return vec3(1.35,.70,.05)*(.03+smoothstep(.0,.12,k)*smoothstep(.78,.60,k));}
 vec3 gBeacon(float l){float gust=.5+.5*sin(uTime*.37+sin(uTime*.23)*2.);if(l<.5)return mix(vec3(1.0,.17,.40),vec3(1.0,.01,.36),gust*gust);if(l<1.5)return vec3(.01,.50,.07);if(l<2.5)return vec3(.20,.04,.95);return mix(vec3(1.15,.36,.02),vec3(.07,.40,1.1),smoothstep(l-3.,l-2.,uGulf.z*3.));}
 vec3 gulf(float l,vec2 at,vec2 cell){float t=uGulf.y,m=uGulf.x;if(m<.5||(m>2.5&&mod(t,40.)>28.)){float q=m<.5?mod(uTime-l*.45,44.):0.;return mix(gBeacon(l),gGold(l,uTime),smoothstep(26.,27.2,q)*smoothstep(44.,42.8,q));}
  if(m<1.5){float tw=h1(floor(cell*vec2(.8,.6))+floor(t*7.+l*3.)*1.7);return vec3(1.35,.70,.05)*(.22+2.*step(.72,tw));}
  float k=fract(atan(at.x,at.y)/6.2831853*2.+l*.09-t*.75);return vec3(1.45,.76,.06)*(.03+1.25*smoothstep(.0,.08,k)*smoothstep(.62,.40,k));}`;
const VERT=`attribute float mt;attribute vec3 color;varying vec3 vW,vN,vC;varying vec2 vU;flat varying float vId;
 void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vC=color;vU=uv;vId=mt;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG=COMMON+GULF+`uniform sampler2D uSky;uniform vec3 uBurst;varying vec3 vW,vN,vC;varying vec2 vU;flat varying float vId;
 const vec4 WIN[10]=vec4[10](vec4(.27,.73,.24,.8),vec4(.04,.96,.05,.95),vec4(.03,.97,.30,.86),vec4(.24,.76,.16,.86),vec4(.2,.8,.26,.82),vec4(.2,.8,.3,.82),vec4(.05,.95,.04,.96),vec4(0.),vec4(0.),vec4(.2,.8,.2,.84));
 const vec2 CS[10]=vec2[10](${CELL.slice(0,10).map(c=>`vec2(${c[0].toFixed(2)},${c[1].toFixed(2)})`).join(',')});
 vec3 env(vec3 r){float y=max(r.y,0.);vec3 c=mix(vec3(.105,.068,.052),vec3(.022,.023,.034),smoothstep(0.,.5,y));c+=vec3(.26,.28,.31)*smoothstep(.93,1.,dot(normalize(r),normalize(vec3(-.12,.1,1.))))*.7;return c;}
 // what a silver coated pane has in it: the real sky, the ballpark's lights, and the lit blocks across the way
 vec3 mirror(vec3 r,float far){r.y=max(r.y,.002);vec3 c=textureLod(uSky,vec2(atan(r.x,-r.z)/6.2831853+.5,sqrt(r.y)*.998+.001),1.).rgb*vec3(1.25,1.65,2.25)*(.62+1.7*exp(-r.y*7.));
  float az=atan(r.x,r.z)*6.,bi=floor(az),bf=fract(az),top=.03+.20*h1(vec2(bi,3.))+.012*step(.3,bf)*step(bf,.7);float in1=smoothstep(top+.006,top-.006,r.y);vec2 g=vec2(az*8.,r.y*70.),gi=floor(g),gf=fract(g);float wl=step(.7,h1(gi+bi))*step(.2,gf.x)*step(.25,gf.y);
  vec3 bl=vec3(.007,.009,.015)+mix(vec3(.62,.38,.18),vec3(.5,.55,.62),h1(gi+4.))*mix(wl*.42,.05,far);c=mix(c,bl,in1);return c;}
 void main(){
  int st=int(floor(vId/1000.+.0001));float id=mod(vId,1000.);vec3 N=normalize(vN);vec3 tv=cameraPosition-vW;float dist=length(tv);vec3 V=tv/dist;if(dot(N,V)<0.)N=-N;
  float hy=max(vW.y-${GY.toFixed(1)},0.);vec3 c;
  if(st==8){c=vC*(.92+.08*sin(uTime*2.+id));gl_FragColor=vec4(haze(c,dist*.5,hy),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;}
  // what falls on a wall
  vec3 pk=vec3(0.,46.,-60.)-vW;float pd=length(pk);float spill=max(dot(N,pk/pd),0.)*exp(-pd/230.);
  float grime=.78+.3*n2(vW.xy*.09+vW.z*.07+id)+.12*n2(vec2(vU.x*1.3,vU.y*.12)+id);
  if(st==15){c=vC*vec3(.02)+gulf(min(id,5.),vW.xz-vec2(-110.,-580.),vU)*(id>8.5?1.6:(.24+.86*exp(-vU.y/3.))*(.72+.28*abs(N.z))*(.85+.25*n2(vU*vec2(1.4,.5)))*(.25+.75*smoothstep(5.1,4.6,vU.y)));gl_FragColor=vec4(haze(clamp(c,0.,4.),dist,hy),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;}
  // PPG Place: silver glass over dark rooms. The walls are folded into narrow bays, so neighbouring panes catch different parts of the night.
  if(st==6){vec2 cs=CS[6],m=vU/cs,cell=floor(m),f=fract(m),w=max(fwidth(m),vec2(1e-4));float far=smoothstep(.3,.9,max(w.x,w.y)),pin=step(.03,N.y);vec3 T=normalize(cross(vec3(0,1,0),N)+vec3(1e-5,0.,0.));
   float pf=fract(vU.x/5.4),side=pf<.5?-1.:1.;vec3 pane=vec3(h1(cell+id),h1(cell+id+5.),0.)-.5;pane.z=0.;
   vec3 n=normalize(N+T*(side*.34*(1.-pin)+(pane.x*.010+(f.x-.5)*.010)*(1.-far))+vec3(0.,1.,0.)*(pane.y*.012+(f.y-.5)*.014)*(1.-far));
   vec3 r=reflect(-V,n);float fr=.52+.48*pow(clamp(1.-abs(dot(n,V)),0.,1.),3.);vec3 ld=pk/pd;float g=max(dot(r,ld),0.);
   vec3 rf=mirror(r,far)*(.93+.14*pane.x)+vec3(.80,.90,1.)*(.05*pow(g,4.)+.30*pow(g,14.)+1.1*pow(g,90.))+uBurst*(.10+.5*pow(g,3.));
   float sp=smoothstep(.20-w.y,.20+w.y,f.y);float fl=h1(vec2(cell.y,id*3.1)),bay=floor(cell.x/2.);float on=step(h1(vec2(bay+id,cell.y*1.7)),fl<.06?.75:.075)*sp*step(vC.r,.18);
   vec3 tone=mix(vec3(1.,.72,.42),vec3(.95,.95,.92),h1(vec2(bay,cell.y+7.7)));float lum=.12+.42*h1(vec2(bay*1.1+id,cell.y*2.9));lum*=mix(.75+.5*smoothstep(.3,1.,f.y),1.,far);
   c=rf*fr*mix(.72,1.,sp)+tone*lum*on*.72;
   float mu=max(smoothstep(.055+w.x,.02,min(f.x,1.-f.x)),smoothstep(.03+w.y,.01,min(f.y,1.-f.y)))*(1.-far);c=mix(c,vec3(.05,.06,.08)*(.5+2.*spill)+rf*.5,mu*.7);
   float ed=abs(pf-.5)*5.4,ew=fwidth(vU.x);c+=vec3(.55,.68,.85)*(.10+.40*spill)*smoothstep(.12+ew,.0,ed)*(1.-pin)*min(1.,.2/max(ew,.2));
   c+=vec3(.70,.84,1.)*(.16*exp(-max(118.-hy,0.)/5.)*(1.-pin)+pin*(.12+.55*exp(-vU.y/3.))*(.55+.45*abs(N.z)));
   gl_FragColor=vec4(haze(clamp(c,0.,4.),dist,hy),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;}
  vec3 li=vec3(.050,.047,.060)*(.55+.45*N.y)+vec3(.9,.53,.25)*(.34*exp(-hy/8.)+.15*exp(-hy/40.))*(.7+.6*n2(vW.xz*.05+3.))+vec3(.75,.84,1.)*spill*.42+vec3(.05,.036,.03)*max(-N.y,0.);
  if(st==11){float nx=abs(N.x),nz=N.z;li=vec3(.055,.05,.05)*(.6+.4*N.y)+vec3(1.,.80,.52)*(.06+.40*max(nz,0.)+.13*nx+.20*max(-N.y,0.)+.05*max(-nz,0.))*(.32+.68*exp(-max(vW.y-7.,0.)/11.))+vec3(.75,.84,1.)*spill*1.1;grime=.62+.34*n2(vW.xy*vec2(.9,.35)+vW.z*.5)+.2*n2(vW.xy*3.1+vW.z*2.);}
  vec3 wall=vC*li*grime;
  if(st==0||st==9||st==4){float up=h1(vec2(id,4.));float a=abs(fract(vU.x/9.3)-.5)*9.3,yy=vU.y-5.8;if(yy>0.)wall+=vC*vec3(1.,.72,.42)*(up<.55?.75:.12)*exp(-yy/7.5)*exp(-a*a/(1.1+yy*.55))*smoothstep(0.,.8,yy);
   wall*=mix(.72,1.06,smoothstep(0.,1.,fract(vU.y/${CELL[0][1].toFixed(2)})))*(st==4?1.:.94+.1*h1(vec2(floor(vU.x/1.1+h1(vec2(floor(vU.y/.62),1.))),floor(vU.y/.62))));}
  if(st==14){float row=floor(vW.y/.75),jx=(vW.x+vW.z)/1.9+.5*mod(row,2.);float jt=smoothstep(.0,.06,fract(vW.y/.75))*smoothstep(0.,.03,fract(jx));float lx=(fract((vW.x+440.)/22.+.5)-.5)*22.;float top=vW.z<-306.?6.:-.4;float dy=max(top+1.5-vW.y,0.);float ly=vW.z>-306.?(fract((vW.x+451.)/22.+.5)-.5)*22.:lx;
   wall=vC*(.72+.35*h1(vec2(floor(jx),row)))*mix(.55,1.,jt)*(.6+.5*n2(vW.xy*vec2(.5,.13)))*(vec3(.035,.032,.04)+vec3(1.,.62,.3)*.62*exp(-ly*ly/(9.+dy*7.))*exp(-dy*.17));wall*=mix(.35,1.,smoothstep(-4.2,-2.4,vW.y));if(abs(id-5.)<.5)wall+=vC*vec3(1.,.8,.55)*(.10+.16*max(N.z,0.))*mix(.6,1.,jt)*(.7+.4*n2(vW.xy*.4))+vC*vec3(.75,.84,1.)*spill*.8;}
  if(st==10)wall+=vC*vec3(1.,.93,.82)*(.16+1.15*exp(-vU.y/3.2))*(.35+.65*abs(N.z)+.2*N.x);
  if(st==12){vec2 g=vW.xz/26.,f=fract(g)-.5;float road=smoothstep(.36,.42,max(abs(f.x),abs(f.y)));float lamp=exp(-18.*dot(fract(g*2.)-.5,fract(g*2.)-.5));wall=vec3(.03,.026,.026)+vec3(.62,.36,.16)*(.12+.5*lamp)*mix(.35,1.,road);}
  if(st==13){float t=n2(vW.xy*.11+vW.z*.1)*.6+n2(vW.xy*.37)*.4;wall=vC*(.012+.05*t*t)+vec3(.02,.012,.006)*n2(vW.xy*.018);}
  c=wall;
  if(st<7||st==9){
   vec2 cs=CS[st],m=vU/cs,cell=floor(m),f=fract(m),w=max(fwidth(m),vec2(1e-4));vec4 W=WIN[st];float k=fract(id*.6180);
   if(st==0||st==4){float dw=(k-.5)*.08;W.xy+=vec2(-dw,dw);}
   vec2 lo=smoothstep(W.xz-w*.6,W.xz+w*.6,f),hi=smoothstep(W.yw+w*.6,W.yw-w*.6,f);float win=lo.x*lo.y*hi.x*hi.y;float cover=(W.y-W.x)*(W.w-W.z);float far=smoothstep(.28,.75,max(w.x,w.y));
   // who is still at work: cleaned floors, lit bays, single rooms
   float fl=h1(vec2(cell.y,id*3.1)),bayN=st==4||st==0?1.:st==1?6.:st==6?3.:4.,bay=floor(cell.x/bayN);
   float base=st==4?.42:st==0?.37:.35;float p=st==4?.42:fl<.1?.93:fl<.2?.62:fl<.34?.10:base;
   float r1=h1(vec2(bay+id,cell.y*1.7+id));float on=step(r1,p);if(bayN>1.)on*=step(.08,h1(cell+id*.7));
   float r2=h1(vec2(bay*2.3+id,cell.y+7.7));
   vec3 tone=st==4||st==0?mix(vec3(1.,.55,.23),vec3(1.,.76,.48),r2):r2<.42?vec3(1.,.70,.40):r2<.86?vec3(1.,.83,.60):vec3(.82,.93,1.);
   if(st==4&&r2>.88)tone=vec3(.4,.55,1.)*(.75+.25*sin(uTime*(3.+r1*4.)+r1*40.));
   float lum=(.16+.95*pow(h1(vec2(bay*1.1+id*2.,cell.y*2.9)),1.6))*(fl<.1&&st!=4?.8:1.);
   // the room behind the glass
   vec3 T=normalize(cross(vec3(0,1,0),N)+vec3(1e-5,0.,0.));vec3 d=vec3(dot(-V,T),-V.y,max(dot(V,N),.02));float rw=cs.x*(bayN>1.?2.:1.),dep=st==0||st==4?4.2:8.;
   vec3 o=vec3(fract(vU.x/rw)*rw,f.y*cs.y,0.);vec3 q=vec3(((d.x>0.?rw:0.)-o.x)/(abs(d.x)<1e-4?1e-4:d.x),((d.y>0.?cs.y:0.)-o.y)/(abs(d.y)<1e-4?1e-4:d.y),dep/d.z);
   float t=min(q.x,min(q.y,q.z));vec3 h=o+d*t;float room;
   if(t==q.y)room=d.y>0.?.62+2.1*smoothstep(.2,.12,abs(fract(h.z/2.6)-.5))*smoothstep(.46,.4,abs(fract(h.x/rw)-.5)):.26;else if(t==q.z)room=.5+.24*h1(floor(vec2(h.x*1.4,h.y*1.1))+cell);else room=.42;
   room*=mix(1.,.55,h.z/dep);float blind=h1(cell+id*1.9);float drop=blind<.45?0.:(blind-.45)*1.3;float bl=smoothstep(1.-drop-.03,1.-drop+.03,(f.y-W.z)/(W.w-W.z));room=mix(room,.72,bl*.9);
   room=mix(room,.62,smoothstep(.12,.4,max(w.x,w.y)));
   vec3 lit=tone*lum*room*1.25;
   // dark glass shows the sky and the ballpark back
   vec3 gn=N+(vec3(h1(cell+id),h1(cell+id+5.),h1(cell+9.))-.5)*(st==6?.10:st==1?.05:.03);vec3 rf=reflect(-V,normalize(gn));float fr=.09+.85*pow(clamp(1.-dot(N,V),0.,1.),4.);
   vec3 gls=(st==1||st==6?vC*.05:vec3(.006,.008,.012))+env(rf)*fr*(st==6?2.2:st==1?1.8:1.)+vec3(.8,.88,1.)*spill*(st==6?.12:.05)*(.4+h1(cell+id));
   vec3 wc=mix(gls,lit+gls*.5,on);
   if(st==0||st==4||st==9){vec2 g=vec2((f.x-W.x)/(W.y-W.x),(f.y-W.z)/(W.w-W.z));float mu=st==9?0.:smoothstep(.035+w.y,.02,abs(g.y-.5));mu=max(mu,smoothstep(.04+w.x,.02,abs(g.x-.5)));wc=mix(wc,wall*.8,mu*(1.-far)*.85);wc*=mix(.55,1.,smoothstep(1.02,.86,g.y));}
   // relief: sills, piers, spandrels, floor lines
   float rel=1.;if(st==0||st==9||st==4){rel*=1.-.45*smoothstep(W.w+.09,W.w+.02,f.y)*step(W.w,f.y)*lo.x*hi.x;rel*=1.+.5*smoothstep(W.z-.07,W.z-.03,f.y)*step(f.y,W.z)*lo.x*hi.x;rel*=.93+.07*step(.05,f.y);}
   if(st==3)rel*=f.x<W.x||f.x>W.y?1.25-.6*abs(f.x<.5?f.x/W.x-.5:(f.x-W.y)/(1.-W.y)-.5):.45;
   if(st==5)rel*=.8+.5*abs(fract(m.x+.5)-.5)+.35*smoothstep(.06,.0,abs(f.y-.12));
   if(st==2)rel*=.8+.4*step(.93,f.y);
   if(st==4){float bx=fract(vU.x/14.8);if(bx>.5&&bx<.75)rel*=.62+.35*smoothstep(.22,.26,f.y)*0.+.7*step(f.y,.2);}
   if(st==0&&mod(cell.y,6.)<1.)rel*=1.+.35*smoothstep(.14,.08,f.y);
   vec3 near=mix(wall*mix(rel,1.,far),wc,win);vec3 av=mix(wall,mix(gls,tone*lum*.62*1.25,on),cover);
   c=mix(near,av,far);
   // shops and lobbies at the pavement
   if(hy<5.6&&vU.y<6.){float sx=vU.x/5.5,si=floor(sx),sf=fract(sx);float s=smoothstep(.04,.08,sf)*smoothstep(.96,.92,sf)*smoothstep(.5,.8,hy)*smoothstep(4.4,4.1,hy);float hh=h1(vec2(si,id));vec3 sc=mix(vec3(1.,.72,.42),vec3(1.,.93,.84),h1(vec2(si,id+3.)))*(hh<.35?.06:.3+hh*.75)*(.6+.5*h1(floor(vec2(vU.x*.9,hy*.8))+id));c=mix(wall*.8,sc,s);if(hy>4.4&&hh>.6)c=mix(c,mix(vec3(.9,.2,.1),vec3(.15,.5,.9),h1(vec2(si,id+8.)))*.5,step(.2,sf)*step(sf,.8)*step(hy,5.2));}
  }
  c=clamp(c,0.,4.);gl_FragColor=vec4(haze(c,dist,hy),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;

// ---- the sky is worked out once into a picture, then looked up. Low broken cloud, lit from underneath by the city.
const SKYF=`varying vec2 vUv;float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float a=.5,s=0.;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<7;i++){s+=a*n2(p);p=r*p*2.03+7.1;a*=.5;}return s;}
 void main(){float a=(vUv.x-.5)*6.2831853,y=vUv.y*vUv.y,s=sqrt(max(1.-y*y,0.));vec3 v=vec3(sin(a)*s,y,-cos(a)*s);vec2 p=v.xz/(y+.16)*1.15+vec2(3.,1.);
  vec2 q=vec2(fb(p*.9),fb(p*.9+vec2(5.2,1.3)));float d=fb(p*vec2(.8,1.25)+q*1.5);float cl=smoothstep(.28,.74,d),th=smoothstep(.42,.86,d);
  float city=exp(-pow(max(acos(clamp(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(.12,0.,-1.))),-1.,1.)),0.)/1.05,2.));
  vec3 gap=mix(vec3(.040,.034,.044),vec3(.0055,.0085,.019),smoothstep(0.,.42,y));
  vec3 under=mix(vec3(.150,.098,.072),vec3(.036,.033,.042),smoothstep(0.,.55,y))*(.55+.75*city);
  float relief=fb(p*vec2(.8,1.25)+q*1.5+vec2(.05,.09))-d;
  vec3 c=mix(gap,under*(1.-.3*th+relief*2.2),cl*.92);
  c+=vec3(.135,.078,.045)*exp(-y*13.)*(.4+.8*city)+vec3(.05,.03,.022)*exp(-y*4.5)*city;
  c+=vec3(.045,.050,.058)*exp(-pow((y-.42)/.3,2.))*cl*(1.-city*.4);
  gl_FragColor=vec4(max(c,0.),1.);}`;
function bakeSky(R){const t=new THREE.WebGLRenderTarget(2048,1024,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping});if(!R)return t.texture;const s=new THREE.Scene(),m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:SKYF,depthTest:false}));m.frustumCulled=false;s.add(m);R.setRenderTarget(t);R.render(s,new THREE.Camera());R.setRenderTarget(null);m.material.dispose();m.geometry.dispose();return t.texture;}

// ---- lamps, headlights, house lights, beacons: one cloud of points
class Lights{constructor(){this.p=[];this.c=[];this.d=[];this.s=[];this.col=new THREE.Color();}
  // size in metres; dir + rate: it travels along dir; kind 1 blinks
  add(x,y,z,c,k,size,dir=[0,0,0],rate=0,phase=0,kind=0){this.p.push(x,y,z);this.col.set(c);this.c.push(this.col.r*k,this.col.g*k,this.col.b*k);this.d.push(...dir);this.s.push(size,rate,phase,kind);}
  mesh(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aDir',new THREE.Float32BufferAttribute(this.d,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(this.s,4));
    const m=new THREE.ShaderMaterial({uniforms:{uTime:G.uniforms.uTime,uH:{value:720}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`attribute vec3 color,aDir;attribute vec4 aS;uniform float uTime,uH;varying vec3 vC;void main(){vec3 p=position+aDir*fract(aS.z+uTime*aS.y);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float px=aS.x*projectionMatrix[1][1]*uH*.5/max(-q.z,1.);float s=clamp(px,2.,90.);gl_PointSize=s;float k=min(1.,px*px/(s*s));k=max(k,.12);
        if(aS.w>.5)k*=smoothstep(.1,.5,sin(uTime*2.4+aS.z*6.28));k*=.9+.1*sin(uTime*3.+aS.z*50.);vC=color*k*exp(-max(-q.z-150.,0.)*.0007);}`,
      fragmentShader:`varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.34,.1,d)+.16*pow(max(1.-d,0.),2.2);gl_FragColor=vec4(vC*a,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
       }`});
    const o=new THREE.Points(g,m);o.frustumCulled=false;const v=new THREE.Vector4();o.onBeforeRender=r=>{r.getCurrentViewport(v);m.uniforms.uH.value=v.w;m.uniformsNeedUpdate=true;};return o;}}

export function buildCity(S,g){
  const RND=G.renderer,R=rng(1909),skyT=bakeSky(RND);
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1450,40,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:skyT}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 v;uniform sampler2D t;void main(){vec3 d=normalize(v);gl_FragColor=vec4(textureLod(t,vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(max(d.y,0.))*.998+.001),0.).rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));S.sky=sky;sky.renderOrder=6;g.add(sky);
  const city=new THREE.Group();g.add(city);S.city=city;
  const mC=new THREE.ShaderMaterial({side:2,uniforms:{uTime:G.uniforms.uTime,uGulf:G.uniforms.uGulf,uBurst:G.uniforms.uBurst,uSky:{value:skyT}},vertexShader:VERT,fragmentShader:FRAG});
  const b=new Builder(),L=new Lights();let id=0;const sty=(k,keep)=>{if(!keep)id=1+(id*37+11)%997;b.f=K[k]*1000+id;return K[k];};
  // a tower: any footprint, pushed up from y0. Bays are fitted to each wall so windows never split at a corner.
  const prism=(P,y0,h,k,col,{roof='#1b1c22',cap=.9,trim}={})=>{const s=sty(k),[cw]=CELL[s],n=P.length;let u=0;const mt=b.f;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],l=Math.hypot(c[0]-a[0],c[1]-a[1]),bays=Math.max(1,Math.round(l/cw))*cw;b.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y0+h,c[1]],[a[0],y0+h,a[1]],col,[u,0,u+bays,0,u+bays,h,u,h]);u+=bays+cw*7;}
    const cx=P.reduce((t,p)=>t+p[0],0)/n,cz=P.reduce((t,p)=>t+p[1],0)/n;b.f=K.flat*1000+id;if(cap){const e=1+.7/Math.hypot(P[0][0]-cx,P[0][1]-cz),Q=P.map(p=>[cx+(p[0]-cx)*e,cz+(p[1]-cz)*e]);for(let i=0;i<n;i++){const a=Q[i],c=Q[(i+1)%n];b.quad([a[0],y0+h-.4,a[1]],[c[0],y0+h-.4,c[1]],[c[0],y0+h+cap,c[1]],[a[0],y0+h+cap,a[1]],trim||col);}for(let i=1;i<n-1;i++)b.quad([Q[0][0],y0+h+cap,Q[0][1]],[Q[i][0],y0+h+cap,Q[i][1]],[Q[i+1][0],y0+h+cap,Q[i+1][1]],[Q[i+1][0],y0+h+cap,Q[i+1][1]],roof);}
    b.f=mt;return P;};
  const rot=(x,z,yaw,q)=>q.map(([a,e])=>[x+a*Math.cos(yaw)+e*Math.sin(yaw),z-a*Math.sin(yaw)+e*Math.cos(yaw)]);
  const rect=(x,z,w,d,yaw=0)=>rot(x,z,yaw,[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]]);
  const cham=(x,z,w,d,c,yaw=0)=>{const a=w/2,e=d/2;return rot(x,z,yaw,[[-a+c,e],[a-c,e],[a,e-c],[a,-e+c],[a-c,-e],[-a+c,-e],[-a,-e+c],[-a,e-c]]);};
  const flat=c=>{b.f=K.flat*1000+id;return c;},emit=()=>{b.f=K.emit*1000+id;},flood=()=>{b.f=K.flood*1000+id;};
  // pointed or cut-off roof between two heights
  const taper=(P,y0,h,k,col,kind='flood')=>{const n=P.length,cx=P.reduce((t,p)=>t+p[0],0)/n,cz=P.reduce((t,p)=>t+p[1],0)/n;b.f=K[kind]*1000+id;const Q=P.map(p=>[cx+(p[0]-cx)*k,cz+(p[1]-cz)*k]);for(let i=0;i<n;i++){const j=(i+1)%n,l=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]);b.quad([P[i][0],y0,P[i][1]],[P[j][0],y0,P[j][1]],[Q[j][0],y0+h,Q[j][1]],[Q[i][0],y0+h,Q[i][1]],col,[0,0,l,0,l,h,0,h]);}return Q;};
  // plant rooms, coolers, tanks, masts
  const clutter=(x,y,z,w,d,yaw=0,tall)=>{const at=(a,e)=>rot(x,z,yaw,[[a,e]])[0];b.f=K.flat*1000+id;let q=at((R()-.5)*w*.3,(R()-.5)*d*.25);b.box(q[0],y+2,q[1],w*(.28+R()*.2),4,d*(.3+R()*.2),'#4a4744',yaw);for(let i=0;i<4;i++){q=at((R()-.5)*w*.76,(R()-.5)*d*.7);b.box(q[0],y+.9,q[1],1.6+R()*2.4,1.8,1.5+R()*2,pick(R,['#6b6d70','#55585c','#3d3f44']),yaw);}
    if(R()<.3){q=at((R()-.5)*w*.6,(R()-.5)*d*.5);b.cyl(q[0],y+4.6,q[1],1.7,3.4,'#4d3a2c',{n:8});for(const e of[-1,1])for(const s of[-1,1])b.box(q[0]+e,y+1.5,q[1]+s,.18,3,.18,'#2a2a2c');b.lathe(q[0],y+6.3,q[1],[[1.9,0],[0,1.4]],'#3a2e26',{n:8});}
    if(tall||R()<.25){q=at((R()-.5)*w*.5,(R()-.5)*d*.4);const m=tall||7+R()*7;b.box(q[0],y+m/2,q[1],.3,m,.3,'#6a6d72');if(y+m>60)L.add(q[0],y+m+.4,q[1],'#ff2a18',2.4,2.6,[0,0,0],0,R(),1);}};
  // wall signs: words cut from one sheet
  const SG=[['UPMC',0,'#e9e2ff'],['BNY MELLON',1,'#dfe9ff'],['K&L GATES',2,'#fff4ea'],['EQT',3,'#ffffff'],['PNC',4,'#ffb45a'],['HIGHMARK',5,'#9fd0ff'],['FEDERATED',6,'#ffffff'],['RENAISSANCE',7,'#ffe2b0']];
  const sgT=canvasTex(1024,1024,(c,W)=>{c.clearRect(0,0,W,W);c.textAlign='center';c.textBaseline='middle';for(const[t,i,f]of SG){c.save();c.beginPath();c.rect(0,i*128,W,128);c.clip();c.font=`800 104px ${FONT}`;c.fillStyle=f;c.shadowColor=f;c.shadowBlur=9;const m=c.measureText(t).width;c.translate(W/2,i*128+68);c.scale(Math.min(1.7,960/m),1);c.fillText(t,0,0);c.restore();}});
  const sb=new Builder();const word=(i,x,y,z,w,h,yaw=0,k=1)=>{const P=rot(x,z,yaw,[[-w/2,0],[w/2,0]]),v0=1-(i+1)/8+.012,v1=1-i/8-.004;sb.quad([P[0][0],y,P[0][1]],[P[1][0],y,P[1][1]],[P[1][0],y+h,P[1][1]],[P[0][0],y+h,P[0][1]],new THREE.Color(k,k,k),[0,v0,1,v0,1,v1,0,v1]);};

  // ---------------------------------------------------------------- the towers, left to right from home plate
  const keep=[];const claim=(x,z,r)=>keep.push([x,z,r]);
  // convention centre: the long hung roof that dips to the river
  {const x0=-318,w=118;const pr=[[-338,15],[-350,17],[-366,22],[-386,31],[-410,44]];sty('glass');for(let i=0;i<pr.length-1;i++){const[a,h]=pr[i],[c,k]=pr[i+1];flood();b.f=K.flood*1000+id;b.quad([x0,h+GY,a],[x0+w,h+GY,a],[x0+w,k+GY,c],[x0,k+GY,c],'#c4ccd8',[0,1.6+i*1.4,w,1.6+i*1.4,w,3+i*1.4,0,3+i*1.4]);sty('glass',1);b.quad([x0+w,GY,a],[x0+w,GY,c],[x0+w,k+GY,c],[x0+w,h+GY,a],'#8fa2b8',[0,0,16,0,16,k,0,h]);}
    b.quad([x0,GY,-338],[x0+w,GY,-338],[x0+w,GY+15,-338],[x0,GY+15,-338],'#a9bccf',[0,0,w,0,w,15,0,15]);flat();for(let i=0;i<=9;i++){const x=x0+i*w/9;b.pipe([[x,GY+52,-404],[x,GY+38,-384],[x,GY+24,-362],[x,GY+19,-336]],.35,'#c9ccd2',5);b.box(x,GY+26,-404,1,52,1,'#c9ccd2');}claim(-259,-372,72);}
  {const P=cham(-182,-470,40,30,5,.1);prism(P,GY,92,'granite','#b9b3a6');flood();prism(P,GY+92,6,'flat','#cfc8b8');word(6,-182,GY+91,-453,26,6,.1,.9);clutter(-182,GY+99,-470,36,26,.1,9);claim(-182,-470,28);}
  // Gulf Tower: limestone shaft, stepped pyramid lit for a big night
  {const x=-110,z=-580,y=.12;prism(rect(x,z,40,34,y),GY,52,'stone','#c7b591');prism(rect(x,z,30,28,y),GY+52,46,'stone','#cdbb96');prism(rect(x,z,25,24,y),GY+98,14,'stone','#d2c09a');for(let k=0;k<6;k++){b.f=K.gulf*1000+k;const w=22-k*3.35,h0=GY+113+k*4.67;const P=rect(x,z,w,w,y);for(let i=0;i<4;i++){const a=P[i],c=P[(i+1)%4];b.quad([a[0],h0,a[1]],[c[0],h0,c[1]],[c[0],h0+4.75,c[1]],[a[0],h0+4.75,a[1]],'#cdbb96',[0,.4,w,.4,w,5.15,0,5.15]);}b.quad([P[0][0],h0+4.75,P[0][1]],[P[1][0],h0+4.75,P[1][1]],[P[2][0],h0+4.75,P[2][1]],[P[3][0],h0+4.75,P[3][1]],'#cdbb96',[0,3,1,3,1,3,0,3]);}b.f=K.gulf*1000+9;b.box(x,GY+143,z,2.2,4,2.2,'#cdbb96');flat();b.box(x,GY+150,z,.4,12,.4,'#8a8d92');L.add(x,GY+156,z,'#ff2a18',3,3.4,[0,0,0],0,.2,1);claim(x,z,25);}
  // Koppers: polished granite, a green copper roof like a chateau
  {const x=-82,z=-606,y=.12;prism(rect(x,z,34,26,y),GY,84,'stone','#b7ab98');prism(rect(x,z,26,21,y),GY+84,22,'stone','#bdb19d');const Q=taper(rect(x,z,27,22,y),GY+107,13,.5,'#4fa287');taper(Q,GY+120,2,.8,'#3d7f69','flat');for(const s of[-7,0,7]){const q=rot(x,z,y,[[s,11.4]])[0];emit();b.box(q[0],GY+110,q[1],2.4,3.4,.8,'#ffd28a',y);}flat();b.box(x,GY+128,z,.35,14,.35,'#7f9f92');L.add(x,GY+135,z,'#ff2a18',2.4,3,[0,0,0],0,.6,1);claim(x,z,20);}
  // U.S. Steel Tower: three long faces with notched corners, rust-dark, 64 floors
  {const x=-44,z=-600,y=.32,a=36,n=9,P=[];for(let i=0;i<3;i++){const t=Math.PI/2-i*2.0944,t2=t-2.0944,A=[Math.cos(t)*a*1.12,Math.sin(t)*a*1.12],B=[Math.cos(t2)*a*1.12,Math.sin(t2)*a*1.12],l=Math.hypot(B[0]-A[0],B[1]-A[1]),d=[(B[0]-A[0])/l,(B[1]-A[1])/l];P.push([A[0]+d[0]*n,A[1]+d[1]*n],[B[0]-d[0]*n,B[1]-d[1]*n]);}
    const F=rot(x,z,y,P);prism(F,GY,200,'rib','#6e4c3c',{roof:'#141214',trim:'#2a1f1b'});prism(F,GY+200.6,8,'flat','#2e211c');flat();for(let i=0;i<6;i+=1){const c=F[i],e=F[(i+1)%6],l=Math.hypot(e[0]-c[0],e[1]-c[1]);if(l<20)continue;const yw=Math.atan2(-(e[1]-c[1]),e[0]-c[0]);let nx=-(e[1]-c[1])/l,nz=(e[0]-c[0])/l;const mx=(c[0]+e[0])/2,mz=(c[1]+e[1])/2;if((mx-x)*nx+(mz-z)*nz<0){nx=-nx;nz=-nz;}for(let k=0;k<=12;k++){const px=c[0]+(e[0]-c[0])*k/12,pz=c[1]+(e[1]-c[1])*k/12;b.box(px+nx*.9,GY+100,pz+nz*.9,.9,208,.9,'#57392c',yw);}if(nz>0)word(0,mx+nx*3,GY+195.6,mz+nz*3,33,12,Math.atan2(nx,nz),1.1);}
    clutter(x,GY+209,z,30,30,0,12);for(const i of[0,2,4])L.add(F[i][0],GY+210.5,F[i][1],'#ff2a18',3,3.6,[0,0,0],0,.1*i,1);claim(x,z,38);}
  // BNY Mellon: grey chamfered shaft that steps in at the crown
  {const x=22,z=-560,y=.06;prism(cham(x,z,42,42,9,y),GY,140,'rib','#a39a92');prism(cham(x,z,38,38,10,y),GY+140,15,'rib','#aaa199');const Q=taper(cham(x,z,34,34,10,y),GY+155.5,13,.72,'#b9b4ae');flat();taper(Q,GY+168.5,5,.6,'#8d8a88','flat');flat();{const q=rot(x,z,y,[[0,19.4]])[0];b.box(q[0],GY+150.6,q[1],25.5,6.6,1,'#1c1b1e',y);const v=rot(x,z,y,[[0,21.4]])[0];word(1,v[0],GY+147.8,v[1],24,5.6,y,1);};clutter(x,GY+171,z,12,12,0,9);claim(x,z,30);}
  // K&L Gates: red granite and long bands of glass
  {const x=74,z=-474,y=.38;prism(rect(x,z,38,38,y),GY,118,'ribbon','#8a3527');prism(rect(x,z,38.3,38.3,y),GY+118.4,9,'flat','#571d16');const q=rot(x,z,y,[[0,19.8],[-19.8,0]]);word(2,q[0][0],GY+119.6,q[0][1],30,6.4,y,1.05);word(2,q[1][0],GY+119.6,q[1][1],30,6.4,y-Math.PI/2,.9);clutter(x,GY+128,z,32,32,y);claim(x,z,28);}
  // EQT Plaza: rose granite with a stepped gable
  {const x=95,z=-440,y=.12;prism(rect(x,z,27,28,y),GY,92,'granite','#ab8877');prism(rect(x-1,z,20,24,y),GY+92,9,'granite','#ab8877');prism(rect(x-1,z,13,20,y),GY+101,6,'flat','#b3917f');word(3,x-1,GY+95,z+12.9,11,6,y,1);claim(x,z,20);}
  // 625 Liberty: grey-rose with a glass barrel vault along the roof
  {const x=119,z=-424,y=.1;prism(rect(x,z,28,30,y),GY,78,'granite','#8f807c');sty('glass');const n=10;for(let i=0;i<n;i++){const a=Math.PI*i/n,c=Math.PI*(i+1)/n,p=(t,e)=>{const q=rot(x,z,y,[[Math.cos(t)*13,e]])[0];return[q[0],GY+79+Math.sin(t)*9,q[1]];};b.quad(p(a,14),p(c,14),p(c,-14),p(a,-14),'#7f93a4',[i*4,0,i*4+4,0,i*4+4,28,i*4,28]);b.quad(p(a,14.1),p(c,14.1),[p(c,14.1)[0],GY+79,p(c,14.1)[2]],[p(a,14.1)[0],GY+79,p(a,14.1)[2]],'#7f93a4',[Math.cos(a)*13,Math.sin(a)*9,Math.cos(c)*13,Math.sin(c)*9,Math.cos(c)*13,0,Math.cos(a)*13,0]);sty('glass',1);}claim(x,z,20);}
  // PNC: black glass with cut corners, bronze One PNC beside it, the new tower's sloping top behind
  prism(cham(144,-418,30,28,7,.05),GY,88,'glass','#33445a');prism(cham(144,-418,30,28,7,.05),GY+88.5,6,'flat','#1a222e');word(4,146,GY+88.5,-403,14,6,.05,1.1);clutter(144,GY+95,-418,24,22);claim(144,-418,20);
  prism(rect(160,-456,24,26,.05),GY,84,'rib','#7a5a42');clutter(160,GY+85,-456,20,20);claim(160,-456,18);
  {const x=196,z=-520,P=rect(x,z,32,30,-.1);prism(P,GY,112,'glass','#8fb0c4',{cap:0});sty('glass',1);const hs=[122,134,134,122];for(let i=0;i<4;i++){const j=(i+1)%4;b.quad([P[i][0],GY+112,P[i][1]],[P[j][0],GY+112,P[j][1]],[P[j][0],GY+hs[j],P[j][1]],[P[i][0],GY+hs[i],P[i][1]],'#9fc0d2',[0,112,30,112,30,hs[j],0,hs[i]]);}flat();b.quad(...P.map((p,i)=>[p[0],GY+hs[i],p[1]]),'#39434c');claim(x,z,20);}
  // Fifth Avenue Place: rose granite, a slot of glass up the middle, a gabled crown lit blue and the mast
  {const x=176,z=-398,y=.1;prism(rect(x,z,44,40,y),GY,40,'granite','#b38f80');prism(cham(x,z,36,34,5,y),GY+40,50,'granite','#b38f80');prism(cham(x,z,28,28,4,y),GY+90,10,'granite','#b9968a');for(const[a,e,yw]of[[0,17.4,0],[-18.4,0,-Math.PI/2],[18.4,0,Math.PI/2]]){const q=rot(x,z,y,[[a,e]])[0];const P=rot(q[0],q[1],y+yw,[[-4.5,0],[4.5,0]]);sty('glass');b.quad([P[0][0],GY+30,P[0][1]],[P[1][0],GY+30,P[1][1]],[P[1][0],GY+98,P[1][1]],[P[0][0],GY+98,P[0][1]],'#3a5c84',[0,0,9.3,0,9.3,68,0,68]);}
    flood();const Q=taper(cham(x,z,29,29,4,y),GY+101,20,.24,'#3f7fd6');emit();const C=cham(x,z,29.4,29.4,4,y);for(let i=0;i<8;i++){const a=C[i],c=C[(i+1)%8];b.pipe([[a[0],GY+101,a[1]],[c[0],GY+101,c[1]]],.35,'#8cc4ff',4);const q=Q[i];b.pipe([[a[0],GY+101,a[1]],[q[0],GY+121,q[1]]],.28,'#5fa8ff',4);}word(5,x+1.9,GY+92.6,z+18.4,21,5,y,1.25);flat();b.pipe([[x,GY+120,z],[x,GY+150,z]],.55,'#7fb4ff',6);emit();b.pipe([[x,GY+121,z],[x,GY+149,z]],.3,'#6ab0ff',5);L.add(x,GY+151,z,'#ff2a18',4,4.4,[0,0,0],0,.4,1);claim(x,z,28);}
  // PPG Place: a glass Gothic castle, every spire tipped with light. Turrets and piers run to the ground, so nothing hangs past the cut corners
  {const x=238,z=-424,y=.18;const spire=(a,e,w,h0,h)=>{const q=rot(x,z,y,[[a,e]])[0];sty('ppg',1);prism(rect(q[0],q[1],w,w,y),GY,h0-GY+h*.35,'ppg','#6f8aa3',{cap:0});const T=taper(rect(q[0],q[1],w,w,y),h0+h*.35,h*.65,.06,'#c4d4e4','ppg');L.add(q[0],h0+h+.4,q[1],'#f4f8ff',2.6,3.2);return T;};
    prism(cham(x,z,35,35,3.5,y),GY,118,'ppg','#6f8aa3');for(const s of[-1,1])for(const e of[-1,1])spire(s*15.6,e*15.6,5.4,GY+112,19);for(const u of[-6,0,6])for(const s of[-1,1]){spire(u,s*17.1,2.6,GY+115,10);spire(s*17.1,u,2.6,GY+115,10);}
    for(let i=0;i<4;i++)for(const u of[-9,-3,3,9]){const q=rot(x,z,y+i*Math.PI/2,[[u,17.5]])[0];sty('ppg',1);b.lathe(q[0],GY,q[1],[[1.1,0],[1.1,117]],'#7c97b0',{n:5});}
    for(const[a,e,h]of[[-40,26,46],[34,30,42]]){const q=rot(x,z,y,[[a,e]])[0];prism(rect(q[0],q[1],26,20,y),GY,h,'ppg','#6f8aa3');for(const s of[-1,1])for(const t of[-1,0,1]){const v=rot(q[0],q[1],y,[[t*11.4,s*8.4]])[0];taper(rect(v[0],v[1],3,3,y),GY+h,8,.06,'#b7c9da','ppg');L.add(v[0],GY+h+8.3,v[1],'#f4f8ff',1.4,2.2);}}claim(x,z,34);}
  // Gateway Center: stainless crosses by the Point, and the long hotel
  for(const[x,z,h,w]of[[268,-362,64,30],[306,-378,64,30],[286,-420,70,32]]){prism(rect(x,z,w,14),GY,h,'steel','#b4bcc4');prism(rect(x,z,14,w),GY,h+3,'steel','#b4bcc4');clutter(x,GY+h+4,z,12,12);claim(x,z,22);}
  prism(rect(356,-384,66,20,.12),GY,62,'granite','#9d968a');clutter(356,GY+63,-384,60,18,.12);claim(356,-384,38);prism(rect(330,-440,34,34,.1),GY,82,'glass','#28303a');claim(330,-440,26);

  // ---------------------------------------------------------------- the river front
  // Renaissance, in the old Fulton Building: the seven-storey arch that faces the bridge
  {const x=88,z=-356,w=46,d=34,h=45,zf=z+d/2;prism(rect(x,z,w,d),GY,h,'stone','#a5835f',{cap:0});const m=id;prism(rect(x,z,w+1.6,d+1.6),GY+h,2.6,'flat','#5f8f7c');flat();b.box(x,GY+7.6,z,w+.9,.9,d+.9,'#c4a27a');b.box(x,GY+h-7,z,w+.9,.8,d+.9,'#c4a27a');for(const s of[-1,0,1]){const P=rect(x+s*17,z+(s?8:9),s?12:16,s?14:13);taper(P,GY+h+2.6,5.4,.25,'#7a2a20','flat');}
    const A=(r,y0,ys)=>{const o=[[-r,y0],[r,y0]];for(let i=0;i<=14;i++){const t=Math.PI*i/14;o.push([Math.cos(t)*r,ys+Math.sin(t)*r]);}return o;};const face=(o,dz,col,k)=>{b.f=K[k]*1000+m;for(let i=1;i<o.length-1;i++)b.quad([x+o[0][0],o[0][1],zf+dz],[x+o[i][0],o[i][1],zf+dz],[x+o[i+1][0],o[i+1][1],zf+dz],[x+o[i+1][0],o[i+1][1],zf+dz],col,[0,o[0][1]-GY,0,o[i][1]-GY,0,o[i+1][1]-GY,0,o[i+1][1]-GY]);};
    face(A(5.6,GY+8,GY+31),.5,'#d8b488','flood');face(A(4.6,GY+8,GY+31),1,'#15110e','flat');b.f=K.stone*1000+m;b.quad([x-4,GY+9,zf+1.4],[x+4,GY+9,zf+1.4],[x+4,GY+31,zf+1.4],[x-4,GY+31,zf+1.4],'#5a4634',[0,9,6.2,9,6.2,31,0,31]);emit();b.box(x,GY+6.2,zf+2.2,12,.5,3.4,'#ffd9a0');flat();b.box(x,GY+6.9,zf+2.2,13,.9,4,'#3a2c20');for(let i=0;i<8;i++)L.add(x-19+i*5.4,GY+9,zf+1.4,'#ffc27a',.7,1.3);word(7,x,GY+h-5.6,zf+1.2,19,3.2,0,.75);claim(x,z,29);}
  // the Byham's neighbour with the red dome
  {const x=54,z=-392;prism(rect(x,z,24,24),GY,48,'stone','#b8a583');flood();b.lathe(x,GY+49,z,[[8,0],[8,2.6],[7.2,5],[5.2,8],[2.6,10],[.6,11],[.4,14],[0,14.4]],'#4a1814',{n:14});claim(x,z,16);}
  prism(rect(4,-350,23,24),GY,58,'brick','#7d4a3c');clutter(4,GY+59,-350,20,20);claim(4,-350,17);for(let f=1;f<18;f++){flat();for(const s of[-6.4,6.4])b.box(4+s,GY+3+f*3.1,-337.4,5.4,.9,1.3,'#7f8890');}
  prism(rect(37,-352,36,24),GY,31,'stone','#c0ab84');flat();b.box(37,GY+31.6,-352,38,1.6,26,'#d2bf98');clutter(37,GY+32.4,-352,32,20);claim(37,-352,22);
  prism(rect(-24,-352,24,24),GY,66,'stone','#c9b28a');prism(cham(-24,-352,18,18,4),GY+66,9,'stone','#d3bd95');clutter(-24,GY+75,-352,14,14);claim(-24,-352,18);
  prism(rect(126,-352,24,24),GY,31,'brick','#85483a');flat();b.box(126,GY+31.8,-352,25.6,1.4,25.6,'#c7a98a');clutter(126,GY+32.5,-352,20,20);claim(126,-352,17);
  {const x=155,z=-350,w=28;prism(rect(x,z,w,20),GY,19,'flat','#3b4048');emit();for(let i=0;i<9;i++)for(let j=0;j<5;j++)if(R()<.72)b.box(x-w/2+1.8+i*3.05,GY+3+j*3.4,z+10.1,.7,2,.2,pick(R,['#b9d2e8','#e6eef5','#8fb0cc']));claim(x,z,18);}
  prism(rect(196,-352,44,24),GY,34,'stone','#c3aa82');flat();b.box(196,GY+34.6,-352,46,1.8,26,'#d6c09a');clutter(196,GY+35.4,-352,38,20);claim(196,-352,26);
  prism(rect(232,-350,20,22),GY,24,'brick','#744a3e');clutter(232,GY+25,-350,16,18);claim(232,-350,14);
  // everything else: blocks on a street grid, tallest in the middle
  const cen=x=>Math.exp(-Math.pow((x-60)/170,2));
  for(let row=0;row<9;row++){const z=-352-row*39;for(let x=-470+R()*8;x<430;){const w=15+R()*17,cx=x+w/2,d=16+R()*12;x+=w+(R()<.3?11:1.6);const zz=z-(24-d)/2*(row?1:0)+(row?(R()-.5)*7:0),r=Math.max(w,d)*.55;if(keep.some(k=>Math.hypot(k[0]-cx,k[1]-zz)<k[2]+r-3))continue;
      const h=(row?14:11)+R()*(row?20:15)+cen(cx)*Math.min(row,3)*R()*24,k=pick(R,row<2?['stone','stone','brick','brick','granite','ribbon']:['stone','granite','steel','rib','ribbon','glass','stone']);const col={stone:['#b9a27c','#a8977c','#c9b896','#8f8272'],brick:['#74463a','#644038','#86604e','#5e4640'],granite:['#a39a90','#8f8a88','#b39c8c'],ribbon:['#9c9a94','#6f6a66','#8a7460'],steel:['#9aa2aa','#b0b4b6'],rib:['#8f8a82','#6a5a4c'],glass:['#34465a','#4a6072','#2a3440']}[k];
      const cl=pick(R,col),yaw=0;if(h>34&&R()<.45){const h1=h*(.55+R()*.2);prism(rect(cx,zz,w,d,yaw),GY,h1,k,cl);prism(rect(cx,zz-1,w*.72,d*.76,yaw),GY+h1,h-h1,k,cl);clutter(cx,GY+h+.9,zz-1,w*.66,d*.7,yaw);}else{prism(rect(cx,zz,w,d,yaw),GY,h,k,cl);if(k=='stone'){flat();b.box(cx,GY+h-.6,zz,w+1.5,1,d+1.5,cl);}clutter(cx,GY+h+.9,zz,w*.9,d*.9,yaw);}}}
  // street level, the river walls, the parkway under them
  sty('ground');b.quad([-900,GY,-320],[520,GY,-320],[520,GY,-1000],[-900,GY,-1000],'#fff');
  flat();b.f=K.quay*1000+3;b.quad([-900,-4.5,BANK],[520,-4.5,BANK],[520,-.4,BANK],[-900,-.4,BANK],'#a79a86',[0,0,1,0,1,1,0,1]);flat();b.quad([-900,-.4,BANK],[520,-.4,BANK],[520,-.4,-312],[-900,-.4,-312],'#6d6660');b.f=K.quay*1000+3;b.quad([-900,-.4,-312],[520,-.4,-312],[520,GY+1.1,-312],[-900,GY+1.1,-312],'#a39783');flat();b.quad([-900,GY,-312],[520,GY,-312],[520,GY,-321],[-900,GY,-321],'#6a625a');
  for(let x=-440;x<360;x+=7)b.box(x,2,-311.7,.8,5.4,.5,'#8c806e');
  for(let x=-440;x<360;x+=22){flat();b.box(x,GY+4,-313.4,.22,8,.22,'#2b2e33');b.box(x,GY+8,-312.6,.2,.2,1.8,'#2b2e33');L.add(x,GY+7.9,-311.8,R()<.75?'#ffb262':'#dfe8ff',1.6,3.2);if(R()<.7)L.add(x+11,2.6,BANK-1,'#ffe0b0',1.6,4);}
  for(let k=0;k<44;k++){const e=k%2,x0=e?-520:420,D=e?900:-900,far=k%4<2,y=far?GY+.9:.5,z=far?-317-e*2.6:-304-e*3;const rate=(13+(k%4)*1.6)/900,ph=(k*.6180+R()*.012)%1;L.add(x0,y,z,e?'#fff1d6':'#ff2412',e?1.3:1,e?1.5:1.6,[D,0,0],rate,ph);}
  // traffic on the two other sisters, and lamps in the streets behind
  for(let i=0;i<260;i++){const x=-420+R()*800,z=-335-Math.pow(R(),1.4)*330;L.add(x,GY+6+R()*3,z,pick(R,['#ffae5c','#ffc078','#f2f4ff']),1+R()*.7,1.8+R()*1.6);}

  // ---------------------------------------------------------------- hills: Mount Washington across the Mon, the Hill and Troy Hill upriver
  const ridge=(x0,x1,z0,z1,H,n,col,lights,k=.9)=>{let pv=null;const top=u=>H*(.72+.2*Math.sin(u*5.1+x0)+.12*Math.sin(u*13.7+x1))*Math.min(1,u*7+.08)*Math.min(1,(1-u)*9+.12);sty('hill');const F=b.f;for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u,h=top(u);const c=[[x,GY-9,z],[x,GY+h*.35,z-16],[x,GY+h*.8,z-46],[x,GY+h+R()*3,z-62],[x,GY+h*.94,z-130]];if(pv)for(let j=0;j<4;j++)b.quad(pv[j],c[j],c[j+1],pv[j+1],col);pv=c;}b.f=F;
    for(let i=0;i<lights;i++){const u=.03+R()*.94,h=top(u),e=R(),crest=e<k*.55,v=crest?1:R();const x=x0+(x1-x0)*u,z=z0+(z1-z0)*u;L.add(x,GY+(crest?h+1.6+R()*3:h*(.1+.86*v)+1.5),z-(crest?58:v*52)+1,pick(R,['#ffc27a','#ffdba8','#ffb060','#ffe9cf','#dfe9ff']),.7+R()*1.5,1.6+R()*2.2);}return top;};
  const mw=ridge(190,1100,-690,-560,96,60,'#5a5044',620);ridge(-1050,-120,-560,-820,62,50,'#544c42',420,.5);ridge(-200,420,-1010,-1010,48,24,'#4a443e',220,.4);
  // the Duquesne Incline: two strings of red lights up the slope, a car on each
  {const x=560,z=-640;for(let i=0;i<34;i++){const u=i/33;for(const s of[0,3])L.add(x+u*20+s,GY+4+u*76,z-u*54,'#ff4a2a',1.7,2.6);}emit();b.box(x+6,GY+29,z-15,5,4,4,'#ffd48a');b.box(x+17,GY+62,z-39,5,4,4,'#ffd48a');flat();const on=xx=>GY+mw((xx-190)/910),zz=xx=>-690+130*(xx-190)/910-66;for(let i=0;i<11;i++){const w=14+R()*14,h=9+R()*13,xx=430+i*42+R()*14;prism(rect(xx,zz(xx),w,14),on(xx)-12,h+12,'brick',pick(R,['#8a6a58','#a08c74','#7a5a4c']));}for(const[xx,h]of[[660,52],[790,40]]){flat();b.box(xx,on(xx)+h/2,zz(xx),.9,h,.9,'#7a4a40');for(const e of[.4,.7,1])L.add(xx,on(xx)+h*e,zz(xx),'#ff2a18',2.6,3.4,[0,0,0],0,.3,1);}}

  // ---------------------------------------------------------------- bridges
  const Y='#e2a61c',beam=(a,c,t,t2=t)=>{const d=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize(),up=Math.abs(d.y)>.95?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0),s=new THREE.Vector3().crossVectors(d,up).normalize(),v=new THREE.Vector3().crossVectors(s,d);const p=(q,i,j)=>[q[0]+s.x*i*t+v.x*j*t2,q[1]+s.y*i*t+v.y*j*t2,q[2]+s.z*i*t+v.z*j*t2];for(const[i,j,k,l]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])b.quad(p(a,i,j),p(a,k,l),p(c,k,l),p(c,i,j),Y);};
  // the Three Sisters: Clemente beyond centre field, then Warhol and Carson upriver. The Clemente is closed to cars and full of people.
  for(const[bx,rt,near]of[[40,.16,1],[-75,.02,0],[-190,-.1,0]]){const N=near?44:30,len=190,z0=near?-138:-130,P=(u,h,w)=>[bx+Math.sin(rt)*u*len+w*Math.cos(rt),h,z0-u*len+w*Math.sin(rt)*.0];const T=[.23,.77],DK=6.2,TH=31;const cab=u=>{if(u<T[0])return DK+1+(TH-DK-1)*Math.pow(u/T[0],1.55);if(u>T[1])return DK+1+(TH-DK-1)*Math.pow((1-u)/(1-T[1]),1.55);const m=(u-.5)/(T[1]-.5);return DK+4+(TH-DK-4)*m*m;};sty('paint');const PT=b.f;
    for(const w of[-6.2,6.2]){for(let i=0;i<N;i++){const u=i/N,v=(i+1)/N;beam(P(u,cab(u),w),P(v,cab(v),w),.2,.42);beam(P(u,DK+.9,w),P(v,DK+.9,w),.3,.16);beam(P(u,DK-1,w),P(v,DK-1,w),.34,.2);beam(P(u,DK+.9,w),P(u,DK-1,w),.16);if(near)beam(P(u,DK-1,w),P(v,DK+.9,w),.1);if(cab(v)>DK+1.6)beam(P(v,DK+.9,w),P(v,cab(v),w),.085);if(near){const a=P(u,DK+2.1,w*1.13),c=P(v,DK+2.1,w*1.13);beam(a,c,.05);beam(P(u,DK+1,w*1.13),a,.05);}}
      for(const t of T){const q=P(t,0,w);for(const e of[-.72,.72])b.box(q[0]+e,(TH+1.6)/2-1,q[2],.42,TH+5,2,Y);for(let k=0;k<(near?15:7);k++)b.box(q[0],1+k*(near?2.05:4.4),q[2],1.3,near?.5:.7,1.5,Y);b.box(q[0],TH+1.8,q[2],2.4,.8,2.6,Y);b.box(q[0],TH+2.6,q[2],1.4,1,1.6,Y);}}
    // portals: a deep strut with an arched underside
    for(const t of T){const q=P(t,0,0);b.box(q[0],TH-.7,q[2],11.4,1,1.5,Y);b.box(q[0],TH-4.3,q[2],11.4,.5,1.2,Y);for(let i=0;i<6;i++){const a=-5.4+i*1.8;beam([q[0]+a,TH-4.2,q[2]],[q[0]+a+1.8,TH-1,q[2]],.12);beam([q[0]+a+1.8,TH-4.2,q[2]],[q[0]+a,TH-1,q[2]],.12);}for(let i=0;i<10;i++){const f=k=>[q[0]-5.4+k*1.08,TH-9.5+5*Math.sqrt(Math.max(0,1-Math.pow((k-5)/5,2))),q[2]];beam(f(i),f(i+1),.34,.3);}
      b.f=K.quay*1000+5;b.box(q[0],-1,q[2],19,7,6.5,'#a7947a');b.box(q[0],2.9,q[2],17.4,1,5.6,'#bda88a');b.f=PT;}
    b.f=K.flat*1000+5;{const a=P(0,DK,-6),c=P(0,DK,6),d=P(1,DK,6),e=P(1,DK,-6);b.quad(a,c,d,e,'#6d655c');b.quad([a[0],DK-1.4,a[2]],[c[0],DK-1.4,c[2]],[d[0],DK-1.4,d[2]],[e[0],DK-1.4,e[2]],'#4a4238');}
    for(let i=1;i<20;i++)for(const w of[-5.6,5.6]){const q=P(i/20,DK,w);if(near)b.box(q[0],DK+2.5,q[2],.12,5,.12,'#3a3428');L.add(q[0],DK+5.1,q[2],'#ffd9a0',near?.8:1.4,near?1.5:4);}
    // string lights along the cables, the way they dress the bridges for a big night
    for(const w of[-6.2,6.2])for(let i=0;i<=(near?88:50);i++){const u=i/(near?88:50),q=P(u,cab(u)+.6,w);L.add(q[0],q[1],q[2],'#ffcf7a',near?.65:.7,near?.75:1.3);}
    if(!near)for(let i=0;i<9;i++){const s=i%2,a=P(s?0:1,DK+.8,s?-3:3),c=P(s?1:0,DK+.8,s?-3:3);L.add(...a,s?'#ff2412':'#fff1d6',s?1.4:2.4,s?2:3,[c[0]-a[0],0,c[2]-a[2]],.05+R()*.02,R());}
    if(near){b.f=K.quay*1000+5;for(const t of[-.012,1.004]){const q=P(t,0,0);b.box(q[0],1.4,q[2],15.5,11,5,'#a8926e',rt);b.box(q[0],7,q[2],16.4,.7,5.6,'#c2ab84',rt);for(const s of[-6.6,6.6]){const e=P(t,0,s);b.box(e[0],9,e[2],2,3.8,3,'#b49d78',rt);b.box(e[0],11.1,e[2],2.4,.5,3.4,'#cbb48c',rt);L.add(e[0],12.2,e[2],'#ffe2ae',.8,2);}}
      for(let i=0;i<460;i++){const q=P(.03+R()*.95,DK,(R()-.5)*10.4),h=1.55+R()*.3;b.box(q[0],DK+h*.42,q[2],.42,h*.84,.3,pick(R,['#fdb827','#17181c','#26272c','#c98a10','#d8d2c2','#fdb827']),R()*3);b.box(q[0],DK+h*.92,q[2],.2,.24,.2,pick(R,['#c99a78','#8a5c40','#e0b896','#17181c']));}}}
  // Fort Duquesne Bridge downriver: a tied arch over two decks
  {const A=[318,-128],B=[372,-306],n=36,p=(u,y,w)=>{const l=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l,nz=(B[0]-A[0])/l;return[A[0]+(B[0]-A[0])*u+nx*w,y,A[1]+(B[1]-A[1])*u+nz*w];};sty('paint');for(const w of[-7,7])for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,y=t=>12+36*Math.sin(t*Math.PI),k=t=>12+29*Math.sin(t*Math.PI);beam(p(u,y(u),w),p(v,y(v),w),.8,.6);beam(p(u,k(u),w),p(v,k(v),w),.6,.45);beam(p(u,y(u),w),p(v,k(v),w),.22);beam(p(u,k(u),w),p(u,y(u),w),.22);beam(p(u,12,w),p(v,12,w),.7,1);beam(p(u,18,w),p(v,18,w),.5,.6);if(i%2)beam(p(u,12,w),p(u,k(u),w),.2);}
    b.f=K.flat*1000+7;for(const y of[12,18])b.quad(p(-.5,y,-7),p(-.5,y,7),p(1.3,y,7),p(1.3,y,-7),'#5a544c');for(const u of[-.02,1.02]){const q=p(u,0,0);b.box(q[0],3,q[2],16,18,5,'#8d8272',.3);}for(let i=0;i<16;i++){const q=p(-.3+i*.1,24,i%2?7:-7);L.add(...q,'#ffb262',2.2,6);}for(let i=0;i<20;i++){const s=i%2,a=p(s?-.4:1.3,s?13.2:19.2,s?-3:3),c=p(s?1.3:-.4,s?13.2:19.2,s?-3:3);L.add(...a,s?'#ff2412':'#fff1d6',s?1.6:2.6,s?2.4:3.2,[c[0]-a[0],0,c[2]-a[2]],.05+R()*.03,R());}}
  // a sternwheeler tied up at the wharf, strung with lights
  {const x=132,z=-291;b.f=K.flat*1000+9;b.box(x,-2.9,z,38,2.4,9,'#d9d6cc');for(let i=0;i<3;i++){b.f=K.flat*1000+9;b.box(x-i*1.2,-.3+i*3,z,34-i*4,.3,8.4,'#e8e4da');emit();b.box(x-i*1.2,1+i*3,z,32-i*4.4,1.5,6.6,['#8a6236','#7a5c36','#86663c'][i]);b.f=K.flat*1000+9;for(let k=0;k<16-i*2;k++)b.box(x-i*1.2-15.4+i*2+k*2.05,1.1+i*3,z+3.9,.2,2.6,.2,'#efece2');for(let k=0;k<20-i*2;k++)L.add(x-i*1.2-16.5+i*2+k*1.7,2.5+i*3,z+4.4,'#ffd08a',.6,.9);}b.f=K.flat*1000+9;b.box(x,8.5,z,30,.3,8,'#e8e4da');for(const e of[-1.8,1.8])b.cyl(x-9,11.6,z+e,.5,6,'#1c1c20',{n:8});b.f=K.flat*1000+9;b.lathe(x+20.5,-1,z,[[0,-3.4],[2.8,-3.4],[2.8,3.4],[0,3.4]],'#5e1814',{ax:'z',n:16});}
  // every view is from the ballpark side, so draw the nearest walls first: what stands behind them is then never shaded
  const geo=b.geo();{const P=b.pos,n=P.length/9,near=new Float32Array(n),ord=new Uint32Array(n);for(let i=0;i<n;i++){near[i]=Math.max(P[i*9+2],P[i*9+5],P[i*9+8]);ord[i]=i;}ord.sort((i,j)=>near[j]-near[i]);const ix=new Uint32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)ix[i*3+k]=ord[i]*3+k;geo.setIndex(new THREE.BufferAttribute(ix,1));}
  const mesh=new THREE.Mesh(geo,mC);mesh.frustumCulled=false;mesh.renderOrder=4;city.add(mesh);
  const sm=new THREE.Mesh(sb.geo(),new THREE.MeshBasicMaterial({map:sgT,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:2}));sm.renderOrder=2;city.add(sm);

  // ---------------------------------------------------------------- trees along the bank, turning, lit from the lamps below
  {const tT=canvasTex(1024,512,(c,W,H)=>{c.clearRect(0,0,W,H);const r=rng(77),cw=W/4;for(let v=0;v<4;v++){const cx=cw*(v+.5),pal=[['#7a3a12','#b8621a','#e08a2a'],['#5a4a16','#8f7a20','#c4a234'],['#3a3a1a','#5f5c26','#8a8136'],['#6a2412','#9a3a1a','#c85a2a']][v];c.strokeStyle='#1a120c';c.lineCap='round';const br=(x,y,a,l,w)=>{const nx=x+Math.sin(a)*l,ny=y-Math.cos(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();if(l>22){br(nx,ny,a-.25-r()*.45,l*.74,w*.66);br(nx,ny,a+.25+r()*.45,l*.74,w*.66);}};br(cx,H,0,H*.24,13);
      const cl=[];for(let i=0;i<15;i++){const a=r()*6.283,q=Math.sqrt(r());cl.push([cx+Math.cos(a)*q*cw*.29,H*.4+Math.sin(a)*q*H*.27,cw*(.11+r()*.1)]);}cl.sort((a,e)=>a[1]-e[1]);
      for(const[x0,y0,rr]of cl)for(let i=0;i<420;i++){const a=r()*6.283,q=Math.pow(r(),.6),x=x0+Math.cos(a)*q*rr*1.1,y=y0+Math.sin(a)*q*rr;const low=Math.max(0,Math.min(1,(y/H-.05)/.72)),in1=Math.sin(a)*q;const k=(.10+.75*Math.pow(low,1.9))*(.45+.55*(in1*.5+.5))*(.6+.6*r());const col=new THREE.Color(pick(r,pal)).multiplyScalar(k);c.fillStyle='#'+col.getHexString();c.beginPath();c.ellipse(x,y,1.6+r()*3.4,1.2+r()*2.2,r()*3,0,7);c.fill();}}});
    const t=new Builder();const put=(x,y,z,h)=>{const v=Math.floor(R()*4),w=h*(.72+R()*.3),f=R()<.5,a=(R()-.5)*.5,k=.55+R()*.5,u0=(f?v+1:v)/4,u1=(f?v:v+1)/4,cs=Math.cos(a)*w/2,sn=Math.sin(a)*w/2;t.quad([x-cs,y,z+sn],[x+cs,y,z-sn],[x+cs,y+h,z-sn],[x-cs,y+h,z+sn],new THREE.Color(k,k,k),[u0,0,u1,0,u1,1,u0,1]);};
    for(let x=-440;x<380;x+=4+R()*5){if(Math.abs(x-69)<11||Math.abs(x+71)<9||Math.abs(x+209)<9)continue;put(x,GY,-319.5-R()*2,7+R()*8);if(R()<.45)put(x+2,-.4,-309.5-R()*2,5+R()*3.4);}
    const mT=new THREE.MeshBasicMaterial({map:tT,vertexColors:true,alphaTest:.45,side:2,fog:false});{const q=t.mesh(mT,false,false);q.renderOrder=3;city.add(q);}}
  {const m=new THREE.ShaderMaterial({uniforms:{uTime:G.uniforms.uTime,uGulf:G.uniforms.uGulf},transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,vertexShader:COMMON+GULF+`varying vec2 q;varying vec3 a,b;void main(){q=uv*2.-1.;a=(gulf(0.,vec2(0.,1.),vec2(1.))+gulf(1.,vec2(0.,1.),vec2(2.))+gulf(2.,vec2(0.,1.),vec2(3.)))/3.;b=(gulf(3.,vec2(0.,1.),vec2(4.))+gulf(4.,vec2(0.,1.),vec2(5.))+gulf(5.,vec2(0.,1.),vec2(6.)))/3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 q;varying vec3 a,b;void main(){float d=length(q);gl_FragColor=vec4(mix(a,b,smoothstep(-.3,.3,q.y))*.20*pow(max(1.-d,0.),2.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`});const h=new THREE.Mesh(new THREE.PlaneGeometry(96,84),m);h.position.set(-110,GY+126,-566);h.renderOrder=7;city.add(h);}
  const pts=L.mesh();pts.renderOrder=3;city.add(pts);
  // near side: riverwalk lamps belong to the park, so they are built by the caller

  // ---------------------------------------------------------------- the river. The far bank is photographed once, upside down from below the surface, and the water looks it up.
  const eye=new THREE.Vector3(46,-6,-46),nr=1,pl=BANK-14,ds=eye.z-pl;const cm=new THREE.PerspectiveCamera(50,1,1,1600);cm.position.copy(eye);cm.updateMatrixWorld();cm.projectionMatrix.makePerspective(-560/ds,560/ds,232/ds,-4/ds,nr,1600);cm.projectionMatrixInverse.copy(cm.projectionMatrix).invert();
  const shoot=(w,h,cam,type,withSky,samples=4)=>{const rt=new THREE.WebGLRenderTarget(w,h,{type,samples,generateMipmaps:type==THREE.HalfFloatType,minFilter:type==THREE.HalfFloatType?THREE.LinearMipmapLinearFilter:THREE.LinearFilter});if(!RND)return rt;const sc=new THREE.Scene(),pr=city.parent;sc.add(city);if(withSky){sky.position.copy(cam.position).setY(0);sc.add(sky);}const cc=new THREE.Color();RND.getClearColor(cc);const ca=RND.getClearAlpha();RND.setClearColor(0,0);RND.setRenderTarget(rt);RND.clear();RND.render(sc,cam);RND.setRenderTarget(null);RND.setClearColor(cc,ca);pr.add(city);if(withSky)pr.add(sky);return rt;};
  const far=shoot(2048,512,cm,THREE.HalfFloatType,true);
  const mW=new THREE.ShaderMaterial({uniforms:{uTime:G.uniforms.uTime,tR:{value:far.texture},tS:{value:skyT},uP:{value:new THREE.Matrix4().multiplyMatrices(cm.projectionMatrix,cm.matrixWorldInverse)}},vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:COMMON+`varying vec3 vW;uniform sampler2D tR,tS;uniform mat4 uP;
     vec2 slope(vec2 p,float t){vec2 e=vec2(.35,0.);float a=n2(p*vec2(.22,.5)+vec2(t*.25,t*.5))*1.3+n2(p*vec2(.7,1.5)-vec2(t*.4,t*.7))*.5+n2(p*vec2(2.1,3.4)+t)*.16;float b=n2((p+e.xy)*vec2(.22,.5)+vec2(t*.25,t*.5))*1.3+n2((p+e.xy)*vec2(.7,1.5)-vec2(t*.4,t*.7))*.5+n2((p+e.xy)*vec2(2.1,3.4)+t)*.16;float c=n2((p+e.yx)*vec2(.22,.5)+vec2(t*.25,t*.5))*1.3+n2((p+e.yx)*vec2(.7,1.5)-vec2(t*.4,t*.7))*.5+n2((p+e.yx)*vec2(2.1,3.4)+t)*.16;return vec2(b-a,c-a)/.35;}
     vec3 look(vec3 r){r.y=abs(r.y)+.002;vec3 s=textureLod(tS,vec2(atan(r.x,-r.z)/6.2831853+.5,sqrt(r.y)*.998+.001),0.).rgb;if(r.z>-.02)return s;vec3 h=vW+r*((${pl.toFixed(1)}-vW.z)/r.z);vec4 q=uP*vec4(h,1.);vec2 u=q.xy/q.w*.5+.5;float in1=smoothstep(0.,.03,u.x)*smoothstep(1.,.97,u.x)*smoothstep(1.,.9,u.y);return mix(s,textureLod(tR,vec2(u.x,max(u.y,.004)),1.2).rgb,in1);}
     void main(){vec3 tv=cameraPosition-vW;float d=length(tv);vec3 V=tv/d;float am=.055/(1.+d*.004);vec2 s=slope(vW.xz,uTime)*am;vec3 N=normalize(vec3(-s.x,1.,-s.y));float sp=.012+.05*min(d/260.,1.);vec2 vd=normalize(V.xz);vec3 c=vec3(0.);float ws=0.;
      for(int i=-3;i<=3;i++){float k=float(i)/3.;float w=exp(-k*k*1.6);vec3 n=normalize(N+vec3(vd.x,0.,vd.y)*k*sp);c+=w*look(reflect(-V,n));ws+=w;}c/=ws;
      float fr=.03+.97*pow(clamp(1.-dot(N,V),0.,1.),5.);fr=max(fr,.16);c=vec3(.004,.0065,.009)+c*fr*1.15;gl_FragColor=vec4(haze(c,d*.6,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`});
  const wm=new THREE.Mesh(new THREE.PlaneGeometry(1500,206),mW);wm.rotation.x=-Math.PI/2;wm.position.set(0,-4,-197.4);wm.renderOrder=5;g.add(wm);
  const gd=new THREE.Mesh(new THREE.CircleGeometry(1400,40),new THREE.MeshBasicMaterial({color:'#07080b',fog:false}));gd.rotation.x=-Math.PI/2;gd.position.y=-5;gd.renderOrder=5;g.add(gd);

  // a flat picture of the skyline for places that only see it through a window or at the end of a street
  S.cityPic=(w=2048,h=700,o={})=>{const{x=30,y=4,z=-60,fl=-190,fr=250,ft=172,fb=-8,ds=270,k=1.5}=o;const cv=document.createElement('canvas');cv.width=w;cv.height=h;if(!RND)return cv;const c=new THREE.PerspectiveCamera(50,1,1,1600);c.position.set(x,y,z);c.updateMatrixWorld();c.projectionMatrix.makePerspective(fl/ds,fr/ds,ft/ds,fb/ds,1,1600);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();const rt=shoot(w,h,c,THREE.UnsignedByteType,false),px=new Uint8Array(w*h*4);RND.readRenderTargetPixels(rt,0,0,w,h,px);rt.dispose();const g2=cv.getContext('2d'),im=g2.createImageData(w,h),lut=new Uint8Array(256);for(let i=0;i<256;i++)lut[i]=255*Math.pow(Math.min(1,i/255*k),1/2.2);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,e=(j*w+i)*4;im.data[e]=lut[px[a]];im.data[e+1]=lut[px[a+1]];im.data[e+2]=lut[px[a+2]];im.data[e+3]=px[a+3];}g2.putImageData(im,0,0);return cv;};
}
// what the Gulf Tower is showing. The Pirates' people run it from a laptop: a minute of black and gold for a run, a spinning one for a home run, and off and on all night after a win.
let gh=0,gk='';
export function gulfShow(k){const u=G.uniforms.uGulf.value;u.x={run:1,hr:2,win:3}[k]||0;u.y=0;}G.gulf=gulfShow;
export function gulfTick(dt){const u=G.uniforms.uGulf.value,b=G.bg;u.y+=dt;if((u.x==1||u.x==2)&&u.y>60)u.x=0;u.z=!G.s?0:Math.min(3,Math.max(0,(G.s.chapter||1)-5))/3;if(!b||!b.score)return;const k=b.setN||0;if(k!==gk){gk=k;gh=b.score.h;u.x=0;}else if(b.score.h>gh){gh=b.score.h;if(u.x!=2&&u.x!=3)gulfShow('run');}}
