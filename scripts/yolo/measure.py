"""How well does the size of a person in a picture tell who is near and who is far?
python scripts/yolo/measure.py <folder from make.mjs> [18 22 28]

Needs ultralytics and pillow. Every person that YOLO11n-pose finds is matched with the person who really stands
there, then the order from near to far is compared with the true distances. With scene numbers the script also
writes these scenes, the answer for the first one and the figures into demo/yolo/mau, where the page reads them."""
import json,sys
from itertools import combinations
from pathlib import Path
import numpy as np
from ultralytics import YOLO
folder=Path(sys.argv[1]);chosen=[int(n) for n in sys.argv[2:]];model=YOLO('yolo11n-pose.pt')
W,H,TORSO=1280,800,.30 # shoulders to hips, as part of the whole height, for people whose legs are not in the picture
truth=json.loads((folder/'truth.json').read_text());rows=[];people=found=extra=0;clear={'under 9 m':[0,0],'9 to 12 m':[0,0],'over 12 m':[0,0]};hidden=[0,0];answers={}
def outline(p):
    (fx,fy),(tx,ty)=p['foot'],p['top'];tall=(fy-ty)*H;x=(fx+tx)/2*W;return x-.13*tall,max(ty*H,0),x+.13*tall,min(fy*H,H)
for scene in truth:
    r=model.predict(str(folder/f"{scene['n']}.jpg"),imgsz=640,conf=.25,iou=.7,verbose=False,device='cpu')[0]
    boxes=r.boxes.xyxy.numpy();points=r.keypoints.data.numpy();free=set(range(len(boxes)));seen=[];nearer=[]
    if scene['n'] in chosen[:1]:answers=[{'sure':round(float(c),3),'box':[round(float(v),1) for v in b],'points':[[round(float(v),1) for v in q[:2]]+[round(float(q[2]),2)] for q in k]} for c,b,k in zip(r.boxes.conf,boxes,points)]
    for p in sorted(scene['people'],key=lambda p:p['far']):
        l,t,right,b=outline(p);middle=(l+right)/2;best=None;people+=1
        cover=max([max(0,min(right,q[2])-max(l,q[0]))*max(0,min(b,q[3])-max(t,q[1]))/((right-l)*(b-t)) for q in nearer],default=0);nearer.append((l,t,right,b))
        for i in free:
            x1,y1,x2,y2=boxes[i];share=max(0,min(y2,b)-max(y1,t))/max(y2-y1,b-t)
            if x1-6<=middle<=x2+6 and share>.45 and (best is None or share>best[1]):best=(i,share)
        place=hidden if cover>=.35 or not 0<middle<W else clear['under 9 m' if p['far']<9 else '9 to 12 m' if p['far']<12 else 'over 12 m']
        place[1]+=1
        if best is None:continue
        place[0]+=1;found+=1;free.discard(best[0]);x1,y1,x2,y2=boxes[best[0]];k=points[best[0]];mean=lambda a,b:(k[a,:2]+k[b,:2])/2
        torso=float(np.linalg.norm(mean(5,6)-mean(11,12))) if min(k[[5,6,11,12],2])>.5 else 0
        seen.append((p['far'],float(y2-y1),torso,min(k[[15,16],2])>.5 and y2<H-4))
    extra+=len(free);rows.append(seen)
print(f'{len(rows)} scenes, {people} people, found {found} ({found/people:.1%}), {extra} boxes with nobody in them')
print('found in clear view:',{k:f'{a} of {b}' for k,(a,b) in clear.items()},'| hidden by someone or at the edge:',f'{hidden[0]} of {hidden[1]}')
print('torso / height of whole people: median',round(float(np.median([q[2]/q[1] for s in rows for q in s if q[3] and q[2]])),3))
size={'box':lambda q:q[1],'box or torso':lambda q:q[1] if q[3] or not q[2] else max(q[1],q[2]/TORSO)}
for name,f in size.items():
    right=pairs=0;off=[]
    for s in rows:
        for a,b in combinations(s,2):pairs+=1;right+=(a[0]<b[0])==(f(a)>f(b))
        if len(s)>1:
            near=max(s,key=f);off+=[abs((f(near)/f(q))/(q[0]/near[0])-1) for q in s if q is not near]
    result=dict(right=right,pairs=pairs,off=round(float(np.median(off)),3),worst=round(float(np.percentile(off,90)),3))
    print(f"{name}: {right} of {pairs} pairs in the right order ({right/pairs:.1%}), distance ratio off by {result['off']:.1%} (median), {result['worst']:.1%} (nine in ten)")
    if name=='box':alone=right
if chosen:
    from PIL import Image
    out=Path(__file__).resolve().parents[2]/'demo/yolo/mau';out.mkdir(parents=True,exist_ok=True);samples=[]
    for n in chosen:
        scene=next(s for s in truth if s['n']==n);im=Image.open(folder/f'{n}.jpg');im.save(out/f'pho-{n}.webp',quality=82,method=6);im.resize((240,150),Image.LANCZOS).save(out/f'pho-{n}-nho.webp',quality=74,method=6)
        samples.append({'file':f'pho-{n}','wide':round(scene['wide'],1),'truth':[[round(p['far'],2),round(np.radians(p['side']),4)] for p in scene['people']],**({'answer':answers} if n==chosen[0] else {})})
    measured=dict(scenes=len(rows),people=people,found=found,boxOnly=alone,near=clear['under 9 m'],distant=clear['over 12 m'],hidden=hidden,**result)
    (out/'mau.json').write_text(json.dumps({'samples':samples,'measured':measured},separators=(',',':')));print('written to',out)
