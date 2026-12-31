# The scratchboard look: etch() turns a rendered scene into engraved lines; shell/finish cut the card frame.
import numpy as np, cv2
from paths import RAW, need
H1=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],np.float32)/255
def ld(s,m): return cv2.cvtColor(cv2.imread(f'{RAW}g{s}_{m}.png',-1),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
def G(s):
    need(s)
    a=[ld(s,m) for m in range(4)]; c=a[0][...,3]>.5
    return dict(n=a[0][...,:3]*2-1,c=c,dif=a[1][...,0],ao=np.where(c,a[1][...,1],1),mat=np.round(a[1][...,2]*(20 if s<10 else 25)),spec=a[2][...,0],rim=a[2][...,1],dep=a[2][...,2],p1=a[3][...,0],p2=a[3][...,1])
def line(ph,w,s=.12): return np.clip((w-np.abs(ph-.5)*2)/s+.5,0,1)*(w>.03)
EL=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
INK=H1('#081317'); BONE=H1('#ece4ce')
COL={1:'#e8a25a',2:'#f5c266',3:'#ebe3cf',4:'#8fd6cc',5:'#b9c6c4',6:'#bccac9',7:'#d29a6c',8:'#a9c9bd',9:'#b5382a',10:'#efe6cd',11:'#f5c550',13:'#d8a374',14:'#9cbfb2',15:'#a9c0b8',17:'#f3ebd6',18:'#ee7a5c',22:'#f3ebd6'}
def etch(g,extra={},gain=1.02):
    m=g['mat']; T=.14+.82*g['dif']*(.45+.55*g['ao'])+.12*g['ao']+.5*g['spec']*np.isin(m,[1,2,4,5,6,11,22])+.16*g['rim']*np.clip(g['n'][...,1]+.4,0,1)
    T=np.where(m==9,T*(0 if g.get('eye') else .55),T); T=np.where(np.isin(m,[11,17]),np.maximum(T,.93),T)*gain-.04
    L=np.maximum(line(g['p1'],np.clip((T-.08)*1.10,0,.94)),line(g['p2'],np.clip((T-.50)*1.35,0,.85)))
    n=cv2.GaussianBlur(g['n'],(0,0),1.0); gx=np.abs(np.roll(n,-1,1)-np.roll(n,1,1)).sum(-1)+np.abs(np.roll(n,-1,0)-np.roll(n,1,0)).sum(-1)
    ct=((m!=np.roll(m,1,1))|(m!=np.roll(m,1,0))|(np.abs(g['dep']-np.roll(g['dep'],1,0))>.03)|(np.abs(g['dep']-np.roll(g['dep'],1,1))>.03)).astype(np.float32); ct=cv2.dilate(ct,EL(2))
    ek=np.clip((gx-.5)/.5,0,1)
    dark=np.maximum(ct*.95,ek*.6)*(T>.42); L=L*(1-dark); L=np.maximum(L,np.maximum(ct,ek*.5)*(T<=.42)*.85)
    col=np.broadcast_to(BONE,(*m.shape,3)).copy()
    for k,v in {**COL,**extra}.items(): col[m==k]=H1(v)
    s=g['c'].astype(np.uint8); rim=(cv2.dilate(s,EL(5))-cv2.erode(s,EL(3))).astype(np.float32)
    return L*g['c'],col,rim,T
def noise(h,w,sc,seed): r=np.random.default_rng(seed); g=r.random((int(h/sc)+3,int(w/sc)+3)).astype(np.float32); return cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)
TYPE=dict(Attack=('#e2694a','#c9502f'),Skill=('#5fa8a0','#3f8f88'),Power=('#e0ac4e','#c98f30'),Quest=('#b98ab0','#8f5f88'))
def art(s,typ,fx,cx,cy):
    g=G(s); g['eye']=s in(8,9); h,w=g['c'].shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); L,col,rim,T=etch(g)
    wob=noise(h,w,230,s); d=np.hypot(xx-cx,yy-cy); a=np.arctan2(yy-cy,xx-cx); rn=np.random.default_rng(s)
    wave=line(np.mod((yy+34*wob+6*np.sin(xx/80+wob*4))/15,1),np.clip(.62-.50*yy/h,.05,1),.2)
    k=64 if fx!='rays' else 40; ln=rn.random(k)*.55+.35; ph=np.mod(a/(2*np.pi)*k,1); q=(np.floor(np.mod(a/(2*np.pi),1)*k)%k).astype(int); ph=np.mod(np.mod(a/(2*np.pi),1)*k,1); J=ln[q]
    if fx=='burst': B=line(ph,np.clip(1.0-np.abs(d/420-J)*1.5,0,.8)*(d>150),.25)
    elif fx=='implode': B=line(ph,np.clip((d-250-120*J)/520,0,.85),.22)
    elif fx=='rays': B=np.maximum(wave*.5*(d>330),line(ph,np.clip(.75-d/620,0,.7)*(yy<cy+40),.2))
    elif fx=='rings': B=line(np.mod((d+18*wob)/30,1),np.clip(.80-np.abs(np.mod(d/210,1)-.5)*1.3-d/1500,0,.8),.2)
    elif fx=='speed': u=(xx*.66+yy*.75); v=(xx*.75-yy*.66); z=noise(h,w,14,3); lane=np.floor(u/22).astype(int); jj=np.random.default_rng(5).random(400)[lane%400]; B=line(np.mod(u/22,1),np.clip(np.where(np.mod(v/700+jj*3,1)<.55,.55,0)*(.4+jj),0,.7),.2)
    else: B=wave
    s8=g['c'].astype(np.uint8); halo=cv2.dilate(s8,EL(25)).astype(bool)&~g['c']; B=B*(~g['c'])*np.where(halo,0,1)
    bc=H1(TYPE[typ][0]); out=np.broadcast_to(INK,(h,w,3)).copy(); out=out*(1-(B*.85)[...,None])+bc*(B*.85)[...,None]; out=out*(1-L[...,None])+col*L[...,None]
    out=out*(1-(rim*.9)[...,None])+BONE*(rim*.9)[...,None]
    return out
FR=G(10); BK=G(11)
def shell():
    h,w=1260,900; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); X=(xx-w/2)/450; Y=(h/2-yy)/450
    q=np.stack([np.abs(X)-.795,np.abs(Y)-1.195],-1); e=np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-.10
    return h,w,X,Y,e
def finish(im,g,e,extra):
    h,w=e.shape; stock=BONE*(1+.07*(noise(h,w,3,1)-.5)+.06*(noise(h,w,60,2)-.5))[...,None]; im=np.where((e>0)[...,None],stock,im)
    im=np.where(((np.abs(e-.052)<.0045))[...,None],INK,im)
    s=g['c'].astype(np.uint8); sh=cv2.GaussianBlur(cv2.dilate(s,EL(15)).astype(np.float32),(0,0),2); im=im*(1-sh[...,None])+INK*sh[...,None]
    L,col,rim,T=etch(g,extra); m=g['mat']; L=np.where(np.isin(m,[20]),np.maximum(L,.97),L); L=np.where((m==17),np.maximum(L,.98),L)
    im=im*(1-L[...,None])+col*L[...,None]; return im
