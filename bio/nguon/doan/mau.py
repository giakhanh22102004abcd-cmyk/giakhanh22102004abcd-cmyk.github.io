# mau.py: những kiểu viết số hay gặp mà MNIST ít có (số 1 có mũ và chân, số 7 gạch ngang, số 4 kín, số 9 thẳng chân…): nét mẫu, bẻ cong ngẫu nhiên
import numpy as np; from ve import *; from multiprocessing import Pool
def cung(cx,cy,rx,ry,a,b,n=14): t=np.linspace(np.radians(a),np.radians(b),n); return [(cx+rx*np.cos(u),cy+ry*np.sin(u)) for u in t]
def nets(so,g):
    R=g.uniform; c=lambda *k:k[g.integers(len(k))]
    if so==0: return [cung(.5,.5,R(.24,.42),.5,-90+R(-30,30),270+R(-25,25),26)]
    if so==1: return c([[(.5,0),(.5,1)]],[[(R(.15,.32),R(.18,.34)),(.55,0),(.55,1)]],[[(R(.15,.32),R(.18,.34)),(.55,0),(.55,1)],[(R(.15,.28),1),(R(.8,.95),1)]],[[(R(.55,.72),0),(R(.35,.5),1)]])
    if so==2: return c([cung(.5,.28,.36,.28,190,360+R(0,20))+[(R(.6,.8),.5),(.12,1),(R(.85,1),R(.94,1.02))]],[cung(.5,.28,.36,.28,190,370)+[(.5,.72),(.14,.94)]+cung(.24,.9,.12,.09,180,-90,8)+[(.55,.92),(.9,1)]])
    if so==3: return c([cung(.45,.26,.34,.26,200,450,14)+cung(.45,.74,.40,.27,-90,160,16)],[[(.15,.02),(.8,.02),(.42,.4)]+cung(.42,.7,.38,.30,-80,160,16)])
    if so==4: return c([[(.55,0),(.08,.66),(.95,.66)],[(.7,R(.3,.45)),(.7,1)]],[[(.72,1),(.72,0),(.08,.68),(.98,.68)]],[[(.2,0),(.14,.52),(.86,.52)],[(.78,R(0,.1)),(.76,1)]])
    if so==5: return c([[(.85,.02),(.24,.02),(.18,.42)]+cung(.46,.68,.36,.31,-120,150,16)],[[(.24,.04),(.19,.42)]+cung(.46,.68,.36,.31,-120,150,16),[(.24,.03),(.86,.02)]])
    if so==6: return c([[(R(.6,.8),0),(.3,.38)]+cung(.5,.72,.32,.28,200,-170,20)],[cung(.72,.42,.52,.44,-95,-190,10)+cung(.5,.72,.32,.28,180,-180,20)])
    if so==7: return c([[(.08,.04),(.9,.04),(R(.3,.5),1)]],[[(.08,.04),(.9,.04),(R(.3,.5),1)],[(R(.2,.35),R(.46,.56)),(R(.78,.95),R(.46,.56))]],[[(.1,.2),(.1,.04),(.9,.04),(R(.3,.5),1)]],[[(.08,.04),(.9,.04)]+[(.6,.5),(R(.42,.52),1)],[(.3,.52),(.85,.5)]])
    if so==8: return c([cung(.5,.25,.27,.25,-60,-90-330,16)+cung(.5,.75,.34,.25,-90,270,20)],[cung(.5,.25,.27,.25,-20,-200,10)+[(.5,.5)]+cung(.5,.75,.33,.25,-40,200,14)+[(.5,.5),(.76,.22)]])
    return c([cung(.46,.28,.32,.28,-20,-370,20)+[(R(.72,.82),.3),(R(.6,.8),1)]],[cung(.46,.28,.32,.28,-10,-360,20)+[(.78,.28),(.78,.6)]+cung(.44,.72,.34,.28,0,130,10)],[cung(.46,.28,.32,.28,0,-360,20)+[(.78,.28),(.78,1)]])
def mot(i):
    g=np.random.default_rng(900000+i); so=i%10; T=[np.array(n,np.float32) for n in nets(so,g)]; a=np.radians(g.normal(0,8)); s=g.normal(0,.13); kx=g.uniform(.55,1.05); M=np.array([[np.cos(a)*kx,-np.sin(a)+s],[np.sin(a)*kx,np.cos(a)]],np.float32); f=g.uniform(.6,2.2,(2,2)); p=g.uniform(0,6.3,(2,2)); h=g.normal(0,.030,(2,2)); d=[]
    for q in T:
        if len(q)<8:                 # đoạn thẳng: thêm điểm ở giữa để còn bẻ cong
            q=np.concatenate([np.linspace(u,v,6,endpoint=False) for u,v in zip(q[:-1],q[1:])]+[q[-1:]])
        q=q+np.stack([sum(h[0,k]*np.sin(6.3*f[0,k]*q[:,k]+p[0,k]) for k in(0,1)),sum(h[1,k]*np.sin(6.3*f[1,k]*q[:,k]+p[1,k]) for k in(0,1))],1)+g.normal(0,.006,q.shape); q=q@M.T; d.append(np.concatenate([q[:-1],q[1:]],1))
    return (chuan(np.concatenate(d).astype(np.float32)*20,g.uniform(1.0,1.75))*255).astype(np.uint8)
if __name__=='__main__':
    with Pool(2) as p: b=np.stack(p.map(mot,range(24000),chunksize=300))
    np.save('mau.npy',b); np.save('mau-so.npy',np.arange(24000)%10); print(b.shape)
    from PIL import Image
    t,_=doc('t10k'); n=np.load('net-t10k.npy'); K=np.zeros((28*8,28*24),np.uint8)
    for k in range(24): K[0:28,k*28:k*28+28]=t[k]; K[28:56,k*28:k*28+28]=n[k]
    for k in range(24*6): K[56+28*(k//24):84+28*(k//24),(k%24)*28:(k%24)*28+28]=b[k]
    Image.fromarray(255-K).resize((28*24*2,28*8*2),0).save('xem.png')
