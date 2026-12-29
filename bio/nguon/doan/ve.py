# ve.py: đọc MNIST; vẽ lại nét chữ đúng như trang sẽ vẽ (nét đều, khung 20x20, đặt theo trọng tâm). Bốn tệp MNIST nằm trong package/data/: lấy bằng `npm pack mnist-data` rồi giải nén
import numpy as np, os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'package/data/')
def doc(ten): 
    a=np.frombuffer(open(D+f'{ten}-images-idx3-ubyte','rb').read(),np.uint8)[16:].reshape(-1,28,28); return a,np.frombuffer(open(D+f'{ten}-labels-idx1-ubyte','rb').read(),np.uint8)[8:]
Y,X=np.mgrid[0:28,0:28].astype(np.float32)
def to(doan,r):                       # doan: [n,4] đoạn thẳng x0,y0,x1,y1 trong khung 28x28 → ảnh 0..1
    x0,y0,x1,y1=[doan[:,i][:,None,None] for i in range(4)]; dx,dy=x1-x0,y1-y0; L=dx*dx+dy*dy; t=np.clip(((X-x0)*dx+(Y-y0)*dy)/np.where(L==0,1,L),0,1); d=np.sqrt((X-x0-t*dx)**2+(Y-y0-t*dy)**2).min(0); return np.clip(r+.5-d,0,1)
def chuan(doan,r=1.3):                # đưa về khung: cạnh dài 20 điểm, trọng tâm ở giữa. Giống hệt phần JS
    x=doan[:,[0,2]]; y=doan[:,[1,3]]; w,h=np.ptp(x),np.ptp(y); k=(20-2*r)/max(w,h,1e-6); q=np.empty_like(doan); q[:,[0,2]]=(x-(x.min()+x.max())/2)*k+13.5; q[:,[1,3]]=(y-(y.min()+y.max())/2)*k+13.5; a=to(q,r); s=a.sum(); cx,cy=(a*X).sum()/s,(a*Y).sum()/s; q[:,[0,2]]+=13.5-cx; q[:,[1,3]]+=13.5-cy; return to(q,r)
