import {loadHumans,H} from '../src/humans.js';
loadHumans().then(async()=>{const {THREE,G}=await import('../src/core.js');const {Person,buildCrowd,Walkers,makeGlove}=await import('../src/people.js');const {CHAR}=await import('../src/data.js');const {uni}=await import('../src/ballgame.js').catch(e=>({}));
 const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000';document.body.append(R.domElement);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color('#20252e');const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:'#4b525c',roughness:.9}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const key=new THREE.DirectionalLight('#fff3e2',3);key.castShadow=true;key.shadow.mapSize.set(4096,4096);key.shadow.bias=-.0004;key.shadow.normalBias=.012;Object.assign(key.shadow.camera,{left:-8,right:8,top:5,bottom:-5});scene.add(key,key.target);const fill=new THREE.DirectionalLight('#9db8ff',.7);scene.add(fill,fill.target);scene.add(new THREE.HemisphereLight('#aebfe2','#5a4c3e',.75));const rim=new THREE.DirectionalLight('#cfe0ff',1.6);scene.add(rim,rim.target);
 const cam=new THREE.PerspectiveCamera(30,1,.02,200);const P=[];
 const who=k=>typeof k=='string'?(CHAR[k]||(k[0]=='H'||k[0]=='A'?uni(k[0]=='H',+k.slice(1)):{m:k})):k;
 window.LAB={H,makeGlove,THREE,G,Person,CHAR,uni,scene,cam,R,P,buildCrowd,Walkers,
  clear(){for(const p of P)p.dispose();P.length=0;},
  add(k,x=0,z=0,yaw=0,o={},lod='hi'){const p=new Person({...who(k),...o},lod);p.at(x,0,z,yaw);scene.add(p.root);P.push(p);return p;},
  sim(p,s,dt=1/60,f){for(let i=0;i<s/dt;i++){f&&f(i*dt);p.update(dt);}},
  light(x,z){key.position.set(x-3,5,z+5);key.target.position.set(x,1,z);fill.position.set(x+4,2,z+3);fill.target.position.set(x,1,z);rim.position.set(x+1,4,z-5);rim.target.position.set(x,1,z);},
  begin(w,h){R.setPixelRatio(1);R.setSize(w,h);R.setScissorTest(true);R.autoClear=true;},
  view(x,y,w,h,pos,at,fov){const H0=R.domElement.height;R.setViewport(x,H0-y-h,w,h);R.setScissor(x,H0-y-h,w,h);cam.fov=fov;cam.aspect=w/h;cam.position.set(...pos);cam.lookAt(...at);cam.updateProjectionMatrix();R.render(scene,cam);}};
 window.READY=true;});
