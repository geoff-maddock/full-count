# Bakes every person in the game from the MakeHuman CC0 asset library.
# python tools/humans/compile.py [textures]   -> assets/people/{people.json,people.bin,*.webp}
from mhlib import *
import json,sys,struct
from PIL import Image,ImageFilter
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/people/')
C=lambda n:'clothes/male_'+n
CA,AF,AS=(1,0,0),(0,1,0),(0,0,1)
# ------------------------------------------------------------------ the cast
def face(**k):return k
SPEC={
 'marlow':dict(gender=1,age=58,muscle=.55,weight=.5,race=CA,skin='midm',hair='short04',brow=1,cl=[C('elegantsuit01'),'clothes/shoes03'],
   d={'head/head-rectangular':.7,'chin/chin-width-max':.35,'chin/chin-prominent-more':.3,'cheek/*-cheek-volume-deflate':.5,'nose/nose-hump-morehump':.35,'eyes/*-eye-bag-max':.5,'eyes/*-eye-height2-min':.35,'mouth/mouth-scale-horiz-incr':.2,'mouth/mouth-lowerlip-volume-deflate':.3}),
 'walt':dict(gender=1,age=68,muscle=.5,weight=.66,race=CA,skin='oldm',hair=None,brow=9,cl=[C('casualsuit01'),'clothes/shoes02'],
   d={'head/head-round':.5,'head/head-fat':.25,'nose/nose-volume-potato':.6,'nose/nose-scale-horiz-incr':.4,'eyes/*-eye-bag-max':.8,'eyes/*-eye-eyefold-down':.5,'eyebrows/eyebrows-angle-down':.5,'neck/neck-double-more':.4,'ears/*-ear-size-big':.4}),
 'lind':dict(gender=1,age=26,muscle=.4,weight=.28,race=CA,skin='yngm',hair='short01',brow=5,cl=[C('casualsuit02'),'clothes/shoes02'],vest=1,
   d={'head/head-oval':.6,'cheek/*-cheek-volume-deflate':.9,'cheek/*-cheek-bones-out':.4,'chin/chin-width-min':.4,'nose/nose-width1-min':.3,'nose/nose-scale-vert-incr':.3,'eyes/*-eye-size-big':.35,'neck/neck-scale-horiz-less':.4}),
 'pell':dict(gender=1,age=44,muscle=.6,weight=.42,race=CA,skin='yngm',hair='short02',brow=2,cl=[C('elegantsuit01'),'clothes/shoes03'],
   d={'head/head-oval':.3,'chin/chin-prominent-more':.45,'chin/chin-cleft-in':.5,'chin/chin-width-max':.2,'cheek/*-cheek-bones-out':.5,'nose/nose-width2-min':.35,'eyes/*-eye-height2-min':.3,'mouth/mouth-angles-up':.3}),
 'priya':dict(gender=0,age=33,muscle=.45,weight=.45,race=(.45,.1,.45),skin='midf',hair='ponytail01',brow=4,cl=[C('casualsuit03'),'clothes/shoes03'],
   d={'head/head-oval':.6,'eyes/*-eye-size-big':.3,'mouth/mouth-lowerlip-volume-inflate':.4,'mouth/mouth-upperlip-volume-inflate':.3,'nose/nose-hump-morehump':.2,'eyes/*-eye-epicanthus-out':.8}),
 'tavares':dict(gender=0,age=36,muscle=.65,weight=.52,race=(.25,.75,0),skin='afrf',hair='ponytail01',brow=4,cl=[C('casualsuit03'),'clothes/shoes02'],
   d={'head/head-square':.35,'chin/chin-width-max':.2,'mouth/mouth-lowerlip-volume-inflate':.2,'cheek/*-cheek-bones-out':.3}),
 'ruth':dict(gender=0,age=61,muscle=.4,weight=.45,race=CA,skin='oldf',hair='short02',brow=4,cl=[C('elegantsuit01'),'clothes/shoes03'],
   d={'head/head-rectangular':.3,'cheek/*-cheek-bones-out':.6,'cheek/*-cheek-volume-deflate':.3,'nose/nose-width2-min':.4,'mouth/mouth-scale-horiz-incr':.2,'mouth/mouth-angles-down':.2,'chin/chin-width-min':.2}),
 'dutch':dict(gender=1,age=70,muscle=.55,weight=.86,race=CA,skin='oldm',hair='short04',brow=9,cl=[C('casualsuit04'),'clothes/shoes05'],
   d={'head/head-square':.6,'head/head-fat':.6,'nose/nose-volume-potato':.9,'nose/nose-scale-horiz-incr':.5,'neck/neck-double-more':.8,'eyes/*-eye-bag-max':.7,'chin/chin-width-max':.4,'mouth/mouth-angles-down':.4}),
 'ollie':dict(gender=1,age=8,muscle=.5,weight=.55,race=CA,skin='yngm',hair='short02',brow=5,cl=[C('casualsuit06'),'clothes/shoes05'],
   d={'eyes/*-eye-size-big':.35,'cheek/*-cheek-volume-inflate':.4}),
 'dad':dict(gender=1,age=38,muscle=.6,weight=.64,race=CA,skin='midm',hair='short02',brow=12,cl=[C('casualsuit06'),'clothes/shoes05'],
   d={'head/head-round':.4,'nose/nose-scale-horiz-incr':.2}),
 'duke':dict(gender=1,age=50,muscle=.5,weight=.76,race=(.85,0,.15),skin='midm',hair='short04',brow=3,cl=[C('casualsuit05'),'clothes/shoes04'],
   d={'head/head-round':.7,'head/head-fat':.5,'nose/nose-hump-morehump':.6,'nose/nose-volume-potato':.3,'neck/neck-double-more':.5,'eyes/*-eye-height2-min':.3}),
 'decoy1':dict(gender=1,age=34,muscle=.5,weight=.45,race=CA,skin='yngm',hair='short04',brow=1,cl=[C('casualsuit05'),'clothes/shoes02'],d={'head/head-triangular':.4,'chin/chin-width-min':.3}),
 'decoy2':dict(gender=1,age=42,muscle=.6,weight=.55,race=AF,skin='afrm',hair='afro01',brow=1,cl=[C('casualsuit05'),'clothes/shoes03'],d={'head/head-rectangular':.4}),
 'decoy3':dict(gender=1,age=66,muscle=.5,weight=.7,race=CA,skin='oldm',hair=None,brow=1,cl=[C('casualsuit03'),'clothes/shoes04'],d={'head/head-square':.4,'nose/nose-scale-vert-incr':.3}),
 'ump':dict(gender=1,age=48,muscle=.6,weight=.7,race=CA,skin='midm',hair='short04',brow=1,cl=[C('casualsuit04'),'clothes/shoes04'],d={'head/head-square':.5}),
}
for i,(a,m,w,r,s,h,d) in enumerate([(27,.75,.5,CA,'yngm','short04',{'head/head-rectangular':.4}),(30,.85,.52,AF,'afrm','afro01',{'head/head-oval':.3}),(33,.8,.62,(.6,.4,0),'midm','short01',{'head/head-square':.6,'chin/chin-width-max':.4}),(25,.7,.4,(.5,.5,0),'afrm','short04',{'cheek/*-cheek-bones-out':.4}),(29,.75,.48,AS,'asim','short04',{'head/head-round':.3}),(35,.9,.6,CA,'midm','short02',{'head/head-triangular':.3,'nose/nose-hump-morehump':.5})]):
  SPEC[f'p{i}']=dict(gender=1,age=a,muscle=m,weight=w,race=r,skin=s,hair=h,brow=[1,12,3,8,5,2][i],cl=[C('casualsuit04'),'clothes/shoes05'],d=d)
# people on the concourse and in the seats
for i,(g,a,m,w,r,s,h,c,sh) in enumerate([(1,31,.5,.5,CA,'yngm','short02','casualsuit06','shoes05'),(0,29,.45,.45,CA,'midf','ponytail01','casualsuit04','shoes05'),(1,46,.5,.72,AF,'afrm',None,'casualsuit05','shoes02'),(0,38,.45,.55,AF,'afrf','afro01','casualsuit03','shoes05'),(1,64,.45,.62,CA,'oldm','short04','casualsuit01','shoes04'),(0,24,.4,.4,AS,'midf','long01','casualsuit05','shoes05'),(1,24,.6,.4,AS,'asim','short01','casualsuit04','shoes05'),(0,58,.4,.66,CA,'oldf','short02','casualsuit06','shoes05')]):
  SPEC[f'w{i}']=dict(gender=g,age=a,muscle=m,weight=w,race=r,skin=s,hair=h,brow=[1,4,1,4,9,5,2,4][i],cl=[C(c),'clothes/'+sh],d={},walk=1)
SKINS=dict(midm='middleage_caucasian_male',oldm='old_caucasian_male',yngm='young_caucasian_male',midf='middleage_caucasian_female',oldf='old_caucasian_female',afrm='middleage_african_male',afrf='middleage_african_female',asim='middleage_asian_male')
# expressions: name -> {target: weight}
X='expression/units/caucasian/'
EXP=dict(open={'mouth-open':1},wide={'mouth-retraction':.8,'mouth-open':.25},oo={'mouth-protusion':.7,'mouth-pursing':.5,'mouth-open':.2},smile={'mouth-corner-puller':1,'mouth-elevation':.2},frown={'mouth-depression':.9,'mouth-compression':.3},up={'eyebrows-left-inner-up':1,'eyebrows-right-inner-up':1},down={'eyebrows-left-down':1,'eyebrows-right-down':1,'nose-compression':.4},blink={'eye-left-closure':1,'eye-right-closure':1},fear={'eye-left-opened-up':1,'eye-right-opened-up':1,'eyebrows-left-up':.6,'eyebrows-right-up':.6},squint={'eye-left-slit':1,'eye-right-slit':1})
DX={k:sum(target(X+t)*w for t,w in v.items()) for k,v in EXP.items()}
MN=list(EXP)
# ------------------------------------------------------------------ binary writer
blob=bytearray();meta=dict(bones=G,parents=[PAR.get(g) for g in G],morphs=MN,topo={},ch={})
def put(a,dt,st=1): # 16-bit streams are stored as differences, low bytes then high bytes, so that they compress well
  a=np.ascontiguousarray(a,dt).ravel();o=len(blob);k=np.dtype(dt).str[1:]
  if k in('u2','i2'):
    b=a.astype(np.int64);d=((b-(np.r_[np.zeros(st,int),b[:-st]] if len(b) else b))&0xffff).astype(np.int64);d=np.where(d>32767,d-65536,d);d=((d<<1)^(d>>63))&0xffff
    blob.extend((d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes())
  else:
    b=a.reshape(-1,st).T if st>1 else a;blob.extend(np.ascontiguousarray(b).tobytes())
  return [o,int(a.size),k,st]
def w4(Wm):
  o=np.argsort(-Wm,1)[:,:4];w=np.take_along_axis(Wm,o,1);w/=w.sum(1,keepdims=True);q=np.round(w*255).astype(int);q[:,0]+=255-q.sum(1);return o,q
def topo(name,T,TT,uv,Wm,dv):
  key=T.astype(np.int64).ravel()*100000+TT.ravel();u,inv=np.unique(key,return_inverse=True);v=u//100000;t=u%100000
  o,q=w4(Wm);act=np.zeros(len(Wm),bool);D={}
  for k in MN:
    d=dv[k];m=np.abs(d).max(1)>2e-3;act|=m
  ids=np.nonzero(act)[0]
  meta['topo'][name]=dict(ix=put(inv,np.uint16 if len(u)<65536 else np.uint32),v=put(v,np.uint16),uv=put(np.clip(np.round(uv[t]*65535),0,65535),np.uint16,2),si=put(o,np.uint8,4),sw=put(q,np.uint8,4),n=len(Wm),mi=put(ids,np.uint16),md=put(np.round(np.stack([dv[k][ids] for k in MN])*4000) if len(ids) else np.zeros(0),np.int16,3))
# --- body: remap uv into a compact skin atlas
bt=np.concatenate([BF[:,[0,1,2]],BF[:,[0,2,3]]]);btt=np.concatenate([BT[:,[0,1,2]],BT[:,[0,2,3]]])
isl=islands(btt,len(UV));RECT=[((.63,.175,1,.865),(0,0,.5,1)),((.36,.795,.935,1),(.5,0,.5,.32)),((0,0,.77,.87),(.5,.32,.5,.68))] # source box top-left origin, dest x y w h
uv2=np.zeros_like(UV);NB=13380
fy=1-UV[btt].mean(1)[:,1];fx=UV[btt].mean(1)[:,0]
for k in np.unique(isl):
  m=isl==k;vt=np.unique(btt[m]);x0,x1=UV[vt,0].min(),UV[vt,0].max();y0,y1=1-UV[vt,1].max(),1-UV[vt,1].min()
  best=next((r for r in RECT if x0>=r[0][0]-.004 and x1<=r[0][2]+.004 and y0>=r[0][1]-.004 and y1<=r[0][3]+.004),None)
  if best is None:best=RECT[2]
  (a,b,c,d),(X0,Y0,WW,HH)=best;uv2[vt,0]=X0+(UV[vt,0]-a)/(c-a)*WW;uv2[vt,1]=1-(Y0+((1-UV[vt,1])-b)/(d-b)*HH)
topo('body',bt,btt,np.clip(uv2,0,1),W[:NB],{k:DX[k][:NB] for k in MN})
PX={}
def proxy(path):
  if path not in PX:
    p=PX[path]=Proxy(path);nm=p.name
    if nm=='high-poly': # drop the clear outer cornea, it is drawn by the eye shader
      r=islands(p.TT,len(p.uv));k=max(set(r),key=lambda k:(r==k).sum());p.T=p.T[r!=k];p.TT=p.TT[r!=k]
    if nm!='high-poly':topo(nm,p.T,p.TT,p.uv,p.W,{k:p.delta(DX[k]) for k in MN})
    p.mask=sorted(p.dele)
    if p.mask and nm!='high-poly':meta['topo'][nm]['del']=put([v for v in p.mask if v<NB],np.uint16)
  return PX[path]
# eyes: one shared pair of eyeballs, centred, scaled per person
ep=proxy('eyes/high-poly')
def rot(a,b):
  a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def aff(R,p,t):M=np.eye(4);M[:3,:3]=R;M[:3,3]=t-R@p;return M
def hang(J,E): # A pose -> arms by the sides, feet under the hips, fingers relaxed. Returns per-bone 4x4 and posed joints
  M={g:np.eye(4) for g in G}
  def set_(b,child,dirn,par,extra=None):
    p=J[b];pw=(M[par]@np.append(p,1))[:3];R=rot(M[par][:3,:3]@(child-p),np.array(dirn,float));R=R@M[par][:3,:3]
    if extra is not None:R=extra@R
    M[b]=aff(R,p,pw)
  for s in 'LR':
    k=1 if s=='L' else -1
    M['cl'+s]=np.eye(4);set_('ua'+s,J['fa'+s],[.13*k,-1,-.03],'cl'+s);set_('fa'+s,J['ha'+s],[.05*k,-1,.13],'ua'+s)
    set_('ha'+s,E['ha'+s],[.0,-1,.1],'fa'+s)
    for f,e,c1,c2 in(('i',E['i2'+s],.18,.5),('m',E['m2'+s],.24,.75),('t',E['t2'+s],0,.12)):
      a,b=f+'1'+s,f+'2'+s;M[a]=M['ha'+s].copy();M[b]=M['ha'+s].copy()
      H=M['ha'+s][:3,:3];d1=H@(J[b]-J[a]);d1/=np.linalg.norm(d1)
      # curl toward the palm: the palm faces the thigh
      palm=np.array([-k,0,0.]);
      def bend(d,q):
        ax=np.cross(d,palm);n=np.linalg.norm(ax);ax=ax/n;K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(q)*K+(1-np.cos(q))*K@K
      R1=bend(d1,c1);pw=(M['ha'+s]@np.append(J[a],1))[:3];M[a]=aff(R1@H,J[a],pw);d2=R1@H@(e-J[b]);R2=bend(d2/np.linalg.norm(d2),c2);pw=(M[a]@np.append(J[b],1))[:3];M[b]=aff(R2@R1@H,J[b],pw)
    set_('th'+s,J['sh'+s],[.035*k,-1,.0],'hips');set_('sh'+s,J['ft'+s],[.012*k,-1,-.03],'th'+s);p=J['ft'+s];pw=(M['sh'+s]@np.append(p,1))[:3];M['ft'+s]=aff(np.eye(3),p,pw);p=J['to'+s];M['to'+s]=M['ft'+s].copy()
  return M,{g:(M[g]@np.append(J[g],1))[:3] for g in G}
def skin(P,Wm,M):
  A=np.stack([M[g] for g in G]);H=np.c_[P,np.ones(len(P))];return np.einsum('vb,bij,vj->vi',Wm,A,H)[:,:3]
LOW={}
def person(id,s):
  V=human(s['gender'],s['age'],s['muscle'],s['weight'],.5,s['race'],s['d']);J,E=joints(V);M,PJ=hang(J,E)
  ps=[proxy(c) for c in s['cl']];dele=set().union(*[p.dele for p in ps]);parts={}
  allp=[('body',V[:NB],W[:NB])]+[(p.name,p.fit(V),p.W) for p in ps]
  ex=['eyebrows/eyebrow%03d'%s['brow'],'eyelashes/eyelashes01']+(['hair/'+s['hair']] if s['hair'] else [])+([] if s.get('walk') or id[0]=='p' and id[1:].isdigit() else ['teeth/teeth_base'])
  allp+=[(proxy(e).name,proxy(e).fit(V),proxy(e).W) for e in ex]
  low=min(skin(x,w,M)[:,1].min() for n,x,w in allp if n.startswith('shoes'));top=skin(V[:NB],W[:NB],M)[:,1].max();H=top-low
  hidden=np.zeros(NB,bool);hidden[[v for v in dele if v<NB]]=1
  for n,x,w in allp:
    if n=='body':x=np.where(hidden[:,None],0,x)
    lo,hi=x.min(0),x.max(0);q=np.round((x-lo)/(hi-lo)*16383);parts[n]=dict(p=put(q,np.uint16,3),lo=lo.round(5).tolist(),sc=((hi-lo)/16383).round(9).tolist())
  base=np.array([0,low,0]);jj=[];iv=[]
  for g in G:
    p=PJ[g]-base;jj.append((p/H).round(6).tolist());m=np.eye(4);m[:3,3]=-PJ[g];m=m@M[g];m[:3]/=H;iv+=m[:3].ravel().round(7).tolist() # bind vertex (dm) -> bone space, body height 1
  eye=[((E['eye'+k]-base)/H).round(6).tolist() for k in 'LR']
  ez=ep.fit(V);l=ez[ez[:,0]>0];r=(l[:,0].max()-l[:,0].min())/2;
  hv=V[:NB];hd=hv[(W[:NB,GI['head']]>.9)];g=lambda n:((V[RIG[n]].mean(0)-base)/H).round(5).tolist()
  def ring(y):q=hd[np.abs(hd[:,1]-y)<.09];return [q[:,0].min(),q[:,0].max(),q[:,2].min(),q[:,2].max()]
  ey=E['eyeL'][1];ty=hd[:,1].max();crown=[((np.array(ring(ey+(ty-ey)*f))-[0,0,0,0])/H).round(5).tolist() for f in(.0,.22,.45,.7)]
  meta['ch'][id]=dict(H=float(H/10),parts=parts,j=jj,iv=iv,eye=eye,er=float(r/H),skin=s['skin'],hair=s['hair'],brow=s['brow'],cl=[p.name for p in ps],vest=s.get('vest',0),crown=crown,ey=float((ey-low)/H),top=float((ty-low)/H),lip=g('oris05____head'),nose=g('levator06.L____head'),chin=g('special04____head'),walk=s.get('walk',0))
  if s.get('walk'):LOW[id]=(V,allp,M,low,H,hidden)
def eyes():
  V=human();x=ep.fit(V);J,E=joints(V)
  T,TT=ep.T,ep.TT;key=T.astype(np.int64).ravel()*100000+TT.ravel();u,inv=np.unique(key,return_inverse=True);v=u//100000
  left=x[v][:,0]>0;p=x[v]-np.where(left[:,None],E['eyeL'],E['eyeR']);meta['eyes']=dict(r=float((p[left][:,0].max()-p[left][:,0].min())/2),ix=put(inv,np.uint16),p=put(np.round(p*20000),np.int16,3),uv=put(np.round(ep.uv[u%100000]*65535),np.uint16,2),left=put(left,np.uint8))
# decimated people for the seats and the far concourse: part ids 0 skin 1 top 2 bottom 3 shirt 4 shoe 5 hair 6 dark
def cluster(P,T,goal): # merge vertices on a grid until few enough triangles are left
  a,b=.02,8.;best=None
  for _ in range(18):
    h=(a*b)**.5;k=np.floor(P/h+.37).astype(np.int64);_,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();t=inv[T];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    if len(t):_,i=np.unique(np.sort(t,1),axis=0,return_index=True);t=t[i]
    if len(t)>goal:a=h
    else:
      b=h;n=inv.max()+1;c=np.stack([np.bincount(inv,P[:,j],n) for j in range(3)],1)/np.bincount(inv,minlength=n)[:,None];best=(c,t)
  c,t=best;u,i=np.unique(t,return_inverse=True);return c[u],i.reshape(-1,3)
def lows():
  import fast_simplification as fs
  for id,(V,allp,M,low,H,hidden) in LOW.items():
    P=[];T=[];Q=[];Wm=[];n0=0
    for n,x,w in allp:
      if n.startswith('eyelash'):continue
      if n=='body':t=bt[~hidden[bt].any(1)];c=np.zeros(len(t),int)
      else:
        p=PX[[k for k in PX if k.split('/')[-1]==n][0]];t=p.T;c=np.full(len(t),5 if '/hair/' in p.dir else 6 if 'eyebrow' in n else 4)
        if n.startswith('male_'):c=CLS[n](p)
      P.append(x);Wm.append(w);T.append(t+n0);Q.append(c);n0+=len(x)
    # eyes as dark spots
    P=np.concatenate(P);T=np.concatenate(T);Q=np.concatenate(Q);Wm=np.concatenate(Wm);out=[]
    for want in(2600,900,260):
      pp=[];tt=[];cc=[];k0=0
      for part in range(7):
        t=T[Q==part]
        if not len(t) or (part==6 and want<800):continue
        u,inv=np.unique(t,return_inverse=True);tr=inv.reshape(-1,3);share={0:.30,1:.24,2:.18,3:.06,4:.08,5:.13,6:.01}[part];goal=max(24,int(want*share))
        if len(tr)>goal:a,b=fs.simplify(P[u].astype(np.float32),tr.astype(np.int32),target_reduction=1-goal/len(tr),agg=4)
        else:a,b=P[u],tr
        if len(b)>goal*1.25:a,b=cluster(a,b,goal)
        pp.append(a);tt.append(b+k0);cc.append(np.full(len(a),part));k0+=len(a)
      a=np.concatenate(pp);b=np.concatenate(tt);c=np.concatenate(cc);_,nn=cKDTree(P).query(a);o,q=w4(Wm[nn]);lo,hi=a.min(0),a.max(0)
      out.append(dict(n=len(a),ix=put(b,np.uint16),p=put(np.round((a-lo)/(hi-lo)*65535),np.uint16,3),lo=lo.tolist(),sc=((hi-lo)/65535).tolist(),part=put(c,np.uint8),si=put(o,np.uint8,4),sw=put(q,np.uint8,4),t=len(b)))
    meta['ch'][id]['low']=out;print(id,'low',[o['t'] for o in out])
_im={}
def img(p):
  if p not in _im:_im[p]=np.array(Image.open(p).convert('RGBA')).astype(np.float32)
  return _im[p]
def classify(n,c): # colour -> 0 top 1 bottom 2 shirt 3 accent
  r,g,b=c[...,0],c[...,1],c[...,2];z=np.zeros(r.shape,int);return z
def clsface(n):
  def f(p):
    x=p.fit(human());y=x[p.T][:,:,1];r=islands(p.TT,len(p.uv));z=np.zeros(len(p.T),int)
    I=img(p.dir+n+'_diffuse.png');h,w=I.shape[:2]
    for k in set(r):
      m=r==k;u=p.uv[p.TT[m]].mean(1);c=I[np.clip(((1-u[:,1])*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1)];mc=c.mean(0)
      if y[m].max()<2.3 and not('casualsuit05' in n and y[m].max()-y[m].min()<2.6 and y[m].min()>-2.5):z[m]=1
      elif 'casualsuit05' in n and mc[0]>mc[1]*1.2:z[m]=2
      elif 'elegant' in n:z[np.nonzero(m)[0][c[:,:3].mean(1)>95]]=2;
    return np.where(z==0,1,np.where(z==1,2,3)) # to part ids
  return f
CLS={f'male_{k}':clsface(f'male_{k}') for k in('casualsuit01','casualsuit02','casualsuit03','casualsuit04','casualsuit05','casualsuit06','elegantsuit01')}
# ------------------------------------------------------------------ textures
def save(a,n,s,q=82,mode='RGB'):Image.fromarray(np.clip(a,0,255).astype(np.uint8),mode).resize(s,Image.LANCZOS).save(OUT+n+'.webp',quality=q,method=6,alpha_quality=80)
def raster(p,val,S): # per-face values painted into uv space, then spread outward
  from PIL import ImageDraw
  im=Image.new('L',(S,S),255);d=ImageDraw.Draw(im)
  for t,v in zip(p.uv[p.TT],val):d.polygon([(a*S,(1-b)*S) for a,b in t],fill=int(v))
  a=np.array(im);i=ndi.distance_transform_edt(a==255,return_distances=False,return_indices=True);return a[tuple(i)],a!=255
def textures():
  for k,n in SKINS.items():
    d=A+'skins/'+n+'/';I=img(d+[f for f in os.listdir(d) if f.endswith('.png')][0])[...,:3];S=I.shape[0];O=np.zeros((1024,1280,3))
    for(a,b,c,e),(X0,Y0,w,h) in RECT:
      cr=Image.fromarray(I[int(b*S):int(e*S),int(a*S):int(c*S)].astype(np.uint8)).resize((round(w*1280),round(h*1024)),Image.LANCZOS);x,y=round(X0*1280),round(Y0*1024);O[y:y+cr.size[1],x:x+cr.size[0]]=np.array(cr)
    save(O,'skin-'+k,(1280,1024),84)
  for n in CLS:
    p=proxy('clothes/'+n);d=p.dir;I=img(d+n+'_diffuse.png')[...,:3];S=1024;im=Image.fromarray(I.astype(np.uint8)).resize((S,S),Image.LANCZOS);I=np.array(im).astype(np.float32);L=I@np.array([.3,.59,.11])
    part=CLS[n](p);cl,ins=raster(p,part,S);z=np.where(cl==1,0,np.where(cl==2,1,2))
    if 'elegant' in n:
      sat=I[...,2]-I[...,1];lum=L;box=np.zeros((S,S),bool);box[70:195,360:510]=1;light=(ndi.gaussian_filter(L,1)>90)&ins;z[:]=0;z[ndi.binary_dilation(light,iterations=2)]=2
      tie=box&(ndi.gaussian_filter((sat>8).astype(float),4)>.18);z[tie]=3
    if 'suit01' in n and 'casual' in n:
      br=(ndi.gaussian_filter(I[...,0]-I[...,2],2)>14)&(cl==2);z[br]=3
    w=ndi.gaussian_filter(ins.astype(float),16)+1e-3;lo=ndi.gaussian_filter(np.where(ins,L,0),16)/w;hp=np.clip(L/np.maximum(lo,8),.45,1.5)
    for q in range(4):
      m=(z==q)&ins
      if m.any():
        fade=np.clip(L/np.median(L[m]),.35,1.7)
        if q==1 and any(k in n for k in('01','05','06')):hp=np.where(m,fade,hp)
        if q==3:hp=np.where(m,np.clip(L/max(np.median(L[m]),45),.6,2.4),hp)
        if q==2:hp=np.where(m,np.clip(L/np.percentile(L[m],80),.3,1.1),hp)
        if q==0 and ('03' in n):hp=np.where(m,1,hp)
        if q==2 and '05' in n:hp=np.where(m,1,hp)
        if q==0 and any(k in n for k in('02','04','06')):hp=np.where(m,1+(hp-1)*.0,hp)
    ao=d+n+'_ao.png';a=np.array(Image.open(ao).convert('L').resize((S,S),Image.LANCZOS))/255. if os.path.exists(ao) else np.ones((S,S))
    if a.max()>0:a=np.clip(a/np.percentile(a[ins],90),.25,1.06)
    det=hp*a;i=ndi.distance_transform_edt(~ins,return_distances=False,return_indices=True);det=det[tuple(i)]
    O=np.stack([det*127,np.isin(z,(1,3))*255.,np.isin(z,(2,3))*255.],-1);save(O,'c-'+n[5:],(S,S),86)
    nm=d+n+'_normal.png'
    if os.path.exists(nm):Image.open(nm).convert('RGB').resize((S,S),Image.LANCZOS).save(OUT+'n-'+n[5:]+'.webp',quality=84,method=6)
  for n in('shoes02','shoes03','shoes04','shoes05'):Image.open(A+f'clothes/{n}/{n}_diffuse.png').convert('RGB').resize((384,384),Image.LANCZOS).save(OUT+n+'.webp',quality=80,method=6)
  for n in('short01','short02','short04','afro01','ponytail01','long01'):
    d=A+'hair/'+n+'/';I=img(d+[f for f in os.listdir(d) if 'diffuse' in f][0]);a=I[...,3];L=I[...,:3]@np.array([.3,.59,.11]);m=a>60;i=ndi.distance_transform_edt(~m,return_distances=False,return_indices=True);L=L[tuple(i)]
    lo=ndi.gaussian_filter(L,90);L=np.clip(L/np.maximum(lo,6),.25,2.2)*105;save(np.stack([L,L,L,a],-1),'h-'+n,(1024,1024),76,'RGBA')
  for k in(1,2,3,4,5,8,9,12):
    I=img(A+f'eyebrows/eyebrow{k:03d}/eyebrow{k:03d}.png');save(np.dstack([I[...,:3]*0+110,I[...,3]]),f'brow{k}',(256,256),80,'RGBA')
  I=img(A+'eyelashes/eyelashes01/'+[f for f in os.listdir(A+'eyelashes/eyelashes01') if f.endswith('.png')][0]);save(np.dstack([I[...,:3]*0+10,I[...,3]]),'lash',(512,512),80,'RGBA')
  Image.open(A+'teeth/teeth_base/teeth.png').convert('RGB').resize((256,256),Image.LANCZOS).save(OUT+'teeth.webp',quality=80)
  for k in('brown','brownlight','blue','green','grey'):Image.open(A+f'eyes/materials/{k}_eye.png').convert('RGB').resize((512,512),Image.LANCZOS).save(OUT+f'eye-{k}.webp',quality=86)
eyes()
for k,s in SPEC.items():person(k,s);print(k,round(meta['ch'][k]['H'],2),end=' ',flush=True)
lows()
if 'textures' in sys.argv:textures()
import zlib
z=zlib.compress(bytes(blob),9);open(OUT+'people.bin','wb').write(z);json.dump(meta,open(OUT+'people.json','w'),separators=(',',':'));print('\nraw',len(blob),'zip',len(z),'json',os.path.getsize(OUT+'people.json'),'tex',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT) if f.endswith('.webp')))
