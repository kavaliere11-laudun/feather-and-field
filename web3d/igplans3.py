# The four of 31 Dec 2026 (14:32, Audrey: "Ok with your 4 videos but one of them should have a splash silkie"): python3 igplans3.py F|S|H|Y
# F "Follow me!" (Speckled Sussex), S the Splash Silkie's swing, H the hot chocolate bath (Buff Orpington), Y meet the Ayam Cemani
import json,os,sys,glob
D='/tmp/claude-0/t2/'; w=D+'w/'; Z='../../../../..'+D; which=sys.argv[1]
def seq(out,parts):
    os.makedirs(D+out,exist_ok=True); [os.remove(f) for f in glob.glob(D+out+'/*')]; n=0; at=[]
    for pat,a,b in parts:
        at.append(n)
        for i in range(a,b): os.symlink(D+(pat%i),D+out+f'/f{n:04d}.jpg'); n+=1
    return n,at
if which=='F':      # (directed: igfollow.js; Wa: call 114, proud 142, chase 146; Wb: lunge 126, giveup 244)
    n,at=seq('cF',[('F_fol/f%04d.jpg',0,114),('F_fol/f%04d.jpg',114,256),('F_fol/f%04d.jpg',256,402),('Flg/f%04d.jpg',0,126),('F_fol/f%04d.jpg',528,772)]); a,b,c,d,e=at; SL=[b,c,d,e]
    S=[['f0',0,b],['f1',b,b+90],['f2',b+90,c],['f3',c,c+96],['f4',c+96,d],['f5',d,d+66],['f6',d+66,e],['f7',e,e+100],['f8',e+100,9999]]
    P={'out':'follow-me','crf':19,'sounds':[['hens/hen1.mp3',.9,.9],['hens/hen2.mp3',(b+48)/30,.9],['hens/hen3.mp3',(c+4)/30,1.1],['hens/hen5.mp3',(c+52)/30,1.0],['hens/hen3.mp3',(c+108)/30,1.3],[Z+'swish.wav',(d+52)/30,.9],['hens/hen2.mp3',(d+54)/30,1.2],['hens/hen4.mp3',(d+90)/30,.9],['hens/hen1.mp3',(e+107)/30,1.1]]}
elif which=='S':
    n,at=seq('cS',[('S1/swing_%04d.jpg',0,98),('S2/swing_%04d.jpg',0,84),('S3/swing_%04d.jpg',0,84),('S4/swing_%04d.jpg',0,154)]); SL=at[1:]
    S=[[k,a,b] for k,a,b in zip(['s0','s1','s2','s3'],at,at[1:]+[9999])]; P={'bright':[[0,at[1],1.2],[at[3],9999,1.25]],'out':'splash-swing','crf':19,'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen4.mp3',at[1]/30+.6,.8],['hens/hen3.mp3',at[2]/30+.7,1.1]]}
elif which=='H':      # (he made himself a hot chocolate: igday.mjs ONLY=choc)
    n,at=seq('cH',[('F_choc/choc_%04d.jpg',8,300),('F_choc/queue_%04d.jpg',0,96)]); q=at[1]; SL=[q]; log=json.load(open(D+'F_choc/choc.json')); h=next(i for i,v in enumerate(log) if v['ph']=='in')-8
    S=[['h0',0,h+12],['h1',h+12,h+104],['h2',h+104,q],['h3',q,9999]]; P={'out':'hot-chocolate-bath','crf':20,'fill':0.75,'sounds':[['hens/hen1.mp3',.9,.9],['hens/hen3.mp3',h/30+.1,1.1],[Z+'splash.wav',h/30+.72,.9],['hens/hen5.mp3',h/30+2.4,.8]]+[[Z+'pop.wav',h/30+4.4+.51*k,.35] for k in range(5)]+[['hens/hen4.mp3',q/30+.7,1.0],['hens/hen2.mp3',q/30+1.7,.8]]}
elif which=='V':      # ("You're a chicken person if… she's your favourite": igfollow.js; Va: hook 92, same 104, chair 104; Vb: name 128, know 98, game 124)
    n,at=seq('cV',[('Fh/f%04d.jpg',0,90),('F_fav/f%04d.jpg',92,194),('F_fav/f%04d.jpg',196,298),('F_fav/f%04d.jpg',300,426),('F_fav/f%04d.jpg',428,526),('F_fav/f%04d.jpg',526,650)]); a,b,c,d,e,f=at; SL=at[1:]
    S=[['v0',0,b],['v1',b,c],['v2',c,d],['v3',d,d+44],['v4',d+44,e],['v5',e,f],['v6',f,9999]]
    P={'out':'chicken-person-favourite','crf':18,'sounds':[['hens/hen1.mp3',.9,.9],['hens/hen2.mp3',b/30+.9,.9],['hens/hen4.mp3',c/30+.6,.8],['hens/hen5.mp3',(d+50)/30,1.0],['hens/hen3.mp3',e/30+1.3,1.1],['hens/hen6.mp3',f/30+.7,.9]]}
elif which=='W':      # ("… it's winter", third time: 31 Dec, 21:25, Audrey: "not focus enough on the chickens. They are the central piece of the game": hens close, at their height; 21:46: "we should still see the farmer as the player identifies himself to the farmer": crouched behind them; 22:24: only true things, no hot chocolate bath, no ski lift; igday.mjs hello, check, down)
    n,at=seq('cW',[('Z1/hello_%04d.jpg',0,92),('F_ck/check_%04d.jpg',0,108),('F_D1/down_%04d.jpg',0,100),('F_D2/down_%04d.jpg',0,108),('F_Z6/hello_%04d.jpg',0,124)]); a,b,c,d,e=at; SL=at[1:]
    S=[['v0',0,b],['w1',b,c],['w2',c,d],['w3',d,e],['w6',e,9999]]
    P={'out':'chicken-person-winter','crf':19,'bright':[[b,c,1.15]],'warm':[[b,c]],'sounds':[['hens/hen1.mp3',.5,1.0],['hens/hen5.mp3',2.0,.7],['hens/hen4.mp3',b/30+.7,.8],['hens/hen2.mp3',b/30+2.0,.8],['hens/hen3.mp3',c/30+1.2,1.0],['hens/hen5.mp3',d/30+.5,.9],['hens/hen4.mp3',d/30+1.5,.9],['hens/hen2.mp3',e/30+.6,.9],['hens/hen6.mp3',e/30+2.0,.8]]}
elif which=='M':      # ("… at home", 1 Jan 2027: "don't make all the videos look too similar … the farmer has exactly the same pose": igflock.mjs home2: march 122, bench 112, lie 128; ighome.sh floor, pocket)
    n,at=seq('cM',[('F_home/f%04d.jpg',0,136),('F_floor/down_%04d.jpg',0,104),('F_pock/down_%04d.jpg',0,104),('F_home/f%04d.jpg',142,250),('F_home/f%04d.jpg',254,382)]); a,b,c,d,e=at; SL=at[1:]
    S=[['m0',0,b],['m1',b,c],['m2',c,d],['m3',d,e],['w6',e,9999]]
    P={'out':'chicken-person-home','crf':19,'sounds':[['hens/hen1.mp3',.9,.9],['hens/hen5.mp3',2.2,.7],['hens/hen4.mp3',3.4,.8],['hens/hen3.mp3',b/30+1.9,1.2],[Z+'corn.wav',c/30+.95,.7],['hens/hen4.mp3',c/30+1.8,.9],['hens/hen2.mp3',c/30+2.6,.8],['hens/hen5.mp3',d/30+1.2,.7],['hens/hen2.mp3',d/30+2.7,.9],['hens/hen1.mp3',e/30+.8,.9],['hens/hen6.mp3',e/30+2.2,.8]]}
elif which=='N':      # ("Meet the Buff Orpington", 1 Jan 2027: no farmer in any "Meet the…"; igflock.mjs orp: sitdown 104, cush 282 (one take: chicks out of her feathers, then a duck); N2: ighome2.sh home)
    n,at=seq('cN',[('O1/f%04d.jpg',0,52),('N2/down_%04d.jpg',0,96),('O1/f%04d.jpg',52,104),('O1/f%04d.jpg',104,386)]); a,b,c,d=at; SL=[b,c]
    S=[['n0',0,b],['n1',b,c],['n2',c,d+22],['n3',d+44,d+150],['n5',d+160,d+214],['n4',d+226,9999]]
    P={'out':'meet-buff-orpington','crf':18,'sounds':[['hens/hen1.mp3',.9,1.0],['hens/hen5.mp3',b/30+1,.7],[Z+'swish.wav',c/30+.35,.45],['hens/hen3.mp3',c/30+1.1,.9],['farm/chicks1.mp3',d/30+.9,.9],['farm/chicks2.mp3',d/30+2.3,.9],['farm/chicks3.mp3',d/30+3.9,.7],['farm/quack1.mp3',d/30+5.55,.9],['farm/quack3.mp3',d/30+8.0,.8],['hens/hen2.mp3',d/30+7.7,.9],['farm/chicks4.mp3',d/30+8.3,.6]]}
elif which=='K':      # ("Meet the Black Copper Marans", 1 Jan 2027: igflock.mjs mar: box0 90, treats 440; her farmhouse: BREED=mar ighome2.sh home)
    n,at=seq('cK',[('K3/f%04d.jpg',0,86),('K4/down_%04d.jpg',0,96),('F_mar/f%04d.jpg',2,440)]); a,b,c=at; SL=[b,c]
    S=[['q0',0,b],['q1',b,c],['q2',c,c+66],['q3',c+68,c+128],['q4',c+200,c+246],['q5',c+314,c+350],['q6',c+362,9999]]
    P={'out':'meet-marans','crf':18,'sounds':[['hens/hen1.mp3',1.5,.9],['hens/hen5.mp3',b/30+1,.7],['hens/hen4.mp3',c/30+.35,.6],[Z+'pop.wav',c/30+.6,.9],[Z+'swish.wav',c/30+.62,.5],['hens/hen2.mp3',c/30+2.4,1.0],['hens/hen5.mp3',c/30+5.7,.8],['hens/hen4.mp3',c/30+7.6,.9],['hens/hen5.mp3',c/30+9.5,.8],['hens/hen3.mp3',c/30+11.4,1.0],['hens/hen1.mp3',c/30+12.85,1.0]]}
elif which=='B':      # ("Meet the Light Brahma", 1 Jan 2027: igflock.mjs bra: slip 152, see 420; her lodge: BREED=bra ighome2.sh home)
    # (2 Jan, 01:51, Audrey: "don't say much about the breeds. Also 1 scene off centred on the chickens and centred on the coop": the snow and her eggs (cold 150), the lodge behind the hens (ighome2.sh flock), more facts on the signs)
    n,at=seq('cB',[('Br/f%04d.jpg',0,150),('Lb/down_%04d.jpg',0,84),('Cb/f%04d.jpg',0,194),('Bt/f%04d.jpg',0,336),('Wb/f%04d.jpg',0,98)]); a,b,v,c,e=at; SL=[b,v,c,e]
    S=[['z0',0,40],['z1',44,86],['z2',98,b],['z3',b,v],['za',v,v+62],['zb',v+92,c],['z4',c+40,c+108],['z5',c+110,c+144],['z6',c+150,c+186],['z7',c+194,c+272],['zc',c+288,e],['z9',e,9999]]
    P={'out':'meet-light-brahma','crf':18,'sounds':[[Z+'thud.wav',.55,.5],[Z+'thud.wav',.95,.7],[Z+'thud.wav',1.35,.9],['hens/hen1.mp3',3.9,1.0],['hens/hen5.mp3',b/30+1,.7],['hens/hen3.mp3',v/30+.7,.8],['hens/hen2.mp3',v/30+1.6,.7],['hens/hen4.mp3',v/30+2.0,.7],[Z+'pop.wav',v/30+2.95,.5],['hens/hen1.mp3',v/30+3.6,1.0],[Z+'swish.wav',c/30+1.1,.5],[Z+'thud.wav',c/30+1.42,1.0],['hens/hen3.mp3',c/30+1.65,1.1],[Z+'swish.wav',c/30+4.15,.45],['hens/hen4.mp3',c/30+5.3,.9],['farm/chicks1.mp3',c/30+6.3,.8],[Z+'pop.wav',c/30+7.7,.4],['farm/chicks2.mp3',c/30+8.1,.7],[Z+'swish.wav',c/30+9.3,.6],['hens/hen2.mp3',c/30+9.55,1.1],['farm/chicks3.mp3',e/30+1.0,.8],['hens/hen5.mp3',e/30+.5,.8],['hens/hen1.mp3',e/30+2.3,.7]]}
elif which=='T':      # ("Meet the Speckled Sussex", 2 Jan 2027: igflock.mjs suss: bomb 226, specks 146, count 138; bucket 226, whosus 116; her cottage: BREED=sus ighome2.sh flock)
    n,at=seq('cT',[('Sa/f%04d.jpg',0,226),('Fl_sus/down_%04d.jpg',0,84),('Sa/f%04d.jpg',226,372),('Sa/f%04d.jpg',372,510),('Sb/f%04d.jpg',0,226),('Sb/f%04d.jpg',226,342)]); a,b,c,d,e,f=at; SL=[b,c,d,e,f]
    S=[['t0',0,60],['t1',84,156],['t2',162,b],['t3',b,c],['t4',c,c+66],['t5',c+72,d],['t6',d,d+68],['t7',d+72,e],['t8',e,e+58],['t9',e+74,e+150],['ta',e+172,f],['tb',f,9999]]
    P={'out':'meet-speckled-sussex','crf':18,'sounds':[['hens/hen4.mp3',.6,.8],['hens/hen1.mp3',2.4,1.0],['hens/hen5.mp3',3.5,.8],['hens/hen4.mp3',5.0,.8],['hens/hen2.mp3',6.1,.9],['hens/hen5.mp3',b/30+1,.7],['farm/chicks1.mp3',c/30+.5,.9],['hens/hen5.mp3',c/30+1.2,.7],['farm/chicks2.mp3',c/30+3.3,.8],['hens/hen1.mp3',c/30+3.9,.8]]+[[Z+'pop.wav',d/30+.75+i*.62,.3] for i in range(5)]+[['hens/hen2.mp3',d/30+3.5,.9],['hens/hen5.mp3',e/30+.4,.8],[Z+'swish.wav',e/30+1.95,.5],[Z+'knock.wav',e/30+2.4,.7],['hens/hen1.mp3',e/30+2.7,.6],['hens/hen4.mp3',e/30+3.9,.6],['hens/hen5.mp3',e/30+4.5,.9],[Z+'swish.wav',e/30+5.55,.6],[Z+'knock.wav',e/30+6.17,.8],['hens/hen3.mp3',e/30+6.35,1.0],['hens/hen1.mp3',f/30+.5,.8],['hens/hen2.mp3',f/30+2.8,1.0]]}
elif which=='L':      # ("Meet the Cream Legbar", 1 Jan 2027: igflock.mjs legb: hush 124, lesson 400; her cottage: BREED=leg ighome2.sh flock). 2 Jan: her crest before the cap, the board drawn as she taps, a second lesson (boys and girls differ the day they hatch)
    # (07:48, Audrey: "slides a touch too quickly. Same for the other video and the ends is not the usual one who has one": every fact about 2 seconds or more; the end: her, close, alone)
    # (08:10, Audrey: "the hat doesn't sit right. Also is she the one that lays blue eggs ? Make it more obvious": the cap on top, over her comb; heap 216: one blue egg, then the year's two hundred)
    n,at=seq('cL',[('La/f%04d.jpg',0,148),('Lg/down_%04d.jpg',0,80),('La/f%04d.jpg',152,360),('Ld/f%04d.jpg',0,374),('Ld/f%04d.jpg',380,478)]); a,b,h,c,e=at; SL=[b,h,c,e]; X=lambda x: c+round(x*30)
    S=[['k3',0,64],['k1',76,b],['k2',b,h],['kd',h+14,h+80],['ka',h+86,c],['k0',c,X(1.1)],['k4',X(1.2),X(3.7)],['k5',X(4.15),X(5.55)],['kb',X(5.7),X(7.6)],['kc',X(7.7),X(10.1)],['k6',X(10.3),X(11.6)],['k7',e,9999]]
    K=[[Z+'knock.wav',c/30+x,.35] for x in (2.12,2.82,3.52,6.12,6.82,7.52,8.22,8.9)]+[[Z+'pop.wav',h/30+x,.28] for x in (2.75,2.95,3.12,3.28,3.42,3.58,3.72,3.88,4.02,4.18,4.34,4.5,4.68,4.86,5.05,5.25)]
    P={'out':'meet-cream-legbar','crf':18,'sounds':K+[['hens/hen5.mp3',.4,.7],[Z+'swish.wav',2.0,.4],[Z+'knock.wav',2.35,.5],['hens/hen1.mp3',2.45,1.0],['hens/hen4.mp3',4.0,.8],['hens/hen5.mp3',b/30+1,.7],['hens/hen1.mp3',h/30+.5,1.0],[Z+'pop.wav',h/30+.75,.6],['hens/hen3.mp3',h/30+3.0,1.0],['hens/hen2.mp3',h/30+4.3,1.0],['hens/hen4.mp3',h/30+6.2,.9],['hens/hen2.mp3',c/30+.3,.9],['farm/chicks2.mp3',c/30+2.0,.9],['farm/chicks3.mp3',c/30+3.0,.8],['hens/hen3.mp3',c/30+4.0,1.0],['farm/chicks2.mp3',c/30+6.0,.9],[Z+'swish.wav',c/30+6.4,.4],['farm/chicks3.mp3',c/30+7.7,.9],['hens/hen3.mp3',c/30+9.3,1.0],['farm/chicks1.mp3',c/30+11.6,.9],['hens/hen5.mp3',e/30+.5,.8],['farm/chicks2.mp3',e/30+1.2,.7],['hens/hen1.mp3',e/30+2.2,.7]]}
elif which=='R':      # ("… you have friends", 1 Jan 2027: igflock.mjs friends: visit 132, kids 110; boxes 110, party 116, photo 132; the friend: the lady farmer)
    n,at=seq('cR',[('Fa/f%04d.jpg',0,128),('Fa/f%04d.jpg',132,240),('Fa/f%04d.jpg',242,348),('F_fr/f%04d.jpg',352,466),('Fb/f%04d.jpg',0,132)]); a,b,c,d,e=at; SL=at[1:]
    S=[['p0',0,46],['p1',50,b],['p2',b,c],['p3',c,d],['p4',d,e],['w6',e+96,9999]]
    P={'out':'chicken-person-friends','crf':19,'dusk':[[d,e]],'sunset':1,'skyref':'/tmp/claude-0/t2/F_fr/f0352.jpg','mill':[100,235,245],'hold':40,'photo':[e+88,0],'sounds':[['hens/hen1.mp3',1.2,.8],['hens/hen5.mp3',2.1,.9],['hens/hen4.mp3',3.5,.8],[Z+'strip.wav',b/30+1.0,.8],['hens/hen2.mp3',b/30+2.0,.9],['hens/hen3.mp3',c/30+1.5,.9],['hens/hen5.mp3',c/30+2.6,.9],['hens/hen1.mp3',c/30+3.0,.8],['hens/hen4.mp3',d/30+1.7,.9],['hens/hen2.mp3',d/30+2.1,.9],['hens/hen5.mp3',d/30+3.1,.8],['hens/hen3.mp3',e/30+2.0,1.0],[Z+'click.wav',(e+88)/30,1.0],['hens/hen6.mp3',e/30+3.9,.8]]}
elif which=='U':      # ("Hop up!": igfollow.js; Ha: take 271, one shot; Hb: perch 106, later 146; three hours later in the evening)
    n,at=seq('cU',[('F_hop/f%04d.jpg',0,267),('F_hop/f%04d.jpg',273,375),('F_hop/f%04d.jpg',377,521)]); a,b,c=at; SL=[b,c]
    S=[['u0',0,56],['u1',56,94],['u2',120,176],['u3',176,b],['u4',b,c],['u5',c,9999]]
    Zs=[['igphotos/z.png',c+a0,[[0,x,y,.2,0,0],[.35,x+dx*8,y-26,.42,8*dx,1],[1.1,x+dx*34,y-120,.72,-8*dx,.95],[1.4,x+dx*30,y-155,.8,6*dx,0]]] for a0,x,y,dx in [(8,790,1080,1),(24,300,1090,-1),(112,790,1080,1),(122,300,1090,-1)]]      # (while they sleep, not while he looks up)
    P={'out':'hop-up','crf':18,'dusk':[[c,9999]],'mill':[86,236,350],'sunset':1,'dusklift':0.7,'sprites':Zs,'sounds':[['hens/hen1.mp3',.9,.9],['hens/hen3.mp3',3.02,1.2],[Z+'swish.wav',3.1,.7],[Z+'pop.wav',3.9,.8],['hens/hen5.mp3',7.6,.9],['hens/hen2.mp3',b/30+2.4,1.0],['hens/hen4.mp3',c/30+2.95,.6]]}
elif which=='C':      # ("Come here!": igflock.mjs film come: come 232, corn 196; her behind him no more: she's in front all along)
    n,at=seq('cC',[('Fcm/f%04d.jpg',0,232),('Fcn/f%04d.jpg',0,196)]); a,b=at; SL=[b]
    S=[['c0',0,76],['c1',80,150],['c2',174,b],['c3',b,b+70],['c4',b+96,9999]]
    P={'out':'come-here','crf':18,'sounds':[['hens/hen1.mp3',1.0,.9],['hens/hen5.mp3',2.5,.8],['hens/hen4.mp3',5.2,.9],['hens/hen3.mp3',7.15,.9],[Z+'corn.wav',b/30+.2,1.0],['hens/hen2.mp3',b/30+.85,1.0],['hens/hen1.mp3',b/30+2.4,.8],['hens/hen5.mp3',b/30+2.9,.8],['hens/hen4.mp3',b/30+3.4,.8],['hens/hen6.mp3',b/30+5.1,1.0]]}
elif which=='Q':      # ("Meet the Polish hen": Pa: meet 104, hair 104, surprise 132, end 126; Pb her windmill)
    n,at=seq('cQ',[('Pa/f%04d.jpg',0,98),('Pb/hello_%04d.jpg',0,172),('Pa/f%04d.jpg',104,202),('Pc/f%04d.jpg',0,130),('Pa/f%04d.jpg',340,464)]); a,b,c,d,e=at; SL=[b,c,d,e]
    S=[['p0',0,b],['p1',b,b+84],['p2',b+84,c],['p3',c,d],['p4',d,d+58],['p5',d+58,e],['p6',e,9999]]
    P={'out':'meet-polish','crf':18,'lift':0.8,'sounds':[['hens/hen1.mp3',.3,1.0],['hens/hen5.mp3',b/30+1,.8],['hens/hen2.mp3',c/30+.7,.9],['hens/hen4.mp3',d/30+1.7,.9],['hens/hen3.mp3',d/30+2.05,1.3],['hens/hen6.mp3',e/30+1.7,1.0]]}
else:
    # (31 Dec, 16:41, Audrey: "love it but I am concerned the reference with the dark could be racist … Maybe also say where this breed comes from": her house from Java, the good luck)
    n,at=seq('cY',[('Y1/f%04d.jpg',0,98),('J/hello_%04d.jpg',0,176),('Y1/f%04d.jpg',104,202),('Y1/f%04d.jpg',238,350),('Y1/f%04d.jpg',354,484)]); a,b,c,d,e=at; SL=[b,c,d,e]
    S=[['y0',0,b],['y5',b,b+90],['y6',b+90,c],['y1',c,d],['y3',d,e],['y4',e,9999]]
    P={'out':'meet-ayam-cemani','crf':18,'lift':1.1,'sounds':[['hens/hen1.mp3',.3,1.0],['hens/hen5.mp3',(b+30)/30,.8],['hens/hen2.mp3',c/30+.6,.9],['hens/hen3.mp3',d/30+2.6,1.1],['hens/hen6.mp3',e/30+1.2,1.0]]}
P={'frames':[D+'c'+which+'/f*.jpg'],'signs':[[w+k+'.png',a,min(b,n)] for k,a,b in S],'slides':SL,'slide':13,'start':16.98,'tempo':0.989,'preset':'slow','still':True,**P}
P['out']='/tmp/claude-0/out/instagram/'+P['out']+'.mp4'; P['sounds']+=[[Z+'swish.wav',s/30-.04,.32] for s in SL]; json.dump(P,open(D+f'plan{which}.json','w')); print(n,round(n/30,1),S)
