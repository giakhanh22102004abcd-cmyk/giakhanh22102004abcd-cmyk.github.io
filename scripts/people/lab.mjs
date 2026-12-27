// Opens a page that has three.js with its FBX loader and can read files of the avatar library.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
// TOOLS: a node_modules folder with playwright and three. ROCKETBOX: a copy of github.com/microsoft/Microsoft-Rocketbox.
const tools=path.resolve(process.env.TOOLS||'node_modules')+'/',library=path.resolve(process.env.ROCKETBOX||'Microsoft-Rocketbox')+'/',need=createRequire(tools),{chromium}=need('playwright');
const roots={'/three/':tools+'three/','/repo/':library};
const page0=`<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><body style="margin:0"><script type="module">import * as T from 'three';import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';window.T=T;window.FBXLoader=FBXLoader;window.ok=true</script>`;
export async function lab(){
 const server=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u==='/'){r.writeHead(200,{'content-type':'text/html'});r.end(page0);return}for(const [a,b] of Object.entries(roots))if(u.startsWith(a)){const f=path.join(b,u.slice(a.length));if(f.startsWith(b)&&fs.existsSync(f)&&!fs.statSync(f).isDirectory()){r.writeHead(200,{'content-type':f.endsWith('.js')?'application/javascript':f.endsWith('.json')?'application/json':'application/octet-stream'});fs.createReadStream(f).pipe(r);return}}r.writeHead(404);r.end()});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--enable-webgl','--ignore-gpu-blocklist']}),page=await browser.newPage({viewport:{width:1200,height:900}});page.on('console',m=>console.log('page:',m.text().slice(0,400)));page.on('pageerror',e=>console.log('page error:',e.message.slice(0,600)));
 await page.goto(base+'/');await page.waitForFunction('window.ok');return {page,base,close:async()=>{await browser.close();server.close()}};
}
