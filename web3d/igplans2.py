import os,sys,glob,json
D='/tmp/claude-0/t2/'
EGG=(868,700)
def seq(out,parts):
    os.makedirs(D+out,exist_ok=True); [os.remove(f) for f in glob.glob(D+out+'/*')]; n=0
    for pat,a,b in parts:
        for i in range(a,b): os.symlink(D+(pat%i),D+out+f'/f{n:04d}.jpg'); n+=1
    return n
if sys.argv[1]=='A':
    n=seq('cA',[('A_hook/f%04d.jpg',0,56),('A_night/f%04d.jpg',0,70),('A_eggs/f%04d.jpg',0,70),('A_sorry/f%04d.jpg',10,80),('A_math/f%04d.jpg',0,196)])
    w=D+'w/'; S=[['a0',0,56],['a1',56,126],['a2',126,196],['a3',196,266],['a4',266,320],['a5',320,378],['a6',378,999]]
    P={'frames':[D+'cA/f*.jpg'],'out':'/tmp/claude-0/out/instagram/chicken-person.mp4','signs':[[w+a+'.png',b,c] for a,b,c in S],'start':16.98,'tempo':0.989,'crf':16,'preset':'slow','still':True,'dusk':[[56,126]],
     'sounds':[['hens/hen1.mp3',.35,1.2],['hens/hen4.mp3',4.4,.8],['hens/hen3.mp3',10.75,1.0],['hens/hen2.mp3',11.3,1.0],['hens/hen6.mp3',11.7,.9]]}
else:
    n=seq('cB',[('B_day/hello_%04d.jpg',0,56),('B_day/hug_%04d.jpg',4,74),('B_lay/f%04d.jpg',20,132)]+[('B_grow/grow%d_%%04d.jpg'%k,6,48) for k in (1,2,3,4)]+[('B_grow/home_%04d.jpg',0,84)])
    w=D+'w/'; S=[['b0',0,56],['b1',56,126],['b2',126,194],['b3',194,238],['b4',238,406],['b6',406,999]]
    spr=[]
    import math,random; random.seed(8); X0,Y0=EGG
    for k in range(9):
        d=random.uniform(0,.22); vx=random.uniform(-520,240)*(1 if k%2 else .7)-60; vy=-random.uniform(620,1050); sc=random.uniform(.62,.95); sp=random.uniform(5,9); ph=random.uniform(0,6); ks=[]; fl=random.uniform(1130,1290); dead=None
        for j in range(33):
            t=j/30; y=Y0+vy*t+1500*t*t; x=X0+vx*t
            if y>fl and dead is None: dead=t
            if dead is not None: u=t-dead; x=X0+vx*(dead+u*.35); y=fl-abs(math.sin(u*9))*60*math.exp(-u*5)
            al=1 if t<.95 else max(0,1-(t-.95)/.12); ks.append([round(t,3),x,y,sc*min(1,.3+t/.12),math.sin(ph+t*3)*14,al,max(.16,abs(math.cos(ph+sp*t))) if dead is None else max(.55,abs(math.cos(ph)))])
        spr.append([D+'coin.png',210+int(d*30),ks])
    up=lambda i:(238+42*i+11)/30
    A='../../../../..'+D
    P={'frames':[D+'cB/f*.jpg'],'out':'/tmp/claude-0/out/instagram/farm-in-15-seconds.mp4','signs':[[w+a+'.png',b,c] for a,b,c in S],'start':16.98,'tempo':0.989,'crf':20,'preset':'slow','still':True,'sprites':spr,
     'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen5.mp3',2.6,.8],['hens/hen4.mp3',5.0,1.2],[A+'coin.wav',6.97,1.0]]+[[A+'pop.wav',up(i),.8] for i in range(4)]}
json.dump(P,open(D+f'plan{sys.argv[1]}.json','w')); print(n,n/30)
