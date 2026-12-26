"""Makes the durian model lighter for the browser: python scripts/leaf-model.py <clone of durian-leaf-disease-classification>

The weights are stored in 8 bits, with one scale for every output of a layer. The graph turns them back into
32-bit numbers when it is loaded, so the arithmetic stays the same and only the download shrinks. The script then
lets both models look at the sample photos, each also cropped, turned and darkened, and prints how far they differ.
Needs onnx, onnxruntime, opencv-python-headless and numpy."""
import json,sys,zlib
from pathlib import Path
import cv2,numpy as np,onnx
from onnx import helper,numpy_helper
repo=Path(sys.argv[1]);out=Path(__file__).resolve().parent.parent/'demo/leaf/model/durian-v3-web.bin';steps=127
model=onnx.load(repo/'models/durian_v3.onnx');g=model.graph
half={i.name:i for i in g.initializer if numpy_helper.to_array(i).dtype==np.float16}
cast={n.input[0]:n for n in g.node if n.op_type=='Cast' and n.input[0] in half}
reader={}
for n in g.node:
    for i in n.input:reader.setdefault(i,n)
inits=[i for i in g.initializer if i.name not in half];nodes=[]
for name,init in half.items():
    a=numpy_helper.to_array(init).astype(np.float32);result=cast[name].output[0]
    if a.ndim<2 or a.size<4096:inits.append(init);nodes.append(cast[name]);continue
    axis=a.ndim-1 if reader[result].op_type=='MatMul' else 0
    shape=[1]*a.ndim;shape[axis]=-1
    scale=np.maximum(np.abs(a).max(axis=tuple(i for i in range(a.ndim) if i!=axis)),1e-9).astype(np.float32)/steps
    small=np.clip(np.round(a/scale.reshape(shape)),-steps,steps).astype(np.int8)
    inits+=[numpy_helper.from_array(small,name+'_q'),numpy_helper.from_array(scale,name+'_s'),numpy_helper.from_array(np.zeros(len(scale),np.int8),name+'_z')]
    nodes.append(helper.make_node('DequantizeLinear',[name+'_q',name+'_s',name+'_z'],[result],axis=axis))
gone={id(c) for c in cast.values()};rest=[n for n in g.node if id(n) not in gone]
del g.initializer[:];g.initializer.extend(inits);del g.node[:];g.node.extend(nodes+rest)
onnx.checker.check_model(model);data=model.SerializeToString()
out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(zlib.compress(data,9))
print(out.name,out.stat().st_size,'bytes. Put this number into `sizes` in demo/leaf/leaf.js.')

sys.path.insert(0,str(repo/'src'))
from durian_leaf.serve.predictor import Predictor,decode_image  # noqa: E402
light=out.with_suffix('.onnx');light.write_bytes(data);card=repo/'models/durian_v3.json'
a,b=Predictor(repo/'models/durian_v3.onnx',card),Predictor(light,card);light.unlink();rng=np.random.default_rng(7);same=sure=n=0;far=0.
for s in json.loads((repo/'web/samples/samples.json').read_text(encoding='utf-8'))['samples']:
    im=decode_image((repo/'web'/s['file']).read_bytes());h,w=im.shape[:2];c=.82
    x,y=int(rng.integers(0,int(w*(1-c))+1)),int(rng.integers(0,int(h*(1-c))+1))
    turn=cv2.getRotationMatrix2D((w/2,h/2),float(rng.uniform(-14,14)),1.12)
    for v in (im,im[y:y+int(h*c),x:x+int(w*c)],cv2.warpAffine(im,turn,(w,h),borderMode=cv2.BORDER_REFLECT),np.clip(im.astype(np.float32)*.72,0,255).astype(np.uint8)):
        p,q=a.predict(v).probabilities,b.predict(v).probabilities;n+=1
        same+=p.argmax()==q.argmax();sure+=(p.max()>=a.threshold)==(q.max()>=a.threshold);far=max(far,float(np.abs(p-q).max()))
print(f'{n} photos: same answer {same}, same certainty {sure}, largest difference {far:.4f}')
