// the 1200x630 cover for Basement Cable, saved to /tmp/full-count/cover.png: node tests/cover.mjs
import {boot} from './play.mjs';const{b,p}=await boot('',1200,630);
await p.evaluate(()=>{FC.reset?.();document.querySelector('#title')?.remove();const G=FC.G;G.mode='cut';FC.G.player.zone='field';FC.UI.hud(false);FC.bg.auto=false;for(const q of FC.bg.all())q.root.visible=false;FC.bg.ball.visible=false;
 const u=FC.bg.team.h.CF;const c=FC.npc({m:'p3',top:'#1b1f26',topStyle:'shirt',back:'SECURITY',tuck:.585,belt:'#0a0a0c',bottom:'#1b1d22',shoe:'#111',cap:'#15161a',brim:'#15161a',logo:'#fdb827',hairc:'#17110e',h:1.8,headset:0});c.at(1.15,0,3.6,.35);c.setPose('radio');
 G.cutCam(k=>{k.position.set(-.35,1.35,6.6);k.lookAt(-.55,2.25,-10);k.fov=44;});G.uniforms.uExcite.value=.6;for(let i=0;i<50;i++)FC.step(1/30);{const L=new FC.THREE.PointLight('#ffe2b8',26,9,1.6);L.position.set(-.4,2.6,5.6);G.scene.add(L);}G.faceLight(c.headPos(),8);
 for(const s of['#clock','#bug','#radio','#obj','#ret'])document.querySelector(s)?.classList.add('hide');
 const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;background:linear-gradient(90deg,rgba(4,6,9,.82),rgba(4,6,9,.35) 48%,transparent 66%);padding:62px 60px;color:#fff;font-family:"Barlow Condensed"';
 d.innerHTML='<div style="font-size:186px;font-weight:900;line-height:.82;text-shadow:0 4px 24px #000">FULL<br>COUNT</div><div style="font-size:43px;font-weight:700;color:#ffb52e;margin-top:30px;line-height:1.08;text-shadow:0 2px 10px #000">Game Seven.<br>Stop it before the last out.</div>';document.body.append(d);FC.step(1/60);FC.render();FC.render();});
await p.screenshot({path:S('cover.png')});function S(n){return '/tmp/full-count/'+n;}await b.close();
