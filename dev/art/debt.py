# Pictures for the Debtor: python3 debt.py [art] [figs] [card:b_tab]. Art is his cards, figs is him, his outfits and the Collector
import sys,numpy as np
import cards as C, produce as P
from cards import *
C.COL.update({16:'#b9cbb9'})
A,S,W='Attack','Skill','Power'
LIST=dict(b_card=(310,A,'speed'),b_bluff=(311,S,'rings'),b_tab=(312,S,'rays'),b_double=(313,A,'burst'),b_fist=(314,A,'burst',560,350),b_ante=(315,A,'speed'),b_coat=(316,S,'rings'),b_slip=(317,S,'speed'),b_change=(318,S,'fall'),b_dice=(319,A,'burst',430,370),b_bill=(320,A,'speed'),b_pawn=(321,S,'rays'),b_split=(322,A,'burst',450,380),b_shark=(323,A,'wave'),b_ace=(324,S,'burst',520,300),b_round=(325,S,'rays'),b_notme=(326,S,'speed'),b_crook=(327,W,'fall'),b_smoke=(328,S,'wave'),b_high=(329,W,'rays'),b_interest=(330,W,'wave'),b_call=(331,A,'rings',560,250),b_teeth=(332,S,'rays'),b_coin=(333,A,'rings'),b_bones=(334,A,'fall'),b_allin=(335,A,'rays',450,300),b_run=(336,S,'speed'),b_house=(337,W,'rings'),b_sign=(338,S,'wave'),b_luck=(339,S,'burst',450,470),b_dead=(340,A,'burst',450,470),f_rob=(341,A,'implode'),f_frame=(342,A,'rays'),f_square=(343,S,'rings'))
def art():
    C.COL[8]='#8fae6a'
    for k,v in LIST.items(): P.cardart(k,*v)
def figs():
    for n,c in (('h_debt',{8:'#8fae6a'}),('h_debt_velvet',{8:'#a5587f',18:'#ffcb55',24:'#5fa8a0'}),('h_debt_gold',{8:'#efb94f',18:'#f3ebd6',24:'#c98f30',3:'#fff4d6'}),('h_debt_mourn',{8:'#7d8b9a',18:'#a987bd',24:'#5a6673',1:'#93a0a8',2:'#dfe5e6'})):
        g=G(300); g['eye']=True; L,col,rim,T=etch(g,c,1.12); L=np.where(g['mat']==11,1,L); P.sprite(L,col,rim,g['c'],n,700)
    g=G(301); g['eye']=True; L,col,rim,T=etch(g,{}); L=np.where(g['mat']==11,1,L); P.sprite(L,col,rim,g['c'],'g_coll',680)
if __name__=='__main__':
    for f in sys.argv[1:] or ['art','figs']: P.cardart(f[5:],*LIST[f[5:]]) if f[:5]=='card:' else globals()[f]()
