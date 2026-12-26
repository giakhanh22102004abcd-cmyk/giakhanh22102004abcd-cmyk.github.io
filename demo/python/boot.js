/* Starts Python inside the page's worker. The interpreter is Pyodide, CPython compiled for the browser.
   Its largest file is stored packed, 3.5 MB instead of 9.6, and unpacked here on the way in. */
import {loadPyodide} from './pyodide.mjs';
const here=new URL('.',import.meta.url).href,packed='pyodide.asm.wasm';
const sizes={'pyodide.asm.wasm.gz':3542427,'python_stdlib.zip':2545550};
export async function boot(report){
 const all=Object.values(sizes).reduce((a,b)=>a+b,0),plain=self.fetch.bind(self);let got=0;
 const counted=body=>body.pipeThrough(new TransformStream({transform(part,out){got+=part.byteLength;report(Math.min(1,got/all));out.enqueue(part)}}));
 self.fetch=async(target,options)=>{
  const url=String(target?.url||target);
  if(url===here+packed){const r=await plain(url+'.gz');if(!r.ok)throw Error('HTTP '+r.status);return new Response(counted(r.body).pipeThrough(new DecompressionStream('gzip')),{headers:{'content-type':'application/wasm'}})}
  if(url===here+'python_stdlib.zip'){const r=await plain(url);if(!r.ok)throw Error('HTTP '+r.status);return new Response(counted(r.body))}
  return plain(target,options);
 };
 try{
  const lock={info:{abi_version:'2026_0',arch:'wasm32',platform:'emscripten_5_0_3',python:'3.14.2'},packages:{}};
  return await loadPyodide({indexURL:here,lockFileContents:lock});
 }finally{self.fetch=plain}
}
