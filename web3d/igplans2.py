import json,math
src=open('/tmp/claude-0/t2/link.py').read(); exec(src[:src.index("if sys.argv[1]=='A'")])
SW0=14; w=D+'w/'; Z='../../../../..'+D; which=sys.argv[1]
if which=='A':
    n=seq('cA',[('A_hook/f%04d.jpg',0,56),('A_night/f%04d.jpg',0,70),('A_eggs/f%04d.jpg',0,70),('A_sorry/f%04d.jpg',10,80),('A_math/f%04d.jpg',0,196)])
    S=[['a0',0,56],['a1',56,126],['a2',126,196],['a3',196,266],['a4',266,316],['a5',316,378],['a6',378,999]]; SL=[56,126,196,266]
    P={'out':'chicken-person','dusk':[[56,126]],'sounds':[['hens/hen1.mp3',.2,1.2],['hens/hen4.mp3',4.4,.8],['hens/hen3.mp3',10.75,.9],['hens/hen2.mp3',11.3,.9],['hens/hen6.mp3',11.7,.8]]}
elif which=='B':
    n=seq('cB',[('B_day/hello_%04d.jpg',0,56),('../ig/F4/f%04d.jpg',182,252),('B_lay/f%04d.jpg',20,132)]+[('B_grow/grow%d_%%04d.jpg'%k,6,48) for k in (1,2,3,4)]+[('C_swing/swing_%04d.jpg',SW0,SW0+112),('B_grow/home_%04d.jpg',0,84)])
    S=[['b8',0,56],['b1',56,126],['b2',126,194],['b3',194,238],['b4',238,406],["b9",406,518],["b6",518,999]]; SL=[56,126,238,406,518]
    i=src.index('    spr=[]'); j=src.index('    up=lambda'); exec('\n'.join(l[4:] for l in src[i:j].split('\n')))
    P={'out':'farm-in-20-seconds','crf':20,'sprites':spr,'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen5.mp3',2.6,.8],['hens/hen4.mp3',5.0,1.2],[Z+'coin.wav',6.97,1.0],['hens/hen2.mp3',14.4,.9]]+[[Z+'pop.wav',(238+42*i+11)/30,.8] for i in range(4)]}
else:
    a=json.load(open(D+'C_x1/xylo.json')); b=json.load(open(D+'C_x2/xylo.json')); A0=0; A1=92; h=[k for k in range(1,len(b)) if b[k].get('hit') and not b[k-1].get('hit') and b[k].get('learnt')][:14]; h1=[k for k in range(1,len(a)) if a[k].get('hit') and not a[k-1].get('hit')]
    B0=max(0,h[0]-22); B1=min(len(b),h[-1]+52); print('hits',h1,h,len(b)); T=[int(c) for c in '00445543322110']
    n=seq('cX',[('C_x1/xylo_%04d.jpg',A0,A1),('C_x2/xylo_%04d.jpg',B0,B1)]); at=lambda k:(A1+k-B0)/30
    S=[['x0',0,46],['x1',46,A1],['x2',A1,A1+h[7]-B0],['x3',A1+h[7]-B0,999]]; SL=[A1]
    P={'out':'hen-xylophone','crf':18,'music':'farm/day.mp3','start0':4,'gain':.5,'sounds':[[Z+'knock.wav',h1[0]/30,1.1],[Z+'sad.wav',h1[1]/30,.9],['hens/hen3.mp3',2.1,1.3]]+[[Z+f'x{T[q]}.wav',at(k),1.0] for q,k in enumerate(h)]+[['hens/hen1.mp3',at(h[-1])+.75,1.3]]}
c={'A':'cA','B':'cB','X':'cX'}[which]
P={'frames':[D+c+'/f*.jpg'],'signs':[[w+a+'.png',x,y] for a,x,y in S],'slides':SL,'start':P.pop('start0',16.98),'tempo':0.989,'crf':17,'preset':'slow','still':True,**P}; P['out']='/tmp/claude-0/out/instagram/'+P['out']+'.mp4'; P['sounds']+=[[Z+'swish.wav',s/30-.04,.32] for s in SL]
json.dump(P,open(D+f'plan{which}.json','w')); print(n,n/30)
