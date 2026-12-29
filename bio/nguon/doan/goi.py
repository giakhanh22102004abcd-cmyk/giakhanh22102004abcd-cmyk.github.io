# goi.py <guess.js>: đóng mạng thành guess.js (số nguyên 8 bit)
import numpy as np, base64, json, sys, os
O=os.path.dirname(os.path.abspath(__file__))+'/'; z=dict(np.load(O+'mang.npz')); TEN=['c1','b1','c2','b2','c3','b3','d','bd']; thang={}; ma=b''; hinh=[]
for t in TEN: w=z[t]; s=float(np.abs(w).max()/127); q=np.clip(np.round(w/s),-127,127).astype(np.int8); thang[t]=float(f'{s:.6g}'); ma+=q.tobytes(); hinh.append([t,*w.shape])
m=open(O+'guess.mau.js',encoding='utf-8').read(); so=sum(z[t].size for t in TEN)
m=m.replace('@SO@',f'{so:,}').replace('@HINH@',json.dumps(hinh).replace('"',"'")).replace('@THANG@','{'+', '.join(f'{k}: {v}' for k,v in thang.items())+'}').replace('@MA@',base64.b64encode(ma).decode()); open(sys.argv[1],'w',encoding='utf-8').write(m); print(len(m),'ký tự')
