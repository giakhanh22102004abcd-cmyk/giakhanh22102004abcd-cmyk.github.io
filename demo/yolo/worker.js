/* Runs YOLO11n-pose away from the page. The runtime is the one of the leaf demo. The answer of the model is a
   table with 56 lines: the middle, width and height of a box, how sure the model is, and 17 points of the body
   with three numbers each. What is left after removing double boxes goes back to the page. */
import * as ort from '../leaf/ort/ort.wasm.bundle.min.mjs';
ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
const SURE=.25,SAME=.7,LINES=56;
let session=null;

// A file with a progress report. The browser keeps a copy, so the second visit does not download it again.
async function fetchPart(url,report){
 let store=null,answer=null;
 // A browser that guards its storage may never answer. The download does not wait for it.
 try{answer=await Promise.race([caches.open('gk-person-model-1').then(kept=>(store=kept).match(url)),new Promise(late=>setTimeout(late,1500))])}catch{}
 if(!answer){
  answer=await fetch(url);if(!answer.ok)throw Error(url+' '+answer.status);
  const parts=[],reader=answer.body.getReader();let got=0;
  for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;report(got)}
  const blob=new Blob(parts);store?.put(url,new Response(blob)).catch(()=>{});answer=new Response(blob);
 }
 const blob=await answer.blob();report(blob.size);
 const head=new Uint8Array(await blob.slice(0,2).arrayBuffer()); // both files are packed with zlib, whose first byte is 0x78
 return new Uint8Array(await (head[0]===0x78?new Response(blob.stream().pipeThrough(new DecompressionStream('deflate'))):blob).arrayBuffer());
}
async function open({sizes}){
 const got=[0,0],all=sizes[0]+sizes[1],tell=i=>n=>{got[i]=n;postMessage({type:'load',part:Math.min(1,(got[0]+got[1])/all)})};
 const [wasm,model]=await Promise.all([fetchPart('../leaf/ort/ort-wasm-simd-threaded.bin',tell(0)),fetchPart('model/yolo11n-pose-web.bin',tell(1))]);
 ort.env.wasm.wasmBinary=wasm.buffer;
 session=await ort.InferenceSession.create(model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
}
const overlap=(a,b)=>{const w=Math.min(a[2],b[2])-Math.max(a[0],b[0]),h=Math.min(a[3],b[3])-Math.max(a[1],b[1]);if(w<=0||h<=0)return 0;const both=w*h;return both/((a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-both)};
async function look({pixels,width,height,turn}){
 const began=performance.now(),n=width*height,input=new Float32Array(3*n);
 for(let i=0;i<n;i++){input[i]=pixels[i*4]/255;input[n+i]=pixels[i*4+1]/255;input[2*n+i]=pixels[i*4+2]/255}
 const {output0:{data,dims}}=await session.run({images:new ort.Tensor('float32',input,[1,3,height,width])}),N=dims[2],found=[];
 for(let i=0;i<N;i++){const sure=data[4*N+i];if(sure<=SURE)continue;const x=data[i],y=data[N+i],w=data[2*N+i]/2,h=data[3*N+i]/2;found.push({sure,at:i,box:[x-w,y-h,x+w,y+h]})}
 found.sort((a,b)=>b.sure-a.sure);const people=[];
 for(const q of found)if(!people.some(p=>overlap(p.box,q.box)>SAME))people.push(q);
 postMessage({type:'answer',turn,milliseconds:performance.now()-began,people:people.map(({sure,at,box})=>({sure,box,points:Array.from({length:17},(_,k)=>[0,1,2].map(j=>data[(5+k*3+j)*N+at]))}))});
}
onmessage=async({data})=>{
 try{if(data.type==='open'){await open(data);postMessage({type:'ready'})}else await look(data)}
 catch(error){postMessage({type:'failed',text:String(error?.message||error)})}
};
