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
if which=='F':
    log=json.load(open(D+'L1/lesson.json')); f=lambda k,frm=0: next(i for i in range(frm,len(log)) if k in log[i]['nm'])
    A=f('lesson/panic')-62; e=len(log); n,at=seq('cF',[('L1/lesson_%04d.jpg',A,min(e,A+int(sys.argv[2]) if len(sys.argv)>2 else e))])
    p=f('lesson/panic')-A; l2=[i for i in range(len(log)) if log[i]['hat']][0]-A; c=f('lesson/near')-A; end=f('lesson/path',c+A)-A-34
    S=[['f0',0,p+8],['f1',p+8,p+92],['f2',p+92,l2+4],['f3',l2+4,c+4],['f4',c+4,end+30],['f5',end+30,9999]]; SL=[]
    P={'out':'follow-me','crf':20,'sounds':[['hens/hen1.mp3',.5,1.0],['hens/hen3.mp3',p/30+.1,1.2],['hens/hen2.mp3',(p+84)/30,1.0],[Z+'swish.wav',l2/30,.9],['hens/hen5.mp3',(c+20)/30,1.0]]}
elif which=='S':
    n,at=seq('cS',[('S1/swing_%04d.jpg',0,98),('S2/swing_%04d.jpg',0,84),('S3/swing_%04d.jpg',0,84),('S4/swing_%04d.jpg',0,154)]); SL=at[1:]
    S=[[k,a,b] for k,a,b in zip(['s0','s1','s2','s3'],at,at[1:]+[9999])]; P={'bright':[[0,at[1],1.2],[at[3],9999,1.45]],'out':'splash-swing','crf':19,'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen4.mp3',at[1]/30+.6,.8],['hens/hen3.mp3',at[2]/30+.7,1.1]]}
elif which=='H':
    n,at=seq('cH',[('H1/hello_%04d.jpg',0,84),('H2/dust_%04d.jpg',0,280)]); SL=at[1:]; a=at[1]
    S=[['h0',0,a],['h1',a,a+112],['h2',a+112,9999]]; P={'out':'hot-chocolate-bath','crf':20,'sounds':[['hens/hen1.mp3',.4,1.0],['hens/hen5.mp3',a/30+.5,.9],[Z+'pop.wav',a/30+1.9,.6],['hens/hen3.mp3',(a+118)/30,1.0]]}
else:
    n,at=seq('cY',[('Y1/f%04d.jpg',0,98),('Y1/f%04d.jpg',104,202)]+[('Y1/f%04d.jpg',237,238)]*98+[('Y1/f%04d.jpg',238,350),('Y1/f%04d.jpg',354,484)]); at=[0,98,196,294,406]; SL=at[1:]
    EY=json.load(open(D+'eyes.json')); S=[[k,a,b] for k,a,b in zip(['y0','y1','y2','y3','y4'],at,at[1:]+[9999])]
    P={'out':'meet-ayam-cemani','crf':18,'lift':1.1,'night':[[at[2]+13,at[3]+13,EY]],'sounds':[['hens/hen1.mp3',.3,1.0],['hens/hen2.mp3',at[1]/30+.6,.9],['hens/hen4.mp3',at[2]/30+1.5,1.0],['hens/hen3.mp3',at[3]/30+2.6,1.1],['hens/hen6.mp3',at[4]/30+1.2,1.0]]}
P={'frames':[D+'c'+which+'/f*.jpg'],'signs':[[w+k+'.png',a,min(b,n)] for k,a,b in S],'slides':SL,'slide':13,'start':16.98,'tempo':0.989,'preset':'slow','still':True,**P}
P['out']='/tmp/claude-0/out/instagram/'+P['out']+'.mp4'; P['sounds']+=[[Z+'swish.wav',s/30-.04,.32] for s in SL]; json.dump(P,open(D+f'plan{which}.json','w')); print(n,round(n/30,1),S)
