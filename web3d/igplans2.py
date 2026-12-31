import json,math
src=open('/tmp/claude-0/t2/link.py').read(); exec(src[:src.index("if sys.argv[1]=='A'")])
SW0=10; EGG2=(720,760); w=D+'w/'; Z='../../../../..'+D; which=sys.argv[1]
if which=='A':
    n=seq('cA',[('A_hook/f%04d.jpg',0,84),('A_night/f%04d.jpg',0,98),('A_eggs/f%04d.jpg',0,98),('A_sorry/f%04d.jpg',0,98),('A_math/f%04d.jpg',0,238)])
    S=[['a0',0,84],['a1',84,182],['a2',182,280],['a3',280,378],['a4',378,441],['a5',441,518],['a6',518,999]]; SL=[84,182,280,378]
    P={'out':'chicken-person','dusk':[[84,182]],'slide':13,'sounds':[['hens/hen1.mp3',.2,1.2],['hens/hen4.mp3',6.3,.8],['hens/hen3.mp3',14.9,.9],['hens/hen2.mp3',15.6,.9],['hens/hen6.mp3',16.3,.8]]}
elif which=='B':
    # hello 84, hug 84, lay 182 (from 14), grow 322 as one shot, swing 140, home 98
    a=0; T=[]; 
    for m in (84,84,182,308,140,98): T.append(a); a+=m
    n=seq('cB',[('B_hello/hello_%04d.jpg',0,84),('../ig/F4/f%04d.jpg',172,256),('B_lay/f%04d.jpg',14,196),('B_grow/grow_%04d.jpg',2,310),('C_swing/swing_%04d.jpg',SW0,SW0+140),('B_home/home_%04d.jpg',4,102)])
    sell=T[2]+int(4.7*30)-14; S=[['b8',0,T[1]],['b1',T[1],T[2]],['b2',T[2],sell],['b3',sell,T[3]],['b4',T[3],T[4]],['b9',T[4],T[5]],['b6',T[5],1999]]; SL=T[1:]
    i=src.index('    spr=[]'); j=src.index('    up=lambda'); c0=T[2]+int(5.55*30)-14; code='\n'.join(l[4:] for l in src[i:j].split('\n')).replace('210+int','c0+int'); EGG=EGG2; exec(code)
    up=lambda k:(T[3]-2+10+74*k+34)/30
    P={'out':'life-on-the-farm','crf':20,'slide':13,'sprites':spr,'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen5.mp3',3.6,.8],['hens/hen4.mp3',(T[2]-14+3.5*30)/30,1.2],[Z+'coin.wav',c0/30,1.0],['hens/hen2.mp3',(T[4]+50)/30,.9]]+[[Z+'pop.wav',up(k),.8] for k in range(4)]}
else:
    a=json.load(open(D+'C_x1/xylo.json')); b=json.load(open(D+'C_x2/xylo.json')); A0=0; A1=92; h=[k for k in range(1,len(b)) if b[k].get('hit') and not b[k-1].get('hit') and b[k].get('learnt')][:14]; h1=[k for k in range(1,len(a)) if a[k].get('hit') and not a[k-1].get('hit')]
    B0=max(0,h[0]-22); B1=min(len(b),h[-1]+52); print('hits',h1,h,len(b)); T=[int(c) for c in '00445543322110']
    n=seq('cX',[('C_x1/xylo_%04d.jpg',A0,A1),('C_x2/xylo_%04d.jpg',B0,B1)]); at=lambda k:(A1+k-B0)/30
    S=[['x0',0,46],['x1',46,A1],['x2',A1,A1+h[7]-B0],['x3',A1+h[7]-B0,999]]; SL=[A1]
    P={'out':'hen-xylophone','crf':18,'music':'farm/day.mp3','start0':4,'gain':.5,'sounds':[[Z+'knock.wav',h1[0]/30,1.1],[Z+'sad.wav',h1[1]/30,.9],['hens/hen3.mp3',2.1,1.3]]+[[Z+f'x{T[q]}.wav',at(k),1.0] for q,k in enumerate(h)]+[['hens/hen1.mp3',at(h[-1])+.75,1.3]]}
c={'A':'cA','B':'cB','X':'cX'}[which]
P={'frames':[D+c+'/f*.jpg'],'signs':[[w+a+'.png',x,y] for a,x,y in S],'slides':SL,'start':P.pop('start0',16.98),'tempo':0.989,'crf':17,'preset':'slow','still':True,**P}; P['out']='/tmp/claude-0/out/instagram/'+P['out']+'.mp4'; P['sounds']+=[[Z+'swish.wav',s/30-.04,.32] for s in SL]
json.dump(P,open(D+f'plan{which}.json','w')); print(n,n/30)
