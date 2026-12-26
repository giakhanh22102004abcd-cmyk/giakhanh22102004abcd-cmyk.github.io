/* Draws the project films of the site.

   npm install                          once, in this folder. ffmpeg has to be installed as well.
   node make.mjs leaf sheet 1,3,5.5     a contact sheet of single moments, saved as leaf-sheet.jpg
   node make.mjs leaf film 18.6         the whole film and its poster at second 18.6, saved in assets/film

   Every film is a file with the same shape: steps, a camera path and a build function that returns
   what happens at second t. A frame depends on t alone, so it can be drawn again exactly. */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn,execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const need=createRequire(import.meta.url),{chromium}=need('playwright'),sharp=need('sharp');
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../..'),[,,name,mode='sheet',a='']=process.argv,W=1600,H=1000,FPS=24;
const types={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',json:'application/json',webp:'image/webp',avif:'image/avif',bin:'application/octet-stream'};
const server=http.createServer((q,r)=>{const file=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!file.startsWith(site)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(file).slice(1)]||'application/octet-stream'});fs.createReadStream(file).pipe(r)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:(process.env.CHROME_ARGS||'--enable-webgl --ignore-gpu-blocklist').split(' ')}),page=await browser.newPage();
page.on('console',m=>{if(m.type()==='error')console.error(m.text())});page.on('pageerror',e=>console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/scripts/films/page.html`);
const info=await page.evaluate(([n,w,h])=>window.begin(n,w,h),[name,W,H]);if(!info||info.failed){console.error(info?.failed||'The film could not be opened');process.exit(1)}
const total=info.steps.reduce((x,y)=>x+y,0),frame=async t=>Buffer.from(await page.evaluate(t=>window.still(t),t),'base64');
if(mode==='sheet'){
 const times=a?a.split(',').map(Number):info.steps.map((s,i)=>info.steps.slice(0,i).reduce((x,y)=>x+y,0)+s*.6),w=640,h=400,cols=Math.min(3,times.length),cells=[];
 for(const [i,t] of times.entries())cells.push({input:await sharp(await frame(t)).resize(w,h).toBuffer(),left:(i%cols)*(w+6),top:Math.floor(i/cols)*(h+6)});
 await sharp({create:{width:cols*(w+6),height:Math.ceil(times.length/cols)*(h+6),channels:3,background:'#888'}}).composite(cells).jpeg({quality:90}).toFile(path.join(here,name+'-sheet.jpg'));
}else{
 const out=path.join(site,'assets/film',name),n=Math.round(total*FPS);fs.mkdirSync(path.dirname(out),{recursive:true});
 const color='in_range=full:out_range=tv:out_color_matrix=bt709',save=(from,crf,file)=>['-map',from,'-c:v','libx264','-preset','slower','-crf',crf,'-pix_fmt','yuv420p','-profile:v','high','-g',FPS*5,'-x264-params','aq-mode=3:aq-strength=0.8','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-an',file];
 // Two sizes: 960 pixels wide for most screens, 1280 for large sharp ones.
 const coder=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-filter_complex',`[0:v]split[a][b];[a]scale=960:600:flags=lanczos:${color}[small];[b]scale=1280:800:flags=lanczos:${color}[large]`,...save('[small]',30,out+'.mp4'),...save('[large]',31,out+'-hd.mp4')],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<n;i++)if(!coder.stdin.write(await frame(i/FPS)))await new Promise(r=>coder.stdin.once('drain',r));
 coder.stdin.end();await new Promise(r=>coder.on('close',r));
 const still=await sharp(await frame(Number(a)||total*.7)).resize(960,600).toBuffer();await sharp(still).avif({quality:58,effort:6}).toFile(out+'.avif');await sharp(still).webp({quality:80,effort:6}).toFile(out+'.webp');
}
console.log(name,mode,info.steps.map(s=>+s.toFixed(1)).join(' + '),'=',total.toFixed(1),'s');await browser.close();server.close();
