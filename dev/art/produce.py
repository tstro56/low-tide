# Makes the game's pictures in img/ from scenes: python3 produce.py <function> ... (cards buildcards capcards saltcards sprites foes2 foes3 witch skins sleeves frames scenes homes under newicons morecards foes4 lookout rooms pockle foes5 seed)
# One card only: python3 produce.py card:d_kick
import sys, numpy as np, cv2
from paths import IMG as OUT
import cards as C
from cards import H1, G, line, EL, INK, BONE, noise, etch, TYPE
C.COL.update({16:'#e08a6a',19:'#efb964',21:'#c98f30',23:'#f3ebd6',24:'#c08ab8'})
TYPE['Status']=('#97a29b','#76817a')
def web(n,im,w=None,q=82):  # im float RGB or RGBA
    a=(np.clip(im,0,1)*255).astype(np.uint8); a=cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA if a.shape[2]==4 else cv2.COLOR_RGB2BGR)
    if w: a=cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA)
    cv2.imwrite(OUT+n+'.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])
def sprite(L,col,rim,mask,name,big=640):
    im=INK*(1-L[...,None])+col*L[...,None]; im=im*(1-(rim*.9)[...,None])+BONE*(rim*.9)[...,None]
    a=np.clip(cv2.GaussianBlur(cv2.dilate(mask.astype(np.uint8),EL(15)).astype(np.float32),(0,0),2.5)*1.1,0,1)
    y,x=np.where(a>.02); p=(slice(y.min(),y.max()+1),slice(x.min(),x.max()+1)); im=np.dstack([im[p],a[p]]); h,w=a[p].shape; s=min(1,big/max(h,w)); web(name,im.astype(np.float32),round(w*s))
FOES=dict(crab=50,gull=51,jelly=52,slug=53,urchin=54,warden=55,moray=56,mender=57,thirst=59,captain=70)
def sprites():
    for k,s in {'h_diver':58,**{'f_'+k:v for k,v in FOES.items()}}.items():
        g=G(s); g['eye']=s!=58; L,col,rim,T=etch(g,{8:'#a9c9a0'} if k=='f_moray' else {4:'#7fd0c4'}); sprite(L,col,rim,g['c'],k)
    g=G(1); g['mat']=np.round(C.ld(1,1)[...,2]*20); g['eye']=True; m=g['mat']; h,w=m.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); k,lab,st,ce=cv2.connectedComponentsWithStats((m==11).astype(np.uint8))
    for i in range(1,k):
        if st[i,4]>150: q=np.sqrt(st[i,4]/np.pi); m[(np.hypot(xx-ce[i,0]+q*.3,yy-ce[i,1])<q*.45)&(m==11)]=9
    L,col,rim,T=etch(g,{12:'#fff0c4',9:'#b5382a'}); L=np.where(m==12,1,L); sprite(L,col,rim,g['c'],'f_angler')
def under():
    g=G(62); g['mat']=np.round(C.ld(62,1)[...,2]*25); m=g['mat']; h,w=m.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    L,col,rim,T=etch({**g,'eye':True},{10:'#cfd8cf',11:'#ffcb55',15:'#8f7fae',24:'#c08ab8',13:'#e8b07a'}); L=np.where(m==11,np.maximum(L,line(np.mod(np.arctan2(yy-h*.53,xx-w*.5)*22,1),.72)),L); L=np.where(m==15,L*np.clip(1.25-np.hypot((xx-w/2)/w,(yy-h*.5)/h)*1.5,.12,1),L)
    im=H1('#0b0912')*(1-L[...,None])+col*L[...,None]; d=np.hypot((xx-w/2)/1.5,yy-h*.53); im=im+(np.exp(-(d/230)**2)*.16*(m!=11)*(m!=9))[...,None]*H1('#ffb84a'); web('under',im.astype(np.float32),1600,78)
def fxbg(fx,typ,h,w,cx,cy,seed,avoid):
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); wob=noise(h,w,230,seed); d=np.hypot(xx-cx,yy-cy); a=np.arctan2(yy-cy,xx-cx); rn=np.random.default_rng(seed)
    wave=line(np.mod((yy+34*wob+6*np.sin(xx/80+wob*4))/17,1),np.clip(.62-.42*yy/h,.05,1),.2)
    k=60 if fx!='rays' else 38; ln=rn.random(k)*.55+.35; f=np.mod(a/(2*np.pi),1)*k; ph=np.mod(f,1); J=ln[np.floor(f).astype(int)%k]
    if fx=='burst': B=line(ph,np.clip(1.05-np.abs(d/420-J)*1.4,0,.8)*(d>130),.25)
    elif fx=='implode': B=line(ph,np.clip((d-230-120*J)/520,0,.85),.22)
    elif fx=='rays': B=np.maximum(wave*.5*(d>340),line(ph,np.clip(.8-d/650,0,.7),.2))
    elif fx=='rings': B=line(np.mod((d+18*wob)/32,1),np.clip(.82-np.abs(np.mod(d/210,1)-.5)*1.2-d/1600,0,.8),.2)
    elif fx=='speed':
        u=xx*.66+yy*.75; v=xx*.75-yy*.66; j=rn.random(400)[np.floor(u/22).astype(int)%400]; B=line(np.mod(u/22,1),np.where(np.mod(v/700+j*3,1)<.55,.55*(.4+j),0),.2)
    elif fx=='fall': j=rn.random(200)[np.floor(xx/20).astype(int)%200]; B=line(np.mod(xx/20,1),np.where(np.mod(yy/640+j*3,1)<.6,.6*(.4+j),0),.2)
    else: B=wave
    B=B*~avoid; c=H1(TYPE[typ][0]); return INK*(1-(B*.85)[...,None])+c*(B*.85)[...,None]
WIN=(slice(45,657),slice(63,837)) # art window inside a 900x760 picture
def cardart(name,s,typ,fx,cx=450,cy=370,pre='c_',size=460):
    g=G(s); g['eye']=s in(8,9,48,33,20,37) or s>=100
    if s in(207,217): g['dif']=np.maximum(g['dif'],.62*np.isin(g['mat'],[8,10,11,17,2])); g['ao']=np.maximum(g['ao'],.8)
    L,col,rim,T=etch(g,{8:'#a9c98f'} if s in(207,217) else {}); h,w=L.shape
    if s==39: rim=rim*0
    im=fxbg(fx,typ,h,w,cx,cy,s,cv2.dilate(g['c'].astype(np.uint8),EL(25)).astype(bool)); im=im*(1-L[...,None])+col*L[...,None]; im=np.where((g['c']&(L<.01))[...,None],INK,im); q=g['c'][...,None]; im=np.where(q,INK*(1-L[...,None])+col*L[...,None],im); im=im*(1-(rim*.9)[...,None])+BONE*(rim*.9)[...,None]
    web(pre+name,im[WIN],size)
A,S,P,Q,X='Attack','Skill','Power','Quest','Status'
CARDS=dict(d_kick=(3,A,'burst',250,600),d_brace=(4,S,'rings',480,300),d_bear=(20,S,'rings'),d_blow=(21,A,'burst',520,250),d_anchor=(22,A,'speed'),d_wrench=(23,A,'speed'),d_rivet=(24,A,'burst',440,300),d_toll=(25,A,'rings',450,420),d_quick=(26,S,'rays'),d_shore=(27,S,'wave'),d_shoulder=(28,A,'speed'),d_steam=(29,S,'fall'),d_charge=(30,A,'fall'),d_lungs=(31,P,'rings'),d_hull=(32,P,'rays'),d_rated=(33,P,'burst'),d_cut=(34,S,'speed'),d_salvage=(6,S,'rays',450,470),d_hammer=(35,A,'burst',560,230),d_grit=(36,P,'burst'),d_air=(37,S,'fall'),d_crush=(38,A,'implode',450,400),d_bulk=(39,S,'wave'),d_breath=(40,S,'wave'),d_fuse=(41,A,'burst',740,210),d_implode=(5,A,'implode'),d_iron=(42,P,'rays'),d_boiler=(8,P,'rings'),d_relief=(43,P,'fall'),d_depth=(44,S,'implode'),d_trophy=(7,A,'speed'),
 silt=(45,X,'wave'),leech=(46,X,'rings'),gold=(47,X,'rays'),omen=(48,X,'burst'),q_bottle=(9,Q,'wave'),q_locket=(49,Q,'rings'))
CAP=dict(k_cut=(100,A,'speed'),k_coat=(101,S,'rings'),k_muster=(102,S,'rays'),k_plank=(103,A,'fall',650,300),k_powder=(104,S,'burst',670,130),k_pipe=(105,S,'rings',650,330),k_biscuit=(106,S,'rays'),k_broad=(107,A,'burst'),k_hook=(108,A,'speed'),k_rail=(109,S,'wave'),k_behind=(110,S,'rings'),k_pistol=(111,A,'speed'),k_grog=(112,S,'rays'),k_fire=(113,S,'burst',640,320),k_drag=(114,A,'fall'),k_feed=(115,S,'implode'),k_burial=(116,S,'fall'),k_medal=(117,P,'rays',450,470),k_wake=(118,P,'wave'),k_alone=(119,A,'burst'),k_gang=(120,P,'rings'),k_grape=(121,A,'burst'),k_watch=(122,P,'rays',450,440),k_calm=(123,S,'wave'),k_shift=(124,S,'rings'),k_all=(125,A,'fall'),k_ship=(126,P,'rays'),k_full=(127,S,'rays'),k_names=(128,S,'rings'),k_gun=(129,A,'burst',400,300),
 d_ballast=(130,S,'fall'),s_letter=(131,S,'wave'),k_parrot=(132,A,'burst',450,250),d_second=(133,S,'rays'),s_net=(134,S,'wave'),k_fog=(135,S,'rays'),d_bends=(136,A,'implode'),s_drink=(137,A,'rays'),k_haul=(138,P,'rings'))
SALT=dict(s_hook=(200,A,'speed'),s_shawl=(201,S,'rings'),s_rub=(202,S,'rays'),s_turn=(203,S,'rings',400,280),s_under=(204,A,'fall'),s_break=(205,S,'wave'),s_gull=(206,A,'speed'),s_pickle=(207,S,'rays'),s_rope=(208,A,'burst'),s_pool=(209,S,'rings'),s_stone=(210,A,'speed'),s_spray=(211,S,'fall'),s_drift=(212,S,'wave'),s_moon=(213,P,'rays',490,310),s_rip=(214,P,'wave'),s_slack=(215,S,'wave'),s_wound=(216,A,'burst'),s_keep=(217,S,'rings'),s_kelp=(218,S,'fall'),s_ward=(219,P,'rays',450,310),s_glass=(220,S,'rings'),s_spring=(221,A,'fall'),s_great=(222,S,'burst'),s_songs=(223,P,'rings'),s_choir=(224,P,'rays'),s_mael=(225,A,'rings'),s_king=(226,S,'rays'))
BUILD=dict(d_wind=(230,S,'rings'),d_torp=(231,A,'speed'),d_hold=(232,S,'burst'),d_puff=(233,S,'wave'),d_hiss=(234,A,'burst'),d_kettle=(235,P,'rays'),d_weight=(236,A,'implode'),d_stone=(237,P,'rings'),d_sit=(238,S,'fall'),f_big=(239,A,'burst'),f_safety=(240,S,'rays'),f_rock=(241,A,'implode'),
 s_lick=(242,A,'speed'),s_cure=(243,P,'rays'),s_bitter=(244,A,'implode'),s_twist=(245,A,'speed'),s_eddy=(246,S,'rings'),s_daugh=(247,P,'rays'),s_surge=(248,A,'fall'),s_haven=(249,S,'rays'),s_storm=(250,P,'rings'),f_barrel=(251,S,'burst'),f_moon=(252,A,'rays'),f_ninth=(253,A,'fall'),
 k_shanty=(254,P,'rings'),k_together=(255,A,'speed'),k_mates=(256,S,'rays'),k_chum=(257,A,'fall'),k_climb=(258,P,'fall'),k_mutiny=(259,A,'burst'),k_duel=(260,A,'speed'),k_dread=(261,P,'rays'),k_ninety=(262,S,'rings'),f_party=(263,S,'rays'),f_long=(264,A,'fall'),f_one=(265,A,'burst'))
def buildcards():
    for k,v in BUILD.items():
        cardart(k,*v)
def saltcards():
    for k,v in SALT.items(): cardart(k,*v)
def witch():
    g=G(180); g['eye']=True; L,col,rim,T=etch(g,{4:'#6fc3a8',8:'#b4cf9a',24:'#a987bd'}); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'h_salt')
def foes2():
    for n,s,c in(('octo',190,{18:'#e08a5a'}),('clam',191,{24:'#a987bd',13:'#cbb18f',18:'#ee7a5c'}),('purser',192,{}),('port',193,{}),('star',194,{4:'#7fd08f'}),('naut',195,{18:'#d9694c'}),('snuff',196,{24:'#7d86a3'})):
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'f_'+n)
def foes3():
    G1='#8fc79a'
    for n,s,c in(('pike',270,{4:'#6fae8e',24:'#4f7f86',8:'#7fb58c'}),('dragon',271,{4:'#8fd6b0',8:'#7fb58c',18:'#ee7a5c'}),('otter',272,{7:'#b98560',13:'#d8b08a',24:'#b98ab0'}),('weed',273,{4:'#7fc3a0',8:'#5f9a78'}),('stalk',274,{4:'#8fd0a0',8:'#6fae7e'}),('forest',275,{4:'#7fc3a0',8:'#5f9a78',7:'#8a6a4c'}),('stayed',276,{4:'#7fc3a0',8:'#6fae7e',7:'#9a7450'}),
      ('shark',277,{24:'#8b93a8',3:'#cfd3cf'}),('hag',278,{24:'#a987bd',18:'#e08a7a',4:'#a9d8c8'}),('pod',279,{24:'#9a8fb5',10:'#e6dcc6',18:'#e2856a'}),('boneworm',280,{18:'#ee6a52',7:'#d8a78a'}),('whaler',281,{11:'#e0b04a',2:'#e8c46a'}),('collect',282,{24:'#7a6490'})):
        g=G(s); g['eye']=n not in('whaler',); L,col,rim,T=etch(g,c); L=np.where((g['mat']==11)&(n!='whaler'),1,L); sprite(L,col,rim,g['c'],'f_'+n)
def skins():
    for n,s,c,fl in(('diver_bowl',181,{4:'#8fd6cc',1:'#ee8a4a'},0),('diver_iron',58,{1:'#93a0a8',2:'#dfe5e6',3:'#66798a',7:'#c9503a',4:'#ffcb55'},0),('diver_reef',58,{1:'#8fd6cc',2:'#ffcb55',3:'#ee7a5c',7:'#f3ebd6',5:'#a987bd'},0),
      ('salt_bride',182,{24:'#efe6cd',4:'#a9c9bd',8:'#b4cf9a',3:'#f7f1df'},0),('salt_storm',180,{24:'#5d83a6',4:'#dbe4e6',8:'#a9bcc4',3:'#7f929c',18:'#ffcb55'},0),('salt_ember',180,{24:'#b9473a',4:'#f0a04e',8:'#e6cfa6',3:'#5a4a55',18:'#ffcb55'},0),
      ('cap_shore',183,{18:'#5fb5a8',11:'#f5d27a',24:'#b98ab0'},1),('cap_navy',70,{18:'#5878ad',5:'#dfe3dc',4:'#8fd6cc'},1),('cap_ghost',70,{18:'#7fcfc4',8:'#d6efe9',24:'#5fa8a0',4:'#c9ece6',7:'#5f9a98',3:'#a9d8d0',2:'#d6efe9',5:'#8fb8b4'},1)):
        g=G(s); g['eye']=s!=58; L,col,rim,T=etch(g,c); L=np.where((g['mat']==11)&(s!=183),1,L); sprite(L,col,rim,g['c'],'h_'+n)
        if fl: q=cv2.imread(OUT+f'h_{n}.webp',-1); cv2.imwrite(OUT+f'h_{n}.webp',q[:,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
SLEEVES=(('crab',50,'#2a1210','#e2694a','#ffcb55','scale'),('helmet',136,'#0d1d2b','#5d83a6','#f0a04e','rivet'),('moon',203,'#1b1430','#a987bd','#ffcb55','star'),('skull',222,'#0f1f1d','#5fa8a0','#efe6cd','plank'),('duck',161,'#12303a','#5fb5d0','#ffcb55','bubble'),('crown',226,'#2b1022','#b9577a','#ffcb55','diamond'),('octo',190,'#241a0c','#c98f30','#ee7a5c','wave'),('charm',219,'#0c0f1c','#7d86a3','#8fd6cc','web'),
  ('dice',302,'#141d10','#8fae6a','#ee7a5c','diamond'))
def sleeves(only=None):
    h,w,Xx,Y,e=C.shell(); d=np.hypot(Xx,Y); xx=Xx*450; yy=Y*450
    for n,s,bg,ln,ring,pat in SLEEVES:
        if only and n!=only: continue
        B0=H1(bg); im=np.broadcast_to(B0,(h,w,3)).copy(); a=np.arctan2(yy,xx)
        if pat=='scale': f=np.mod(np.hypot(np.mod(xx,64)-32,np.mod(yy+32*(np.floor(xx/64)%2),64)-32)/11,1)
        elif pat=='rivet': f=np.where(np.hypot(np.mod(xx,60)-30,np.mod(yy,60)-30)<9,.5,np.mod(yy/60+.5,1)*0+np.where((np.abs(np.mod(xx,60)-0)<3)|(np.abs(np.mod(yy,60)-0)<3),.5,0))
        elif pat=='star': q=np.mod(xx+30*(np.floor(yy/60)%2),60)-30; z=np.mod(yy,60)-30; f=np.where((np.abs(q)*np.abs(z)<16)&(np.hypot(q,z)<17),.5,0)
        elif pat=='plank': f=np.where((np.abs(np.mod(yy,58))<4)|((np.abs(np.mod(xx+90*(np.floor(yy/58)%3),260))<4)),.5,np.mod((yy+5*np.sin(xx/60+np.floor(yy/58)))/14.5,1)*.32)
        elif pat=='bubble': q=np.mod(xx+40*(np.floor(yy/70)%2),80)-40; z=np.mod(yy,70)-35; R=np.hypot(q,z); f=np.where((np.abs(R-24)<3.5)|(np.hypot(q+8,z-8)<4),.5,0)
        elif pat=='diamond': f=np.where((np.abs(np.mod(xx+yy,70)-35)<3)|(np.abs(np.mod(xx-yy,70)-35)<3)|(np.abs(np.mod(xx+yy,70)-0)+np.abs(np.mod(xx-yy,70)-0)<14),.5,0)
        elif pat=='wave': f=np.mod((yy+12*np.sin(xx/34))/20,1)
        else: k=np.mod(a/(2*np.pi)*16,1); f=np.where((np.abs(k-.5)<.035/np.maximum(d,.2))|(np.abs(np.mod(d*7.5-.10*np.cos((k-.5)*6.28),1)-.5)<.07),.5,0)
        P=line(f,.42 if pat not in('plank',) else .5,.25)*(e<-.05)*np.where(d<.64,.0,.9); im=im*(1-P[...,None])+H1(ln)*P[...,None]
        in_=line(np.mod(yy/18,1),np.where(d<.60,.22,0),.2); im=im*(1-in_[...,None])+H1(ln)*in_[...,None]
        g={k:(v.copy() if hasattr(v,'copy') else v) for k,v in C.BK.items()}; q=(d<.585); g['c']=g['c']&~q; g['mat']=np.where(q,0,g['mat']); im=C.finish(im,g,e,{22:ring,3:ring,2:ln})
        z=G(s); z['eye']=True; L,col,rim,T=etch(z,{8:'#9cc26a'} if s==161 else {}); m=z['c']; y,x=np.where(m); p=(slice(y.min(),y.max()+1),slice(x.min(),x.max()+1)); em=INK*(1-L[...,None])+col*L[...,None]; em=em*(1-(rim*.9)[...,None])+BONE*(rim*.9)[...,None]; al=np.clip(cv2.GaussianBlur(cv2.dilate(m.astype(np.uint8),EL(11)).astype(np.float32),(0,0),1.5),0,1); q=np.dstack([em,al]).astype(np.float32)[p]; k=470/max(np.hypot(*q.shape[:2])*.80,1); q=cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); Y0=h//2-q.shape[0]//2; X0=w//2-q.shape[1]//2; R=im[Y0:Y0+q.shape[0],X0:X0+q.shape[1]]; R[:]=R*(1-q[...,3:])+q[...,:3]*q[...,3:]
        web('back_'+n,im.astype(np.float32),300,84)
# Scene by scene: the cards of 10a-cards-more.js, in the same order
MORE={k:(350+i,*v) for i,(k,v) in enumerate(dict(d_pin=(A,'speed'),d_jet=(A,'speed'),d_bubble=(S,'rings'),d_tap=(S,'fall'),d_knock=(A,'rings',420,380),d_tether=(S,'wave'),d_drill=(A,'burst',300,600),d_over=(S,'rays'),d_shard=(P,'burst',480,350),d_heavy=(A,'fall'),d_slow=(S,'fall'),d_regul=(P,'rings'),d_squeeze=(A,'implode'),d_geyser=(A,'rays'),d_pump=(P,'rays'),d_dead=(A,'fall'),
 s_lap=(A,'rays',620,150),s_brack=(A,'wave'),s_open=(S,'rays'),s_both=(A,'rings'),s_pot=(S,'wave'),s_gather=(S,'rays'),s_neap=(S,'wave'),s_lure=(S,'rays',510,300),s_crust=(S,'rays'),s_count=(A,'wave'),s_spite=(P,'burst'),s_suitor=(A,'fall'),s_flood=(P,'implode'),s_boil=(S,'rays',450,250),s_pull=(A,'fall'),
 k_look=(S,'rays',450,250),k_point=(A,'speed'),k_chain=(A,'rings'),k_swab=(S,'wave'),k_mail=(S,'rays'),k_quiet=(S,'wave'),k_wall=(S,'speed'),k_arms=(S,'burst'),k_bells=(S,'rings'),k_keg=(A,'burst'),k_recruit=(P,'wave'),k_haunt=(P,'rays',450,420),k_mate=(P,'rays'),k_table=(P,'rings'),k_scuttle=(A,'burst'),
 b_wire=(A,'burst',720,280),b_tip=(S,'rays'),b_sting=(A,'speed'),b_side=(S,'rings'),b_forge=(A,'speed'),b_exit=(S,'rays'),b_mark=(A,'implode'),b_streak=(A,'rays'),b_loaded=(P,'rings'),b_paper=(S,'burst'),b_hush=(S,'rings',450,520),b_rush=(S,'speed'),b_partner=(P,'wave'),b_empty=(A,'fall'),b_ride=(A,'rings'),b_broke=(S,'burst',580,580),b_kings=(P,'rays'),b_friend=(P,'rays')).items())}
def morecards():
    for k,v in MORE.items(): cardart(k,*v)
# The second nineteen: scenes 505-523
PLAYORDER=dict(d_snap=(505,S,'burst'),d_trail=(506,A,'speed'),d_kettle2=(507,S,'rays'),d_after=(508,A,'rings'),s_crest=(509,A,'speed'),s_wrack=(510,S,'wave'),s_seventh=(511,A,'fall'),s_rime=(512,S,'rays'),k_heave=(513,A,'speed'),k_ho=(514,S,'rings'),k_splash=(515,A,'burst',450,420),k_rise=(516,S,'fall'),
 b_flash=(517,A,'burst',450,450),b_sober=(518,S,'wave'),b_receipt=(519,S,'fall'),b_bolt=(520,A,'speed'),x_letter=(521,Q,'wave'),x_knife=(522,Q,'rings'),x_bell=(523,Q,'rings',430,470))
def playorder():
    for k,v in PLAYORDER.items(): cardart(k,*v)
def foes4():
    for n,s,c in(('hermit',420,{10:'#efe6cd',4:'#6fa9c9'}),('hermit2',421,{10:'#efe6cd',4:'#6fa9c9',8:'#e8a08a'}),('gent',422,{24:'#8f79a8',7:'#b08a6a',18:'#e2694a'}),('pearl',423,{24:'#a987bd',18:'#e8866f',17:'#f7f1df'}),('hatch',424,{24:'#8f6fa8',8:'#d9b8a8',17:'#efe6cd'}),('cutp',425,{4:'#b9b45a',18:'#d9694c',6:'#7f8f9a'}),('porter',426,{8:'#8fae7a',13:'#b98a5c',7:'#a8704a',24:'#5fa8a0'}),('ray',427,{6:'#6f86a0'}),('nurse',428,{18:'#f08a72'}),('lob',429,{18:'#d9573f',24:'#a987bd'}),('drum',430,{18:'#d9573f',24:'#4f7fa0'}),('butler',431,{8:'#c99ab0',6:'#8393a0',5:'#dfe5e6'}),('maid',432,{18:'#efe2c8',24:'#c08ab8',4:'#8fd6cc',6:'#6f8094'}),('footman',433,{15:'#8fae9a',24:'#6a5a9a',3:'#efe6cd'})):
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'f_'+n)
def lookout():
    g=G(440); g['eye']=True; L,col,rim,T=etch(g,{4:'#8fd6cc'}); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'g_look',420)
# A picture for every ? room, and Mr. Pockle
ROOMS=dict(pock=(451,Q,'rays',450,300),pock1=(452,S,'wave'),welder=(453,S,'burst',300,480),bottle=(9,Q,'wave'),widow=(49,P,'rays'),smith=(468,A,'rays',500,420),mouth=(454,A,'implode'),cards=(459,P,'rays'),gulls=(455,S,'wave'),shrine=(456,P,'rays'),wreck=(386,S,'wave'),lost=(457,Q,'rings'),door=(458,Q,'rings'),
 scale=(460,P,'rays'),twin=(461,S,'rings'),bell=(389,S,'rings'),library=(462,Q,'rings'),ship=(463,P,'wave'),egg=(464,Q,'rays'),race=(465,A,'speed'),confess=(466,Q,'implode'))
def rooms():
    for k,v in ROOMS.items(): cardart(k,*(v+(450,370))[:5],pre='e_',size=620)
    cardart('q_egg',464,Q,'rays'); cardart('q_parcel',467,Q,'burst')
def seed(): cardart('seed',495,X,'implode')
def pockle():
    g=G(450); g['eye']=True; L,col,rim,T=etch(g,{8:'#9cbf9a',18:'#d9573f',17:'#f3ebd6',7:'#b98a5c',24:'#a987bd',6:'#7f8f9a'}); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'f_pockle')
def foes5():
    for n,s,c in(('hand',483,{4:'#5f8f9a',17:'#efe6cd',8:'#7fb58c',10:'#dfe0c6'}),('rat',484,{7:'#a5855f',18:'#e07a66',4:'#5fb5a8'}),('cannon',485,{4:'#8fd6cc',6:'#8b98a3',13:'#a9835a'}),('figure',486,{2:'#e6b85a',4:'#6fb5b0',13:'#a9835a',18:'#d9573f'}),('ghoul',487,{3:'#d9c79a',7:'#b0804f'}),
      ('quarter',488,{24:'#8a6fa8',7:'#a97a5a',17:'#efe6cd'}),('siren',489,{8:'#9cc9a8',24:'#a987bd',18:'#e2694a'}),('squid',490,{4:'#8fd6cc',10:'#f3ebd6',17:'#f3ebd6'}),('worm',491,{18:'#e25a42',24:'#a987bd'}),('eyes',492,{24:'#a987bd',10:'#f3ebd6',4:'#5fb5a8'}),('saint',493,{5:'#b9c2c0',10:'#dfe0d2',15:'#7f9a98'}),('mimic',494,{7:'#b5794a',18:'#e25a42'})):
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],'f_'+n)
def bosses(only=None):
    for n,s,c in(('mort',500,{18:'#d9573f',24:'#5f8f9a',13:'#b0835c',7:'#8a5a3c',12:'#ffd98a',17:'#f3ebd6'}),('dot',501,{18:'#e0705a',24:'#a987bd',12:'#ee7a9a',4:'#7fd0c4',17:'#f7f1df',6:'#7f8f9a'}),('gulp',502,{4:'#6f8fb0',24:'#a987bd',18:'#ee7a5c',12:'#ffcb55',13:'#c89a72'}),('gulp2',503,{12:'#e2573a',24:'#a987bd',18:'#9a4a52',10:'#efe6cd',7:'#8a6a4c'}),('ferry',504,{24:'#5a6f8f',13:'#b58a5c',12:'#ffcb55',7:'#a8704a',17:'#efe6cd'})):
        if only and n!=only: continue
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(np.isin(g['mat'],[11]+([12] if n in('gulp','ferry') else [])),1,L); sprite(L,col,rim,g['c'],'f_'+n,760)
def foes6(only=None):
    # the submarine update's enemies. stalk1-3 are mostly dark: fade() leaves light only where it is asked for
    def fade(g,spots,seed):
        h,w=g['c'].shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); f=np.zeros((h,w),np.float32); wob=(noise(h,w,h/9,seed)-.5)*.5
        for x,y,rx,ry in spots: f=np.maximum(f,np.clip((1.18+wob-np.hypot((xx/w-x)/rx,(yy/h-y)/ry))/.55,0,1))
        return f*f*(3-2*f)
    PALE={10:'#ece4d2',13:'#8d7a66',17:'#f7f1e2',12:'#ddd5a4',18:'#a8453c'}
    for n,s,c,spots in(('brick',530,{4:'#5f9fa8',18:'#cf5f45',7:'#a8704a',6:'#b9c6cc',13:'#c48a55',17:'#ece4ce',3:'#b9ae98',10:'#e6dcc6'},None),('sprat',531,{5:'#c9d6da',6:'#8fa3ad',24:'#8f5f9a',18:'#d9573f',4:'#8fc4cc',17:'#f3ebd6',2:'#f5c266'},None),('barrel',532,{13:'#8d6f56',6:'#8b98a3',24:'#b48ac4',2:'#d9a850',3:'#e6dcc6'},None),
      ('sponge',533,{8:'#b98a94',4:'#7fc4cc'},None),('pan',534,{5:'#b9c2c0',2:'#e0ab52',1:'#c98f4a',6:'#76858f'},None),('seam',535,{24:'#8a6fa8',4:'#5fa3a0',18:'#cf5f45',13:'#b58a5c',3:'#d9cfb4',8:'#a9bcc4',10:'#efe6cd',17:'#f3ebd6'},None),('mako',536,{24:'#6f8fb5',3:'#dfe3dc',18:'#d9655a'},None),
      ('stalk1',537,PALE,[(.5,.47,.47,.43)]),('stalk2',538,PALE,[(.28,.45,.34,.46),(.56,.33,.34,.36)]),('stalk3',539,PALE,[(.33,.33,.24,.20),(.62,.39,.15,.13),(.45,.68,.24,.25),(.72,.52,.17,.2)])):
        if only and n not in only: continue
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(g['mat']==11,1,L)
        if spots: f=fade(g,spots,s); L=L*f; rim=rim*np.clip(f*1.4-.4,0,1)
        sprite(L,col,rim,g['c'],'f_'+n,760 if spots else 640)
        if spots:
            # the dark round it has no edge either
            m=cv2.dilate(g['c'].astype(np.uint8),EL(15)); y,x=np.where(np.clip(cv2.GaussianBlur(m.astype(np.float32),(0,0),2.5)*1.1,0,1)>.02); p=(slice(y.min(),y.max()+1),slice(x.min(),x.max()+1)); a=cv2.imread(OUT+f'f_{n}.webp',-1); h,w=g['c'].shape; r=h*.045
            d=cv2.distanceTransform(np.pad(m,((1,1),(1,1 if n=='stalk1' else 0))),cv2.DIST_L2,5)[1:-1,1:w+1]; k=np.maximum(np.clip(d/r,0,1)**1.5,np.clip(f*2.5,0,1)); k=cv2.resize(k[p].astype(np.float32),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA); a[...,3]=(a[...,3]*k).astype(np.uint8); cv2.imwrite(OUT+f'f_{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,84])
ICONS6=({18:'#ee7a5c'},{},{2:'#f5c266',4:'#7fd0dc'},{2:'#ffcb55'},{6:'#d3dfe4'},{15:'#b4c8c0'},{8:'#d8a78a',18:'#5fa8a0',10:'#fbf6e6'},{10:'#ece4d2',11:'#efe7b0'})
def newicons2():
    a=cv2.imread(OUT+'icons.webp',-1); n=80+len(ICONS6); H=-(-n//10)*160
    if a.shape[0]<H: cv2.imwrite(OUT+'icons.webp',np.pad(a,((0,H-a.shape[0]),(0,0),(0,0))),[cv2.IMWRITE_WEBP_QUALITY,100])
    sheet({80+j:icon(540+j,x) for j,x in enumerate(ICONS6)})
def props(only=None):
    if not only or 'rooms' in only:
        old=dict(C.COL); C.COL.update({9:'#4f7f86',12:'#cfe8dc',15:'#8fa9a2',24:'#a987bd'}); cardart('squeeze',548,S,'wave',pre='e_',size=620); C.COL.clear(); C.COL.update(old)
    if not only or 'porthole' in only:
        g=G(549); L,col,rim,T=etch(g,{2:'#e6b45c',1:'#b98243'}); h,w=g['c'].shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=np.hypot(xx-(w-1)/2,yy-(h-1)/2)/w
        im=INK*(1-L[...,None])+col*L[...,None]; e=np.clip(1-np.abs(d-.388)/.0022,0,1)+np.clip(1-np.abs(d-.488)/.0022,0,1); im=im*(1-.9*e[...,None])+BONE*.9*e[...,None]; im=np.where(((d<.3855)|(d>.4905))[...,None],INK,im)
        al=np.clip((d-.380)*w+.5,0,1)*np.clip((.497-d)*w+.5,0,1); web('porthole',np.dstack([im,al]).astype(np.float32),560,88)
    if not only or 'hull' in only:
        g=G(550); L,col,rim,T=etch(g,{5:'#5f8587',6:'#7f98a0',1:'#c98f4a',2:'#e0ab52',18:'#cf5f45',17:'#ece4ce'}); h,w=L.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); ed=np.abs(yy/h-.5)*2; k=.13+.72*np.clip((ed-.66)/.17,0,1)**1.3; k=k*(1-.35*np.abs(xx/w-.5)*2)
        b=H1('#081317'); im=b*(1-(L*k)[...,None])+col*(L*k)[...,None]; web('hull',im.astype(np.float32),1600,74)
def marked():
    # the marked monsters: old creatures of their kind, scarred and a different colour
    for n,s,c,r in(('grudge2',50,{8:'#8f7fb5',18:'#8f7fb5',1:'#8f7fb5',10:'#f3ebd6',4:'#8f7fb5'},25),('pale',277,{24:'#ece4ce',3:'#ffffff',18:'#ee7a8a'},25),('gloom',1,{8:'#4f5a86',16:'#a987bd',12:'#ff6a4a',10:'#f3ebd6'},20)):
        g=G(s); g['mat']=np.round(C.ld(s,1)[...,2]*(20 if s==1 else 25)); g['eye']=True; L,col,rim,T=etch(g,c); L=np.where(g['mat']==(12 if n=='gloom' else 11),1,L); print(n,np.unique(g['mat'][g['c']])); sprite(L,col,rim,g['c'],'f_'+n,720)
def capcards():
    for k,v in CAP.items(): cardart(k,*v)
def crew():
    for s,n in((150,'g_gun'),(151,'g_bos'),(152,'g_cook'),(153,'f_coat')):
        g=G(s); g['eye']=True; L,col,rim,T=etch(g,{4:'#8fd6cc'}); L=np.where(g['mat']==11,1,L); sprite(L,col,rim,g['c'],n,420 if s<153 else 640)
    a=cv2.imread(OUT+'f_captain.webp',-1); cv2.imwrite(OUT+'h_cap.webp',a[:,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
def icon(s,extra={},only=None,hide=None):
    # one scene as a 156px icon. only: keep these materials. hide: leave out what is in this box (x0,y0,x1,y1 as parts of the picture)
    g=G(s); g['eye']=True
    if only: g['c']=g['c']&np.isin(g['mat'],only)
    if hide: h,w=g['c'].shape; x0,y0,x1,y1=hide; g['c'][int(y0*h):int(y1*h),int(x0*w):int(x1*w)]=False
    k,lab,st,ce=cv2.connectedComponentsWithStats(g['c'].astype(np.uint8))
    if k>2: big=st[1:,4].max(); g['c']=np.isin(lab,[i for i in range(1,k) if st[i,4]>big*.02])
    L,col,rim,T=etch(g,{8:'#9cc26a',**extra}); im=INK*(1-L[...,None])+col*L[...,None]; f=cv2.GaussianBlur(im.astype(np.float32),(0,0),2); im=im*.65+np.where(g['c'][...,None],np.minimum(col*.55,1),im)*.35; im=np.where((g['mat']==9)[...,None],INK,im); s=g['c'].astype(np.uint8); z=max(1,round(max(s.shape)/420)); rim=(cv2.dilate(s,EL(8*z+1))-cv2.erode(s,EL(4*z+1))).astype(np.float32); im=im*(1-(rim*.9)[...,None])+BONE*(rim*.9)[...,None]
    al=np.clip(cv2.GaussianBlur(cv2.dilate(s,EL(10*z+1)).astype(np.float32),(0,0),1.3*z),0,1); q=np.dstack([im,al]).astype(np.float32); y,x=np.where(al>.05); c=((y.min()+y.max())//2,(x.min()+x.max())//2); r=max(y.max()-y.min(),x.max()-x.min())//2+4; q=np.pad(q,((r,r),(r,r),(0,0)))[c[0]:c[0]+2*r,c[1]:c[1]+2*r]
    return cv2.cvtColor((np.clip(cv2.resize(q,(156,156),interpolation=cv2.INTER_AREA),0,1)*255).astype(np.uint8),cv2.COLOR_RGBA2BGRA)
def sheet(d):
    a=cv2.imread(OUT+'icons.webp',-1)
    for i,q in d.items(): Y,X=divmod(i,10); a[Y*160+2:Y*160+158,X*160+2:X*160+158]=q
    cv2.imwrite(OUT+'icons.webp',a,[cv2.IMWRITE_WEBP_QUALITY,90])
def newicons(): sheet({55+j:icon(160+j if j<12 else 458+j) for j in range(25)})
# The older icons that read better cut from a sculpture. 25 were compared at 24px on Jan 1 2027: only these won, so the rest stay as drawn
OLDICONS={3:(20,),7:(25,),20:(7,)}
def oldicons(): sheet({i:icon(*v) for i,v in OLDICONS.items()})
def frames():
    h,w,Xx,Y,e=C.shell(); hole=(np.abs(Xx)<.862)&(Y<1.262)&(Y>-.10)
    for t,(a,b) in TYPE.items():
        im=np.broadcast_to(INK,(h,w,3)).copy(); r=np.maximum(np.abs(Xx)-.80,np.abs(Y+.73)-.465); im=np.where((np.abs(r)<.004)[...,None],H1(a)*.75,im)
        for rar,gc in dict(c='#dfe3dc',u='#66c7bb',r='#ffcb55').items():
            f=C.finish(im,C.FR,e,{20:a,21:b,22:gc})
            if rar=='c':
                s=cv2.GaussianBlur(cv2.dilate(C.FR['c'].astype(np.uint8),EL(15)).astype(np.float32),(0,0),2); al=np.where(hole,np.clip(s,0,1),1.); r9=.055*w; al=al*np.clip(.5-(np.linalg.norm(np.maximum(np.dstack([np.abs(Xx)*450-450+r9,np.abs(Y)*450-630+r9]),0),axis=-1)-r9),0,1); web('frame_'+t[0].lower() if t!='Skill' else 'frame_k',np.dstack([f,al]).astype(np.float32),480,86)
            elif t=='Attack': web('gem_'+rar,f[1168:1258,315:585],144,90)
    im=np.broadcast_to(INK,(h,w,3)).copy(); d=np.hypot(Xx,Y); xx=Xx*450; yy=Y*450; wv=line(np.mod((yy+10*np.sin(xx/38))/22,1),np.where(d<.61,.30,.0),.2); sc=line(np.mod(np.hypot(np.mod(xx,64)-32,np.mod(yy+32*(np.floor(xx/64)%2),64)-32)/11,1),np.where(d>.72,.34,0),.25)
    B=np.maximum(wv,sc)*(e<-.05); im=im*(1-B[...,None])+H1('#4f958e')*B[...,None]; web('back',C.finish(im,C.BK,e,{22:'#ffcb55',3:'#8fd6cc'}),300)
def scenes(only=None):
    for act,(s,wc,gc,lo,hi,base) in enumerate([(60,'#66b3a6','#a89c7c',.12,.74,'#0a1d21'),(2,'#5fa8a0','#8fb8ac',.02,.70,'#081317'),(61,'#8d78ab','#8f82a3',.0,.50,'#0b0912'),(63,'#7fb58a','#9aa878',.08,.66,'#0a1c16'),(64,'#8fa9bb','#a3aeb2',.02,.60,'#0a141c'),
        (65,'#4f958e','#a89c7c',.04,.42,'#0a1d21'),(66,'#7a76ad','#8f8aa8',.02,.40,'#0c0d1a'),(67,'#3f7f7d','#b08a66',.02,.36,'#081317'),(68,'#8a4a3a','#a8835f',.0,.25,'#140c0b'),(69,'#7a3a3a','#b8925f',.0,.3,'#120a0c')]):
        if only and act not in only: continue
        g=G(s); g['mat']=np.round(C.ld(s,1)[...,2]*(25 if s>=10 else 20)); c=g['c']; h,w=c.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); u=w/1600; far=np.where(c,np.clip(g['dep']*1.25,0,1),1); m=g['mat']; cy=yy/u
        ang=(xx/u-700)/(cy+400); sh=sum(a*np.exp(-((ang-q)/z)**2) for q,z,a in((-.95,.05,.7),(-.62,.09,1),(-.30,.05,.6),(-.02,.10,.9),(.33,.06,.7),(.62,.10,.9),(.98,.05,.5)))*np.clip(1-cy/730,0,1)
        wob=noise(h,w,230*u,3); wt=np.clip(lo+(hi-lo)*(1-cy/660)+.36*sh*(1-min(act,2)*.3),.03,.93); W=line(np.mod((cy+36*(wob-.5)*2+4*np.sin(xx/u/92+wob*5)+2*np.sin(xx/u/30+cy/50))/7.4,1),wt,.24)
        home=4<act<9; far=np.clip(far-.42,0,1)*.9 if home else far
        T=.16+(1.15 if act==9 else .85)*g['dif']*(.5+.5*g['ao'])*(1.25 if home else 1); ground=(m==14)|(home&(m==13)&(g['n'][...,1]>.93)&(cy>560)); gt=.50 if act==0 else .30; T=T*np.where(ground,gt,.95 if act==0 else 1.1 if home else .75)*(1-far*(.25 if act==0 else .55 if act>2 else .75))*np.where(ground,np.clip(1.35-cy/900,.15,1),1)
        L=np.maximum(line(g['p1'],np.clip((T-.08)*1.05,0,.9)),line(g['p2'],np.clip((T-.5)*1.2,0,.8))); ct=((m!=np.roll(m,1,1))|(m!=np.roll(m,1,0))|(np.abs(g['dep']-np.roll(g['dep'],1,0))>.03)).astype(np.float32)*.55*(1-far*.7); L=np.maximum(L,ct*~ground)
        col=np.broadcast_to(H1(gc),(h,w,3)).copy()
        for k,v in({18:'#f0805e',24:'#c08ab8',4:'#79c08f',15:'#9cc0b4',13:'#c89a72',2:'#ffcb55',11:'#ffcb55',10:'#e6dfca',**({6:'#a9bcc4',1:'#e8a25a',3:'#e6dfca',8:'#7fae8a',17:'#f3ebd6',5:'#b9c6c4',9:'#8a3a30'} if home else {})} if act!=1 else {}).items(): col[m==k]=H1(v)
        L=np.where((m==11)&c,1,L); fc=H1(wc); FG=.30 if act==0 else .8 if home else .75; col=col*(1-(far*FG)[...,None])+fc*(far*FG)[...,None]; b=H1(base); im=b*(1-W[...,None])+fc*W[...,None]; im=np.where(c[...,None],b*(1-L[...,None])+col*L[...,None],im)
        im=im*(1-.55*np.clip((cy-640)/360,0,1))[...,None]; web('bg5' if act==9 else f'bg{act}' if act<5 else 's_'+['diver','salt','cap','debt'][act-5],im.astype(np.float32),1300 if home else 1600,74)
def titleart():
    g=G(290); g['eye']=True; L,col,rim,T=etch(g,{7:'#b0835c',13:'#d3a26c',3:'#ddd6c2',15:'#6f9a96',18:'#e2694a',4:'#7fb58c'}); L=np.where(g['mat']==11,np.maximum(L,.55),L); sprite(L,col,rim,g['c'],'wreck',1400)
def places(): scenes((3,4))
def stomach(): scenes((9,))
def homes(): scenes((5,6,7,8)) # where each diver stands on the choose-a-diver screen
if __name__=='__main__':
    for f in sys.argv[1:]:
        if f[:5]=='card:': k=f[5:]; cardart(k,*{**CARDS,**CAP,**SALT,**BUILD,**MORE,**PLAYORDER}[k])
        elif f=='cards':
            for k,v in CARDS.items(): cardart(k,*v)
        else: globals()[f]()
        print(f)
