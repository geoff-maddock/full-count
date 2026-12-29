import {open,SP} from './shot.mjs';import {execSync} from 'child_process';execSync('npx esbuild tests/lab.js --bundle --outfile=tests/lab.out.js --log-level=error');
const {b,p}=await open('file://'+process.cwd()+'/tests/lab.html',1600,900);
console.log(await p.evaluate(()=>{const{G,V3,buildStadium,buildCrowd,SECS,bowl,wall,CONC_Y,Walkers}=lib;const S=window.S=buildStadium(sc);S.group.traverse(o=>{if(o.material&&o.material.vertexColors)o.material.side=2;});
 const k=new THREE.DirectionalLight('#eaf1ff',2.4);k.position.set(60,140,90);k.target.position.set(0,0,-45);k.castShadow=true;k.shadow.mapSize.set(4096,4096);const c=k.shadow.camera;c.left=-125;c.right=125;c.top=125;c.bottom=-125;c.near=10;c.far=330;k.shadow.bias=-.0006;k.shadow.normalBias=.08;sc.add(k,k.target);sc.add(new THREE.HemisphereLight('#a9bde0','#54483c',.75));sc.fog=new THREE.FogExp2('#1a1e28',.0016);
 const {UD0,UY,UROWS,URISE,ROW,ROWS,rowY}=lib.st;const seats=[];for(const x of SECS){for(let r=0;r<ROWS;r++)for(let i=0;i<17;i++){const q=bowl.at(x.a+1.15+i*.55,.62+r*ROW);seats.push({x:q.x,y:rowY(r),z:q.z,yaw:q.yaw,k:Math.floor(x.n/4),lo:false});}for(let r=0;r<UROWS;r++)for(let i=0;i<17;i++){const q=bowl.at(x.a+1.15+i*.55,UD0+.7+r*ROW);seats.push({x:q.x,y:UY+r*URISE,z:q.z,yaw:q.yaw,k:Math.floor(x.n/4)+20,lo:true});}}
 for(let r=0;r<16;r++)for(let s=1;s<S.bleach.s1-1;s+=.56){if(s%9<1.2)continue;const q=wall.at(s,1.6+r*.9);seats.push({x:q.x,y:6.2+r*.42,z:q.z,yaw:q.yaw,k:60,lo:true});}
 buildCrowd(sc,seats);window.W=new Walkers(sc,140,bowl,20.5,30.5,CONC_Y);W.update(.5,null,[]);
 for(let i=0;i<6;i++){const f=lib.st.fixtures.filter(f=>f.i>20)[20+i];const l=new THREE.PointLight(f.c,60,16,1.8);l.position.copy(f.p);sc.add(l);}
 return[seats.length,bowl.L,wall.L,SECS.length,JSON.stringify(err)];}));
const V=[['a',[0,14,38,0,4,-60,70]],['b',[-60,30,20,20,8,-80,60]],['c',[0,1.7,-60,-20,12,30,75]],['e',[30,1.7,-60,-60,9,-70,60]]];
for(const[n,v]of V){await p.evaluate(v=>shot(...v),v);await p.screenshot({path:SP+'park-'+n+'.png'});}
await p.evaluate(()=>{const{bowl,CONC_Y}=lib;const a=bowl.at(118,24),c=bowl.at(150,25);shot(a.x,CONC_Y+1.68,a.z,c.x,CONC_Y+1.6,c.z,72);});await p.screenshot({path:SP+'park-d.png'});
console.log(await p.evaluate(()=>{const t=performance.now();for(let i=0;i<10;i++){r.render(sc,cam);}const gl=r.getContext();gl.finish();return[(performance.now()-t)/10,r.info.render.triangles,r.info.render.calls]}));await b.close();
