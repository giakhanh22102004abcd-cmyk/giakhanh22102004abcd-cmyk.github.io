/* What both film tools need: a local server for the models of the site and a browser that draws. */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawn} from 'node:child_process';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import {createHash} from 'node:crypto';
const need=createRequire(import.meta.url),{chromium}=need('playwright');
export const sharp=need('sharp'),here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../..');
const types={html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',json:'application/json',webp:'image/webp',avif:'image/avif',bin:'application/octet-stream'};

/* FRAMES=folder keeps every picture that is drawn there. A film that was interrupted then goes on where it stopped. Once a file
   that the film is made of has changed, a scene or a painted room, the kept pictures are no longer used. */
const kept=(name,W,H,view)=>{
 if(!process.env.FRAMES)return null;const sum=createHash('sha1').update(JSON.stringify(view||0)),seen=new Set(),read=f=>{
  if(seen.has(f)||!fs.existsSync(path.join(site,f)))return;seen.add(f);const s=fs.readFileSync(path.join(site,f));sum.update(s);if(!f.endsWith('.js'))return;
  for(const [,list] of String(s).matchAll(/importScripts\(([^)]*)\)/g))for(const [,g] of list.matchAll(/'\/?([^']+\.js)'/g))read(g.includes('/')?g:'scripts/films/'+g);
  for(const [,room] of String(s).matchAll(/behind\('(\w+)'/g))read(`assets/live/${room}.avif`)};
 read('scripts/films/engine.js');read(`scripts/films/${name}.js`);
 const box=path.join(process.env.FRAMES,`${name}-${W}x${H}-${sum.digest('hex').slice(0,12)}`);fs.mkdirSync(box,{recursive:true});return t=>path.join(box,t.toFixed(4)+'.jpg');
};
/* Opens one film. info.steps: the length of its steps. frame(t): the picture at second t as a JPEG.
   view: see the note on wide in engine.js. plain: only the thing that self.show names, on a plain ground. */
export async function open(name,W,H,view,plain){
 const place=plain?null:kept(name,W,H,view),given={};
 const server=http.createServer((q,r)=>{if(q.method==='POST'){const parts=[];q.on('data',d=>parts.push(d)).on('end',()=>{given[path.basename(new URL(q.url,'http://x').pathname)]=Buffer.concat(parts);r.end('ok')});return}
  const file=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!file.startsWith(site)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(file).slice(1)]||'application/octet-stream'});fs.createReadStream(file).pipe(r)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:(process.env.CHROME_ARGS||'--enable-webgl --ignore-gpu-blocklist').split(' ')}),page=await browser.newPage();
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())});page.on('pageerror',e=>console.error(e.message));
 await page.goto(`http://127.0.0.1:${server.address().port}/scripts/films/page.html`);
 const info=await page.evaluate(([n,w,h,v,p])=>window.begin(n,w,h,v,p),[name,W,H,view,plain]);if(!info||info.failed){console.error(info?.failed||'The film could not be opened');process.exit(1)}
 return {info,total:info.steps.reduce((x,y)=>x+y,0),frame:async t=>{const file=place?.(t);if(file&&fs.existsSync(file))return fs.readFileSync(file);const b=Buffer.from(await page.evaluate(t=>window.still(t),t),'base64');if(file){fs.writeFileSync(file+'.new',b);fs.renameSync(file+'.new',file)}return b},places:async times=>(await page.evaluate(t=>window.places(t),times)).list,strains:async times=>(await page.evaluate(t=>window.strains(t),times)).list,surroundings:async()=>(await page.evaluate(()=>window.surroundings())).map(p=>({...p,bytes:given[p.name]||Buffer.from(p.bytes,'base64')})),close:async()=>{await browser.close();server.close()}};
}

/* Single moments next to each other. */
export async function sheet(film,times,w,h,cols,file){
 const cells=[];
 for(const [i,t] of times.entries())cells.push({input:await sharp(await film.frame(t)).resize(w,h).toBuffer(),left:(i%cols)*(w+6),top:Math.floor(i/cols)*(h+6)});
 await sharp({create:{width:cols*(w+6),height:Math.ceil(times.length/cols)*(h+6),channels:3,background:'#888'}}).composite(cells).jpeg({quality:90}).toFile(path.join(here,file+'-sheet.jpg'));
}

/* Sends the pictures of the given moments to ffmpeg and saves one mp4 for every entry of files:
   [width, height, quality, preset, name]. */
export async function shoot(film,times,fps,files){
 const color='in_range=full:out_range=tv:out_color_matrix=bt709',marks=files.map((_,i)=>`[s${i}]`);
 const filter=`[0:v]split=${files.length}${marks.join('')};`+files.map(([w,h],i)=>`[s${i}]scale=${w}:${h}:flags=lanczos:${color}[o${i}]`).join(';');
 const save=files.flatMap(([,,crf,preset,file],i)=>['-map',`[o${i}]`,'-c:v','libx264','-preset',preset,'-crf',crf,'-pix_fmt','yuv420p','-profile:v','high','-g',fps*5,'-x264-params','aq-mode=3:aq-strength=0.8','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','-an',file]);
 const coder=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',fps,'-i','-','-filter_complex',filter,...save],{stdio:['pipe','inherit','inherit']});
 for(const t of times)if(!coder.stdin.write(await film.frame(t)))await new Promise(r=>coder.stdin.once('drain',r));
 coder.stdin.end();await new Promise(r=>coder.on('close',r));
}

/* A still picture in the two kinds that the site uses. */
export async function picture(bytes,w,h,file,[avif,webp]){
 const still=await sharp(bytes).resize(w,h).toBuffer();
 await sharp(still).avif({quality:avif,effort:6}).toFile(file+'.avif');await sharp(still).webp({quality:webp,effort:6}).toFile(file+'.webp');
}
