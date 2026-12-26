"""Makes the person model small enough for the browser: python scripts/yolo/pack.py yolo11n-pose.onnx [folder with photos]

First: yolo export model=yolo11n-pose.pt format=onnx dynamic=True simplify=True opset=17
The weights are stored in 8 bits, with one scale for every output of a layer, and turned back into 32-bit numbers
when the model is opened. The arithmetic stays the same, only the download shrinks. With a folder the script lets
both models look at the photos and prints how far their boxes lie apart. Needs onnx, onnxruntime, numpy, pillow."""
import sys,zlib
from pathlib import Path
import numpy as np,onnx
from onnx import helper,numpy_helper
source=Path(sys.argv[1]);out=Path(__file__).resolve().parents[2]/'demo/yolo/model/yolo11n-pose-web.bin';steps=127
model=onnx.load(source);g=model.graph;nodes=[];inits=[];weights={n.input[1] for n in g.node if n.op_type=='Conv'}
for init in g.initializer:
    a=numpy_helper.to_array(init)
    if init.name not in weights or a.dtype!=np.float32 or a.size<1024:inits.append(init);continue
    scale=np.maximum(np.abs(a).max(axis=tuple(range(1,a.ndim))),1e-9).astype(np.float32)/steps
    small=np.clip(np.round(a/scale.reshape(-1,*[1]*(a.ndim-1))),-steps,steps).astype(np.int8)
    inits+=[numpy_helper.from_array(small,init.name+'_q'),numpy_helper.from_array(scale,init.name+'_s'),numpy_helper.from_array(np.zeros(len(scale),np.int8),init.name+'_z')]
    nodes.append(helper.make_node('DequantizeLinear',[init.name+'_q',init.name+'_s',init.name+'_z'],[init.name],axis=0))
rest=list(g.node);del g.initializer[:];g.initializer.extend(inits);del g.node[:];g.node.extend(nodes+rest)
onnx.checker.check_model(model);data=model.SerializeToString()
out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(zlib.compress(data,9));print(out.name,out.stat().st_size,'bytes')
if len(sys.argv)>2:
    import onnxruntime as ort
    from PIL import Image
    a,b=ort.InferenceSession(str(source),providers=['CPUExecutionProvider']),ort.InferenceSession(data,providers=['CPUExecutionProvider']);n=0;far=[];lost=0
    for f in sorted(Path(sys.argv[2]).glob('*.jpg')):
        im=Image.open(f).convert('RGB');s=640/max(im.size);w,h=(round(v*s/32)*32 for v in im.size);x=np.asarray(im.resize((w,h),Image.BILINEAR),np.float32).transpose(2,0,1)[None]/255
        p,q=(m.run(None,{'images':x})[0][0] for m in (a,b));sure=p[4]>.35;n+=int(sure.sum());lost+=int((q[4][sure]<.25).sum());far+=np.abs(p[:4,sure]-q[:4,sure]).max(0).tolist()
    print(f'{n} sure answers: {lost} lost, boxes {np.median(far):.2f} px apart (median), {np.percentile(far,95):.2f} px (95 in 100)')
