# xuong.py: từ mỗi chữ số MNIST lấy xương nét rồi vẽ lại bằng nét đều → bộ ảnh giống người vẽ bằng ngón tay
import numpy as np, sys; from multiprocessing import Pool; from skimage.morphology import skeletonize; from ve import *
def noi(anh):                         # các đoạn nối những điểm xương kề nhau
    k=skeletonize(anh>90); ys,xs=np.nonzero(k); S=set(zip(xs.tolist(),ys.tolist())); d=[]
    for x,y in S:
        for u,v in ((1,0),(0,1),(1,1),(-1,1)):
            if (x+u,y+v) in S and not (u and v and ((x+u,y) in S or (x,y+v) in S)): d.append((x,y,x+u,y+v))
    return np.array(d or [(13,8,13,20)],np.float32)
def mot(a): i,anh=a; rng=np.random.default_rng(i); return (chuan(noi(anh),rng.uniform(1.0,1.75))*255).astype(np.uint8)
if __name__=='__main__':
    for ten in('train','t10k'):
        a,_=doc(ten); 
        with Pool(2) as p: b=np.stack(p.map(mot,list(enumerate(a)),chunksize=500))
        np.save(f'net-{ten}.npy',b); print(ten,b.shape,b.mean()/255,a.mean()/255,flush=True)
