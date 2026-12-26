/* The page around the workshop's checks. worker.js runs control.py of the project, this file shows the
   shots, marks the words a rule stumbled over and says how to mend them. */
(()=>{
'use strict';
const english=/[?&]lang=en/.test(location.search),tr=(vi,en)=>english?en:vi,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(english){
 document.documentElement.lang='en';document.title='Try the checks before a video is made · Đặng Gia Khánh';
 for(const e of $$('main [data-en]'))if(e.dataset.en){if(e.children.length)e.firstChild.data=e.dataset.en;else e.textContent=e.dataset.en}
}
const FIELDS=[['picture',tr('Trong khung có gì','What is in the picture')],['opening',tr('Bố cục, ánh sáng','Framing and light')],['action',tr('Chuyển động','Movement')],['camera',tr('Máy quay','Camera')],['dialogue',tr('Lời thoại','Spoken words')]];
const CHOICES={
 people:[['Không có người, chỉ có sản phẩm hoặc cảnh',tr('Không có người','Nobody')],['Chỉ thấy bàn tay hoặc dáng người, không rõ mặt',tr('Chỉ thấy bàn tay, không rõ mặt','Hands only, no faces')],['Người mẫu do AI tạo',tr('Người mẫu do AI tạo','Models made by AI')],['Người thật của đơn vị (quay hoặc dùng hình thật)',tr('Người thật của công ty','The company’s real staff')]],
 consent:[['Đồng ý',tr('Đồng ý','Agreed')],['Đồng ý, nhưng không tạo người thật hoặc giọng người thật',tr('Đồng ý, trừ người thật','Agreed, except real people')],['Không đồng ý',tr('Không đồng ý','Refused')]],
 model:[['gemini-omni-1.2-flash','Gemini Omni'],['veo-3.1-fast-generate-001','Veo 3.1 Fast'],['veo-3.1-generate-001','Veo 3.1']],
};
/* The project writes its findings in Vietnamese. English readers get the same finding in English, by its code. */
const EN={
 PHONE_IN_PROMPT:['The picture asks for a phone number, HIT. The model would draw it with wrong digits.','Take it out of the description and add it as a title when the film is put together.'],
 LINK_IN_PROMPT:['The picture asks for a web address, HIT. The model would draw it as garbled letters.','Take it out and add it as a title later.'],
 MAIL_IN_PROMPT:['The picture asks for an email address, HIT. The model would draw it as garbled letters.','Take it out and add it as a title later.'],
 PRICE_IN_PROMPT:['The picture asks for a price, HIT. The model would draw it with wrong digits.','Take it out and add it as a title later.'],
 QUOTED_WORDS:['There are words in quotation marks, HIT. An image model reads them as letters to draw.','Remove the quotation marks and the words. Titles are added at the end.'],
 ASKS_FOR_LETTERING:['The picture asks for lettering or a logo, HIT. Letters drawn by AI are almost always wrong.','Keep the surface plain. The real logo and titles are added at the end.'],
 INTERFACE_IN_SHOT:['The shot asks AI to draw a screen, HIT. Words and buttons on it will be wrong.','Use a real screenshot, or describe the screen as switched off.'],
 FRAGILE_OBJECT:['The shot holds something that models build wrongly, HIT, and has no approved first frame.','Make and approve the first frame, then the clip.'],
 NO_FIRST_FRAME:['The customer’s product is in the shot without a first frame. A video model that gets text alone draws another product.','Build the first frame from the customer’s real photo, approve it, then make the clip.'],
 UNANCHORED_SUBJECT:['The product is in the shot and there is no real photo to follow.','Ask the customer for real photos first.'],
 PEOPLE_NOT_ALLOWED:['The customer wants nobody in the film, yet the shot mentions HIT.','Rewrite the shot with the product or the place alone.'],
 FACE_NOT_ALLOWED:['The customer allows hands only, yet the shot has HIT.','Show hands only, or a person from behind and out of focus.'],
 REAL_PEOPLE_ONLY:['The customer wants the company’s real staff, yet this shot asks AI to make a person, HIT.','Use the customer’s own footage. AI does not stand in for a real person.'],
 UNBACKED_CLAIM:['The shot makes a claim, HIT, that the customer never gave.','Remove it, or ask the customer for proof.'],
 THIN_SHOT:['The shot is described too thinly.','Fill in the framing and the movement.'],
 DIALOGUE_TOO_LONG:['There are more words than the shot has time for. The model would rush or drop some.','Shorten the line, or make the shot longer.'],
 CAMERA_MOVES:['The camera makes more than one kind of move. Models usually spoil both.','Keep one move in each shot.'],
 VEO_VIETNAMESE_SPEECH:['Google lists English only for Veo. Vietnamese speech comes out wrong.','Use Gemini Omni for spoken shots, or add a real voice later.'],
 VEO_NOT_ENGLISH:['Veo takes English only, and some boxes are in Vietnamese.','Write those boxes in English.'],
 PROMPT_TOO_LONG:['The whole instruction is longer than the workshop allows.','Say one thing in each box.'],
 AI_REFUSED:['The customer refuses pictures and voices made by AI.','Use real footage and photos. AI needs the customer’s written consent.'],
};
const CAMERA=/\b(?:push(?:es)?[- ]?in|pull(?:s)?[- ]?(?:out|back)|doll(?:y|ies)|truck(?:s|ing)?|track(?:s|ing)?|pan(?:s|ning)?|tilt(?:s|ing)?|zoom(?:s|ing)?|orbit(?:s|ing)?|arc(?:s|ing)?|crane|jib|boom|whip)\b/gi;
const hit=i=>i.text.match(/“([^”]{1,80})”/)?.[1]||i.text.match(/ngoặc kép\s+[“"]?(.+?)[”"]?:/)?.[1]||'';
const say=i=>{const e=english&&EN[i.code];return e?[e[0].replace(/,? ?HIT/,m=>hit(i)?(m[0]===','?', ':m[0]===' '?' ':'')+'“'+hit(i)+'”':'').replace(' ,',','),e[1]]:[i.text,i.fix]};
let start=null,state=null,answer=null,at=0,worker=null,serial=0,asked=0,timer=0;
const waiting=new Map(),engine=$('.engine');

// ---- Python
function call(ask){
 if(!worker){
  worker=new Worker('worker.js',{type:'module'});
  worker.onmessage=({data})=>{if(data.part!==undefined){engine.innerHTML=data.part<1?`${tr('Đang tải Python, 7 MB, chỉ một lần','Loading Python, 7 MB, only once')}<progress max="1" value="${data.part}"></progress>`:tr('Đang khởi động Python','Starting Python');return}const w=waiting.get(data.id);waiting.delete(data.id);data.error?w?.[1](Error(data.error)):w?.[0](data)};
  worker.onerror=e=>{e.preventDefault?.();for(const [,w] of waiting)w[1](Error('worker'));waiting.clear();worker=null};
 }
 return new Promise((done,fail)=>{const id=++serial;waiting.set(id,[done,fail]);worker.postMessage({id,ask})});
}
const broken=()=>{engine.textContent=tr('Trình duyệt này chưa chạy được Python nên kết quả chưa đổi theo. Hãy thử bằng Chrome, Edge, Firefox hoặc Safari bản mới.','This browser could not run Python, so the findings did not change. Try a recent Chrome, Edge, Firefox or Safari.')};
async function check(){
 const mine=++asked;
 try{const r=await call(state);if(mine!==asked)return;answer=r.answer;const ms=r.ms<10?r.ms.toFixed(1):r.ms.toFixed(0);engine.textContent=tr(`Python soát ${state.shots.length} cảnh trong ${ms.replace('.',',')} ms, ngay trên máy bạn`,`Python checked ${state.shots.length} shots in ${ms} ms on your device`);judge()}
 catch{if(mine===asked)broken()}
}
const later=()=>{clearTimeout(timer);timer=setTimeout(check,220)};
const warm=()=>{if(worker||navigator.connection?.saveData)return;call().then(()=>{if(!asked)engine.textContent=tr('Python đã sẵn sàng trên máy bạn.','Python is ready on your device.')}).catch(()=>{})};

// ---- drawing
const level=n=>{const f=answer.shots[n],stops=answer.project.some(i=>i.level==='block')||f.some(i=>i.level==='block');return stops?'stop':f.length?'look':'fine'};
const STATE={stop:tr('Bị chặn','Stopped'),look:tr('Nên xem lại','Worth a look'),fine:tr('Gửi được','Ready to send')};
function shots(){$('.shots').innerHTML=state.shots.map((s,n)=>`<li><button type="button" data-shot="${n}" aria-pressed="${n===at}"><i>${n+1}</i><b>${esc(s.title)}</b><span class="state ${level(n)}">${STATE[level(n)]}</span></button></li>`).join('')}
function fields(){
 const s=state.shots[at];$('#edit-title').textContent=tr(`Cảnh ${at+1}, ${s.seconds} giây`,`Shot ${at+1}, ${s.seconds} seconds`);
 $('.fields').innerHTML=FIELDS.map(([key,name])=>`<label class="field"><span>${name}</span><div class="ink" data-ink="${key}"><div class="under" aria-hidden="true"></div><textarea data-field="${key}" rows="1" maxlength="600" spellcheck="false">${esc(s[key])}</textarea></div></label>`).join('')
  +(s.product?`<label class="tick"><input type="checkbox" data-first${s.first?' checked':''}><span>${tr('Đã có ảnh đầu, dựng từ ảnh thật của khách','It has a first frame, built from the customer’s photo')}</span></label>`:'');
 $$('.fields textarea').forEach(fit);
}
const fit=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
/* The marks lie under their words only while both layers break their lines at the same place. A line with marks
   can measure a hair wider, so the layer below gets a little more or less room until the heights agree. */
const align=t=>{const u=t.previousElementSibling;for(const room of [11,12,10,13,8,15]){u.style.paddingRight=room+'px';if(Math.abs(u.offsetHeight-t.scrollHeight)<4)break}};
function judge(){
 const s=state.shots[at],found=answer.shots[at],whole=$('.whole'),stop=answer.project.filter(i=>i.level==='block');
 whole.hidden=!answer.project.length;whole.innerHTML=answer.project.map(i=>`<b>${esc(say(i)[0])}</b> ${esc(say(i)[1])}`).join('<br>');
 shots();
 // The words a rule stumbled over, marked under the text they stand in.
 for(const [key] of FIELDS){
  const text=s[key]||'',ink=$(`[data-ink="${key}"]`),spots=[];let bad='';
  for(const i of found){
   const words=hit(i),block=i.level==='block',add=(from,to)=>{if(from<0||spots.some(p=>from<p[1]&&to>p[0]))return;spots.push([from,to,block]);bad=block||bad==='bad'?'bad':'soft'};
   if(i.code==='CAMERA_MOVES'){if(key==='camera')for(const m of text.matchAll(CAMERA))add(m.index,m.index+m[0].length)}
   else if(i.code==='DIALOGUE_TOO_LONG'||i.code==='VEO_VIETNAMESE_SPEECH'){if(key==='dialogue')add(0,text.length)}
   else if(i.code!=='SAFETY_UNDECLARED'&&words)add(text.toLowerCase().indexOf(words.toLowerCase()),text.toLowerCase().indexOf(words.toLowerCase())+words.length);
  }
  spots.sort((a,b)=>a[0]-b[0]);let out='',from=0;for(const [a,b,block] of spots){out+=esc(text.slice(from,a))+`<mark${block?' class="stop"':''}>${esc(text.slice(a,b))}</mark>`;from=b}
  ink.className='ink '+bad;ink.querySelector('.under').innerHTML=out+esc(text.slice(from))+'\n';align(ink.querySelector('textarea'));
 }
 $('.tick')?.classList.toggle('bad',found.some(i=>i.code==='NO_FIRST_FRAME'));
 const mend=start.fixes[at]&&Object.keys(start.fixes[at]).length&&found.length;
 $('.findings').innerHTML=(found.map(i=>{const [text,fix]=say(i);return `<article class="finding ${i.level==='block'?'stop':''}"><b>${i.level==='block'?tr('Chặn lại','Stopped'):tr('Cảnh báo','Warning')}</b><p>${esc(text)}</p>${fix?`<p>${esc(fix)}</p>`:''}</article>`}).join('')||`<p class="clean">${stop.length?tr('Riêng cảnh này không có lỗi, nhưng cả phim đang bị chặn vì câu trả lời của khách ở trên.','This shot is fine by itself, but the customer’s answer above stops the whole film.'):tr('Không luật nào phản đối. Cảnh này gửi đi dựng được.','No rule objects. This shot can be sent.')}</p>`)
  +(mend?`<button type="button" class="run" data-mend>${tr('Sửa giúp cảnh này','Mend this shot for me')}</button>`:'');
 const p=answer.prompts[at];$('.prompt pre').textContent=p.text+(p.negative?'\n\nNegative prompt: '+p.negative:'');
}

// ---- hands
document.addEventListener('click',e=>{
 const b=e.target.closest('main button');if(!b)return;
 if(b.dataset.shot!==undefined){at=+b.dataset.shot;fields();judge();return}
 if(b.dataset.mend!==undefined){Object.assign(state.shots[at],start.fixes[at]);fields();check()}
});
$('.fields').addEventListener('input',e=>{const t=e.target;if(t.dataset.field){state.shots[at][t.dataset.field]=t.value;fit(t);t.previousElementSibling.textContent=t.value;align(t)}else if(t.dataset.first!==undefined)state.shots[at].first=t.checked;later()});
$('.customer').addEventListener('change',e=>{state[e.target.name]=e.target.value;check()});
for(const s of ['.customer','.edit','.findings'])for(const e of ['pointerenter','focusin'])$(s).addEventListener(e,warm,{once:true});
addEventListener('resize',()=>$$('.fields textarea').forEach(t=>{fit(t);align(t)}));
for(const [name,list] of Object.entries(CHOICES))$(`[name=${name}]`).innerHTML=list.map(([value,text])=>`<option value="${esc(value)}">${esc(text)}</option>`).join('');
fetch(`data/${english?'en':'vi'}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
 start=d;state=JSON.parse(JSON.stringify(d.request));answer=d.answer;for(const name of Object.keys(CHOICES))$(`[name=${name}]`).value=state[name];
 at=Math.max(0,answer.shots.findIndex(f=>f.some(i=>i.level==='block')));engine.textContent=tr('Kết quả tính sẵn. Sửa một chữ là Python soát lại ngay.','Worked out beforehand. Change a word and Python checks again.');fields();judge();
}).catch(()=>{engine.textContent=tr('Chưa tải được phân cảnh mẫu. Hãy tải lại trang.','The sample did not load. Please reload the page.')});
})();
