import {THREE,rng,clamp} from './core.js';
// One texture array holds every wall, floor and furniture finish. Channels: tone, normal x, normal y, roughness.
// Geometry carries a finish number in the "mt" attribute, so a whole room still draws in one call.
export const F={paint:0,block:1,concrete:2,wood:3,metal:4,carpet:5,ceiling:6,tile:7,fabric:8,ply:9,shutter:10,brick:11,plastic:12,slab:13,stone:14,rubber:15};
const N=512,SIZE=[1.4,.84,2.6,1.1,.7,1.6,1.22,.92,.42,1.3,.6,.84,.8,2.6,2.4,.5]; // metres covered by one repeat
export function surfTex(){const R=rng(99);
  const noise=p=>{const L=new Float32Array(p*p).map(()=>R()),o=new Float32Array(N*N);for(let y=0;y<N;y++){const fy=y/N*p,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),y1=(y0+1)%p;for(let x=0;x<N;x++){const fx=x/N*p,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%p;const a=L[y0*p+x0],b=L[y0*p+x1],c=L[y1*p+x0],d=L[y1*p+x1];o[y*N+x]=a+(b-a)*sx+(c-a+(a-b-c+d)*sx)*sy-.5;}}return o;};
  const n4=noise(4),n8=noise(8),n16=noise(16),n32=noise(32),n64=noise(64),n128=noise(128),n256=noise(256);
  const lum=n=>{let a=0;return a;};const layers=16,D=new Uint8Array(N*N*4*layers),h=new Float32Array(N*N);
  const at=(n,x,y)=>n[((y%N+N)%N)*N+((x%N+N)%N)];const edge=(u,w)=>clamp(Math.min(u,1-u)/w);
  // each finish returns [height, tone, roughness] for a texel; bump strength is per finish
  const st=[1.1,2.4,1.5,1.1,.35,2.2,1.6,1.8,1.7,1,3.4,2.6,.5,1.2,2.2,2.4];
  const f=[
   (i,x,y)=>[n128[i]*.35+n64[i]*.25,1+n8[i]*.07+n4[i]*.06+n32[i]*.03,.62+n16[i]*.12],
   (i,x,y)=>{const v=y/N*4,r=v|0,u=((x/N*2)+(r&1)*.5)%1,m=Math.min(edge(u,.022),edge(v-r,.045));const id=at(n4,((x/N*2+(r&1)*.5)|0)*181+37,r*131+11);return[m*.9+n64[i]*.3*m+n128[i]*.2,(.74+.26*m)*(1+id*.08+n16[i]*.06+n64[i]*.03),.66+n32[i]*.1-(1-m)*-.15];},
   (i,x,y)=>{const pore=n128[i]>.36?-.5:0;return[n64[i]*.25+n128[i]*.18+pore,1+n4[i]*.16+n8[i]*.13+n16[i]*.08+n64[i]*.05+n256[i]*.06+pore*.12,.8+n8[i]*.16];},
   (i,x,y)=>{const b=y/N*5,k=b|0,m=edge(b-k,.018),o=k*97;const g=at(n8,(x>>2)+o*3,y*5+o)*.6+at(n64,(x>>3)+o,y)*.8+at(n128,(x>>4)+o,y)*.5;const ring=Math.sin((at(n4,(x>>1)+o*2,y*2+o)*3+(b-k))*26);return[m*.7+g*.35,(.6+.4*m)*(1+g*.3+ring*.05+at(n4,o,o*3)*.2),.5+g*.2+(1-m)*.3];},
   (i,x,y)=>{const g=at(n256,x>>4,y)*.7+at(n128,x>>5,y)*.5;return[g*.5,1+g*.16+n8[i]*.08,.36+g*.14+n16[i]*.16+n4[i]*.1];},
   (i,x,y)=>{const u=x/N*8,v=y/N*8,d=Math.abs((u%1)-.5)+Math.abs((v%1)-.5);const p=d<.22?1.22:d<.3?.8:1;const lp=Math.sin(x*1.571)*Math.sin(y*1.571);return[lp*.35+n256[i]*.8,p*(1+n256[i]*.4+n8[i]*.1+n4[i]*.08),.96];},
   (i,x,y)=>{const u=x/N*2%1,v=y/N*2%1,m=Math.min(edge(u,.02),edge(v,.02));const hole=m>.9&&n128[i]+n64[i]*.6>.42?-1:0;return[(m>.5?.6:1)+hole*.5+n128[i]*.2,(m>.5?1:1.12)*(1+hole*.22+n64[i]*.04+n4[i]*.07),.93];},
   (i,x,y)=>{const u=x/N*6,v=y/N*6,m=Math.min(edge(u%1,.035),edge(v%1,.035));const id=at(n8,(u|0)*83+9,(v|0)*83+31);return[m*.9+n8[i]*.15,(.6+.4*m)*(1+id*.1+n16[i]*.03),m>.6?.2+n16[i]*.1:.85];},
   (i,x,y)=>{const w=Math.sin(x*.785)*.5+Math.sin(y*.785)*.5;return[w*.4+n128[i]*.4,1+w*.08+n8[i]*.08+n128[i]*.1,.88];},
   (i,x,y)=>{const g=at(n16,(x>>1),y+n4[i]*160)*.9+at(n64,x>>2,y+n8[i]*60)*.6;return[g*.3,1+g*.24+n4[i]*.1,.68+g*.1];},
   (i,x,y)=>{const v=(y/N*8)%1;return[Math.sin(v*Math.PI)*1.2,(.72+.28*Math.sin(v*Math.PI))*(1+n8[i]*.06+at(n128,x>>4,y)*.05),.45+n16[i]*.15];},
   (i,x,y)=>{const v=y/N*12,r=v|0,u=((x/N*4)+(r&1)*.5)%1,k=((x/N*4+(r&1)*.5)|0)%4,m=Math.min(edge(u,.03),edge(v-r,.09));const id=at(n16,k*61+7,r*43+5);return[m+n128[i]*.35,m>.5?1+id*.36+n64[i]*.14:1.25+n128[i]*.1,.86];},
   (i,x,y)=>[n256[i]*.4,1+n8[i]*.03+n256[i]*.03,.42+n16[i]*.06],
   (i,x,y)=>{const crack=Math.abs(n8[i]+n16[i]*.5+n32[i]*.22)<.0035&&n4[i]>.12?-1:0;return[n64[i]*.1+crack*.6,1+n4[i]*.2+n8[i]*.12+n16[i]*.07+n32[i]*.05+n128[i]*.05+crack*.35,.5+n8[i]*.26+n16[i]*.16+n64[i]*.06];},
   (i,x,y)=>{const v=y/N*6,r=v|0,u=((x/N*3)+(r&1)*.5)%1,k=((x/N*3+(r&1)*.5)|0)%3,m=Math.min(edge(u,.014),edge(v-r,.03));const id=at(n8,k*97+17,r*71+9);return[m*.8+n32[i]*.5+n128[i]*.5,(.66+.34*m)*(1+id*.24+n16[i]*.14+n64[i]*.1+at(n64,x>>2,y)*.1),.86];},
   (i,x,y)=>{const u=x/N*8,v=y/N*8,a=Math.hypot(u%1-.5,v%1-.5);return[a<.3?1:0,1+n8[i]*.08+(a<.3?.12:0),.82];}];
  for(let l=0;l<layers;l++){const T=f[l],o0=l*N*N*4;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,q=T(i,x,y);h[i]=q[0];D[o0+i*4]=clamp(q[1]*.5)*255;D[o0+i*4+3]=clamp(q[2],.04,1)*255;}
    const k=st[l]*.5;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*k,dy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*k,s=1/Math.hypot(dx,dy,1);D[o0+i*4+1]=(-dx*s*.5+.5)*255;D[o0+i*4+2]=(-dy*s*.5+.5)*255;}}
  const t=new THREE.DataArrayTexture(D,N,N,layers);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
let T=null;const uS={uSurf:{value:null}};
export function surf(mat,def=0){T??=surfTex();uS.uSurf.value=T;mat.onBeforeCompile=s=>{Object.assign(s.uniforms,uS);
    s.vertexShader='attribute float mt;varying vec2 vSf;flat varying float vMt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSf=uv;vMt=mt;');
    s.fragmentShader='precision highp sampler2DArray;uniform sampler2DArray uSurf;varying vec2 vSf;flat varying float vMt;const float SZ[16]=float[16]('+SIZE.map(v=>v.toFixed(3)).join(',')+');\n'+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      int mi=vMt>.5?int(vMt+.5)-1:${def};vec4 sf=texture(uSurf,vec3(vSf/SZ[mi],float(mi)));float mac=texture(uSurf,vec3(vSf.yx/9.7+.31,0.)).r+texture(uSurf,vec3(vSf/23.,2.)).r;float tone=sf.r*2.*mix(1.,mac,.55);
      if(mi==13){vec2 jd=abs(fract(vSf/3.3+.5)-.5)*3.3,jw=fwidth(vSf);float j=1.-min(smoothstep(.006,.006+jw.x*1.3+.003,jd.x),smoothstep(.006,.006+jw.y*1.3+.003,jd.y));j/=1.+max(jw.x,jw.y)*40.;tone*=1.-.6*j;}
      diffuseColor.rgb*=tone;if(mi==3||mi==9)diffuseColor.rgb*=mix(vec3(1.08,.97,.84),vec3(.98,1.,1.06),clamp(sf.r*1.4-.2,0.,1.));`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(sf.a*(.55+roughness*.75),.05,1.);')
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=(mi==4||mi==10)?.72:min(metalness,.1);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vSf),s1=dFdy(vSf);vec3 p1=cross(q1,normal),p0=cross(normal,q0),tg=p1*s0.x+p0*s1.x,bt=p1*s0.y+p0*s1.y;float dm=max(dot(tg,tg),dot(bt,bt)),sc=dm==0.?0.:inversesqrt(dm);vec2 nx=sf.gb*2.-1.;normal=normalize(tg*nx.x*sc+bt*nx.y*sc+normal*sqrt(max(.05,1.-dot(nx,nx))));}`);};
  mat.customProgramCacheKey=()=>'surf'+def;return mat;}
// soft room for reflections: dark sky, warm strips, cool light banks
export function makeEnv(R){const s=new THREE.Scene();const b=(x,y,z,w,h,d,c,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);s.add(m);};
  b(0,0,0,40,24,40,'#2a2e3a',.5);b(0,-9,0,39,.2,39,'#3a3630',.6);for(let i=0;i<6;i++)b(-15+i*6,8.5,-4,3.4,.2,.8,'#ffe6c2',9);for(let i=0;i<6;i++)b(-15+i*6,8.5,8,3.4,.2,.8,'#ffe6c2',7);b(-14,6,-19,7,3,.2,'#dfe8ff',9);b(12,6,-19,7,3,.2,'#dfe8ff',9);b(19,2,0,.2,6,12,'#5f7fb0',1.4);b(-19,1,4,.2,5,14,'#b98a4a',1.2);
  const p=new THREE.PMREMGenerator(R),t=p.fromScene(s,.03).texture;p.dispose();return t;}
