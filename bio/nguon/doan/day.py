# day.py: dạy một mạng tích chập nhỏ nhận 10 chữ số (và "không phải số"); lưu trọng số
import numpy as np, jax, jax.numpy as jnp, sys, time; from ve import doc
L=dict(num_steps=0); g=np.random.default_rng(1); a,la=doc('train'); t,lt=doc('t10k'); n=np.load('net-train.npy'); nt=np.load('net-t10k.npy'); m=np.load('mau.npy'); lm=np.load('mau-so.npy'); k=np.load('khac.npy')
X=np.concatenate([n,n[::1],a[::2],m[:21000],m[:21000],k[:10800],k[:10800]]); Y=np.concatenate([la,la,la[::2],lm[:21000],lm[:21000],np.full(21600,10)]).astype(np.int32); print('ảnh dạy',X.shape)
THU={'MNIST gốc':(t,lt),'MNIST vẽ lại nét':(nt,lt),'kiểu viết khác':(m[21000:],lm[21000:]),'không phải số':(k[10800:],np.full(1200,10))}
C=(8,16,32)
def khoi(key):
    ks=jax.random.split(key,4); he=lambda k,s:jax.random.normal(k,s)*jnp.sqrt(2/np.prod(s[:-1])); return dict(c1=he(ks[0],(5,5,1,C[0])),b1=jnp.zeros(C[0]),c2=he(ks[1],(3,3,C[0],C[1])),b2=jnp.zeros(C[1]),c3=he(ks[2],(3,3,C[1],C[2])),b3=jnp.zeros(C[2]),d=he(ks[3],(4*4*C[2],11))*.5,bd=jnp.zeros(11))
def mang(p,x,key=None):
    c=lambda x,w,b,s:jax.nn.relu(jax.lax.conv_general_dilated(x,w,(s,s),'SAME',dimension_numbers=('NHWC','HWIO','NHWC'))+b); x=c(x,p['c1'],p['b1'],2); x=c(x,p['c2'],p['b2'],2); x=c(x,p['c3'],p['b3'],2); x=x.reshape(x.shape[0],-1)
    if key is not None: x=x*jax.random.bernoulli(key,.75,x.shape)/.75
    return x@p['d']+p['bd']
yy,xx=jnp.mgrid[0:28,0:28].astype(jnp.float32)
def bien(key,x):                      # xoay, nghiêng, co giãn, dời, gợn sóng
    ks=jax.random.split(key,6); r=jax.random.normal(ks[0])*.13; s=jax.random.normal(ks[1])*.12; kx,ky=1+jax.random.uniform(ks[2],(2,),minval=-.16,maxval=.16); dx,dy=jax.random.uniform(ks[3],(2,),minval=-1.6,maxval=1.6); u,v=xx-13.5,yy-13.5; f=jax.random.uniform(ks[4],(4,),minval=.1,maxval=.32); q=jax.random.normal(ks[5],(4,)); u=u+.7*q[0]*jnp.sin(v*f[0]+q[2]*3); v=v+.7*q[1]*jnp.sin(u*f[1]+q[3]*3)
    uu=(jnp.cos(r)*u+(jnp.sin(r)+s)*v)*kx+13.5+dx; vv=(-jnp.sin(r)*u+jnp.cos(r)*v)*ky+13.5+dy; return jax.scipy.ndimage.map_coordinates(x,[vv,uu],order=1)
BS=256; N=len(X); VONG=int(sys.argv[1]) if len(sys.argv)>1 else 14; TONG=VONG*(N//BS)
def mat(p,x,y,key): l=mang(p,x,key); q=jax.nn.one_hot(y,11)*.95+.05/11; return -(q*jax.nn.log_softmax(l)).sum(1).mean()
@jax.jit
def buoc(p,mo,i,x,y,key):
    k1,k2=jax.random.split(key); x=jax.vmap(bien)(jax.random.split(k1,x.shape[0]),x/255.)[...,None]; l,gr=jax.value_and_grad(mat)(p,x,y,k2); lr=2.5e-3*jnp.minimum(1,i/300)*.5*(1+jnp.cos(jnp.pi*i/TONG))+1e-5; M,V=mo; M=jax.tree.map(lambda a,b:.9*a+.1*b,M,gr); V=jax.tree.map(lambda a,b:.999*a+.001*b*b,V,gr); p=jax.tree.map(lambda w,a,b:w-lr*(a/(1-.9**(i+1))/(jnp.sqrt(b/(1-.999**(i+1)))+1e-8)+1e-3*w),p,M,V); return p,(M,V),l
doan=jax.jit(lambda p,x:mang(p,x[...,None]/255.)); p=khoi(jax.random.PRNGKey(3)); mo=(jax.tree.map(jnp.zeros_like,p),)*2; key=jax.random.PRNGKey(7); i=0; T0=time.time(); print('tham số',sum(v.size for v in p.values()))
def cham(p): return {ten:float((np.concatenate([np.asarray(doan(p,x[j:j+2000].astype(np.float32))).argmax(1) for j in range(0,len(x),2000)])==y).mean()) for ten,(x,y) in THU.items()}
for v in range(VONG):
    th=g.permutation(N)
    for j in range(N//BS): key,k1=jax.random.split(key); h=th[j*BS:j*BS+BS]; p,mo,l=buoc(p,mo,i,jnp.asarray(X[h],jnp.float32),jnp.asarray(Y[h]),k1); i+=1
    print(v+1,f'{float(l):.3f}',{a:round(b*100,2) for a,b in cham(p).items()},f'{time.time()-T0:.0f}s',flush=True)
np.savez('mang.npz',**{a:np.asarray(b) for a,b in p.items()})
