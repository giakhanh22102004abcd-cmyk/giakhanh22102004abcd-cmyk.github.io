"""python3 pack.py cast.json [id ...] : OUT/<id>.json and the textures of the library -> assets/people/<id>.bin, <id>-*.webp"""
import json,sys,os,struct,glob,numpy as np
from PIL import Image
SITE=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../assets/people'))+'/';REPO=os.environ.get('ROCKETBOX','Microsoft-Rocketbox')+'/Assets/Avatars/';OUT=os.environ.get('OUT','/tmp/people')+'/'
cast=json.load(open(sys.argv[1]));only=sys.argv[2:]
KEEP=['Pelvis','Spine','Spine1','Spine2','Neck','Head','LEye','REye']+[s+b for s in ('L_','R_') for b in ('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0')]
def linear(im): return (np.asarray(im.convert('RGB')).astype(float)/255)**2.2
def picture(px): return Image.fromarray((np.clip(px,0,1)**(1/2.2)*255).round().astype('uint8'))
def dye(im,o):
    # o: from which hue to which (degrees), least colour, and what becomes of it: colour, or the turn of the hue
    import colorsys
    px=linear(im);hsv=np.asarray(im.convert('HSV')).astype(float)/255;h=hsv[...,0]*360;a,b=o['hue'];hit=((h-a)%360<=(b-a)%360)&(hsv[...,1]>=o.get('sat',[0,1])[0])&(hsv[...,1]<=o.get('sat',[0,1])[1])&(hsv[...,2]>=o.get('val',[0,1])[0])&(hsv[...,2]<=o.get('val',[0,1])[1])
    if 'box' in o:
        H,W=h.shape;x0,y0,x1,y1=o['box'];m=np.zeros_like(hit);m[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]=True;hit&=m
    from PIL import ImageFilter
    k=np.asarray(Image.fromarray((hit*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float)[...,None]/255
    lum=px@np.array([.2126,.7152,.0722]);mid=np.median(lum[hit]) if hit.any() else .2
    if 'to' in o: new=np.array(o['to'])*((np.maximum(lum,1e-4)/mid)**o.get('contrast',1))[...,None]
    else:
        q=np.asarray(im.convert('HSV')).copy().astype(int);q[...,0]=(q[...,0]+round(o['turn']*255/360))%256;q[...,1]=np.clip(q[...,1]*o.get('more',1),0,255);new=linear(Image.fromarray(q.astype('uint8'),'HSV'))*o.get('light',1)
    return picture(px*(1-k)+new*k)
def tex(path,kind):
    f=glob.glob(REPO+path+'/Textures/*'+kind+'.tga') or glob.glob(REPO+path+'/Textures/*'+kind.replace('_','*')+'*.tga')
    return Image.open(f[0]) if f else None
for id,c in cast.items():
    if only and id not in only: continue
    d=json.load(open(f'{OUT}{id}.json'));B=d['bones'];names=[b['name'] for b in B];M=np.array([b['m'] for b in B]).reshape(-1,4,4).transpose(0,2,1)
    n=len(d['P'])//3;P=np.array(d['P']).reshape(-1,3);N=np.array(d['N']).reshape(-1,3);UV=np.array(d['uv']).reshape(-1,2);J=np.array(d['J']).reshape(-1,4);W=np.array(d['W']).reshape(-1,4);part=np.array(d['part'])
    # Under a new head the old chest of the body stays, in the skin of the new face.
    C=d['chest'];cn=len(C['P'])//3
    if cn:
        cp=np.array(C['P']).reshape(-1,3);nk=M[names.index('Neck')][:3,3];face=part==1;fp=P[face];fu=UV[face]
        front=(np.abs(fp[:,0])<5.5)&(fp[:,2]>nk[2]+2)&(fp[:,1]<nk[1]+9);lowest=np.percentile(fp[front][:,1],2) if front.any() else nk[1]
        near=front&(fp[:,1]<lowest+4.5);A=np.c_[fp[near][:,:2],np.ones(near.sum())];fit,_,_,_=np.linalg.lstsq(A,fu[near],rcond=None);lim=(fp[near][:,0].min()*.7,fp[near][:,0].max()*.7,lowest+.4,lowest+3.6)
        ct=cp.reshape(-1,3,3);cm=ct.mean(1);use=np.where((ct[:,:,1].max(1)<lowest+c.get('over',6.5))&~((cm[:,2]<nk[2]+1)&((cm[:,1]<nk[1]-1)|(np.abs(cm[:,0])>6.5))))[0]
        wave=lambda v,a,b:a+np.abs((v-a)%(2*(b-a))-(b-a))*-1+(b-a) if b>a else np.full_like(v,a)
        ids=np.concatenate([use*3+k for k in range(3)]).reshape(3,-1).T.ravel();q=cp[ids];cu=np.c_[wave(q[:,0],lim[0],lim[1]),wave(q[:,1],lim[2],lim[3]),np.ones(len(q))]@fit
        sm=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1));P=np.concatenate([P,q-np.array(C['N']).reshape(-1,3)[ids]*(.12+.55*sm(lowest-.5,lowest+3,q[:,1]))[:,None]]);N=np.concatenate([N,np.array(C['N']).reshape(-1,3)[ids]]);UV=np.concatenate([UV,cu]);J=np.concatenate([J,np.array(C['J']).reshape(-1,4)[ids]]);W=np.concatenate([W,np.array(C['W']).reshape(-1,4)[ids]]);part=np.concatenate([part,np.full(len(ids),1)]);old=n;n=len(P);print('   chest',len(use),'triangles up to',round(lowest+c.get('over',6.5),1),'neck',round(nk[1],1))
        for m in d['morph']: d['morph'][m]=d['morph'][m]+[0]*(3*len(ids))
    added=np.zeros(n,bool)
    if cn: added[old:]=True
    # every bone that is not moved gives its share to the next one above it that is
    to=[]
    for i in range(len(B)):
        k=i
        while names[k] not in KEEP: k=B[k]['up'] if B[k]['up']>=0 else names.index('Pelvis')
        to.append(KEEP.index(names[k]))
    to=np.array(to);D=np.zeros((n,len(KEEP)));np.add.at(D,(np.repeat(np.arange(n),4),to[J].ravel()),W.ravel());D/=D.sum(1,keepdims=True)
    hand=D[:,KEEP.index('L_Hand')]+D[:,KEEP.index('R_Hand')]
    finger=np.zeros(n);fi=np.array(['Finger' in x for x in names]);np.add.at(finger,np.repeat(np.arange(n),4),(W*fi[J]).ravel())
    low,high=P[:,1].min(),P[part>0][:,1].max();real=high-low;want=c.get('height',1.634 if c.get('woman') else 1.72);k=want/real;P=(P-[0,low,0])*k
    R=M[[names.index(x) for x in KEEP]].copy();R[:,1,3]-=low;R[:,:3,3]*=k
    # the drawn hands go: the films have better ones. What lies behind the wrist stays.
    tri=np.arange(n).reshape(-1,3);keep=np.ones(len(tri),bool)
    if not c.get('hands'):
        gone=np.zeros(n,bool)
        for s in ('L_','R_'):
            wr=R[KEEP.index(s+'Hand')];along=wr[:3,0];a=(P-wr[:3,3])@along;gone|=(D[:,KEEP.index(s+'Hand')]>.45)&(a>c.get('cut',.004))
        keep=~gone[tri].all(1)
        if not c.get('bare'):
            # What is left of the drawn hand inside the sleeve goes too: the triangles near the wrist that are painted as skin.
            px=linear(tex(c['body'],'body_color'));look=lambda uv:px[np.clip(((1-uv[...,1])*px.shape[0]).astype(int),0,px.shape[0]-1),np.clip((uv[...,0]*px.shape[1]).astype(int),0,px.shape[1]-1)]
            own=np.median(look(UV[(part==0)&(finger>.8)]),0);ch=lambda q:q/np.maximum(q.sum(-1,keepdims=True),1e-4);bary=np.array([[1,1,1],[4,1,1],[1,4,1],[1,1,4],[2,2,.5],[.5,2,2],[2,.5,2]]);bary/=bary.sum(1,keepdims=True)
            along=np.full(n,-9.);wrist=np.zeros(n)
            for q in ('L_','R_'):
                b=R[KEEP.index(q+'Hand')];w_=D[:,KEEP.index(q+'Hand')]+D[:,KEEP.index(q+'Forearm')];along=np.where(w_>.5,(P-b[:3,3])@b[:3,0],along);wrist=np.maximum(wrist,w_)
            near=(part[tri[:,0]]==0)&(along[tri].max(1)>-.10)&(wrist[tri].min(1)>.5);t_=np.where(near)[0];col=look(np.einsum('kb,tbc->tkc',bary,UV[tri[t_]]));like=(np.abs(ch(col)-ch(own)).sum(-1)<c.get('like',.10))&(col.sum(-1)>own.sum()*.30)&(col.sum(-1)<own.sum()*2.2)
            hit=t_[like.mean(1)>.5];keep[hit]=False;print('   skin under the sleeves:',len(hit),'triangles')
        # A bare forearm runs into the wrist of the hand that the films use: an oval of 57 by 38 mm, for a woman 7 % less.
        # Past it the skin of the hand takes over, and what is left of the arm lies inside.
        if c.get('bare'):
            ss=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1));oval=np.array([.0284,.0189])*(.93 if c.get('woman') else 1)
            for q,sg in (('L_',1),('R_',-1)):
                H_=R[KEEP.index(q+'Hand')];F_=R[KEEP.index(q+'Forearm')];ax=H_[:3,3]-F_[:3,3];ax/=np.linalg.norm(ax);d_=P-H_[:3,3];x_=d_@ax;r_=d_-x_[:,None]*ax
                e1=-sg*(H_[:3,2]-H_[:3,2]@ax*ax);e1/=np.linalg.norm(e1);e2=H_[:3,1]-H_[:3,1]@ax*ax;e2/=np.linalg.norm(e2);yz=np.stack([r_@e1,r_@e2],1);near=(part==0)&(D[:,KEEP.index(q+'Hand')]+D[:,KEEP.index(q+'Forearm')]>.5)&(x_>-.15)
                th=yz/oval;th/=np.maximum(np.linalg.norm(th,axis=1,keepdims=True),1e-6);w=ss(-.135,-.055,x_)[:,None];f=((1.035-.185*ss(-.046,-.014,x_))*(1-.45*ss(-.020,.004,x_)))[:,None];new=yz*(1-w)+th*oval*f*w;P=np.where(near[:,None],H_[:3,3]+x_[:,None]*ax+new[:,:1]*e1+new[:,1:]*e2,P);far=near&(x_>-.030);keep&=~far[tri].all(1)
                # Its end belongs to the forearm alone: a bent wrist would otherwise pull it out of line with the hand.
                hi,fi=KEEP.index(q+'Hand'),KEEP.index(q+'Forearm');k_=np.where(near,ss(.012,.030,x_),1.);D[:,fi]+=D[:,hi]*(1-k_);D[:,hi]*=k_
        # The end of a sleeve lies evenly round the wrist and is cut off straight. slim: half its width across and along the palm.
        if not c.get('bare'):
            used=np.zeros(n,bool);used[tri[keep].ravel()]=True;ss=lambda a,b,t:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1))
            for q in ('L_','R_'):
                H_=R[KEEP.index(q+'Hand')];F_=R[KEEP.index(q+'Forearm')];ax=H_[:3,3]-F_[:3,3];ax/=np.linalg.norm(ax);d_=P-H_[:3,3];x_=d_@ax;r_=d_-x_[:,None]*ax;e1=H_[:3,1]-H_[:3,1]@ax*ax;e1/=np.linalg.norm(e1);e2=np.cross(ax,e1);yz=np.stack([r_@e1,r_@e2],1)
                near=(part==0)&(D[:,KEEP.index(q+'Hand')]+D[:,KEEP.index(q+'Forearm')]>.5)&(x_>-.11);m=near&used;slabs=np.arange(-.10,.045,.01);mids=[];halfs=[];xs=[]
                for lo in slabs:
                    k_=m&(np.abs(x_-lo)<.013)
                    if k_.sum()<8: continue
                    a_,b_=yz[k_].min(0),yz[k_].max(0)
                    if (b_-a_).min()<.04: continue
                    xs.append(lo);mids.append((a_+b_)/2);halfs.append((b_-a_)/2)
                xs,mids,halfs=np.array(xs),np.array(mids),np.array(halfs);end=np.percentile(x_[m],93);hem=ss(end-.012,end-.004,x_)
                mid=np.stack([np.interp(x_,xs,mids[:,i]) for i in (0,1)],1);half=np.stack([np.interp(x_,xs,halfs[:,i]) for i in (0,1)],1);goal=np.array(c.get('slim',[.037,.044]));w=(ss(-.10,-.03,x_)*.92)[:,None]
                new=(yz-mid)*(1+w*(np.minimum(goal/half,1.12)-1))+mid*(1-w);x2=np.where(hem>0,x_+(end-x_)*hem,x_);Q_=H_[:3,3]+x2[:,None]*ax+new[:,:1]*e1+new[:,1:]*e2;P=np.where(near[:,None],Q_,P)
                if q=='L_': print('   sleeve end at',round(end*1000),'mm, half widths',np.round(halfs[-1]*1000),'middle',np.round(mids[-1]*1000))
    H=c.get('head') or c['body'];body=tex(c['body'],'body_color').convert('RGB')
    for o in c.get('dye',[]): body=dye(body,o)
    # The tone of the skin at the neck: the hands of the films take it over, and bare arms too.
    ny=R[KEEP.index('Neck')][:3,3];hc=linear(tex(H,'head_color'))*np.array(c.get('headTint',[1,1,1]));Hh,Hw=hc.shape[:2]
    at_=lambda px,q:px[np.clip(((1-q[:,1])*px.shape[0]).astype(int),0,px.shape[0]-1),np.clip((q[:,0]*px.shape[1]).astype(int),0,px.shape[1]-1)]
    ring=(part==1)&~added&(P[:,1]>ny[1]-.01)&(P[:,1]<ny[1]+.055)&(np.abs(P[:,0]-ny[0])<.05)&(P[:,2]>ny[2]+.02);tone=[round(float(x),4) for x in (c['tone'] if 'tone' in c else np.median(at_(hc,UV[ring]),0))]
    if c.get('bare'):
        px=linear(body);arm=(part==0)&(D[:,[KEEP.index(q+'Forearm') for q in ('L_','R_')]].sum(1)>.8);a=at_(px,UV[arm]);lum=a@np.array([.2126,.7152,.0722]);red=a[:,0]/np.maximum(a[:,2],1e-4);own=np.median(a[red>1.5],0) if (red>1.5).any() else np.median(a,0)
        chroma=lambda q:q/np.maximum(q.sum(-1,keepdims=True),1e-4);far=np.abs(chroma(px)-chroma(own)).sum(-1);k3=np.clip((.20-far)/.08,0,1)[...,None];body=picture(px*(1-k3)+px*(np.array(tone)/own)*k3);print('   arms from',np.round(own,3),'to',tone)
    if c.get('head') and c['head']!=c['body']:
        nk=R[KEEP.index('Neck')][:3,3];wide,down=c.get('trim',[.078,-.055]);q=P-nk;off=(part==1)&~added&((np.abs(q[:,0])>wide)&(q[:,1]<.03)|(q[:,1]<down)&(q[:,2]<.02)|(q[:,1]<c.get('front',-.12)));keep&=~off[tri].all(1)
        ends=(part==2)&(P[:,1]<nk[1]-c.get('ends',.050));keep&=~ends[tri].all(1)
    tri=tri[keep];idx=tri.ravel();key=np.concatenate([np.round(P[idx]*16e3),np.round(N[idx]*60),np.round(UV[idx]*8192),part[idx,None]],1).astype(np.int64)
    _,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();v=idx[first]
    # the parts one after the other: body, head, hair, things
    order=np.argsort(part[v],kind='stable');back=np.empty(len(v),int);back[order]=np.arange(len(v));v=v[order];F=back[inv].reshape(-1,3);tp=part[v][F[:,0]];o=np.argsort(tp,kind='stable');F=F[o];tp=tp[o];parts=[[int(np.argmax(tp==m))*3,int((tp==m).sum())*3,int(m)] for m in range(4) if (tp==m).any()]
    ji=np.argsort(-D[v],1)[:,:4];jw=np.take_along_axis(D[v],ji,1);jw/=jw.sum(1,keepdims=True);jq=np.round(jw*255).astype(int);jq[:,0]+=255-jq.sum(1)
    morphs=[];data=b''
    def put(a):
        global data
        while len(data)%4: data+=b'\0'
        o=len(data);data+=a.tobytes();return o
    data=b'';at={}
    at['pos']=put(np.round(P[v]*16e3).astype('<i2'));nn=N[v]/np.maximum(np.linalg.norm(N[v],axis=1,keepdims=True),1e-9);at['nor']=put(np.concatenate([np.round(nn*127),np.zeros((len(v),1))],1).astype('i1'));uv=UV[v].copy();at['uv']=put(np.round(np.clip(uv,0,1)*65535).astype('<u2'));at['ji']=put(ji.astype('u1'));at['jw']=put(jq.astype('u1'));at['ix']=put(F.ravel().astype('<u2'))
    for m,a in d['morph'].items():
        a=np.array(a).reshape(-1,3)[v]*k;s=np.where(np.abs(a).max(1)>.00012)[0]
        if len(s): morphs.append([m,put(s.astype('<u2')),put(np.round(a[s]*16e3).astype('<i2')),len(s)])
    FACE='face-'+H.split('/')[-1].lower().replace('_adult','').replace('medical_','med-').replace('business_','bus-').replace('_','-')
    head=dict(face=FACE,n=len(v),t=len(F),parts=parts,at=at,morphs=morphs,bones=[[x,np.round(R[i][:3,:4],5).ravel().tolist()] for i,x in enumerate(KEEP)],tone=tone,height=want,woman=bool(c.get('woman')),bare=bool(c.get('bare')),cut=c.get('skin',26),clear=any('opacity' in os.path.basename(f).split('_',2)[-1] for f in glob.glob(REPO+c['body']+'/Textures/*_*_opacity_color.tga')))
    h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-(len(h)+4)%4);open(SITE+id+'.bin','wb').write(struct.pack('<I',len(h))+h+data)
    size=c.get('size',1024);out=[]
    def save(im,name,q,s=size,who=None,**o):
        im=im.resize((s,round(im.size[1]*s/im.size[0])),Image.LANCZOS);f=SITE+(who or id)+'-'+name+'.webp';im.save(f,quality=q,method=6,**o);out.append((name,os.path.getsize(f)//1024))
    save(body,'body',84);save(tex(c['body'],'body_normal').convert('RGB'),'body-n',80);face=tex(H,'head_color').convert('RGB');face=picture(linear(face)*np.array(c['headTint'])) if 'headTint' in c else face;save(face,'head',86,who=FACE);save(tex(H,'head_normal').convert('RGB'),'head-n',80,who=FACE)
    op=tex(H,'opacity_color')
    if op is not None: save(op.convert('RGBA'),'hair',84,512,who=FACE,exact=True)
    th=[f for f in glob.glob(REPO+c['body']+'/Textures/*_color.tga') if not any(q in os.path.basename(f) for q in ('_body','_head')) and not os.path.basename(f).split('_')[1].startswith('opacity')]
    if th: im=Image.open(th[0]);save(im.convert('RGBA' if im.mode=='RGBA' else 'RGB'),'things',84,512,**(dict(exact=True) if im.mode=='RGBA' else {}))
    print(id,'points',len(v),'triangles',len(F),'parts',parts,'scale',round(k,4),'bin',os.path.getsize(SITE+id+'.bin')//1024,'KB','tone',tone,out,'sum',os.path.getsize(SITE+id+'.bin')//1024+sum(q[1] for q in out),'KB')
