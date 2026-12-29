import json,numpy as np,os
R='/tmp/full-count/';P=R+'dl-mh/package/';D=P+'public/data/';A=R+'dl-sys/'
_b=json.load(open(D+'models/human_full_size.json'))
_V=np.array(_b['vertices'],np.float64).reshape(-1,3)
F=np.array(_b['faces']).reshape(-1,10);UV=np.array(_b['uvs'][0]).reshape(-1,2)
BF=F[F[:,5]==0][:,1:5];BT=F[F[:,5]==0][:,6:10]
BONES=[x['name'] for x in _b['bones']]
SI=np.array(_b['skinIndices']).reshape(-1,4);SW=np.array(_b['skinWeights']).reshape(-1,4)
TN=sorted(json.load(open(P+'src/json/targets/target-list.json'))['targets']);TI={t[13:-7]:i for i,t in enumerate(TN)}
TB=np.memmap(D+'targets/targets.bin',np.int16,'r',shape=(len(TN),_V.size))
RIG=json.load(open(P+'src/json/rigs/default.json'))['joints']
def target(n): return np.array(TB[TI[n]],np.float64).reshape(-1,3)*1e-3
# the exported json is the neutral human with macro targets applied or not; see base()
G=['hips','spine','chest','neck','head','clL','uaL','faL','haL','clR','uaR','faR','haR','thL','shL','ftL','toL','thR','shR','ftR','toR']+[f+s for s in 'LR' for f in('t1','t2','i1','i2','m1','m2')]
GI={n:i for i,n in enumerate(G)}
PAR=dict(spine='hips',chest='spine',neck='chest',head='neck')
for s in 'LR':PAR.update({'cl'+s:'chest','ua'+s:'cl'+s,'fa'+s:'ua'+s,'ha'+s:'fa'+s,'th'+s:'hips','sh'+s:'th'+s,'ft'+s:'sh'+s,'to'+s:'ft'+s,'t1'+s:'ha'+s,'t2'+s:'t1'+s,'i1'+s:'ha'+s,'i2'+s:'i1'+s,'m1'+s:'ha'+s,'m2'+s:'m1'+s})
def gb(n):
  n=n.replace('____head','').replace('____tail','');s=n[-1] if n.endswith(('.L','.R')) else '';b=n[:-2] if s else n
  if b in('root','spine05','pelvis'):return 'hips'
  if b in('spine04','spine03'):return 'spine'
  if b in('spine02','spine01','breast'):return 'chest'
  if b.startswith('neck'):return 'neck'
  if b in('clavicle','shoulder01'):return 'cl'+s
  if b.startswith('upperarm'):return 'ua'+s
  if b.startswith('lowerarm'):return 'fa'+s
  if b=='wrist' or b.startswith('metacarpal'):return 'ha'+s
  if b.startswith('finger'):
    f,k=int(b[6]),int(b[8]);c='t' if f==1 else 'i' if f==2 else 'm'
    if f==1:return ('ha' if k==1 else 't1' if k==2 else 't2')+s if False else ('t1' if k<=2 else 't2')+s
    return c+('1' if k==1 else '2')+s
  if b.startswith('upperleg'):return 'th'+s
  if b.startswith('lowerleg'):return 'sh'+s
  if b=='foot':return 'ft'+s
  if b.startswith('toe'):return 'to'+s
  return 'head'
GM=np.array([GI[gb(n)] for n in BONES])
W=np.zeros((len(_V),len(G)))
for k in range(4):np.add.at(W,(np.arange(len(_V)),GM[SI[:,k]]),SW[:,k])
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
JH=dict(hips='root',spine='spine04',chest='spine02',neck='neck01',head='head')
for s in 'LR':JH.update({k+s:v+'.'+s for k,v in dict(cl='clavicle',ua='upperarm01',fa='lowerarm01',ha='wrist',th='upperleg01',sh='lowerleg01',ft='foot',to='toe2-1',t1='finger1-2',t2='finger1-3',i1='finger2-1',i2='finger2-2',m1='finger3-1',m2='finger3-2').items()})
def joints(V):
  g=lambda n:V[RIG[n]].mean(0)
  J={k:g(v+'____head') for k,v in JH.items()}
  E={'head':g('head____tail')}
  for s in 'LR':E.update({'ha'+s:g(f'finger3-1.{s}____head'),'t2'+s:g(f'finger1-3.{s}____tail'),'i2'+s:g(f'finger2-3.{s}____tail'),'m2'+s:g(f'finger3-3.{s}____tail'),'ft'+s:g(f'toe2-1.{s}____head'),'to'+s:g(f'toe2-1.{s}____tail'),'eye'+s:g(f'eye.{s}____head')})
  return J,E
class Proxy:
  def __init__(s,path):
    d=A+path+'/';s.dir=d;s.name=path.split('/')[-1];fn=[f for f in os.listdir(d) if f.endswith('.mhclo')][0]
    s.ref=[];s.w=[];s.off=[];s.sc={};s.dele=set();mode=None;obj=None
    for l in open(d+fn,errors='replace'):
      t=l.split()
      if not t or t[0][0]=='#':continue
      if t[0] in('x_scale','y_scale','z_scale'):s.sc[t[0][0]]=(int(t[1]),int(t[2]),float(t[3]));continue
      if t[0]=='obj_file':obj=t[1];continue
      if t[0]=='verts':mode='v';continue
      if t[0]=='delete_verts':mode='d';continue
      if t[0][0].isalpha():continue
      if mode=='v':
        if len(t)==1:s.ref.append([int(t[0])]*3);s.w.append([1,0,0]);s.off.append([0,0,0])
        else:s.ref.append([int(x) for x in t[:3]]);s.w.append([float(x) for x in t[3:6]]);s.off.append([float(x) for x in t[6:9]] if len(t)>8 else [0,0,0])
      elif mode=='d':
        i=0
        while i<len(t):
          if i+2<len(t) and t[i+1]=='-':s.dele.update(range(int(t[i]),int(t[i+2])+1));i+=3
          else:s.dele.add(int(t[i]));i+=1
    s.ref=np.array(s.ref);s.w=np.array(s.w);s.off=np.array(s.off)
    vt=[];q=[]
    for l in open(d+obj,errors='replace'):
      t=l.split()
      if not t:continue
      if t[0]=='vt':vt.append([float(t[1]),float(t[2])])
      elif t[0]=='f':
        c=[tuple(int(x) if x else 0 for x in a.split('/')[:2]) for a in t[1:]]
        for k in range(1,len(c)-1):q.append([c[0],c[k],c[k+1]])
    q=np.array(q);s.T=q[:,:,0]-1;s.TT=q[:,:,1]-1;s.uv=np.array(vt)
    s.W=(W[s.ref]*s.w[:,:,None]).sum(1);s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-9)
  def scale(s,V):
    r=np.ones(3)
    for i,k in enumerate('xyz'):
      if k in s.sc:a,b,d=s.sc[k];r[i]=abs(V[a,i]-V[b,i])/d
    return r
  def fit(s,V):return (V[s.ref]*s.w[:,:,None]).sum(1)+s.off*s.scale(V)
  def delta(s,dV):return (dV[s.ref]*s.w[:,:,None]).sum(1)
def mix(keys,v): # piecewise weights along ordered keys, v in 0..1 over n-1 spans
  n=len(keys)-1;x=min(max(v,0),1)*n;i=min(int(x),n-1);f=x-i;return [(keys[i],1-f),(keys[i+1],f)]
def human(gender=1,age=30,muscle=.5,weight=.5,height=.5,race=(1,0,0),details={},cup=.5):
  V=_V.copy()
  ages=mix(['baby','child','young','old'],0 if age<=1 else (age-1)/11/3 if age<12 else (1+(age-12)/13)/3 if age<25 else (2+(age-25)/50)/3)
  gs=[('male',gender),('female',1-gender)];ms=mix(['minmuscle','averagemuscle','maxmuscle'],muscle);ws=mix(['minweight','averageweight','maxweight'],weight);hs=mix(['minheight',None,'maxheight'],height)
  def add(n,w):
    if w>1e-4 and n in TI:V[:]+=target(n)*w
    elif w>1e-4 and n not in TI:pass
  for g,wg in gs:
    for a,wa in ages:
      for r,wr in zip(('caucasian','african','asian'),race):add(f'macrodetails/{r}-{g}-{a}',wg*wa*wr)
      for m,wm in ms:
        for q,wq in ws:
          w=wg*wa*wm*wq;add(f'macrodetails/universal-{g}-{a}-{m}-{q}',w)
          for h,wh in hs:
            if h:add(f'macrodetails/height/{g}-{a}-{m}-{q}-{h}',w*wh)
          if g=='female':
            for c,wc in mix(['mincup','averagecup','maxcup'],cup):add(f'breast/female-{a}-{m}-{q}-{c}-averagefirmness',w*wc)
  for k,w in details.items():
    for n in ([k.replace('*','l'),k.replace('*','r')] if '*' in k else [k]):
      assert n in TI,n
      add(n,w)
  return V
def islands(TT,n):
  p=np.arange(n)
  def f(a):
    while p[a]!=a:p[a]=p[p[a]];a=p[a]
    return a
  for t in TT:
    a=f(t[0])
    for b in t[1:]:
      b=f(b)
      if a!=b:p[b]=a
  return np.array([f(t[0]) for t in TT])
