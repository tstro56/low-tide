# Makes the app icons and the picture shown when the link is sent: python3 icon.py
import numpy as np
from PIL import Image
import poster as P
from paths import RAW, IMG, ROOT
im,a,m9=P.layer(292,{1:'#e58a4e'},glass=True); s=1200; bg=np.broadcast_to(P.H1('#e9a24a'),(s,s,3)).astype(np.float32).copy(); y,x=np.mgrid[0:s,0:s].astype(np.float32)
bg=P.over(bg,P.INK,P.line(np.mod(y/46+.25*np.sin(x/190),1),np.clip(.12+.40*y/s,0,.6),.1))
q=im[132:1332],a[132:1332]; bg=P.over(bg,q[0],q[1])
for ex,sg in((452,1),(748,-1)):
    t=np.radians(14*sg); dx,dy=x-ex,y-592; u=dx*np.cos(t)+dy*np.sin(t); v=-dx*np.sin(t)+dy*np.cos(t); e=np.clip((1-np.hypot(u/128,v/86))*30,0,1); bg=P.over(bg,P.H1('#ffcb55'),e); bg=P.over(bg,P.INK,np.clip((1-np.hypot(u/24,v/74))*20,0,1))
Image.fromarray((np.clip(bg,0,1)*255).astype(np.uint8)).save(RAW+'icon.png')
ic=Image.open(RAW+'icon.png')
for n,z in(('icon-192',192),('icon-512',512),('apple-touch-icon',180)): ic.resize((z,z),Image.LANCZOS).save(ROOT+n+'.png',optimize=True)
m=Image.new('RGB',(512,512),'#e9a24a'); q=ic.resize((420,420),Image.LANCZOS); m.paste(ic.resize((512,512)),(0,0)); m.paste(ic.resize((512,512),Image.LANCZOS),(0,0)); m.save(ROOT+'icon-mask.png',optimize=True)
# the picture shown when the link is sent
w=Image.open(IMG+'title.webp').convert('RGB'); w=w.resize((1035,805),Image.LANCZOS); c=Image.new('RGB',(1200,630),(8,19,23)); c.paste(w,(1200-1035+145,-75)); g=Image.open(IMG+'logo.webp'); g=g.resize((505,round(505*g.height/g.width)),Image.LANCZOS); c.paste(g,(42,(630-g.height)//2),g); c.save(ROOT+'share.jpg',quality=88)
