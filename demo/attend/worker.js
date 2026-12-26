/* Runs the project's Python beside the page, so that the page never waits for it. */
import {boot} from '../python/boot.js';
let ready=null;
const start=()=>ready=ready||(async()=>{
 const [python,app]=await Promise.all([boot(part=>postMessage({part})),fetch('app.zip').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()})]);
 python.unpackArchive(app,'zip',{extractDir:'/app'});
 python.runPython('import sys; sys.path.insert(0, "/app"); import run');
 return {read:python.runPython('run.main'),book:python.runPython('from pyodide.ffi import to_js\ndef book():\n    data, sheets = run.workbook()\n    return to_js((data, run.json.dumps(sheets, ensure_ascii=False)))\nbook')};
})();
onmessage=async({data:{id,ask,book}})=>{
 try{
  const python=await start();if(ask===undefined&&!book)return postMessage({id,ok:true});
  const t=performance.now();
  if(book){const [file,sheets]=python.book();postMessage({id,file,sheets:JSON.parse(sheets),ms:performance.now()-t},[file.buffer]);return}
  const answer=JSON.parse(python.read(JSON.stringify(ask)));postMessage({id,answer,ms:performance.now()-t});
 }catch(e){ready=null;postMessage({id,error:String(e?.message||e)})}
};
