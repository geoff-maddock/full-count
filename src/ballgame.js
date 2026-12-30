import {THREE,G,V3,clamp,lerp,rng,damp,canvasTex} from './core.js';
import {Person,makeBat} from './people.js';
import {wall,wallR,drawBoards} from './stadium.js';
const FP={P:[0,-18.2],C:[0,1.5],B1:[22.5,-24],B2:[9,-40],SS:[-9.5,-40],B3:[-22.5,-25],LF:[-46,-74],CF:[0,-99],RF:[45,-74]};
const HN=['VASQUEZ','OKAFOR','LINDQVIST','DELUCA','BRIGGS','TANAKA','MOSES','KOWAL','REYES'],AN=['HARLAN','PRICE','SANTOS','WHITLOCK','CRUZ','ABBOTT','NAKAMURA','DOYLE','FENN'];
const HRC=['#4a2d18','#15100d','#2a1d14','#17110e','#17110e','#6b4226'],EYE=['blue','brown','brownlight','brown','brown','green'];
export const uni=(home,i,o={})=>({m:'p'+((i*(home?1:5)+(home?0:2))%6),top:home?'#f1ede2':'#9da2a6',topStyle:'jersey',club:home?'Pittsburgh':'Baltimore',trim:home?'#fdb827':'#e0581a',bottom:home?'#f1ede2':'#9da2a6',tuck:.585,belt:'#15161a',shoe:'#2c2c30',cap:'#15161a',brim:home?'#15161a':'#c9480f',logo:home?'#fdb827':'#e0581a',mark:home?'P':'B',hairc:HRC[(i*(home?1:5)+(home?0:2))%6],eye:EYE[i%6],stubble:[.3,.1,.5,.2,0,.4][i%6],num:[7,24,12,33,19,5,42,28,11][i%9]+(home?0:1),name:(home?HN:AN)[i%9],numc:'#15161a',h:1.8+((i*7)%9)*.013,...o});
export class BallGame{
  constructor(scene,S){this.S=S;this.scene=scene;this.g=new THREE.Group();scene.add(this.g);this.lis=[];this.R=rng(11);this.pos=FP;this.auto=true;this.pace=11;this.t=3;this.q=[];
    this.inning=6;this.half='bot';this.outs=0;this.balls=0;this.strikes=0;this.bases=[false,false,false];this.score={h:2,a:2};this.hits={h:6,a:7};this.line={h:[],a:[]};this.cap=null;this.scoreCap={h:9,a:9};this.bi={h:2,a:4};
    this.team={h:{},a:{}};for(const side of['h','a']){let i=0;for(const k in FP){const p=new Person(uni(side=='h',i,{glove:k!='P'||1,mask:k=='C',helmet:k=='C'?(side=='h'?'#15161a':'#c9480f'):undefined}),'lo');p.home=FP[k];p.k0=k;this.team[side][k]=p;this.g.add(p.root);i++;}}
    this.bat={};for(const side of['h','a']){const p=new Person(uni(side=='h',3,{helmet:side=='h'?'#15161a':'#c9480f',cap:undefined,bat:1,num:null}),'lo');this.bat[side]=p;this.g.add(p.root);}
    this.run={h:[],a:[]};for(const side of['h','a'])for(let i=0;i<3;i++){const p=new Person(uni(side=='h',4+i,{helmet:side=='h'?'#15161a':'#c9480f',cap:undefined}),'lo');p.root.visible=false;this.run[side].push(p);this.g.add(p.root);}
    const um={m:'ump',top:'#1a1d22',topStyle:'shirt',bottom:'#4b4f55',tuck:.585,belt:'#0a0a0c',shoe:'#ffffff',cap:'#101216',mark:'',hairc:'#3a2a1e',h:1.82};this.ump=[[0,3],[27,-21],[4,-46],[-27,-21]].map(([x,z],i)=>{const p=new Person({...um,mask:!i,bulk:1.12},'lo');p.at(x,0,z,i?Math.atan2(-x,-18-z):Math.PI);p.setPose(i?'ready':'ump');this.g.add(p.root);return p;});
    this.ball=new THREE.Mesh(new THREE.SphereGeometry(.037,14,10),new THREE.MeshStandardMaterial({map:canvasTex(256,128,g=>{g.fillStyle='#f6f2e8';g.fillRect(0,0,256,128);g.strokeStyle='#b3261e';for(const s of[0,1]){const y=x=>64+Math.sin(x/256*Math.PI*4+s*Math.PI)*34;g.lineWidth=1.6;g.beginPath();for(let x=0;x<=256;x+=4)g[x?'lineTo':'moveTo'](x,y(x));g.stroke();g.lineWidth=2;for(let x=0;x<256;x+=7){g.beginPath();g.moveTo(x-3,y(x)-5);g.lineTo(x,y(x));g.lineTo(x-3,y(x)+5);g.stroke();}}}),roughness:.55,emissive:'#fff',emissiveIntensity:.22}));this.ball.castShadow=true;this.ball.visible=false;scene.add(this.ball);
    this.setup();}
  fx=new Set();on(f){this.lis.push(f);}emit(t,d){for(const f of this.lis)f(t,d);}
  get off(){return this.half=='top'?'a':'h';}get def(){return this.half=='top'?'h':'a';}
  all(){return this._all??=[...Object.values(this.team.h),...Object.values(this.team.a),this.bat.h,this.bat.a,...this.run.h,...this.run.a,...this.ump];}
  names(){return this.off=='h'?HN:AN;}
  set(o){this.setN=(this.setN||0)+1;Object.assign(this,o);if(o.score)this.score={...o.score};if(o.line)this.line={h:[...o.line.h],a:[...o.line.a]};if(o.bases)this.bases=[...o.bases];this.setup();}
  setup(){this.q.length=0;this.live=null;this.ball.visible=false;this.play=false;for(const s of['h','a']){const D=s==this.def;for(const k in FP){const p=this.team[s][k];p.root.visible=D&&!(this.hide&&this.hide==k&&s=='h');p.go=null;p.at(FP[k][0],k=='P'?.25:0,FP[k][1],Math.atan2(-FP[k][0],.0001-FP[k][1])+(k=='C'?Math.PI:0));if(k=='C')p.root.rotation.y=p.yaw=Math.PI;p.setPose(k=='C'?'catcher':k=='P'?'idle':'ready');}
      const b=this.bat[s];b.root.visible=!D&&!this.hideBatter;b.go=null;b.at(-1.0,0,-.15,Math.PI/2);b.bat.visible=true;b.setPose('stance');
      this.run[s].forEach((p,i)=>{p.go=null;p.root.visible=!D&&this.bases[i];const q=this.S.bases[i+1];p.at(q.x*.93,0,q.z*(i==1?.97:.95),Math.atan2(-q.x*.01,1));p.root.rotation.y=p.yaw=i==0?-Math.PI/4:i==1?-Math.PI*.75:Math.PI*.75;p.setPose('ready');});}
    this.boards();}
  boards(msg){if(msg!==undefined)this.msg=msg;const i=this.bi[this.off];this.batterName=this.batOverride||this.names()[i];this.batterLine=this.batLine||('.'+(238+((i*37)%78))+'   '+(9+(i*7)%27)+' HR   '+(41+(i*13)%60)+' RBI');drawBoards(this.S,this,this.msg);}
  later(t,f){this.q.push({t,f});}
  // ball flight: p0 -> p1 in T seconds, landing height p1.y
  fly(p0,p1,T,done,o={}){const vy=(p1.y-p0.y+4.905*T*T*(o.grav??1))/T;this.live={p0:p0.clone(),p1:p1.clone(),T,t:0,vy,gr:4.905*(o.grav??1),done,curve:o.curve||0,drop:o.drop||0};this.ball.visible=true;this.ball.position.copy(p0);}
  ballAt(t){const L=this.live;if(L.path){const f=Math.min(L.path.length-1,t/L.dt),i=Math.floor(f),a=L.path[i],b=L.path[Math.min(i+1,L.path.length-1)];return V3().lerpVectors(a,b,f-i);}return V3(lerp(L.p0.x,L.p1.x,t/L.T)+Math.sin(clamp(t/L.T)*Math.PI)*L.curve,L.p0.y+L.vy*t-L.gr*t*t,lerp(L.p0.z,L.p1.z,t/L.T));}
  // one pitch. decide(): 'ball'|'strike'|'swing'|'foul'|'inplay'
  pitch(cb,o={}){const P=this.team[this.def].P;this.play=true;P.setPose('windup');P.root.rotation.y=0;P.yaw=0;this.emit('windup');
    this.later(.93,()=>{const p0=V3(-.35,1.75,-17),x=o.x??(this.R()-.5)*.55,y=o.y??(.65+this.R()*.5);const T=o.T||.47;this.emit('release',{x,y,T});this.fly(p0,V3(x,y,o.z??.9),T,()=>{},{grav:.5,curve:o.curve||0});this.pitchX=x;this.pitchY=y;
      const B=this.bat[this.off];if(o.swingAt!=null)this.later(o.swingAt,()=>B.setPose('swing'));this.later(T*.96,()=>cb&&cb());});}
  auto1(){ // choose an outcome with the innings/score limits respected
    const R=this.R,off=this.off,c=this.cap;const atCap=c&&(this.inning>c.inning||(this.inning==c.inning&&(this.half==c.half||(this.half=='bot'&&c.half=='top'))&&this.outs>=c.outs));
    const r=R();let k;if(atCap){k=this.balls>=3?(r<.7?'foul':'strike'):this.strikes>=2?'foul':r<.5?'foul':r<.75?'ball':'strike';if(k=='ball'&&this.balls>=3)k='foul';if(k=='strike'&&this.strikes>=2)k='foul';}
    else k=r<.36?'ball':r<.52?'strike':r<.62?'swing':r<.79?'foul':'inplay';if(k=='ball'&&this.balls==3&&this.bases.every(Boolean))k='strike';
    const sw=k=='swing'||k=='foul'||k=='inplay';this.pitch(()=>this.result(k),{x:k=='ball'?(R()<.5?-1:1)*(.4+R()*.25):undefined,swingAt:sw?.3:null});}
  result(k){const C=this.team[this.def].C;
    if(k=='ball'){this.balls++;this.ball.visible=false;this.live=null;this.emit('call',{k});if(this.balls>=4){this.emit('walk');this.walk();return;}}
    else if(k=='strike'||k=='swing'){this.strikes++;this.ball.visible=false;this.live=null;this.emit('call',{k,n:this.strikes});if(k=='strike')this.umpCall();if(this.strikes>=3){this.emit('strikeout');this.out(1);return;}}
    else if(k=='foul'){if(this.strikes<2)this.strikes++;this.emit('bat',{k});const s=this.R()<.5?-1:1;this.fly(V3(0,1,0),V3(s*(18+this.R()*30),4+this.R()*8,this.R()*30-6),2.2,()=>{this.ball.visible=false;});this.emit('call',{k});}
    else return this.inplay();
    this.play=false;this.t=this.pace*(.75+this.R()*.5);this.boards();}
  umpCall(){const u=this.ump[0];u.setPose('umpout');this.later(.9,()=>u.setPose('ump'));}
  walk(){this.batterDone();if(this.bases[0]){if(this.bases[1])this.bases[2]=true;this.bases[1]=true;}this.bases[0]=true;this.play=false;this.t=this.pace*1.3;this.setup();}
  batterDone(){this.bi[this.off]=(this.bi[this.off]+1)%9;this.balls=this.strikes=0;}
  advance(n){let runs=0;for(let i=2;i>=0;i--)if(this.bases[i]){this.bases[i]=false;if(i+n>=3)runs++;else this.bases[i+n]=true;}if(n>=4)runs++;else this.bases[n-1]=true;return runs;}
  addRuns(n){const s=this.off;this.score[s]+=n;const i=this.inning-1;this.line[s][i]=(this.line[s][i]||0)+n;}
  out(delay=1){this.batterDone();this.outs++;this.emit('out',{n:this.outs});this.play=false;this.t=this.pace*1.2;if(this.outs>=3){this.later(delay+1.5,()=>this.flip());this.t=1e9;}else this.later(delay,()=>{this.setup();});this.boards();}
  flip(){const s=this.off,i=this.inning-1;if(this.line[s][i]==null)this.line[s][i]=0;this.outs=this.balls=this.strikes=0;this.bases=[false,false,false];if(this.half=='top')this.half='bot';else{this.half='top';this.inning++;}this.emit('side',{inning:this.inning,half:this.half});this.setup();this.t=this.pace*2.2;}
  nearest(x,z,ex){let b=null,d=1e9;for(const k in FP){if(k==ex||k=='C')continue;const p=this.team[this.def][k];if(this.hide==k&&this.def=='h')continue;const q=Math.hypot(p.root.position.x-x,p.root.position.z-z);if(q<d){d=q;b=p;}}return{p:b,d};}
  inplay(){const R=this.R,off=this.off,room=this.scoreCap[off]-this.score[off];let r=R();let kind=r<.38?'ground':r<.7?'flyout':r<.93?'single':'double';
    const runs=(n)=>{let k=0;for(let i=2;i>=0;i--)if(this.bases[i]&&i+n>=3)k++;return k;};if(kind=='double'&&runs(2)>room)kind='single';if(kind=='single'&&runs(1)>room)kind=R()<.5?'ground':'flyout';
    this.emit('bat',{k:'inplay',kind});this.hit(kind,()=>{});}
  hit(kind,cb){const R=this.R,B=this.bat[this.off];this.ball.visible=true;const from=V3(0,1,-.2);const br=this.S.bases;
    this.later(.35,()=>{B.bat.visible=false;B.go={x:br[1].x,z:br[1].z,v:7.8,run:true};this.run[this.off].forEach((p,i)=>{if(p.root.visible&&kind!='flyout'){const t=i==2?br[0]:br[i+2];p.go={x:t.x,z:t.z,v:7.4,run:true};}});});
    const thr=(p,to,T,f)=>{p.setPose('throw');this.later(.3,()=>{this.fly(p.root.position.clone().setY(1.7),to,T,f);});};const b1=V3(br[1].x,1.2,br[1].z);
    if(kind=='ground'){const F=['SS','B2','B3','B1'][Math.floor(R()*4)],p=this.team[this.def][F],h=p.root.position,x=h.x+(R()-.5)*5,z=h.z+(R())*2;p.go={x,z,v:6,pose:'scoop'};this.fly(from,V3(x*.35,.05,z*.35),.35,()=>this.fly(V3(x*.35,.05,z*.35),V3(x,.1,z),1.05,()=>{p.setPose('scoop');this.ball.visible=false;const f=this.team[this.def].B1;if(F!='B1')f.go={x:br[1].x-.5,z:br[1].z,v:6,pose:'catch'};this.later(.35,()=>{if(F=='B1'){p.go={x:br[1].x,z:br[1].z,v:6.5};this.later(.8,()=>{this.emit('gloved');this.out(1.6);cb();});}else thr(p,b1,.85,()=>{this.ball.visible=false;this.emit('gloved');this.out(1.6);cb();});});},{grav:.3}));}
    else if(kind=='flyout'){const F=['LF','CF','RF'][Math.floor(R()*3)],h=FP[F];let x=h[0]+(R()-.5)*22,z=h[1]+(R()-.6)*18;const T=3.6+R()*1.2;const p=this.hide==F&&this.def=='h'?this.team[this.def].CF:this.team[this.def][F];p.go={x,z,v:6.6,pose:'catch',until:T};this.fly(from,V3(x,2.1,z),T,()=>{this.ball.visible=false;this.emit('gloved',{fly:1});this.out(1.8);cb();});}
    else{const n=kind=='double'?2:1;const a=(R()-.5)*1.1,d=n==2?96:64+R()*12;let x=Math.sin(a)*d,z=-Math.cos(a)*d;const T=n==2?3.1:1.9;this.hits[this.off]++;const q=this.nearest(x,z);q.p.go={x:x*1.05,z:z*1.05,v:7,pose:'scoop'};this.fly(from,V3(x,.05,z),T,()=>{this.fly(V3(x,.05,z),V3(x*1.05,.05,z*1.05),.7,()=>{this.later(Math.max(0,q.d/7-T-.7),()=>{this.ball.visible=false;thr(q.p,V3(0,1.3,-34),1.5,()=>{this.ball.visible=false;const r=this.advance(n);this.batterDone();if(r){this.addRuns(r);this.emit('score',{side:this.off,r});}this.play=false;this.t=this.pace*1.5;this.setup();cb();});});});});
      if(n==2)this.later(3.6,()=>{B.go={x:br[2].x,z:br[2].z,v:7.8,run:true};});this.emit('hit',{n,side:this.off});}}
  // the pitcher you bat against: he holds the ball, throws, follows it, backs up to the rubber and looks in for the sign
  deliver(o={}){const P=this.team[this.def].P;P.go=null;P.yaw=P.root.rotation.y=0;P.root.position.set(0,.25,FP.P[1]);P.after=null;P.nod=o.shake?-1:0;if(P.pose!='sign')P.setPose('sign');const w=o.wait??.6;if(o.shake)this.later(w*.55,()=>{P.nod=1;});else this.later(w*.25,()=>{P.nod=1;});this.later(w,()=>{P.nod=0;P.setPose('deliver');this.emit('windup');});this.hold=1;}
  mound(P,dt){if(this.hold){const T=P.pose=='deliver'?P.poseT:0;this.ball.visible=T>1.2;P.ballHand(this.ball.position);if(T>1.62)this.hold=0;}
    if(P.pose=='deliver'&&P.poseT>2.75&&!P.go){P.rebase(1.36);P.after=this.live?.path?'watch':'back';P.setPose(P.after=='watch'?'idle':'walk');}
    if(P.go)P.after=null;if(P.after=='watch'&&this.live){const q=this.ball.position,d=Math.atan2(q.x-P.root.position.x,q.z-P.root.position.z);let e=d-P.root.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));P.yaw=P.root.rotation.y+=e*(1-Math.exp(-4*dt));P.look=q;}else if(P.look==this.ball.position)P.look=null;
    if(P.after=='back'){const r=P.root.position,d=r.z-FP.P[1];if(d>.02){r.z-=Math.min(d,2.05*dt);r.y=.25;}else{P.after=null;P.setPose(this.cheerK?'pump':'sign');P.nod=0;}}
    if(P.pose=='pump'&&P.poseT>1){this.cheerK=0;P.setPose('sign');}}
  update(dt,camPos){for(let i=0;i<this.q.length;i++){const e=this.q[i];e.t-=dt;if(e.t<=0){this.q.splice(i--,1);e.f();}}
    if(this.live){const L=this.live;L.t+=dt;if(L.t>=L.T){const d=L.done;this.ball.position.copy(this.ballAt(L.T));this.live=null;d&&d();}else this.ball.position.copy(this.ballAt(L.t));this.ball.rotation.x-=dt*34;this.ball.rotation.y+=dt*7;}
    if(camPos){const d=this.ball.position.distanceTo(camPos);this.ball.scale.setScalar(G.mode=='bat'&&!this.live?.path?lerp(1.4,1.12+clamp((d-3)/17)*1.35,this.live?clamp(this.live.t/.12):0):Math.max(clamp(d/16,1,5),this.live?.path?Math.min(9,d*Math.tan(G.cam.fov*Math.PI/360)*.5):0));}
    if(this.auto&&!this.play){this.t-=dt;if(this.t<=0){this.t=1e9;this.auto1();}}
    const upd=p=>{if(!p.root.visible)return;if(p.go){const h=p.root.position,dx=p.go.x-h.x,dz=p.go.z-h.z,d=Math.hypot(dx,dz);if(d>.15){const v=Math.min(p.go.v,d/dt);h.x+=dx/d*v*dt;h.z+=dz/d*v*dt;p.yaw=Math.atan2(dx,dz);p.root.rotation.y=p.yaw;p.phase+=v*dt*1.75;p.setPose('run');}else if(p.go.next)p.go=p.go.next;else{if(p.go.pose){p.setPose(p.go.pose);p.root.rotation.y=Math.atan2(-h.x,-h.z);}else p.setPose('idle');p.go=null;}}p.update(dt);};this.upd=upd;
    for(const k in FP){const p=this.team[this.def][k],h=p.root.position,b=this.ball.position;p.reachTo=this.ball.visible&&(b.x-h.x)**2+(b.z-h.z)**2<9&&b.y<3.4?b:null;upd(p);if(k=='P')this.mound(p,dt);}upd(this.bat[this.off]);this.run[this.off].forEach(upd);this.ump.forEach(p=>p.update(dt));for(const f of this.fx)f();}
}
