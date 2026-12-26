/* Runs the durian model away from the page, so the page stays smooth while it thinks.
   The steps follow serve/predictor.py and serve/quality.py of the project: turn the photo upright, squeeze it
   into 320 x 320 by averaging areas, look at it and at its mirror image, average both answers. */
import * as ort from './ort/ort.wasm.bundle.min.mjs';
const SIZE=320,BATCH=2,K=16,CELLS=10;
ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
let session=null;

// A file with a progress report. The browser keeps a copy, so the second visit does not download it again.
async function fetchPart(url,total,report){
 let store=null,answer=null;
 // A browser that guards its storage may never answer. The download does not wait for it.
 try{answer=await Promise.race([caches.open('gk-leaf-model-1').then(kept=>(store=kept).match(url)),new Promise(late=>setTimeout(late,1500))])}catch{}
 if(!answer){
  answer=await fetch(url);if(!answer.ok)throw Error(url+' '+answer.status);
  const parts=[],reader=answer.body.getReader();let got=0;
  for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;report(got)}
  const blob=new Blob(parts);
  if(blob.size<total*.9)throw Error(url+' is incomplete');
  store?.put(url,new Response(blob)).catch(()=>{});
  answer=new Response(blob);
 }else report(total);
 // Both files are packed with zlib, whose first byte is 0x78.
 const blob=await answer.blob(),head=new Uint8Array(await blob.slice(0,2).arrayBuffer());
 return new Uint8Array(await (head[0]===0x78?new Response(blob.stream().pipeThrough(new DecompressionStream('deflate'))):blob).arrayBuffer());
}
async function open({sizes}){
 const got=[0,0],all=sizes[0]+sizes[1],tell=i=>n=>{got[i]=n;postMessage({type:'load',part:Math.min(1,(got[0]+got[1])/all)})};
 const plant=fetch('model/durian-v3-scope.bin').then(r=>{if(!r.ok)throw Error('scope '+r.status);return r.arrayBuffer()});
 const [wasm,model,scope]=await Promise.all([fetchPart('ort/ort-wasm-simd-threaded.bin',sizes[0],tell(0)),fetchPart('model/durian-v3-web.bin',sizes[1],tell(1)),plant]);
 // The small file asks: is there a plant in this photo? An ONNX file is one protobuf message, and two of them
 // in a row are read as one, so the question joins the model without a change to its weights.
 const whole=new Uint8Array(model.length+scope.byteLength);whole.set(model);whole.set(new Uint8Array(scope),model.length);
 ort.env.wasm.wasmBinary=wasm.buffer;
 postMessage({type:'start'});
 session=await ort.InferenceSession.create(whole,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}

// cv2.INTER_AREA: every small pixel is the mean of the area it covers in the photo.
function spans(from,to){
 const scale=from/to,list=[];
 for(let d=0;d<to;d++){
  const a=d*scale,b=a+scale,cell=Math.min(scale,from-a);let s1=Math.ceil(a),s2=Math.min(Math.floor(b),from-1);s1=Math.min(s1,s2);
  const part=[];
  if(s1-a>1e-3)part.push([s1-1,(s1-a)/cell]);
  for(let s=s1;s<s2;s++)part.push([s,1/cell]);
  if(b-s2>1e-3)part.push([s2,Math.min(Math.min(b-s2,1),cell)/cell]);
  list.push(part);
 }
 return list;
}
// cv2.INTER_CUBIC, for photos smaller than the model's window.
function curve(from,to){
 const A=-.75,scale=from/to,list=[];
 for(let d=0;d<to;d++){
  const f=(d+.5)*scale-.5,s=Math.floor(f),x=f-s,w=[((A*(x+1)-5*A)*(x+1)+8*A)*(x+1)-4*A,((A+2)*x-(A+3))*x*x+1,((A+2)*(1-x)-(A+3))*(1-x)*(1-x)+1];w.push(1-w[0]-w[1]-w[2]);
  list.push(w.map((v,i)=>[Math.max(0,Math.min(from-1,s-1+i)),v]));
 }
 return list;
}
function square({data,width,height}){
 const make=Math.max(width,height)>SIZE?spans:curve,cols=make(width,SIZE),rows=make(height,SIZE),line=new Float32Array(SIZE*height*3),out=new Uint8ClampedArray(SIZE*SIZE*3);
 for(let y=0;y<height;y++)for(let x=0;x<SIZE;x++){let r=0,g=0,b=0;for(const [s,w] of cols[x]){const i=(y*width+s)*4;r+=data[i]*w;g+=data[i+1]*w;b+=data[i+2]*w}const o=(y*SIZE+x)*3;line[o]=r;line[o+1]=g;line[o+2]=b}
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)for(let c=0;c<3;c++){let v=0;for(const [s,w] of rows[y])v+=line[(s*SIZE+x)*3+c]*w;out[(y*SIZE+x)*3+c]=v}
 return out;
}
function quality(rgb,limits,width,height){
 const gray=new Float32Array(SIZE*SIZE);let light=0;
 for(let i=0;i<gray.length;i++){gray[i]=Math.round(.299*rgb[i*3]+.587*rgb[i*3+1]+.114*rgb[i*3+2]);light+=gray[i]}
 light/=gray.length;
 const at=(x,y)=>gray[(y<0?-y:y>=SIZE?2*SIZE-2-y:y)*SIZE+(x<0?-x:x>=SIZE?2*SIZE-2-x:x)];let sum=0,squares=0;
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const v=at(x-1,y)+at(x+1,y)+at(x,y-1)+at(x,y+1)-4*at(x,y);sum+=v;squares+=v*v}
 const n=gray.length,sharp=squares/n-(sum/n)**2;
 return Math.min(width,height)<limits.min_side?'small':sharp<limits.sharpness_min?'blurry':light<limits.brightness_min?'dark':light>limits.brightness_max?'bright':'';
}
async function look({image,card,turn}){
 const began=performance.now(),rgb=square(image),n=SIZE*SIZE,input=new Float32Array(BATCH*3*n);
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)for(let c=0;c<3;c++){const v=rgb[(y*SIZE+x)*3+c]/255;input[c*n+y*SIZE+x]=v;input[(3+c)*n+y*SIZE+SIZE-1-x]=v}
 const out=await session.run({image:new ort.Tensor('float32',input,[BATCH,3,SIZE,SIZE])}),logits=out.logits.data,maps=out.class_map.data;
 const mean=Array.from({length:K},(_,k)=>(logits[k]+logits[K+k])/2/card.temperature),top=Math.max(...mean),raw=mean.map(v=>Math.exp(v-top)),all=raw.reduce((a,b)=>a+b),chance=raw.map(v=>v/all);
 const best=chance.indexOf(Math.max(...chance)),cells=CELLS*CELLS,heat=new Float32Array(cells);let peak=0;
 for(let y=0;y<CELLS;y++)for(let x=0;x<CELLS;x++){const v=Math.max(0,(maps[best*cells+y*CELLS+x]+maps[(K+best)*cells+y*CELLS+CELLS-1-x])/2);heat[y*CELLS+x]=v;peak=Math.max(peak,v)}
 if(peak>1e-6)for(let i=0;i<cells;i++)heat[i]/=peak;
 postMessage({type:"answer",turn,chance,heat,plant:(out.scope.data[0]+out.scope.data[1])/2,flaw:quality(rgb,card.quality_limits,image.width,image.height),seconds:(performance.now()-began)/1000});
}
onmessage=async({data})=>{
 try{if(data.type==='open'){await open(data);postMessage({type:'ready'})}else await look(data)}
 catch(error){postMessage({type:'failed',at:data.type,text:String(error?.message||error)})}
};
