import {THREE,clamp} from './core.js';import {F} from './surface.js';
// A path in the ground plane, sampled evenly, with outward normals. Position = path(s) + normal*d.
export class Path{
  constructor(pts,n=260,flip=false){
    const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');
    c.arcLengthDivisions=1200;this.L=c.getLength();this.n=n;this.p=[];this.nm=[];
    for(let i=0;i<=n;i++){const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u);this.p.push([p.x,p.z]);
      let nx=t.z,nz=-t.x;if(flip){nx=-nx;nz=-nz;}this.nm.push([nx,nz]);}
    this.step=this.L/n;
  }
  at(s,d=0){const f=clamp(s/this.step,0,this.n),i=Math.min(this.n-1,Math.floor(f)),k=f-i,a=this.p[i],b=this.p[i+1],m=this.nm[i],q=this.nm[i+1];
    let nx=m[0]+(q[0]-m[0])*k,nz=m[1]+(q[1]-m[1])*k;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
    return{x:a[0]+(b[0]-a[0])*k+nx*d,z:a[1]+(b[1]-a[1])*k+nz*d,nx,nz,yaw:Math.atan2(-nx,-nz)};} // yaw: rotation.y that faces +z toward the field
  stretch(s,d){const a=this.at(Math.max(0,s-.5),d),b=this.at(Math.min(this.L,s+.5),d);return Math.hypot(a.x-b.x,a.z-b.z)/(Math.min(this.L,s+.5)-Math.max(0,s-.5));}
  inv(x,z){let best=1e9,bi=0;for(let i=0;i<=this.n;i++){const p=this.p[i],dx=x-p[0],dz=z-p[1];
      // offset curves: score by distance along the normal frame
      const m=this.nm[i],d=dx*m[0]+dz*m[1],t=dx*m[1]-dz*m[0];const sc=Math.abs(t)+(d<-3?50:0);if(sc<best&&Math.hypot(dx,dz)<60){best=sc;bi=i;}}
    // refine
    let s=bi*this.step;for(let k=0;k<4;k++){const a=this.at(s,0),dx=x-a.x,dz=z-a.z;const e=this.at(s+.2,0);let tx=e.x-a.x,tz=e.z-a.z;const l=Math.hypot(tx,tz)||1;const dd=dx*a.nx+dz*a.nz;const along=(dx*tx+dz*tz)/l;const nxt=this.at(Math.min(this.L,s+.5),Math.max(0,dd)),cu=this.at(s,Math.max(0,dd));const scale=Math.max(.5,Math.hypot(nxt.x-cu.x,nxt.z-cu.z)/.5);s=clamp(s+along/scale,0,this.L);}
    const a=this.at(s,0);return{s,d:(x-a.x)*a.nx+(z-a.z)*a.nz};}
}
export class Builder{ // accumulates coloured faces; each face carries a surface finish (see surface.js)
  constructor(){this.pos=[];this.col=[];this.uv=[];this.nor=[];this.mt=[];this.c=new THREE.Color();this.f=0;this.auto=null;this.bev=0;}
  t(k){this.f=k==null?0:F[k]+1;return this;}
  tri(a,b,c,na,nb,nc,ua,ub,uc,col){{const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];if((y*w-z*v)*(na[0]+nb[0]+nc[0])+(z*u-x*w)*(na[1]+nb[1]+nc[1])+(x*v-y*u)*(na[2]+nb[2]+nc[2])<0){[b,c,nb,nc,ub,uc]=[c,b,nc,nb,uc,ub];}}this.pos.push(...a,...b,...c);this.nor.push(...na,...nb,...nc);this.uv.push(...ua,...ub,...uc);this.c.set(col);const f=this.f||(this.auto?.[col]!=null?F[this.auto[col]]+1:0);for(let i=0;i<3;i++){this.col.push(this.c.r,this.c.g,this.c.b);this.mt.push(f);}}
  nrm(a,b,c){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];let i=y*w-z*v,j=z*u-x*w,k=x*v-y*u;const l=Math.hypot(i,j,k)||1;return[i/l,j/l,k/l];}
  quad(a,b,c,d,color,uv,ns){const u=uv||[0,0,1,0,1,1,0,1];let n=ns?null:this.nrm(a,b,c),n2=ns?null:(d[0]==c[0]&&d[1]==c[1]&&d[2]==c[2])?n:this.nrm(a,c,d);const A=[u[0],u[1]],B=[u[2],u[3]],C=[u[4],u[5]],D=[u[6],u[7]];
    if(ns){this.tri(a,b,c,ns[0],ns[1],ns[2],A,B,C,color);this.tri(a,c,d,ns[0],ns[2],ns[3],A,C,D,color);}else{this.tri(a,b,c,n,n,n,A,B,C,color);this.tri(a,c,d,n2,n2,n2,A,C,D,color);}return this;}
  // sweep a [d,y,color,finish] polyline along a path. uv.x = metres along, uv.y = metres along profile
  sweep(path,prof,s0=0,s1=path.L,step=1.4){const n=Math.max(1,Math.ceil((s1-s0)/step));let prev=null;const f0=this.f;
    for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,row=prof.map(q=>{const a=path.at(s,q[0]);return[a.x,q[1],a.z];});
      if(prev){let v=0;const ps=s0+(s1-s0)*(i-1)/n;for(let j=0;j<prof.length-1;j++){const len=Math.hypot(prof[j+1][0]-prof[j][0],prof[j+1][1]-prof[j][1]);
        if(prof[j][2]!=null){this.f=prof[j][3]?F[prof[j][3]]+1:f0;this.quad(prev[j],row[j],row[j+1],prev[j+1],prof[j][2],[ps,v,s,v,s,v+len,ps,v+len]);}v+=len;}}
      prev=row;}
    this.f=f0;return this;}
  box(cx,cy,cz,w,h,d,color,yaw=0,bev=this.bev){const hw=w/2,hh=h/2,hd=d/2,cs=Math.cos(yaw),sn=Math.sin(yaw);
    const P=(x,y,z)=>[cx+x*cs+z*sn,cy+y,cz-x*sn+z*cs],V=(x,y,z)=>[x*cs+z*sn,y,-x*sn+z*cs];const b=Math.min(bev,w*.22,h*.22,d*.22);
    if(!b){const A=P(-hw,-hh,hd),B=P(hw,-hh,hd),C=P(hw,hh,hd),D=P(-hw,hh,hd),E=P(-hw,-hh,-hd),K=P(hw,-hh,-hd),g=P(hw,hh,-hd),H=P(-hw,hh,-hd);
      this.quad(A,B,C,D,color,[0,0,w,0,w,h,0,h]);this.quad(K,E,H,g,color,[0,0,w,0,w,h,0,h]);this.quad(B,K,g,C,color,[0,0,d,0,d,h,0,h]);this.quad(E,A,D,H,color,[0,0,d,0,d,h,0,h]);this.quad(D,C,g,H,color,[0,0,w,0,w,d,0,d]);this.quad(E,K,B,A,color,[0,0,w,0,w,d,0,d]);return this;}
    // bevelled: every corner has three points, one on each face, with the face normals blended across the bevel
    const S=[hw,hh,hd],N=[[1,0,0],[0,1,0],[0,0,1]];const pt=(sx,sy,sz,ax)=>{const s=[sx,sy,sz];return P(...s.map((q,i)=>q*(S[i]-(i==ax?0:b))));},nv=(ax,s)=>V(...N[ax].map(q=>q*s));
    const uvOf=(ax,s)=>{const x=s[0]*hw+hw,y=s[1]*hh+hh,z=s[2]*hd+hd;return ax==0?[z,y]:ax==1?[x,z]:[x,y];};
    for(let ax=0;ax<3;ax++)for(const sg of[-1,1]){const u=(ax+1)%3,v=(ax+2)%3;const mk=(i,j)=>{const s=[0,0,0];s[ax]=sg;s[u]=i;s[v]=j;return s;};let q=[mk(-1,-1),mk(1,-1),mk(1,1),mk(-1,1)];if(sg<0)q.reverse();const n=nv(ax,sg);this.quad(...q.map(s=>pt(...s,ax)),color,q.flatMap(s=>uvOf(ax,s)),[n,n,n,n]);}
    for(let ax=0;ax<3;ax++){const u=(ax+1)%3,v=(ax+2)%3;for(const i of[-1,1])for(const j of[-1,1]){const mk=e=>{const s=[0,0,0];s[ax]=e;s[u]=i;s[v]=j;return s;};const a=mk(-1),c=mk(1),nu=nv(u,i),nw=nv(v,j);let pts=[pt(...a,u),pt(...c,u),pt(...c,v),pt(...a,v)],ns=[nu,nu,nw,nw];const L=[0,0].concat(0),l=S[ax]*2;let uv=[0,0,l,0,l,b,0,b];const m=this.nrm(pts[0],pts[1],pts[2]);const o=[nu[0]+nw[0],nu[1]+nw[1],nu[2]+nw[2]];if(m[0]*o[0]+m[1]*o[1]+m[2]*o[2]<0){pts.reverse();ns.reverse();}this.quad(...pts,color,uv,ns);}}
    for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){let p=[0,1,2].map(a=>pt(x,y,z,a)),n=[nv(0,x),nv(1,y),nv(2,z)];if(x*y*z<0){p.reverse();n.reverse();}this.tri(...p,...n,[0,0],[b,0],[b,b],color);}
    return this;}
  // round things: a profile of [radius, height] turned about a vertical axis at (cx,cy,cz). ax tilts it to lie along x or z.
  lathe(cx,cy,cz,prof,color,{n=14,ax='y',yaw=0,a0=0,a1=Math.PI*2}={}){const cs=Math.cos(yaw),sn=Math.sin(yaw);const M=(x,y,z)=>{if(ax=='x')[x,y,z]=[y,-x,z];else if(ax=='z')[x,y,z]=[x,-z,y];return[x*cs+z*sn,y,-x*sn+z*cs];};const pr=prof.filter(Boolean);let v=0;
    for(let j=0;j<pr.length-1;j++){const[r0,y0,c0]=pr[j],[r1,y1]=pr[j+1];const l=Math.hypot(r1-r0,y1-y0)||1e-6,nr=(y1-y0)/l,ny=-(r1-r0)/l;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;const p=(r,y,t)=>{const q=M(r*Math.sin(t),y,r*Math.cos(t));return[cx+q[0],cy+q[1],cz+q[2]];},m=t=>M(nr*Math.sin(t),ny,nr*Math.cos(t));const R=Math.max(r0,r1);const A=p(r0,y0,a),B=p(r0,y0,b),C=p(r1,y1,b),D=p(r1,y1,a);const u0=a*R,u1=b*R;if(r0<1e-5)this.tri(A,C,D,m(a),m(b),m(a),[u0,v],[u1,v+l],[u0,v+l],c0||color);else if(r1<1e-5)this.tri(A,B,C,m(a),m(b),m(b),[u0,v],[u1,v],[u1,v+l],c0||color);else this.quad(A,B,C,D,c0||color,[u0,v,u1,v,u1,v+l,u0,v+l],[m(a),m(b),m(b),m(a)]);}v+=l;}
    return this;}
  cyl(cx,cy,cz,r,h,color,o={}){const r2=o.r2??r,b=Math.min(o.bev??.006,r*.3,h*.3);return this.lathe(cx,cy,cz,[[0,-h/2],[r-b,-h/2],[r,-h/2+b],[r2,h/2-b],[Math.max(0,r2-b),h/2],[0,h/2]],color,o);}
  ball(cx,cy,cz,r,color,o={}){const p=[];const k=o.k||8;for(let i=0;i<=k;i++){const a=-Math.PI/2+Math.PI*i/k;p.push([Math.max(0,Math.cos(a)*r),Math.sin(a)*r*(o.sy||1)]);}p[0][0]=p[k][0]=0;return this.lathe(cx,cy,cz,p,color,o);}
  // a round pipe through a list of points
  pipe(pts,r,color,n=8){let v=0;for(let i=0;i<pts.length-1;i++){const a=new THREE.Vector3(...pts[i]),b=new THREE.Vector3(...pts[i+1]),d=b.clone().sub(a),l=d.length();d.normalize();const u=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),s=u.clone().cross(d).normalize(),t=d.clone().cross(s);const p=(q,k)=>{const x=Math.cos(k)*r,y=Math.sin(k)*r;return[q.x+s.x*x+t.x*y,q.y+s.y*x+t.y*y,q.z+s.z*x+t.z*y];},m=k=>{const x=Math.cos(k),y=Math.sin(k);return[s.x*x+t.x*y,s.y*x+t.y*y,s.z*x+t.z*y];};for(let j=0;j<n;j++){const k=j/n*6.2832,e=(j+1)/n*6.2832;this.quad(p(a,k),p(a,e),p(b,e),p(b,k),color,[v,k*r,v,e*r,v+l,e*r,v+l,k*r],[m(k),m(e),m(e),m(k)]);}if(i)this.ball(...pts[i],r*1.02,color,{n:8,k:5});v+=l;}return this;}
  geo(){const g=new THREE.BufferGeometry();const a=(k,v,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,n));a('position',this.pos,3);a('normal',this.nor,3);a('color',this.col,3);a('uv',this.uv,2);a('mt',this.mt,1);return g;}
  mesh(mat,cast=true,recv=true){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=cast;m.receiveShadow=recv;return m;}
}
// soft contact shadows: quads that fade from dark to clear, drawn over floors and walls
let gradT=null;export const shadeMat=()=>{if(!gradT){const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d'),im=g.createImageData(64,64);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;let v;if(x<32){v=Math.pow(1-(y+.5)/64,2.2);}else{const u=Math.abs((x-32+.5)/32*2-1),w=Math.abs((y+.5)/64*2-1);const f=t=>{t=Math.min(1,Math.max(0,(1-t)/.55));return t*t*(3-2*t);};v=f(u)*f(w);}im.data[i+3]=v*255;}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.flipY=false;gradT=new THREE.MeshBasicMaterial({map:t,color:0,transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2});}return gradT;};
export class Shade{constructor(){this.b=new Builder();}
  // strip along a-b, fading toward the offset e
  strip(a,b,e){this.b.quad(a,b,[b[0]+e[0],b[1]+e[1],b[2]+e[2]],[a[0]+e[0],a[1]+e[1],a[2]+e[2]],'#000',[.25,.01,.25,.01,.25,.99,.25,.99]);}
  blob(x,y,z,w,d,yaw=0,m=.22){const hw=w/2+m,hd=d/2+m,cs=Math.cos(yaw),sn=Math.sin(yaw),P=(a,e)=>[x+a*cs+e*sn,y,z-a*sn+e*cs];this.b.quad(P(-hw,hd),P(hw,hd),P(hw,-hd),P(-hw,-hd),'#000',[.52,.02,.98,.02,.98,.98,.52,.98]);}
  mesh(){const m=this.b.mesh(shadeMat(),false,false);m.renderOrder=2;return m;}}
