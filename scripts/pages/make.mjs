/* Writes one page with its own address for every project, in Vietnamese and in English, the pictures that
   links to these pages show, and sitemap.xml.

   cd scripts/films && npm install        once: playwright and sharp are shared with the film tools
   cd ../pages && CHROME=/path/to/chrome node make.mjs          all pages
   CHROME=/path/to/chrome node make.mjs leaf hive               only these

   The page is the project page of the site itself: this script opens it in a browser, reads the finished
   markup, takes away what only works inside the site, and saves the rest as plain HTML. So the text lives in
   one place: projects.js, projects.en.js, cases.js, evidence.js and films.js. Run it again after a change
   there. scripts/check.mjs says when a page is out of date. */
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const here=path.dirname(fileURLToPath(import.meta.url)),site=path.join(here,'../..'),need=createRequire(process.env.TOOLS?path.join(process.env.TOOLS,'x.js'):path.join(here,'../films/x.js'));
const {chromium}=need('playwright'),sharp=need('sharp'),home='https://giakhanh22102004abcd-cmyk.github.io/';
const mark='20261229c',only=process.argv.slice(2);
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',avif:'image/avif',woff2:'font/woff2',mp4:'video/mp4',json:'application/json'};
const server=http.createServer((q,r)=>{if(q.url==='/blank'){r.writeHead(200,{'content-type':types.html}).end('<!doctype html><title>blank</title>');return}let f=path.join(site,decodeURIComponent(new URL(q.url,'http://x').pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!f.startsWith(site)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':types[f.split('.').pop()]||'application/octet-stream'}).end(fs.readFileSync(f))});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const local=`http://127.0.0.1:${server.address().port}/`;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
const attr=text=>text.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// The day the films went online for the first time.
const FILMS='2026-12-26T16:00:00+07:00';
const say={
 vi:{all:'Tất cả dự án',other:'English',invite:'Mời phỏng vấn',home:'Trang chính',skip:'Tới nội dung chính',who:'AI Engineer, Đà Nẵng',card:'Thẻ liên hệ và mã QR',cv:'CV có ảnh',figures:'Nguồn số liệu',contact:'Liên hệ',more:'Xem thêm',copied:'Đã sao chép liên kết.'},
 en:{all:'All projects',other:'Tiếng Việt',invite:'Invite to interview',home:'Main page',skip:'Skip to content',who:'AI Engineer, Da Nang',card:'Contact card and QR code',cv:'CV with photo',figures:'Data sources',contact:'Contact',more:'More',copied:'Link copied.'}
};
/* Reads the project pages of one language. */
async function collect(lang){
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(()=>{Object.defineProperty(navigator,'hardwareConcurrency',{get:()=>2})}); // no 3D while reading
 await page.goto(local+'?lang='+lang,{waitUntil:'load'});
 const list=await page.evaluate(()=>projects.filter(p=>p.page).map(p=>({id:p.id,page:p.page,name:p.name,stack:p.stack,role:p.role,repo:p.repo,film:window.projectFilms.films[p.id],...p.card})));
 for(const p of list){
  if(only.length&&!only.includes(p.id))continue;
  await page.evaluate(id=>{location.hash='#du-an-'+id},p.id);
  await page.waitForFunction(id=>document.querySelector(`.page[data-project="${id}"] .flow`),p.id);
  p.html=await page.evaluate(({id,say,lang})=>{
   const root=document.querySelector(`.page[data-project="${id}"]`).cloneNode(true),$=s=>root.querySelector(s),main='index.html?lang='+lang;
   const swap=(from,tag,set)=>{const to=document.createElement(tag);to.innerHTML=from.innerHTML;for(const a of from.attributes)if(!['type','aria-haspopup','data-detail','data-contact'].includes(a.name))to.setAttribute(a.name,a.value);Object.assign(to,set);from.replaceWith(to);return to};
   swap($('#panel-title'),'h1',{});
   for(const b of root.querySelectorAll('[data-contact]'))swap(b,'a',{}).setAttribute('href',main+'#trao-doi-'+b.dataset.contact);
   // One heading leads to the next without a gap: the title is level 1 here.
   for(const h of root.querySelectorAll('h3'))h.setAttribute('aria-level','2');
   for(const h of root.querySelectorAll('h4'))h.setAttribute('aria-level','3');
   // The film starts from its first picture, and film-names.js puts the names on it again.
   for(const v of root.querySelectorAll('video,.names'))v.remove();
   $('.film').className='film';$('.film-toggle').hidden=false;
   for(const li of root.querySelectorAll('.film-steps li')){li.className='';li.removeAttribute('style');li.firstElementChild.removeAttribute('aria-current')}
   $('.film-say').hidden=true;$('.film-say').textContent='';
   // The model to turn needs the machinery of the main page.
   const order=projects.filter(p=>p.page),ordered=groups.flatMap(g=>g.projects).map(x=>order.find(p=>p.id===x)).filter(Boolean),at=ordered.findIndex(p=>p.id===id);
   for(const [i,b] of [...root.querySelectorAll('.project-nav button')].entries()){const p=ordered[(at+(i?1:-1)+ordered.length)%ordered.length],a=swap(b,'a',{});a.setAttribute('href',p.page);a.innerHTML=a.querySelector('small').outerHTML+p.card.headline}
   // Drawings of the icons in use, copied from the main page.
   const icons=new Set([...root.querySelectorAll('use')].map(u=>u.getAttribute('href').slice(1)));
   return{body:root.outerHTML,icons:[...icons].map(name=>document.getElementById(name)?.outerHTML||'').join('')};
  },{id:p.id,say:say[lang],lang});
 }
 await page.close();return list;
}
const all={vi:await collect('vi'),en:await collect('en')};
const turn='<symbol id="turn" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></symbol>';
function whole(lang,p){
 const t=say[lang],deep=p.page.split('/').length-1,up='../'.repeat(deep),other=all[lang==='vi'?'en':'vi'].find(o=>o.id===p.id),main='index.html?lang='+lang,url=home+p.page,pic='assets/share/'+p.id+'-'+lang+'.jpg';
 const plain=s=>s.replace(/<[^>]+>/g,''),about=plain(`${p.goal} ${lang==='vi'?'Kết quả':'Result'}: ${p.metric} ${p.context}.`);
 const vi=lang==='vi'?p:other,en=lang==='vi'?other:p;
 const facts={'@context':'https://schema.org','@graph':[
  {'@type':'CreativeWork',name:p.name,headline:p.headline,description:about,inLanguage:lang,url,image:home+pic,...p.repo?{isBasedOn:'https://github.com/giakhanh22102004abcd-cmyk/'+p.repo}:{},keywords:p.stack.split(' · ').join(', '),author:{'@type':'Person',name:'Đặng Gia Khánh',jobTitle:'AI Engineer',url:home}},
  {'@type':'VideoObject',name:p.headline,description:p.film.steps.join('. ')+'.',inLanguage:lang,thumbnailUrl:home+'assets/film/'+p.id+'.webp',contentUrl:home+'assets/film/'+p.id+'-hd.mp4',uploadDate:FILMS,duration:'PT'+Math.round(p.film.seconds.reduce((a,b)=>a+b,0))+'S'},
  {'@type':'BreadcrumbList',itemListElement:[[t.home,home+'?lang='+lang],[t.all,home+'?lang='+lang+'#du-an'],[p.title,url]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))}
 ]};
 return `<!doctype html>
<html lang="${lang}" data-fx="2">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<base href="${up}">
<title>${attr(p.headline)} | Đặng Gia Khánh</title>
<meta name="description" content="${attr(about)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="vi" href="${home+vi.page}">
<link rel="alternate" hreflang="en" href="${home+en.page}">
<link rel="alternate" hreflang="x-default" href="${home+vi.page}">
<meta property="og:title" content="${attr(p.headline)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Đặng Gia Khánh">
<meta property="og:locale" content="${lang==='vi'?'vi_VN':'en_US'}">
<meta property="og:description" content="${attr(about)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${home+pic}?v=${mark}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(p.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b151a">
<link rel="icon" href="assets/gk.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preload" href="assets/STIX-VI-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/Inter-400Regular.woff2" as="font" type="font/woff2" crossorigin>
${['base','films','sections','works','cases','footer','project'].map(f=>`<link rel="stylesheet" href="${f}.css?v=${mark}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(facts).replace(/</g,'\\u003c')}</script>
<script>const isEnglish=${lang==='en'},tr=(vi,en)=>isEnglish?en:vi,icon=i=>'<svg aria-hidden="true"><use href="#'+i+'"/></svg>',gh='https://github.com/giakhanh22102004abcd-cmyk'</script>
<script defer src="films.js?v=${mark}"></script>${p.html.body.includes('data-person')?`
<script defer src="evidence.js?v=${mark}"></script>`:''}
<script defer src="project.js?v=${mark}"></script>
</head>
<body class="alone">
<svg class="defs" aria-hidden="true">${p.html.icons}${turn}</svg>
<a class="skip" href="${p.page}#noi-dung">${t.skip}</a>
<div class="alone-bar" role="banner"><a class="brand" href="${main}"><img width="50" height="50" src="assets/gk.svg" alt=""><span>Đặng Gia Khánh<small>AI Engineer</small></span></a><a class="to-all" href="${main}#du-an">${t.all}</a><a href="${other.page}" lang="${lang==='vi'?'en':'vi'}" hreflang="${lang==='vi'?'en':'vi'}">${t.other}</a><a class="invite" href="${main}#moi-phong-van">${t.invite}</a></div>
<main id="noi-dung" tabindex="-1">
${p.html.body}
</main>
<footer class="colophon"><div class="wrap directory">
 <div class="direct-links"><h2>Đặng Gia Khánh</h2><p>${t.who}</p><a href="mailto:khanhdgqe180087@fpt.edu.vn">khanhdgqe180087@fpt.edu.vn</a><a href="tel:+84941761768">0941 761 768</a></div>
 <div><h3>${t.contact}</h3><a href="${main}#moi-phong-van">${t.invite}</a><a href="bio/index.html${lang==='en'?'?lang=en':''}">${t.card}</a></div>
 <div><h3>${t.more}</h3><a href="${main}">${t.home}</a><a href="${main}#du-an">${t.all}</a></div>
 <div><h3>${lang==='vi'?'Hồ sơ':'Profile'}</h3><a href="assets/Dang-Gia-Khanh-CV.pdf?v=11">${t.cv}</a><a href="https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/blob/main/KIEM-CHUNG.md">${t.figures}</a></div>
</div></footer>
</body>
</html>
`;
}
/* The picture of a shared link: the headline on the left, the plate of the project on the right. A wide plate
   is shown whole beside a narrower headline, so that no letter stands on it: [height, distance from the right edge]. */
const place={health:[452,-46],attend:[436,-34],intern:[436,-40],video:[452,-96],pdf:[442,-46],yolo:[426,-30],retail:[452,-52]};
async function picture(lang,p){
 const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:2}),long=p.headline.length,wide=!!place[p.id],[tall,right]=place[p.id]||[630,-120];
 await page.goto(local+'blank');
 await page.setContent(`<!doctype html><html lang="${lang}"><base href="${local}"><link rel="stylesheet" href="base.css"><style>
html{scrollbar-gutter:auto!important}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#15222a}
.plate{position:absolute;right:${right}px;top:${(630-tall)/2}px;height:${tall}px;width:auto;max-width:none;mask:linear-gradient(90deg,#0000 0,#000 24%) intersect,linear-gradient(#0000 0,#000 ${tall<630?'16%,#000 84%,#0000':'0'})}
body:after{content:"";position:absolute;inset:0;background:${wide?'linear-gradient(90deg,#0b151a 0,#0b151a 40%,#0b151a00 58%)':'linear-gradient(90deg,#0b151a 0,#0b151af5 38%,#0b151a8c 53%,#0b151a00 68%)'}}
main{position:absolute;z-index:1;inset:0;padding:54px 60px;display:flex;flex-direction:column}
.who{display:flex;align-items:center;gap:18px;color:#fff;font:500 31px/1.15 var(--head);letter-spacing:-.012em}.who img{width:52px;height:52px}.who small{display:block;margin-top:4px;color:#b5c3c7;font:400 18px/1.3 var(--body);letter-spacing:0}
h1{width:${wide?520:640}px;margin:auto 0;font-size:${wide?long>46?58:64:long>46?66:long>34?74:82}px;line-height:1.05;letter-spacing:-.028em;color:#fff;text-wrap:balance}
p{width:${wide?500:540}px;color:#dfe8e8;font:400 25px/1.4 var(--head)}p strong{margin-right:8px;color:#fff;font:400 46px/1 var(--head);letter-spacing:-.02em}
</style><img class="plate" src="assets/works/${p.id}.webp"><main><div class="who"><img src="assets/gk.svg" alt=""><div>Đặng Gia Khánh<small>AI Engineer</small></div></div><h1>${p.headline}</h1><p><strong>${p.metric}</strong>${p.context}</p></main></html>`,{waitUntil:'load'});
 await page.evaluate(()=>document.fonts.ready);
 const file=path.join(site,'assets/share',p.id+'-'+lang+'.jpg');fs.mkdirSync(path.dirname(file),{recursive:true});
 const {size}=await sharp(await page.screenshot()).resize(1200,630).jpeg({quality:84,mozjpeg:true}).toFile(file);await page.close();return size;
}
for(const lang of ['vi','en'])for(const p of all[lang]){
 if(!p.html)continue;
 const file=path.join(site,p.page,'index.html'),html=whole(lang,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
 console.log(p.page,(html.length/1024).toFixed(0)+' KB, picture',((await picture(lang,p))/1024).toFixed(0)+' KB');
}
/* Every address of the site with its other language. */
const pair=(vi,en)=>`<xhtml:link rel="alternate" hreflang="vi" href="${home+vi}"/><xhtml:link rel="alternate" hreflang="en" href="${home+en}"/>`;
fs.writeFileSync(path.join(site,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
 <url><loc>${home}</loc>${pair('?lang=vi','?lang=en')}</url>
${all.vi.map((p,i)=>[p,all.en[i]].map(q=>` <url><loc>${home+q.page}</loc>${pair(p.page,all.en[i].page)}</url>`).join('\n')).join('\n')}
</urlset>
`);
await browser.close();server.close();
