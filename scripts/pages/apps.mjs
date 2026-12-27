/* Takes the pictures of the apps that the project pages show: assets/app/<project>.avif and .webp, and the same
   with -phone for a narrow screen. Every picture is the app itself in demo/, opened in a browser and photographed.

   cd scripts/pages && TOOLS=/path/to/node_modules CHROME=/path/to/chrome node apps.mjs            all of them
   … node apps.mjs health hive                                                                     only these */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../..'),need=createRequire(process.env.TOOLS?path.join(process.env.TOOLS,'x.js'):path.join(here,'../films/x.js'));
const {chromium}=need('playwright'),sharp=need('sharp'),only=process.argv.slice(2),out=path.join(site,'assets/app');
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',avif:'image/avif',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',json:'application/json',wasm:'application/wasm'};
const server=http.createServer((q,r)=>{let f=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.startsWith(site)&&fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!f.startsWith(site)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(f))});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const wait=(page,ms)=>page.waitForTimeout(ms),to=(page,id,up=0)=>page.evaluate(([id,up])=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.querySelector(id).getBoundingClientRect().top+scrollY-up)},[id,up]);
/* What is done in each app before the picture is taken. */
const ready={
 // The first of the ten test photos, and the answer of the model that runs in the browser.
 leaf:async(page,phone)=>{await page.click('.samples button');await page.getByRole('button',{name:/Xem kết quả/}).click();await page.waitForSelector('.stage .done',{timeout:240000});await wait(page,3000);await page.evaluate(()=>scrollTo(0,0));if(phone)await to(page,'main canvas',14);await wait(page,500)},
 hive:async(page,phone)=>{await to(page,'#hom-nay',phone?-242:76);await wait(page,9000)},
 health:async(page,phone)=>{await to(page,phone?'#danh-sach canvas':'#danh-sach',phone?96:-10);await wait(page,14000)},
 attend:page=>wait(page,14000),intern:page=>wait(page,2500),pdf:page=>wait(page,4000),video:page=>wait(page,14000),retail:page=>wait(page,4500),yolo:page=>wait(page,4500)
};
fs.mkdirSync(out,{recursive:true});
for(const id of Object.keys(ready))if(!only.length||only.includes(id))for(const phone of [false,true]){
 const page=await browser.newPage({viewport:phone?{width:390,height:620}:{width:1440,height:900},deviceScaleFactor:phone?2:1,isMobile:phone,hasTouch:phone,reducedMotion:'reduce'});
 page.on('pageerror',e=>console.error(id,e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/demo/${id}/`,{waitUntil:'load',timeout:90000});
 await page.addStyleTag({content:'.gk-try{display:none!important}html{scrollbar-width:none}'});await ready[id](page,phone);
 const shot=sharp(await page.screenshot()),file=path.join(out,id+(phone?'-phone':'')),sizes=[];
 for(const [kind,how] of [['avif',{quality:52,effort:6}],['webp',{quality:80,effort:6}]])sizes.push(Math.round((await shot.clone()[kind](how).toFile(file+'.'+kind)).size/1024));
 console.log(id,phone?'phone':'wide',sizes.join(' and ')+' KB');await page.close();
}
await browser.close();server.close();
