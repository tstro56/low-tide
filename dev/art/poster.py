# Title art: python3 poster.py logo title. sub and helmet are finished but unused pictures, free for other screens (saved in raw/).
# 1170x2532 = a 390x844 phone at 3x
import cv2,numpy as np,cards as C
from cards import *
from paths import RAW,IMG,ART
from PIL import Image,ImageDraw,ImageFont
C.COL.update({16:'#e08a6a',19:'#efb964',21:'#c98f30',23:'#f3ebd6',24:'#c08ab8'})
W,H=1170,2532; O=RAW; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def over(im,c,a): a=a[...,None]; return im*(1-a)+c*a
def glow(m,col='#ffd873',warm='#f0a63c'):
    # a lit window: flat light, engraved darker toward the rim
    k,lab,st,ce=cv2.connectedComponentsWithStats(m.astype(np.uint8)); y,x=np.mgrid[0:m.shape[0],0:m.shape[1]].astype(np.float32); L=np.zeros(m.shape,np.float32)
    for i in range(1,k):
        if st[i,4]<3000: continue
        R=np.sqrt(st[i,4]/np.pi); d=np.hypot(x-ce[i,0],y-ce[i,1])/R; a=np.arctan2(y-ce[i,1],x-ce[i,0])*(60 if R>120 else 34)/(2*np.pi)
        L=np.where(lab==i,line(np.mod(a,1),np.clip((d-(.80 if R>120 else .88))*(4.2 if R>120 else 6.5),0,.8),.25),L); print('window',ce[i].round(),R.round())
    return H1(col)*(1-L[...,None])+H1(warm)*.55*L[...,None]
def layer(s,extra={},gain=1.02,lit=False,glass=False):
    g=G(s); g['eye']=True; L,col,rim,T=etch(g,extra,gain); im=INK*(1-L[...,None])+col*L[...,None]; m9=g['mat']==9
    if lit: big=cv2.morphologyEx(m9.astype(np.uint8),cv2.MORPH_CLOSE,EL(31)); im=np.where((big>0)[...,None],glow(big),im)
    if glass: im=np.where(m9[...,None],INK,im)
    im=over(im,BONE,rim*.9); a=np.clip(cv2.GaussianBlur(cv2.dilate(g['c'].astype(np.uint8),EL(19)).astype(np.float32),(0,0),1.5),0,1); im=np.where((g['c']|(rim>.05))[...,None],im,INK)
    return im.astype(np.float32),a,m9
def put(bg,im,a,x0,y0,w,fade=0):
    h=round(w*im.shape[0]/im.shape[1]); I=cv2.INTER_AREA if w<im.shape[1] else cv2.INTER_CUBIC; im=cv2.resize(im,(w,h),interpolation=I); a=cv2.resize(a,(w,h),interpolation=I)
    if fade: a=a*np.clip(np.arange(h)/fade,0,1)[:,None]
    y1,y2,x1,x2=max(y0,0),min(y0+h,H),max(x0,0),min(x0+w,W); s=(slice(y1-y0,y2-y0),slice(x1-x0,x2-x0)); bg[y1:y2,x1:x2]=over(bg[y1:y2,x1:x2],im[s],a[s])
def waves(pitch=30,seed=4,amp=40): wob=noise(H,W,420,seed); return (yy+amp*wob+9*np.sin(xx/150+wob*5))/pitch
def base(): return np.broadcast_to(INK,(H,W,3)).astype(np.float32).copy()
def tint(im,B,c): return over(im,H1(c),B)
def save(im,n): Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).save(O+n+'.webp',quality=90,method=6)
def sub():
    im=base(); w=np.clip(.46-.30*np.abs(yy-900)/1100,.0,1)*np.clip(yy/500,.25,1)
    # light from the surface falls in broad shafts
    sh=np.zeros_like(xx)
    for c,s,q in((330,.18,120),(700,-.05,190),(1010,-.30,110)): sh=np.maximum(sh,np.clip(1-np.abs(xx-c-s*(yy-200))/(q*(.7+yy/1800)),0,1)**.5)
    im=tint(im,line(np.mod(waves(),1),w*(.30+.85*sh),.2),'#3f8f88'); L,a,_=layer(291,{1:'#e58a4e',13:'#c07a45'},lit=True); put(im,L,a,0,950,W); save(im,'n1')
def helmet():
    im=base(); cx,cy=585,1610; d=np.hypot(xx-cx,yy-cy); n=30; f=np.mod(np.arctan2(yy-cy,xx-cx)/(2*np.pi)+.5/n,1)*n; r=np.random.default_rng(8).random(n); J=r[np.floor(f).astype(int)%n]
    im=tint(im,line(np.mod(f,1),np.clip(.56-np.maximum(0,d-(900+500*J))/900,0,.56)*(d>420),.05),'#1d4a4c')
    L,a,m9=layer(292,{1:'#e58a4e'},glass=True); h,w=m9.shape; y,x=np.mgrid[0:h,0:w].astype(np.float32); q=np.hypot(x-600,y-732); an=np.arctan2(y-732,x-600)
    # light sliding over the glass
    ref=line(np.mod((x*.8+y*.6)/15,1),np.where((q>262)&(q<322)&(an>-2.9)&(an<-1.75),np.clip(np.minimum(an+2.9,-1.75-an)*2.2,0,.62),0),.2); L=over(L,H1('#8fd6cc'),ref*m9)
    put(im,L,a,-90,880,1350,95); save(im,'n4')
def dusk():
    im=base(); cx,cy,R=585,1190,540; d=np.hypot(xx-cx,yy-cy); ed=np.clip(R-d,0,1); w=np.clip(1.02-.62*np.clip((yy-(cy-R))/(2*R),0,1)**1.3,0,1)
    im=tint(im,ed*line(np.mod(waves(27,6,26),1),w,.2),'#e9a24a')
    im=tint(im,(1-ed)*(d>R+24)*line(np.mod(waves(27,6,26),1),np.clip(.30-(d-R)/1500,0,.3),.2),'#2f6f70')
    L,a,_=layer(290,{7:'#a98a68',13:'#c9a878',3:'#efe6cd',15:'#6f9a96',18:'#e2573a',4:'#7fb58c'},.98); put(im,L,a,-130,960,1430)
    # the sea floor swallows her keel
    fl=np.clip((yy-(2010+26*noise(H,W,300,9)-13+22*np.sin(xx/170)))/3,0,1); im=over(im,INK,fl); im=tint(im,fl*line(np.mod((yy+60*noise(H,W,260,11))/19,1),np.clip(.42-(yy-2010)/330,0,.4),.2),'#8f7a5c'); save(im,'n2')
def titlebg():
    # the wreck alone in wide water, 2700x2100, fading to plain ink on every side so it can sit anywhere
    global W,H,xx,yy
    W,H=2700,2100; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); im=base(); ox,oy=765,-250; cx,cy,R=585+ox,1190+oy,540; d=np.hypot(xx-cx,yy-cy); ed=np.clip(R-d,0,1); wv=waves(27,6,26)
    im=tint(im,ed*line(np.mod(wv,1),np.clip(1.02-.62*np.clip((yy-(cy-R))/(2*R),0,1)**1.3,0,1),.2),'#e9a24a')
    f=np.clip(.30-(d-R)/2300,0,.3)*np.clip((W/2-np.abs(xx-W/2))/380,0,1)*np.clip(yy/520,0,1)
    im=tint(im,(1-ed)*(d>R+24)*line(np.mod(wv,1),f,.2),'#2f6f70')
    L,a,_=layer(290,{7:'#a98a68',13:'#c9a878',3:'#efe6cd',15:'#6f9a96',18:'#e2573a',4:'#7fb58c'},.98); put(im,L,a,-130+ox,960+oy,1430)
    y0=2010+oy; fl=np.clip((yy-(y0+26*noise(H,W,300,9)-13+22*np.sin(xx/170)))/3,0,1); im=over(im,INK,fl)
    im=tint(im,fl*line(np.mod((yy+60*noise(H,W,260,11))/19,1),np.clip(.42-(yy-y0)/250,0,.4)*np.clip((W/2-np.abs(xx-W/2))/420,0,1),.2),'#8f7a5c')
    Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8)).resize((2025,1575),Image.LANCZOS).save(IMG+'title.webp',quality=84,method=6)
    g=Image.open(O+'nlogo.webp'); g=g.crop(g.getchannel('A').point(lambda v:255*(v>40)).getbbox()); print('logo',g.size); g.save(IMG+'logo.webp',quality=90,method=6)
F=lambda n:f'{ART}/{n}.ttf'
def logo1(rows,w,h,wl,out,font='new-rocker',bold=9,seed=3):
    a=Image.new('L',(w,h),0); D=ImageDraw.Draw(a)
    for t,y,x0,x1 in rows: # each row is stretched to the same measure
        sz=400; f=ImageFont.truetype(F(font),sz); b=f.getbbox(t,anchor='ls'); sz=int(sz*(x1-x0)/(b[2]-b[0])); f=ImageFont.truetype(F(font),sz); b=f.getbbox(t,anchor='ls'); D.text((x0-b[0],y),t,font=f,fill=255,anchor='ls'); print(t,sz,b)
    a=np.asarray(a,np.float32)/255; a=np.clip(cv2.GaussianBlur(cv2.dilate(a,EL(bold)),(0,0),1.2)*2.6-.8,0,1); y,x=np.mgrid[0:h,0:w].astype(np.float32)
    wave=wl+9*np.sin(x/74+.6)+4*np.sin(x/31); un=y>wave; dp=np.clip((y-wave)/(h-wl),0,1)
    s=np.where(un,(6+10*dp)*np.sin((y-wave)/17+x/200),0).astype(np.float32); A=cv2.remap(a,x+s,y,cv2.INTER_LINEAR)
    # a deep cut side, hatched
    ex=np.zeros_like(A); N=30
    for i in range(1,N): ex=np.maximum(ex,np.roll(np.roll(A,i,0),int(i*.42),1))
    out_=cv2.GaussianBlur(cv2.dilate(np.maximum(ex,A),EL(25)),(0,0),1.5); gap=cv2.dilate(A,EL(9))
    hat=line(np.mod((y+x*.12)/8.2,1),.52,.25)*ex*(1-gap); hc=np.where(un[...,None],H1('#2f7f7a'),H1('#d9663f'))
    col=over(np.broadcast_to(INK,(h,w,3)).astype(np.float32),hc,np.clip(hat,0,1))
    # the face: bare board above the water, engraved ripples below it
    grain=line(np.mod((x*.25+y)/9,1),np.clip((noise(h,w,46,seed)-.60)*1.5,0,.35),.2)
    top=over(np.broadcast_to(BONE,(h,w,3)).astype(np.float32),H1('#c9a56a'),grain); rip=line(np.mod((y-wave+5*np.sin(x/60))/13.5,1),np.clip(.90-.42*dp,0,1),.2); low=over(np.broadcast_to(INK,(h,w,3)).astype(np.float32),H1('#7fd0c4'),rip)
    foam=(np.abs(y-wave)<5).astype(np.float32); face=np.where(un[...,None],low,top); face=over(face,H1('#ffffff'),foam*.95); face=np.where((np.abs(y-wave+11)<3.2)[...,None],INK,face)
    # inner line, the way the card frames have one
    er=cv2.erode(A,EL(13)); er2=cv2.erode(A,EL(19)); il=np.clip(er-er2,0,1)*(~un)*.55; face=over(face,INK,il)
    col=over(col,face,A); al=np.clip(np.maximum(out_,A),0,1)
    return col,al
def logo(rows,w,h,wl,out):
    # lowest word first, so the hook of the L hangs over the T with its own outline
    c,a=None,None
    for r in rows[::-1]:
        C2,A2=logo1([r],w,h,wl,out)
        if c is None: c,a=C2,A2
        else: c=over(c,C2,A2); a=np.maximum(a,A2)
    Image.fromarray((np.dstack([c,a]).clip(0,1)*255).astype(np.uint8)).save(O+out,quality=92,method=6)
if __name__=='__main__':
    import sys
    for k in sys.argv[1:]: {'title':titlebg,'sub':sub,'helmet':helmet,'dusk':dusk,'logo':lambda:logo([('LOW',392,70,900),('TIDE',806,150,1010)],1080,900,690,'nlogo.webp')}[k]()
