/* Runs the workshop's own checks beside the page, so that the page never waits for them. */
import {boot} from '../python/boot.js';
let ready=null;
const start=()=>ready=ready||(async()=>{
 const [python,app]=await Promise.all([boot(part=>postMessage({part})),fetch('app.zip').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()})]);
 python.unpackArchive(app,'zip',{extractDir:'/app'});
 python.runPython('import sys; sys.path.insert(0, "/app"); import run');
 return python.runPython('run.main');
})();
onmessage=async({data:{id,ask}})=>{
 try{const check=await start();if(!ask)return postMessage({id});const t=performance.now(),answer=JSON.parse(check(JSON.stringify(ask)));postMessage({id,answer,ms:performance.now()-t})}
 catch(e){ready=null;postMessage({id,error:String(e?.message||e)})}
};
