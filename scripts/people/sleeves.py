"""Sleeves that can be seen from close by. The figures of the library have nine corners round the end of a sleeve. Where a
film shows a hand from near, one would see them. After pack.py this file makes the last 17 cm of both sleeves anew: the
shape is measured on the old sleeve, made even, and gets folds, a hem with a seam and a thickness.

  python3 sleeves.py           all of SLEEVES
  python3 sleeves.py hr        one figure

It reads and writes assets/people/<name>.bin. A file that already has such sleeves is left as it is."""
import json,os,struct,sys
import numpy as np
from PIL import Image
SITE=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/people'))+'/'
# end: where the sleeve ends, in metres from the wrist towards the fingers. cuff: the width of a buttoned cuff, 0 for a
# plain hem. fold: how deep the folds are, wave: how far apart. wide: how much wider than the old sleeve its end is.
SLEEVES={
 'grower':dict(end=.004,cuff=.052,fold=.0012,wave=.024),
 'keeper':dict(end=-.006,cuff=.030,fold=.0016,wave=.030),
 'doctor':dict(end=.010,cuff=0,fold=.0012,wave=.036),
 'hr':dict(end=.014,cuff=0,fold=.0013,wave=.038),
 'client':dict(end=.006,cuff=0,fold=.0013,wave=.036),
 'office':dict(end=.003,cuff=.055,fold=.0011,wave=.025),
 'runner':dict(end=.004,cuff=.046,fold=.0017,wave=.030),
}
ss=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(t,float)-a)/(b-a),0,1))
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
AROUND,TOP=30,-.166

def slices(X,Y,T,x,angles,mid):
    """Where rays from the middle meet the outline that the old sleeve has at x: radius, triangle and place in it."""
    a,b,c=T.T;hit=np.zeros((len(angles),5))-1;segs=[]
    for t in range(len(T)):
        i=T[t];d=X[i]-x
        if d.max()<0 or d.min()>0: continue
        ends=[]
        for k in range(3):
            m,n=k,(k+1)%3
            if (d[m]<0)!=(d[n]<0):
                u=d[m]/(d[m]-d[n]);w=np.zeros(3);w[m]=1-u;w[n]=u;ends.append((w@Y[i],w))
        if len(ends)==2: segs.append((t,*ends[0],*ends[1]))
    if not segs: return None
    P=np.array([q[1] for q in segs])-mid;Q=np.array([q[3] for q in segs])-mid;W1=np.array([q[2] for q in segs]);W2=np.array([q[4] for q in segs]);tt=np.array([q[0] for q in segs]);D=Q-P
    for j,g in enumerate(angles):
        w=np.array([np.cos(g),np.sin(g)]);den=D[:,0]*w[1]-D[:,1]*w[0];den=np.where(np.abs(den)<1e-12,1e-12,den);u=(P[:,1]*w[0]-P[:,0]*w[1])/den;r=(P+u[:,None]*D)@w;ok=(u>=-1e-6)&(u<=1+1e-6)&(r>0)
        if ok.any(): k=np.argmax(np.where(ok,r,-1));hit[j]=[r[k],tt[k],*((1-u[k])*W1[k]+u[k]*W2[k])[:2],0]
    return hit

def sleeves(who,o):
    raw=open(SITE+who+'.bin','rb').read();n0=struct.unpack('<I',raw[:4])[0];head=json.loads(raw[4:4+n0]);base=4+n0
    if head.get('sleeves'): print(who,'has its sleeves already');return
    n,q=head['n'],head['at'];take=lambda k,name,c:np.frombuffer(raw,k,c,base+q[name])
    P=take('<i2','pos',n*3).reshape(-1,3)/16e3;N=take('i1','nor',n*4).reshape(-1,4)[:,:3]/127;U=take('<u2','uv',n*2).reshape(-1,2)/65535;J=take('u1','ji',n*4).reshape(-1,4);W=take('u1','jw',n*4).reshape(-1,4)/255;I=take('<u2','ix',head['t']*3).reshape(-1,3).astype(int)
    names=[b[0] for b in head['bones']];M={b[0]:np.array(b[1]).reshape(3,4) for b in head['bones']};D=np.zeros((n,len(names)));np.add.at(D,(np.repeat(np.arange(n),4),J.ravel()),W.ravel())
    start,count,_=next(p for p in head['parts'] if p[2]==0);body=I[start//3:(start+count)//3]
    P,N,U,D=[list(x) for x in (P,N,U,D)];made=[];tones=[]
    px=np.asarray(Image.open(SITE+who+'-body.webp').convert('RGB'))/255.;px=np.where(px<=.04045,px/12.92,((px+.055)/1.055)**2.4)
    for s in ('L_','R_'):
        H,F=M[s+'Hand'],M[s+'Forearm'];h=H[:,3];ax=unit(h-F[:,3]);e1=unit(H[:,1]-H[:,1]@ax*ax);e2=np.cross(ax,e1);pa=np.array(P);x=(pa-h)@ax;yz=np.stack([(pa-h)@e1,(pa-h)@e2],1);da=np.array(D);ua=np.array(U);na=np.array(N)
        arm=da[:,names.index(s+'Hand')]+da[:,names.index(s+'Forearm')]>.5;mine=arm[body].all(1);T=body[mine]
        # Row by row: the middle of the outline, where the seam of the cloth picture runs (every sleeve has one), and the radii from there.
        fine=np.arange(360)/360*2*np.pi;way=lambda a:np.stack([np.cos(a),np.sin(a)],-1);turn=np.arange(AROUND+1)/AROUND*2*np.pi;rows=np.arange(TOP,o['end']+.03,.004);mids=[];seam=[];good=[]
        cloth=lambda g:np.stack([np.array([a[2],a[3],1-a[2]-a[3]])@ua[T[int(a[1])]] for a in g])
        for y in rows:
            m=np.zeros(2);g=None
            for _ in range(4):
                g=slices(x,yz,T,y,fine,m)
                if g is None or (g[:,0]<0).any(): g=None;break
                w=g[:,:1]*way(fine);last_m=m;m=m+(w.max(0)+w.min(0))/2
            if g is None: break
            uv0=cloth(g);jump=np.linalg.norm(np.roll(uv0,-1,0)-uv0,axis=1);good.append(y);mids.append(last_m);seam.append(np.radians(np.argmax(jump)+.5))
        good=np.array(good);mids=np.array(mids);seam=np.unwrap(np.array(seam));last=good[-1]-.002
        def along(A,sg):
            z=np.exp(-.5*((good[:,None]-good[None])/sg)**2);z/=z.sum(1,keepdims=True);return np.tensordot(z,A,1)
        theta=lambda y:float(np.interp(y,good,seam));at=lambda A,y:np.stack([np.interp(y,good,A[:,i]) for i in range(A.shape[1])],-1);AT=np.r_[turn[0]+.022,turn[1:-1],turn[-1]-.022]
        R=np.array([slices(x,yz,T,y,theta(y)+AT,at(mids,y))[:,0] for y in good]);R[:,0]=R[:,-1]=(R[:,0]+R[:,-1])/2
        # made even round the arm and along it, but as it was where it joins the old sleeve
        k=np.exp(-.5*(np.arange(-4,5)/1.5)**2);k/=k.sum();even=lambda A:(lambda B:np.concatenate([B,B[:,:1]],1))(sum(w*np.roll(A[:,:-1],i-4,1) for i,w in enumerate(k)))
        fade=ss(TOP,TOP+.035,good)[:,None];RS=R*(1-fade)+along(even(R),.012)*fade;MS=mids*(1-fade)+along(mids,.02)*fade
        end,cuff=o['end'],o['cuff'];inside=[(.022,-.0034),(.0022,-.0027),(.0002,-.0014),(.0004,-.0004)];outside=[.0018,.0042,.0060,.0080,.0125]
        band=[cuff-.008,cuff-.0015,cuff+.0008,cuff+.0040] if cuff else [.0165,.0184,.0204];rest=list(np.arange((band[-1] if cuff else .0204)+.0075,end-TOP-.004,.0088))+[end-TOP]
        lay=[(end-d,k,1) for d,k in inside]+[(end-d,0,0) for d in outside+([.021,.031,.040] if cuff>.04 else [.0170] if cuff else [])+band+rest];ys=np.array([l[0] for l in lay]);wide=AROUND+1
        seed=1.7*(s=='R_')+sum(map(ord,who))%7;pos=np.zeros((len(lay),wide,3));uv=np.zeros((len(lay),wide,2));wd=np.zeros((len(lay),wide,len(names)));nn=np.zeros_like(pos);bary=lambda z:np.array([z[2],z[3],1-z[2]-z[3]])
        for i,(y,dr,inner) in enumerate(lay):
            yy=min(y,last);r=at(RS,yy).copy();c=at(MS,yy);d=end-y;ang=theta(yy)+turn
            if inner: r=r+dr
            else:
                fold=ss(.004,.030,d-(cuff or .018))*(1-ss(.085,.150,d));r=r+fold*o['fold']*(np.sin(2*np.pi*d/o['wave']+1.6*np.sin(ang+seed)+seed)*(.55+.45*np.cos(ang-1.1-seed))+.6*np.sin(2*np.pi*d/(o['wave']*.62)+2.3*np.sin(ang*2+seed)+2*seed)*(.5+.5*np.sin(ang*2+seed)))
                if cuff: r=r+.0008*(1-ss(cuff-.001,cuff+.0015,d))-.0007*np.exp(-((d-cuff-.001)/.0012)**2)+.0011*ss(cuff,cuff+.004,d)*(1-ss(cuff+.012,cuff+.045,d))*np.cos(ang*8+seed)
                for g in ([.0060,cuff-.0065] if cuff else [.0184]): r=r-.00045*np.exp(-((d-g)/.0011)**2)
            r[-1]=r[0];pos[i]=h+ax*y+((c+r[:,None]*way(ang))[:,:,None]*np.stack([e1,e2])[None]).sum(1)
            # the cloth and the bones of every point, from the triangle of the old sleeve under it; past its end the cloth goes on in the same direction
            z=slices(x,yz,T,yy,theta(yy)+AT,at(mids,yy));b=slices(x,yz,T,last-.006,theta(last-.006)+AT,at(mids,last-.006)) if y>last else None
            for j in range(wide):
                t=T[int(z[j,1])];w=bary(z[j]);uv[i,j]=w@ua[t];wd[i,j]=w@da[t];nn[i,j]=w@na[t]
                if b is not None:
                    step=uv[i,j]-bary(b[j])@ua[T[int(b[j,1])]]
                    if np.linalg.norm(step)<.03: uv[i,j]=uv[i,j]+step*(y-last)/.006
        ring=pos[:,:-1];du=np.roll(ring,-1,1)-np.roll(ring,1,1);dv=np.zeros_like(ring);dv[1:-1]=ring[2:]-ring[:-2];dv[0]=ring[1]-ring[0];dv[-1]=ring[-1]-ring[-2];g=unit(np.cross(du,dv))
        probe=len(lay)//2;g*=np.sign((g[probe]*(ring[probe]-ring[probe].mean(0))).sum());g[-1]=unit(nn[-1,:-1]);g[-2]=unit(g[-2]+nn[-2,:-1]);g=np.concatenate([g,g[:,:1]],1)
        first=len(P)
        for i in range(len(lay)):
            for j in range(wide): P.append(pos[i,j]);N.append(g[i,j]);U.append(uv[i,j]);D.append(wd[i,j])
        tones.append(px[np.clip(((1-uv[...,1])*px.shape[0]).astype(int),0,px.shape[0]-1),np.clip((uv[...,0]*px.shape[1]).astype(int),0,px.shape[1]-1)].reshape(-1,3))
        cell=np.arange(len(lay)*wide).reshape(-1,wide)+first;a,b,c,d=cell[:-1,:-1],cell[:-1,1:],cell[1:,:-1],cell[1:,1:];faces=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([b,d,c],-1).reshape(-1,3)])
        pp=np.array(P);nm=np.cross(pp[faces[:,1]]-pp[faces[:,0]],pp[faces[:,2]]-pp[faces[:,0]])
        if ((nm*np.array(N)[faces].mean(1)).sum(1)<0).mean()>.5: faces=faces[:,[0,2,1]]
        # The old sleeve is cut off a little after the new one begins: they lie on each other there, so that no gap opens.
        keep=[];cutAt=TOP+.012
        for t in T:
            d=x[t]-cutAt
            if d.max()<=0: keep.append(list(t));continue
            if d.min()>=0: continue
            poly=[]
            for k in range(3):
                m,m2=t[k],t[(k+1)%3];dm,dn=d[k],d[(k+1)%3]
                if dm<=0: poly.append(m)
                if (dm<0)!=(dn<0) and dm!=0 and dn!=0:
                    u=dm/(dm-dn);P.append(pa[m]*(1-u)+pa[m2]*u);N.append(unit(na[m]*(1-u)+na[m2]*u));U.append(ua[m]*(1-u)+ua[m2]*u);D.append(da[m]*(1-u)+da[m2]*u);poly.append(len(P)-1)
            for k in range(1,len(poly)-1): keep.append([poly[0],poly[k],poly[k+1]])
        made.append(faces);body=np.concatenate([body[~mine],np.array(keep,int)]);print(who,s,'measured to',round(good[-1]*1000),'mm, ends at',round(end*1000),'mm, points',len(lay)*AROUND)
    P,N,U,D=map(np.array,(P,N,U,D));body=np.concatenate([body]+made);parts=[];ix=[];k=0
    for a,c,kind in head['parts']:
        t=body if kind==0 else I[a//3:(a+c)//3];parts.append([k,len(t)*3,kind]);ix.append(t);k+=len(t)*3
    ix=np.concatenate(ix)
    # The colour of the cloth where the light falls on it: the pictures of the library are darker on the inside of the arm.
    tone=np.concatenate(tones);bright=tone@np.array([.2126,.7152,.0722]);tone=tone[(bright>np.percentile(bright,45))&(bright<np.percentile(bright,95))].mean(0)
    # Points that no triangle uses any more go, and the shapes of the face keep their points.
    used=np.zeros(len(P),bool);used[ix.ravel()]=True;morphs=[(m,np.frombuffer(raw,'<u2',c,base+a),np.frombuffer(raw,'<i2',c*3,base+b).reshape(-1,3)) for m,a,b,c in head['morphs']]
    for m,a,b in morphs: used[a]=True
    to=np.cumsum(used)-1;ix=to[ix];P,N,U,D=P[used],N[used],U[used],D[used];data=b''
    def put(a):
        nonlocal data
        while len(data)%4: data+=b'\0'
        o=len(data);data+=a.tobytes();return o
    ji=np.argsort(-D,1,kind='stable')[:,:4];jw=np.take_along_axis(D,ji,1);jw/=jw.sum(1,keepdims=True);jq=np.round(jw*255).astype(int);jq[:,0]+=255-jq.sum(1);at2={}
    at2['pos']=put(np.round(P*16e3).astype('<i2'));at2['nor']=put(np.concatenate([np.round(unit(N)*127),np.zeros((len(P),1))],1).astype('i1'));at2['uv']=put(np.round(np.clip(U,0,1)*65535).astype('<u2'));at2['ji']=put(ji.astype('u1'));at2['jw']=put(jq.astype('u1'));at2['ix']=put(ix.ravel().astype('<u2'))
    head.update(n=len(P),t=len(ix),parts=parts,at=at2,morphs=[[m,put(to[a].astype('<u2')),put(b.astype('<i2')),len(a)] for m,a,b in morphs],sleeves=1,cloth=[round(float(x),4) for x in tone])
    j=json.dumps(head,separators=(',',':')).encode();j+=b' '*(-(len(j)+4)%4);open(SITE+who+'.bin','wb').write(struct.pack('<I',len(j))+j+data);print(who,'points',n,'to',len(P),'triangles',len(I),'to',len(ix),'file',len(raw)//1024,'to',(4+len(j)+len(data))//1024,'KB')

if __name__=='__main__':
    for who in sys.argv[1:] or SLEEVES: sleeves(who,SLEEVES[who])
