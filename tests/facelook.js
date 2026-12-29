// every speaking character up close, for tests/lab.mjs
const K=Object.keys(L.CHAR).slice(L.from||0,(L.from||0)+15);const w=420,h=440;L.begin(w*5,h*3);L.scene.background.set('#0d1016');L.scene.traverse(o=>{if(o.isHemisphereLight)o.intensity=.28;});
K.forEach((k,i)=>{L.clear();const p=L.add(k,0,0,0);L.light(0,0);p.look=new THREE.Vector3(-.4,1.6,3);L.sim(p,1.5);const hp=p.headPos(new THREE.Vector3());L.view((i%5)*w,Math.floor(i/5)*h,w,h,[hp.x-.3,hp.y+.02,hp.z+.75],[hp.x,hp.y-.01,hp.z],22);});
