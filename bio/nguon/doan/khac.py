# khac.py: những thứ không phải chữ số (lớp thứ 11): chữ cái, hình, nguệch ngoạc
import numpy as np; from ve import *; from mau import cung; from multiprocessing import Pool
CHU={'A':[[(0,1),(.5,0),(1,1)],[(.2,.62),(.8,.62)]],'E':[[(.9,0),(0,0),(0,1),(.9,1)],[(0,.5),(.7,.5)]],'F':[[(.9,0),(0,0),(0,1)],[(0,.5),(.7,.5)]],'H':[[(0,0),(0,1)],[(1,0),(1,1)],[(0,.5),(1,.5)]],'K':[[(0,0),(0,1)],[(.9,0),(0,.55),(.9,1)]],'M':[[(0,1),(0,0),(.5,.6),(1,0),(1,1)]],'N':[[(0,1),(0,0),(1,1),(1,0)]],'T':[[(0,0),(1,0)],[(.5,0),(.5,1)]],'V':[[(0,0),(.5,1),(1,0)]],'W':[[(0,0),(.25,1),(.5,.4),(.75,1),(1,0)]],'X':[[(0,0),(1,1)],[(1,0),(0,1)]],'Y':[[(0,0),(.5,.5),(1,0)],[(.5,.5),(.5,1)]],'P':[[(0,1),(0,0)]+cung(.3,.27,.6,.27,-90,90)+[(0,.54)]],'R':[[(0,1),(0,0)]+cung(.3,.25,.6,.25,-90,90)+[(0,.5),(.9,1)]],'+':[[(0,.5),(1,.5)],[(.5,0),(.5,1)]],'tam':[[(.5,0),(1,1),(0,1),(.5,0)]],'vuong':[[(0,0),(1,0),(1,1),(0,1),(0,0)]],'sao':[[(.5,0),(.8,1),(0,.38),(1,.38),(.2,1),(.5,0)]],'v':[[(0,.55),(.35,1),(1,0)]],'=':[[(0,.3),(1,.3)],[(0,.7),(1,.7)]],'?':[cung(.5,.26,.34,.26,180,430)+[(.5,.7)],[(.5,.95),(.5,1)]],
 'tim':[cung(.27,.28,.27,.28,20,-180,10)+[(.5,1),(1,.3)]+cung(.73,.28,.27,.28,0,-200,10)],'cuoi':[cung(.5,.5,.5,.5,-90,270,24),cung(.5,.52,.28,.26,20,160,8),[(.33,.35),(.33,.42)],[(.67,.35),(.67,.42)]],'@':[cung(.5,.5,.5,.5,0,330,20),cung(.5,.5,.2,.2,0,360,12)]}
def mot(i):
    g=np.random.default_rng(5000000+i)
    if i%5<3: T=[np.array(n,np.float32) for n in CHU[list(CHU)[g.integers(len(CHU))]]]
    elif i%5==3: k=g.integers(4,9); T=[np.cumsum(g.normal(0,.5,(k,2)),0).astype(np.float32)]
    else: t=np.linspace(0,1,40); T=[np.stack([sum(g.normal(0,1/(k+1))*np.sin(6.28*(k+1)*t*g.uniform(.6,1.6)+g.uniform(0,6.3)) for k in range(4)),sum(g.normal(0,1/(k+1))*np.sin(6.28*(k+1)*t*g.uniform(.6,1.6)+g.uniform(0,6.3)) for k in range(4))],1).astype(np.float32)]
    a=np.radians(g.normal(0,10)); M=np.array([[np.cos(a)*g.uniform(.6,1.1),-np.sin(a)],[np.sin(a),np.cos(a)]],np.float32); d=[]
    for q in T:
        if len(q)<10: q=np.concatenate([np.linspace(u,v,5,endpoint=False) for u,v in zip(q[:-1],q[1:])]+[q[-1:]])
        q=(q+g.normal(0,.012,q.shape)+.03*np.sin(6.3*q[:,::-1]*g.uniform(.6,1.8)+g.uniform(0,6)))@M.T; d.append(np.concatenate([q[:-1],q[1:]],1))
    return (chuan(np.concatenate(d).astype(np.float32)*20,g.uniform(1.0,1.75))*255).astype(np.uint8)
if __name__=='__main__':
    with Pool(2) as p: b=np.stack(p.map(mot,range(12000),chunksize=300))
    np.save('khac.npy',b); print(b.shape); from PIL import Image; K=np.zeros((28*4,28*24),np.uint8)
    for k in range(96): K[28*(k//24):28*(k//24)+28,(k%24)*28:(k%24)*28+28]=b[k]
    Image.fromarray(255-K).resize((28*24*2,28*4*2),0).save('xem2.png')
