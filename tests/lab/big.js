const K=['tavares','dad','walt','duke','priya','marlow'];const w=640,h=700;L.begin(w*3,h*2);
K.forEach((k,i)=>{L.clear();const p=L.add(k,0,0,0);L.light(0,0);p.look=new THREE.Vector3(-.4,1.6,3);L.sim(p,1.5);const hp=p.headPos(new THREE.Vector3());const c=i%3,r=Math.floor(i/3);L.view(c*w,r*h,w,h,[hp.x-.35,hp.y+.02,hp.z+.8],[hp.x,hp.y-.02,hp.z],24);});
