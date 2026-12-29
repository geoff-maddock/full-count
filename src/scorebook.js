import {G} from './core.js';import {$,el} from './ui.js';import {sfx} from './audio.js';
// The scorebook: every play, hit and extra. G.s.tally is tonight's game and is saved with it; the book is kept for good, across games and practice.
const KEY='fullcount.book',blank=()=>({n:{},m:{}});let book=null;
const get=()=>{if(book)return book;try{book=JSON.parse(localStorage.getItem(KEY));}catch{}if(!book?.n||!book?.m){book=blank();try{const r=JSON.parse(localStorage.getItem('fullcount.bat')||'{}');for(const k in r)if(r[k]?.ft>(book.m.far||0))book.m.far=r[k].ft;}catch{}}return book;};
const put=()=>{try{localStorage.setItem(KEY,JSON.stringify(book));}catch{}};
export const tonight=()=>G.s?(G.s.tally||=blank()):blank();
export function add(k,n=1){for(const t of[get(),tonight()])t.n[k]=(t.n[k]||0)+n;put();}
// true when an older best was beaten
export function best(k,v){const t=tonight(),o=get().m[k]||0;t.m[k]=Math.max(t.m[k]||0,v);if(v<=o)return false;book.m[k]=v;put();return o>0;}
export const EXTRAS=[
  ['In the field',[['dive','Diving catch','Leave your feet and come up with the ball.'],['wall','Caught at the wall','Take one away on the warning track.'],['range','Ran it down','Catch one 70 feet or more from where you started.'],['side','Retired the side','Make every catch in the inning yourself.']]],
  ['At the plate',[['hr','Home run','Hit one out.'],['slam','Grand slam','Hit one out with the bases full.'],['far','450-foot club','Hit one 450 feet or more.'],['hard','Scorched','Hit one 110 miles an hour or harder.'],['full','Full count hit','Get a hit with three balls and two strikes.'],['walkoff','Walk-off','Win it with your own swing.'],['cage','Dutch’s approval','Hit enough balls hard in the batting cage.']]],
  ['On your feet',[['lind','Ran down a suspect','Catch the one who bolts from the pyro cage.'],['pepper','Caught the pepper','Win the race that isn’t a race.'],['clean','Clean race','Reach the Riverwalk door without flattening a dumpling.'],['dance','Perfect Parrot','Hit every step for the Parrot Cam.']]],
  ['On the job',[['cool','Clean interview','Break a story without one wrong piece of evidence.'],['sharp','First guess','Name the answer on your first try.'],['eye','Sharp eye','Find the fake ticket without a wrong call.'],['shift','Perfect shift','Work the pierogi counter with no mix-ups.'],['relay','Steady hands','Pull all six relays without a spark.'],['gates','All six gates','Keep the last at-bat alive until every door is fixed.']]],
  ['Not recommended',[['saul','Made a friend','Have enough beers to meet him.'],['tossed','Escorted out','Have one more than that.']]]];
const NAME=Object.fromEntries(EXTRAS.flatMap(g=>g[1]).map(e=>[e[0],e[1]]));
let q=[],end=0;const box=el('<div id="play" class="hide"></div>');$('#ui').append(box);
export function feat(id){const first=!get().n['x_'+id];add('x_'+id);q.push({t:NAME[id],first,n:book.n['x_'+id]});}
export function cheer(t,x){q.push({t,x});}
// everything that happened at the same moment is shown together
export function bookTick(){if(end&&G.time>end){end=0;box.classList.add('hide');}if(!q.length||end)return;const L=q;q=[];const f=L.filter(e=>e.first);box.innerHTML='<b></b><span></span>';box.firstChild.textContent=L.map(e=>e.t).join(', ');box.lastChild.textContent=f.length?'New in your scorebook':L[0].x||(L[0].n?`${L[0].n} in your scorebook`:'');box.classList.remove('hide');end=G.time+3.6;sfx('pick');}
export function bookClear(){q=[];end=0;box.classList.add('hide');}
// a ball Casey put in play. mv: what the runners did
export function bookHit(b,r,mv){add('ab');if(r.k!='hr'&&r.k!='hit')return;const n=r.k=='hr'?4:r.n,runs=mv?mv.runs:0;add('h');add('b'+n);if(runs)add('rbi',runs);if(r.k=='hr'){feat(runs==4?'slam':'hr');if(runs==4)add('x_hr');}if(r.ft>=450)feat('far');if(r.mph>=110)feat('hard');if(b.balls==3&&b.strikes==2)feat('full');best('mph',r.mph);if(best('far',r.ft))cheer('Your longest yet',`${r.ft} feet`);}
// a fly ball Casey went after. d: how far Casey ran, in feet
export function bookFly(ok,{dive,wall,d}){add('chance');if(!ok)return;add('catch');best('run',d);if(dive)feat('dive');if(wall)feat('wall');if(d>=70)feat('range');if(!dive&&!wall&&d<70)cheer('Catch',`${tonight().n.catch} tonight`);}
const row=(a,b)=>`<span>${a}</span><b>${b}</b>`,ft=v=>v?v+' feet':'none yet';
const avg=t=>t.n.ab?(t.n.h||0)/t.n.ab:0,av=t=>t.n.ab?avg(t).toFixed(3).replace(/^0/,''):'none yet';
const fielding=t=>row('Catches',`${t.n.catch||0} of ${t.n.chance||0}`)+row('Longest run for one',ft(t.m.run));
const listed=t=>EXTRAS.flatMap(g=>g[1]).filter(e=>t.n['x_'+e[0]]).map(e=>e[1]+(t.n['x_'+e[0]]>1?' ×'+t.n['x_'+e[0]]:''));
// for the case file and the last page of the story
export function tonightHtml(){const t=tonight(),L=listed(t);return`<div class="tally">${fielding(t)}${t.n.ab?row('Hits',`${t.n.h||0} of ${t.n.ab}`):''}</div><p class="xs">${L.length?L.join(', '):'No extras yet.'}</p>`;}
export function endRows(){const t=tonight();return row('Catches in left field',`${t.n.catch||0} of ${t.n.chance||0}`);}
export function endExtras(){const L=listed(tonight());return L.length?`<p class="xs"><b>Extras tonight:</b> ${L.join(', ')}</p>`:'';}
export function openBook(){const t=get(),n=t.n,all=EXTRAS.flatMap(g=>g[1]),got=all.filter(e=>n['x_'+e[0]]).length;
  const e=el(`<div class="over" id="book" style="position:absolute;z-index:10"><h1>Scorebook</h1><p>Everything you’ve done, in the story and in batting practice. ${got} of ${all.length} extras found.</p><div class="nums"><div><h3>Fielding</h3><div class="tally">${fielding(t)}</div></div><div><h3>Batting</h3><div class="tally">${row('Hits',`${n.h||0} of ${n.ab||0}`)}${row('Average',av(t))}${row('Singles, doubles, triples',[1,2,3].map(i=>n['b'+i]||0).join(', '))}${row('Home runs',n.b4||0)}${row('Runs batted in',n.rbi||0)}</div></div><div><h3>More batting</h3><div class="tally">${row('Longest ball',ft(t.m.far))}${row('Hardest hit',t.m.mph?t.m.mph+' mph':'none yet')}${row('Walks',n.bb||0)}${row('Strikeouts',n.so||0)}${row('Fouled off on purpose',n.spoil||0)}</div></div><div><h3>Everything else</h3><div class="tally">${row('Orders served',n.order||0)}${row('Best tips in a shift','$'+(t.m.tips||0))}${row('Dumplings flattened',n.flat||0)}${row('Beers',n.beer||0)}</div></div></div>${EXTRAS.map(([h,L])=>`<h3>${h}</h3><div class="xg">${L.map(([id,a,d])=>`<div class="${n['x_'+id]?'got':''}"><b>${a}${n['x_'+id]>1?` <i>×${n['x_'+id]}</i>`:''}</b><span>${d}</span></div>`).join('')}</div>`).join('')}<div class="acts"><button class="btn p">Back</button></div></div>`);
  $('#stage').append(e);e.querySelector('.acts .btn').onclick=()=>e.remove();}
G.openBook=openBook;G.book=get;
