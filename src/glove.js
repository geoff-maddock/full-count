import {THREE} from './core.js';
// ------------------------------------------------------------------ a leather fielding glove, sculpted as a distance field and meshed
// u runs from heel to fingertips, v toward the thumb, n out of the palm. Metres.
const mn=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;},mx=(a,b,k)=>-mn(-a,-b,k);
const cap=(p,a,b,r0,r1,fl=1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2];const t=Math.max(0,Math.min(1,(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz)));return Math.hypot(px-bx*t,py-by*t,(pz-bz*t)*fl)-(r0+(r1-r0)*t);};
const FG=[0,1,2,3].map(i=>{const v=-.069+i*.039,tip=[.198,.218,.226,.22][i];return[[.07,v,.004],[.145,v*1.13-.002,.012],[tip,v*1.1-.003,.05],.0225,.0232,.0215];});
function sdf(u,v,n){const p=[u,v,n];let f=9,cre=9,f1=9,f2=9;for(const[a,b,c,r0,r1,r2]of FG){const d=mn(cap(p,a,b,r0,r1,1.3),cap(p,b,c,r1,r2,1.3),.016);if(d<f1){f2=f1;f1=d;}else if(d<f2)f2=d;f=mn(f,d,.0035);}cre=f2-f1;
  let palm=Math.hypot((u-.045)/.098,v/.088,(n+.002)/.034);palm=(palm-1)*.034;let g=mn(f,palm,.026);
  const th=mn(cap(p,[.012,.062,.012],[.085,.114,.03],.029,.0275),cap(p,[.085,.114,.03],[.16,.12,.06],.0275,.0235),.012);g=mn(g,th,.016);
  g=mn(g,cap(p,[-.012,-.058,.016],[.09,-.088,.026],.021,.019),.018);g=mn(g,cap(p,[-.02,.045,.014],[-.022,-.045,.014],.02,.02),.018);
  g=mx(g,-(Math.hypot(u-.075,v-.012,n-.105)-.088),.014);
  // the web: rolled top edge and a laced lattice between thumb and first finger
  const L=(t)=>[.105+t*.115,.052+t*.006,.012+t*.036],T=(t)=>[.095+t*.07,.1-t*.004,.032+t*.024];let w=9;for(const[t,r]of[[.12,.006],[.42,.0062],[.7,.0062],[1,.0088]])w=Math.min(w,cap(p,L(t),T(t),r,r));for(const s of[.3,.68]){const q=t=>L(t).map((x,i)=>x+(T(t)[i]-x)*s);w=Math.min(w,cap(p,q(.05),q(1),.0066,.0066,1.6));}
  const web=w;g=mn(g,web,.004);
  // cuff and strap
  const e=Math.hypot(v/.052,(n-.0)/.036);let cf=Math.abs(e-1)*.036-.0055;cf=Math.max(cf,Math.abs(u+.045)-.032);g=mn(g,cf,.01);const st=Math.max(Math.abs(e-1.13)*.036-.003,Math.abs(u+.04)-.012);g=Math.min(g,st);
  return[g,cre,web-g<.0015?1:0,st-g<.0008?1:0,palm];}
const cache={};export function sculptGlove(N=84){if(cache[N])return cache[N];const lo=[-.09,-.12,-.055],sz=[.355,.28,.165],h=sz[0]/N,nx=N+1,ny=Math.ceil(sz[1]/h)+1,nz=Math.ceil(sz[2]/h)+1,V=new Float32Array(nx*ny*nz),I=(i,j,k)=>i+nx*(j+ny*k);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)V[I(i,j,k)]=sdf(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h)[0];
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],ix=[];for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;const g=(a,b,d)=>V[I(i+a,j+b,k+d)];const E=(a,b)=>{const p=g(...a),q=g(...b);if((p<0)!=(q<0)){const t=p/(p-q);x+=a[0]+(b[0]-a[0])*t;y+=a[1]+(b[1]-a[1])*t;z+=a[2]+(b[2]-a[2])*t;c++;}};
    for(const a of[0,1])for(const b of[0,1]){E([0,a,b],[1,a,b]);E([a,0,b],[a,1,b]);E([a,b,0],[a,b,1]);}if(c){id[I(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);}}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[I(i,j,k)]<0;const Q=(b,o)=>{const s=V[b]<0;if(a==s)return;const[p,q,r,t]=o.map(c=>id[I(...c)]);if(Math.min(p,q,r,t)<0)return;a?ix.push(p,q,r,p,r,t):ix.push(p,r,q,p,t,r);};
    Q(I(i+1,j,k),[[i,j-1,k-1],[i,j,k-1],[i,j,k],[i,j-1,k]]);Q(I(i,j+1,k),[[i-1,j,k-1],[i-1,j,k],[i,j,k],[i,j,k-1]]);Q(I(i,j,k+1),[[i-1,j-1,k],[i,j-1,k],[i,j,k],[i-1,j,k]]);}
  const n=P.length/3,pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),e=.0012;for(let i=0;i<n;i++){const[u,v,w]=[P[i*3],P[i*3+1],P[i*3+2]];const s=sdf(u,v,w);let a=sdf(u+e,v,w)[0]-sdf(u-e,v,w)[0],b=sdf(u,v+e,w)[0]-sdf(u,v-e,w)[0],c=sdf(u,v,w+e)[0]-sdf(u,v,w-e)[0];const l=Math.hypot(a,b,c)||1;
    // to the hand's frame: palm -x, fingers -y, thumb +z
    pos.set([-w,-u,v],i*3);nor.set([-c/l,-a/l,b/l],i*3);const fin=u>.085?1:0;let q=1;if(fin)q=.5+.5*Math.min(1,s[1]/.007);{const t=Math.sin(u*1731.3+v*917.7+w*2411.1)*43758.5;q*=.9+.12*(t-Math.floor(t));}if(s[2])q=.62;if(s[3])q=.42;const lace=!s[2]&&(Math.abs(u-.186-.012*Math.sin((v+.02)*30))<.0032||(Math.abs(u+.008)<.0026&&Math.abs(v)<.05&&w<0));if(lace)q=2.1;const wear=c>0&&s[4]<.03?1.12:1;col.set([q*wear,q*wear*.98,q*wear*.95],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(ix);return cache[N]=g;}
