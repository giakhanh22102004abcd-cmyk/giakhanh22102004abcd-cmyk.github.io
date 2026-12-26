/* The page around the search. search.js finds and ranks, read.js reads a visitor's own PDF, this file
   asks, shows the page and marks the lines that answered. */
(()=>{
'use strict';
const english=/[?&]lang=en/.test(location.search),tr=(vi,en)=>english?en:vi,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const S=PdfSearch,params=new URLSearchParams(location.search),calm=matchMedia('(prefers-reduced-motion: reduce)');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const number=(v,d)=>english?v.toFixed(d):v.toFixed(d).replace('.',',');
if(english){
 document.documentElement.lang='en';document.title='Try the PDF search: ask a question, land on the right page · Đặng Gia Khánh';
 for(const e of $$('main [data-en]'))if(e.dataset.en){if(e.children.length)e.firstChild.data=e.dataset.en;else e.textContent=e.dataset.en}
 for(const e of $$('[data-en-label]'))e.setAttribute('aria-label',e.dataset.enLabel);
}
/* Many are typed without accents or with a slip, as on a phone. The last of a list asks for something the document does not say. */
const TRIES={
 'so-tay-nhan-vien':[['quen cham cong thi phai lam gi','I forgot to clock in, what now (typed without accents)'],['mật khẩu phải dài bao nhiêu ký tự','how long must a password be'],['nộp hoàn ứng','claiming expenses, as in the film'],['tien an khi di cong tac la bao nhieu','meal money on a business trip (typed without accents)'],['công ty có chỗ gửi xe miễn phí không','is there free parking',true]],
 'huong-dan-tts-manager':[['nghi mot buoi thi ngay ket thuc co bi lui khong','does a missed day move the end date (typed without accents)'],['88 buổi có phải do luật quy định không','are the 88 days set by law'],['phím tăt để thêm thực tập sinh','a shortcut to add an intern (with a typing slip)'],['dien thoai khong vao duoc app','the phone cannot open the app (typed without accents)'],['có tính tiền lương cho thực tập sinh không','does it work out the pay',true]],
 'tim-kiem-nhi-phan':[['do phuc tap thoi gian la gi','what is the time complexity (typed without accents)'],['căn bậc hia','square root (with a typing slip)'],['đệ quy','recursion'],['gia ma','pseudocode (typed without accents)']],
};
const input=$('#q'),found=$('.found'),tries=$('.tries'),sheet=$('.sheet'),view=$('.window'),own=$('.own'),title=$('#page-title'),file=$('.file'),turn=$$('[data-turn]');
let doc=null,answer=null,page=1,marks=null,job=0,pdfjs=null;
const cache={};

// ---- documents
async function load(name){
 if(!cache[name])cache[name]=fetch(`data/${name}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(d=>({...d,name}));
 return cache[name];
}
function use(next){
 doc=next;page=1;marks=null;
 // Indexed and tried once beforehand, so that the time shown is the time of the question alone.
 doc.index=doc.index||new S.SearchIndex(doc.passages);S.answer(doc,'tìm: '+(doc.passages[0]?.text.slice(0,40)||''));
 own.classList.toggle('on',!!doc.pdf);if(doc.pdf)$$('[name=doc]').forEach(r=>r.checked=false);
 file.href=doc.pdf?doc.url:`tai-lieu/${doc.name}.pdf`;
 const list=doc.pdf?S.primary(doc.headings).slice(0,3).map(h=>[h.title,h.title]).concat(doc.headings.length?[['mục lục','contents']]:[]):TRIES[doc.name];
 tries.innerHTML=list.map(([q,en,miss])=>`<button type="button" class="${miss?'miss':''}" data-q="${esc(q)}">${esc(q)}${miss?`<small>${tr('tài liệu không nói về việc này','the document does not say')}${english&&en!==q?', '+esc(en):''}</small>`:english&&en!==q?`<small>${esc(en)}</small>`:''}</button>`).join('');
}
const fail=text=>{found.innerHTML=`<p class="said">${text}</p>`};

// ---- the page on the right
async function draw(){
 const p=doc.pages[page-1],mine=++job;
 title.textContent=tr(`Trang ${page}/${doc.pages.length}`,`Page ${page} of ${doc.pages.length}`);
 turn[0].disabled=page<=1;turn[1].disabled=page>=doc.pages.length;
 let picture=sheet.querySelector('img,canvas');
 if(sheet.dataset.key!==doc.name+page){
  if(doc.pdf){
   const canvas=document.createElement('canvas'),source=await doc.pdf.getPage(page),scale=Math.min(2.4,Math.max(1,(sheet.clientWidth||600)/p.w*(devicePixelRatio||1))),box=source.getViewport({scale});
   canvas.width=Math.round(box.width);canvas.height=Math.round(box.height);
   await source.render({canvas,canvasContext:canvas.getContext('2d'),viewport:box}).promise.catch(()=>{});if(mine!==job)return;
   picture=canvas;
  }else{
   picture=new Image(Math.round(p.w*2),Math.round(p.h*2));picture.alt=tr(`Trang ${page} của tài liệu`,`Page ${page} of the document`);picture.src=`tai-lieu/${doc.name}-${page}.webp`;
   await picture.decode().catch(()=>{});if(mine!==job)return;
  }
  sheet.replaceChildren(picture);sheet.dataset.key=doc.name+page;
 }
 sheet.querySelectorAll('i').forEach(i=>i.remove());
 if(marks?.page!==page){view.scrollTop=0;return}
 const place=([x0,y0,x1,y1],kind,n)=>{const i=document.createElement('i');i.className=kind;i.style.cssText=`left:${x0/p.w*100}%;top:${y0/p.h*100}%;width:${(x1-x0)/p.w*100}%;height:${(y1-y0)/p.h*100}%;--n:${n}`;return i};
 const parts=[];
 if(marks.part){const {from,to}=marks.part;parts.push(place([p.w*.085,from-4,p.w*.915,to+2],'part',0));const edge=place([p.w*.085,from-4,p.w*.085,to+2],'edge',0);edge.style.width='3px';parts.push(edge)}
 for(const [n,r] of (marks.rows||[]).entries())parts.push(place([r[0]-2,r[1],r[2]+2,r[3]],'row',n));
 for(const w of marks.words||[])parts.push(place([w[0]-.6,w[1],w[2]+.6,w[3]],'word',Math.max(0,marks.rows.findIndex(r=>(w[1]+w[3])/2<=r[3]+1))));
 sheet.append(...parts);
 // The marked line comes to the upper third of the window, and into its width on a phone.
 const scale=sheet.clientWidth/p.w,first=marks.part?marks.part.from:Math.min(...marks.rows.map(r=>r[1])),left=(marks.part?p.w*.085+4:Math.min(...marks.rows.map(r=>r[0])))-24;
 view.scrollTo({top:Math.max(0,first*scale-view.clientHeight*.28),left:Math.max(0,left*scale),behavior:calm.matches?'auto':'smooth'});
}
const box=r=>Array.isArray(r)?r:[r.x0,r.y0,r.x1,r.y1];
function pick(n,move){
 const hit=answer.hits[n],p=doc.passages[hit.index],wanted=new Set(hit.terms);
 marks={page:hit.page,rows:p.rows.map(box),words:p.words.filter(w=>wanted.has(w[4]))};page=hit.page;
 found.querySelectorAll('.hit').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 const why=found.querySelector('.why div');if(why)why.innerHTML=scoring(hit);
 draw();if(move&&innerWidth<=940)$('.page').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});
}
function openSection(section,at=section.start.page){
 page=at;const last=section.end.y===null?doc.pages.length:section.end.page,p=doc.pages[at-1],inside=doc.passages.filter(q=>q.section===section.title&&q.page===at),bottom=Math.max(0,...inside.flatMap(q=>q.rows.map(r=>box(r)[3])));
 marks=at<=last?{page:at,part:{from:at===section.start.page?section.start.y:Math.min(p.h*.1,...inside.flatMap(q=>q.rows.map(r=>box(r)[1]))),to:Math.max(bottom,at===section.start.page?section.start.y+22:0)}}:null;
 draw();
}

// ---- how the score came about
function scoring(hit){
 const all=S.words(S.nfc(answer.meant)),kept=new Set(S.parseQuery(answer.meant).map(t=>t.key)),left=[...new Set(all.filter(w=>!kept.has(w.key)).map(w=>w.surface))],best=Math.max(...hit.parts.map(p=>p.score),.001),n=doc.passages.length,sum=hit.parts.reduce((t,p)=>t+p.score,0),lent=hit.label&&hit.score-sum>.005;
 const shown=t=>t.accented||all.find(w=>w.key===t.key)?.surface||t.key,have=key=>doc.index.postings.get(key)?.length||0;
 return `<p>${left.length?tr(`Bỏ qua từ để hỏi: <b>${esc(left.join(', '))}</b>. `,`Question words are left out: <b>${esc(left.join(', '))}</b>. `):''}${tr('Từ càng hiếm trong tài liệu càng nặng điểm.','The rarer a word is in the document, the more it counts.')} ${answer.asked?tr('Đây là câu hỏi như khi nói chuyện nên đoạn nào cũng được xét.','This is a spoken question, so every passage is considered.'):tr('Với từ khóa, đoạn phải nhắc tới ít nhất 40% câu tìm mới được xét.','With keywords, a passage must mention at least 40% of them to be considered.')}</p>
 <table><thead><tr><th scope="col">${tr('Từ','Word')}</th><th scope="col">${tr('Có trong','Found in')}</th><th scope="col">${tr('Điểm góp','Points')}</th></tr></thead><tbody>${hit.parts.map(p=>`<tr><th scope="row">${esc(shown(p.term))}</th><td>${tr(`${have(p.term.key)}/${n} đoạn`,`${have(p.term.key)} of ${n} passages`)}</td><td>${p.score?`<i style="--part:${(p.score/best).toFixed(3)}">${number(p.score,2)}</i>${p.title?`<span class="no">${tr('ở tên mục','in the title above')}</span>`:''}`:`<span class="no">${tr('không có ở đoạn này','not in this passage')}</span>`}</td></tr>`).join('')}</tbody></table>
 <p style="margin-top:12px">${lent?tr(`Tổng ${number(sum,2)} điểm theo công thức BM25. Tiêu đề phụ “${esc(hit.label)}” ngay phía trên khớp hơn, nên đoạn này nhận điểm của tiêu đề đó: ${number(hit.score,2)}.`,`${number(sum,2)} points by the BM25 formula. The sub-heading “${esc(hit.label)}” right above matches better, so this passage takes over its score: ${number(hit.score,2)}.`):tr(`Tổng ${number(hit.score,2)} điểm, theo công thức BM25.`,`${number(hit.score,2)} points in all, by the BM25 formula.`)}</p>`;
}
const marked=hit=>{let out='',at=0;for(const [a,b] of hit.spans){out+=esc(hit.text.slice(at,a))+`<mark>${esc(hit.text.slice(a,b))}</mark>`;at=b}return out+esc(hit.text.slice(at))};

// ---- a question
const near=list=>list?.length?`<div class="near">${list.map(t=>`<button type="button" data-q="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'';
function ask(query,move){
 if(!doc)return;input.value=query;
 const t=performance.now();answer=S.answer(doc,query);const ms=performance.now()-t,a=answer,q=`<b>${esc(a.wanted||a.query)}</b>`;
 const quick=ms<.1?tr('dưới 0,1 ms','under 0.1 ms'):number(ms,1)+' ms';
 if(!doc.pdf){params.set('doc',doc.name);params.set('q',a.query);history.replaceState(null,'','?'+params)}
 if(a.kind==='search'){
  const n=a.hits.length,lead=!a.sure?tr('Có thể tài liệu này không nói về điều bạn hỏi. Đây là những đoạn gần nhất, hãy đọc kỹ trước khi dùng.','The document may not say anything about this. These are the closest passages, so read them with care.'):a.asked?tr('Bản này so theo chữ, hãy đọc dòng được tô rồi mới dùng.','This version compares words, so read the marked line before you rely on it.'):a.fallback?tr('Không có mục nào mang tên này, đây là các đoạn khớp nhất.','No section has this name, these passages match best.'):'';
  found.innerHTML=`${a.corrected?`<p class="meant">${tr('Máy hiểu là:','Read as:')} <b>${esc(a.corrected)}</b></p>`:''}<p class="said${a.sure?'':' unsure'}"><b>${tr(`${n} đoạn ${a.sure?'khớp':'gần'} nhất`,a.sure?n===1?'The best passage':`The ${n} best passages`:n===1?'The closest passage':`The ${n} closest passages`)}</b>${tr(', tìm trong ',', found in ')}${quick}. ${lead}</p><ol class="hits">${a.hits.map((h,i)=>`<li><button type="button" class="hit" data-hit="${i}" aria-pressed="false"><span class="where">${tr('Trang','Page')} ${h.page}</span><span class="in">${esc((h.section||tr('Đầu tài liệu','Start of the document'))+(h.label?' · '+h.label:''))}</span><span class="line">${marked(h)}</span></button></li>`).join('')}</ol><details class="why"><summary>${tr('Xem cách chấm điểm đoạn đang mở','See how the open passage was scored')}</summary><div></div></details>`;
  pick(0,move);return;
 }
 if(a.kind==='section'){
  const s=a.section,parts=doc.passages.filter(p=>p.section===s.title&&(p.page>s.start.page||p.page===s.start.page)&&(s.end.y===null||p.page<=s.end.page)),pages=[...new Set([s.start.page,...parts.map(p=>p.page)])];
  found.innerHTML=`<p class="said">${tr('Tên mục này có trong tài liệu, máy mở thẳng mục.','The document has a section with this name, so it opens that section.')} ${tr(`Tìm trong ${quick}.`,`Found in ${quick}.`)}</p><ol class="hits">${pages.map((p,i)=>`<li><button type="button" class="hit" data-section-page="${p}" aria-pressed="${!i}"><span class="where">${tr('Trang','Page')} ${p}</span><span class="in">${i?tr('phần tiếp theo','continued'):tr('bắt đầu ở đây','starts here')}</span><span class="line">${esc(s.title)}</span></button></li>`).join('')}</ol>${parts.length?`<div class="whole" style="margin-top:16px">${parts.slice(0,14).map(p=>/\n/.test(p.text)?`<pre>${esc(p.text)}</pre>`:`<p>${esc(p.text)}</p>`).join('')}</div>`:''}<p class="said" style="padding-top:12px">${tr('Muốn tìm trong lời văn thay vì tên mục, hãy gõ','To search the text instead of the titles, type')} <button type="button" data-q="tìm: ${esc(S.oneLine(s.title.replace(/^\S+\.\s+/,'')))}" style="color:var(--accent);text-decoration:underline">tìm: ${esc(s.title.replace(/^\S+\.\s+/,''))}</button></p>`;
  openSection(s);if(move&&innerWidth<=940)$('.page').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});return;
 }
 marks=null;draw();
 if(a.toc){found.innerHTML=`<p class="said"><b>${tr('Dàn ý của tài liệu','Outline of the document')}</b></p><ol class="hits">${a.toc.map(t=>`<li><button type="button" class="hit" data-q="${esc(t.title)}"><span class="where">${t.page?tr('Trang','Page')+' '+esc(t.page):''}</span><span class="line" style="grid-column:auto">${esc(t.title)}</span></button></li>`).join('')}</ol>`;return}
 const say={
  empty:tr('Hãy gõ vài từ có trong tài liệu, hoặc bấm một câu hỏi mẫu.','Type a few words of the document, or press a sample question.'),
  'no-text':tr('Tài liệu này là ảnh chụp hoặc bản scan nên chưa đọc được chữ. Hãy dùng bản PDF xuất thẳng từ Word hay phần mềm soạn thảo.','This document is a picture or a scan, so its text cannot be read yet. Use a PDF saved straight from Word or another editor.'),
  'no-headings':tr('Không tìm thấy trang mục lục hay tiêu đề đánh số nào.','No contents page and no numbered headings were found.'),
  figure:tr('Bản chạy thử chưa cắt riêng từng hình. Ứng dụng gốc làm được việc này.','This copy does not cut out single figures. The full application does.'),
  'title-only':tr(`Không có đoạn văn nào chứa ${q}, nhưng có mục mang tên này.`,`No passage holds ${q}, but a section has this name.`),
  nothing:tr(`Không có đoạn nào khớp với ${q}. Hãy thử ít từ hơn hoặc một từ khác.`,`No passage matches ${q}. Try fewer words or another word.`),
  'not-found':tr(`Không tìm thấy ${q}. Tài liệu có thể dùng từ khác. Hãy gõ ngắn hơn, hoặc mở một mục dưới đây.`,`Nothing found for ${q}. The document may use other words. Try something shorter, or open one of these sections.`),
 }[a.why];
 found.innerHTML=`<p class="said">${say}</p>${near(a.suggestions)}`;
}

// ---- a visitor's own file
const wait=(text,part)=>{let w=view.querySelector('.wait');if(text===null)return w?.remove();if(!w){w=document.createElement('div');w.className='wait';w.innerHTML='<b></b><progress max="1"></progress>';view.append(w)}w.firstChild.textContent=text;part===undefined?w.lastChild.removeAttribute('value'):w.lastChild.value=part};
async function take(chosen){
 if(!chosen)return;const mine=++job;view.scrollTop=0;wait(tr('Đang mở tệp','Opening the file'));
 try{
  if(!pdfjs){pdfjs=await import('./lib/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.min.mjs',document.baseURI).href}
  const pdf=await PdfRead.open(pdfjs,new Uint8Array(await chosen.arrayBuffer()));
  const read=await PdfRead.read(pdfjs,pdf,(n,all)=>{if(mine===job)wait(tr(`Đang đọc trang ${n}/${all}`,`Reading page ${n} of ${all}`),n/all)});
  if(mine!==job)return;wait(null);
  own.querySelector('b').textContent=chosen.name;own.querySelector('small').textContent=tr(`${read.pages.length} trang, đọc ngay trên máy này`,`${read.pages.length} pages, read on this device`);
  use({...read,pdf,url:URL.createObjectURL(chosen),name:'own'+Date.now()});
  const first=S.primary(doc.headings)[0];if(first||!doc.passages.length)ask(first?first.title:'?');else{input.value='';marks=null;draw();fail(tr(`Đã đọc ${doc.passages.length} đoạn văn. Hãy gõ vài từ bạn cần tìm.`,`${doc.passages.length} passages are ready. Type a few words to look for.`))}
  input.focus({preventScroll:true});
 }catch(e){
  if(mine!==job)return;wait(null);
  fail(e?.name==='PasswordException'?tr('Tệp này có mật khẩu nên chưa mở được.','This file is protected by a password, so it cannot be opened.'):tr('Không mở được tệp này. Hãy thử một tệp PDF khác.','This file could not be opened. Try another PDF.'));
 }
}

// ---- the 140 labelled questions
async function exam(button){
 button.disabled=true;
 try{
  const [set,handbook,sample,guide]=await Promise.all(['cau-hoi','so-tay-nhan-vien','tim-kiem-nhi-phan','huong-dan-tts-manager'].map(load)),docs={handbook,sample,guide,...set.docs},t=performance.now(),{results,fresh,old}=S.grade(set.questions,docs),ms=performance.now()-t,where={handbook:'so-tay-nhan-vien',sample:'tim-kiem-nhi-phan',guide:'huong-dan-tts-manager'};
  const row=(name,value,note)=>`<div><dt>${name}</dt><dd>${value}</dd><small>${note}</small></div>`,missed=results.filter(r=>!r.right);
  const reason=r=>r.q.kind==='section'?tr('không mở được mục','the section was not opened'):!r.q.relevant.length?tr(`tài liệu không có đáp án, máy vẫn đưa ra ${r.said.hits?.length||0} đoạn mà không báo`,`the document has no answer, yet it showed ${r.said.hits?.length||0} passages without a warning`):!r.rank?tr('không ra đoạn đúng','the right passage did not come up'):r.rank>1?tr(`đoạn đúng đứng thứ ${r.rank}`,`the right passage came ${['second','third','fourth','fifth'][r.rank-2]}`):tr('đoạn đầu đúng, còn thiếu đoạn khác','the first passage is right, another one is missing');
  $('.score').innerHTML=`<dl>${row(tr('Hỏi như khi nói chuyện','As one would say it'),`${fresh.asked.found}/${fresh.asked.n}`,tr('có đoạn đúng trong 5 kết quả đầu. Ứng dụng đầy đủ, có thêm mô hình hiểu nghĩa, đạt 45/45','the right passage is among the first five. The full application, with its model of meaning, reaches 45/45'))}${row(tr('Đoạn đúng đứng ngay đầu','The right passage comes first'),`${fresh.asked.first}/${fresh.asked.n}`,tr('cũng trên 45 câu đó','on the same 45 questions'))}${row(tr('Tài liệu không có đáp án','No answer in the document'),fresh.none.join('/'),tr('câu máy nhận ra và nói rõ','of these it noticed and said so'))}${row(tr('Hỏi theo tên mục','By section title'),old.titles.join('/'),tr('mở đúng mục ngay lần đầu','the right section opened at once'))}</dl><p class="took">${tr(`${results.length} câu, ${number(ms,0)} ms trên máy này. Ba dòng đầu là 57 câu viết và khóa lại trước khi sửa phần tìm kiếm.`,`${results.length} questions in ${number(ms,0)} ms on this device. The first three lines are 57 questions that were written and locked before the search was changed.`)}</p>`;
  $('.misses').innerHTML=`<summary>${tr(`Xem ${missed.length} câu chưa trọn vẹn`,`See the ${missed.length} questions that fell short`)}</summary><ul>${missed.map(r=>{const text=`${esc(r.q.query)}<small>${reason(r)}</small>`;return `<li>${where[r.q.doc]?`<button type="button" data-doc="${where[r.q.doc]}" data-q="${esc(r.q.kind==='section'||r.q.plain?r.q.query:'tìm: '+r.q.query)}">${text}</button>`:`<p>${text}</p>`}</li>`}).join('')}</ul>`;
  $('.misses').hidden=false;button.hidden=true;
 }catch{button.disabled=false;$('.score').textContent=tr('Chưa tải được bộ câu hỏi. Hãy thử lại.','The questions did not load. Please try again.')}
}

// ---- hands
$('.search').addEventListener('submit',e=>{e.preventDefault();ask(input.value,true);input.blur()});
document.addEventListener('click',async e=>{
 const b=e.target.closest('main button');if(!b)return;
 if(b.dataset.turn){page+=+b.dataset.turn;draw();return}
 if(b.dataset.hit!==undefined){pick(+b.dataset.hit,true);return}
 if(b.dataset.sectionPage){found.querySelectorAll('[data-section-page]').forEach(o=>o.setAttribute('aria-pressed',o===b));openSection(answer.section,+b.dataset.sectionPage);return}
 if(b.matches('.run')){exam(b);return}
 if(b.dataset.q!==undefined){if(b.dataset.doc&&doc.name!==b.dataset.doc){$(`[value="${b.dataset.doc}"]`).checked=true;use(await load(b.dataset.doc))}ask(b.dataset.q,true);if(b.dataset.doc)$('.search').scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'})}
});
for(const r of $$('[name=doc]'))r.addEventListener('change',async()=>{const next=await load(r.value).catch(()=>null);if(!next||!r.checked)return;use(next);ask(TRIES[next.name][0][0])});
own.querySelector('input').addEventListener('change',e=>{take(e.target.files[0]);e.target.value=''});
for(const [name,over] of [['dragenter',1],['dragover',1],['dragleave',0],['drop',0]])$('.desk').addEventListener(name,e=>{if(![...e.dataTransfer?.types||[]].includes('Files'))return;e.preventDefault();view.classList.toggle('over',!!over);if(name==='drop')take(e.dataTransfer.files[0])});
addEventListener('resize',()=>{if(doc?.pdf&&marks===null)return});

(async()=>{
 const name=TRIES[params.get('doc')]?params.get('doc'):'so-tay-nhan-vien';$(`[value="${name}"]`).checked=true;
 try{
  // Everyday words that help to put accents back. Without them the words of the document still do.
  await fetch('data/tu-thuong-gap.txt').then(r=>r.ok?r.text():'').then(S.useCommonWords,()=>{});
  use(await load(name));ask(params.get('q')||TRIES[name][0][0])}catch{fail(tr('Chưa tải được tài liệu mẫu. Hãy tải lại trang.','The sample document did not load. Please reload the page.'))}
})();
})();
