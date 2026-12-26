/* The page around the durian model. worker.js does the thinking, this file shows the photo, the place the
   model looked at and the answer. The rules for "sure enough" are those of the project (service.py). */
(()=>{
'use strict';
const english=/[?&]lang=en/.test(location.search),tr=(vi,en)=>english?en:vi,pick=pair=>pair[english?1:0],$=s=>document.querySelector(s);
// The numbers of models/durian_v3.json. scope: below it the photo does not look like a photo of a plant.
const card={temperature:.6239980402478239,threshold:.76,scope:-1,quality_limits:{min_side:224,sharpness_min:18.64514193452454,brightness_min:57.76089692382813,brightness_max:213.80338964843736}};
const sizes=[3798987,25108999],megabytes=Math.round((sizes[0]+sizes[1])/1e6);
if(english){
 document.documentElement.lang='en';document.title='Try the durian leaf model · Đặng Gia Khánh';
 for(const e of document.querySelectorAll('main [data-en]'))if(e.dataset.en){if(e.children.length)e.firstChild.data=e.dataset.en;else e.textContent=e.dataset.en}
 for(const e of document.querySelectorAll('[data-en-label]'))e.setAttribute('aria-label',e.dataset.enLabel);
}
$('.copy').textContent=tr('Bản trong trình duyệt giữ trọng số ở 8 bit thay vì 16 bit cho nhẹ. Thử trên 68 ảnh, hai bản cho cùng kết luận, độ chắc lệch nhiều nhất 2,6 điểm phần trăm.','The copy in the browser keeps its weights in 8 bits instead of 16 to be lighter. On 68 photos both copies gave the same answer, and their certainty differed by 2.6 percentage points at most.');
const number=(v,d=1)=>english?v.toFixed(d):v.toFixed(d).replace('.',','),percent=v=>{const p=v*100;return p>99.9?(english?'over 99.9%':'trên 99,9%'):p<.1?(english?'under 0.1%':'dưới 0,1%'):number(p)+'%'};
const drop=$('.drop'),input=$('.drop input'),canvas=$('.drop canvas'),stage=$('.stage'),tools=$('.photo-tools'),samples=$('.samples');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let photo=null,answer=null,view='heat',worker=null,ready=null,turn=0,trusted=false;

const start=()=>`<ol class="how"><li><b>${tr('Chọn ảnh','Choose a photo')}</b>${tr('Ảnh của bạn hoặc một ảnh mẫu.','Your own or one of the samples.')}</li><li><b>${tr('Tải mô hình một lần','Load the model once')}</b>${tr(`Khoảng ${megabytes} MB. Lần sau không phải tải lại.`,`About ${megabytes} MB. It is kept for the next visit.`)}</li><li><b>${tr('Đọc kết quả','Read the answer')}</b>${tr('Tên bệnh, dấu hiệu để đối chiếu và việc nên làm.','The disease, the signs to compare and what to do.')}</li></ol>`;
stage.innerHTML=start();

// The photo, upright and at most 2400 pixels long, as the project's server reads it.
// Older browsers do not know every option, so an ordinary picture element is the second way in.
async function read(source){
 try{return await createImageBitmap(source,{imageOrientation:'from-image'})}catch{}
 const img=new Image();img.src=URL.createObjectURL(source);try{await img.decode();return img}finally{setTimeout(()=>URL.revokeObjectURL(img.src),5000)}
}
async function take(source,name){
 const mine=++turn;answer=null;trusted=false;
 let bitmap;
 try{bitmap=await read(source)}
 catch{if(mine===turn)stage.innerHTML=`<div class="wait"><b>${tr('Không đọc được tệp này','This file cannot be read')}</b><p>${tr('Hãy chọn ảnh JPG, PNG hoặc WebP.','Please choose a JPG, PNG or WebP photo.')}</p></div>`;return}
 if(mine!==turn)return;
 const scale=Math.min(1,2400/Math.max(bitmap.width,bitmap.height)),w=Math.round(bitmap.width*scale),h=Math.round(bitmap.height*scale);
 const full=Object.assign(document.createElement('canvas'),{width:w,height:h}),pen=full.getContext('2d',{willReadFrequently:true});pen.imageSmoothingQuality='high';pen.drawImage(bitmap,0,0,w,h);
 photo={full,w,h,pixels:pen.getImageData(0,0,w,h),label:name?.replace('field_','')};
 for(const b of samples.children)b.setAttribute('aria-pressed',b.dataset.name===name);
 drop.classList.add('has');canvas.hidden=false;tools.hidden=false;$('.views').hidden=true;draw();
 if(ready)return think();
 stage.innerHTML=`<p class="say">${tr('Ảnh đã sẵn sàng.','The photo is ready.')}</p><button type="button" class="go">${tr('Xem kết quả','See the answer')}<small>${tr(`tải ${megabytes} MB, chỉ lần đầu`,`loads ${megabytes} MB, first time only`)}</small></button>`;
 $('.go').onclick=load;
 if(stage.getBoundingClientRect().top>innerHeight*.8)stage.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});
}
function draw(){
 const scale=Math.min(1,720/Math.max(photo.w,photo.h))*(Math.max(photo.w,photo.h)<480?1.6:1),w=canvas.width=Math.round(photo.w*scale),h=canvas.height=Math.round(photo.h*scale),pen=canvas.getContext('2d',{willReadFrequently:true});
 pen.imageSmoothingQuality='high';pen.drawImage(photo.full,0,0,w,h);
 if(answer&&view==='heat')warm(pen,w,h,answer.heat);
}
// The colours of the project's own picture: a calmer photo, warm where the answer comes from.
const inferno=t=>[[.0002189,.1065134,11.6024931,-41.7039961,77.1629357,-71.3194282,25.1311262],[.001651,.5639564,-3.972854,17.4363989,-33.4023589,32.6260643,-12.242669],[-.0194809,3.9327124,-15.9423941,44.3541452,-81.8073093,73.2095199,-23.070325]].map(c=>255*Math.max(0,Math.min(1,c.reduceRight((a,b)=>a*t+b,0))));
const ramp=Array.from({length:256},(_,i)=>inferno(i/255));
function smooth(to){const A=-.75,scale=10/to;return Array.from({length:to},(_,d)=>{const f=(d+.5)*scale-.5,s=Math.floor(f),x=f-s,w=[((A*(x+1)-5*A)*(x+1)+8*A)*(x+1)-4*A,((A+2)*x-(A+3))*x*x+1,((A+2)*(1-x)-(A+3))*(1-x)*(1-x)+1];w.push(1-w[0]-w[1]-w[2]);return w.map((v,i)=>[Math.max(0,Math.min(9,s-1+i)),v])})}
function warm(pen,w,h,heat){
 const img=pen.getImageData(0,0,w,h),d=img.data,cols=smooth(w),rows=smooth(h);
 const line=Array.from({length:10},(_,y)=>Float32Array.from(cols,c=>c.reduce((a,[s,v])=>a+heat[y*10+s]*v,0)));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let v=0;for(const [s,k] of rows[y])v+=line[s][x]*k;v=Math.max(0,Math.min(1,v));
  const i=(y*w+x)*4,alpha=.72*v**.8,gray=.299*d[i]+.587*d[i+1]+.114*d[i+2],c=ramp[v*255|0];
  for(let k=0;k<3;k++)d[i+k]=(.55*d[i+k]+.45*gray)*.9*(1-alpha)+c[k]*alpha;
 }
 pen.putImageData(img,0,0);
}
function wait(title,text,part){stage.innerHTML=`<div class="wait${part===undefined?' think':''}" role="status"><b>${title}</b><p>${text}</p><i style="--part:${part||0}"></i></div>`}
function failed(text){
 worker?.terminate();worker=ready=null;
 stage.innerHTML=`<div class="wait"><b>${tr('Trình duyệt này chưa chạy được mô hình','This browser could not run the model')}</b><p>${tr('Bạn thử tải lại trang, hoặc dùng Chrome, Edge, Safari hay Firefox bản mới.','Try to reload the page, or use a recent Chrome, Edge, Safari or Firefox.')} <a href="../../index.html${english?'?lang=en':''}#du-an-leaf">${tr('Xem phim của dự án','Watch the project film')}</a></p><p><small>${text.replace(/[&<>]/g,'')}</small></p></div>`;
}
function load(){
 wait(tr('Đang tải mô hình','Loading the model'),`0 / ${megabytes} MB`,0);
 try{worker=new Worker('worker.js',{type:'module'})}catch(error){return failed(String(error))}
 worker.onerror=event=>{event.preventDefault();failed(event.message||'worker')};
 worker.onmessage=({data})=>{
  if(data.type==='load'){const box=$('.wait');if(box&&!ready){box.querySelector('p').textContent=`${Math.round(data.part*megabytes)} / ${megabytes} MB`;box.querySelector('i').style.setProperty('--part',data.part)}}
  else if(data.type==='start')wait(tr('Đang mở mô hình','Opening the model'),tr('Mất vài giây.','This takes a few seconds.'));
  else if(data.type==='ready'){ready=true;think()}
  else if(data.type==='answer'){if(data.turn===turn)show(data)}
  else if(data.type==='failed')failed(data.text);
 };
 worker.postMessage({type:'open',sizes});
}
function think(){
 wait(tr('AI đang nhìn ảnh','The AI is looking at the photo'),tr('Ảnh gốc và ảnh lật ngang, rồi lấy trung bình.','The photo and its mirror image, then the average.'));
 worker.postMessage({type:'look',turn,image:{data:photo.pixels.data,width:photo.w,height:photo.h},card});
}
const flaws={small:tr('Ảnh quá nhỏ nên không thấy rõ vết bệnh. Hãy gửi ảnh gốc.','The photo is too small to show the marks. Please use the original.'),blurry:tr('Ảnh bị mờ. Hãy chạm vào lá trên màn hình để lấy nét rồi chụp lại.','The photo is blurred. Tap the leaf on the screen to focus and take it again.'),dark:tr('Ảnh quá tối. Hãy chụp lại ở chỗ đủ sáng.','The photo is too dark. Please take it again in better light.'),bright:tr('Ảnh quá chói. Hãy chụp lại, tránh nắng rọi thẳng.','The photo is too bright. Please avoid direct sun.')};
const lower=s=>s[0].toLowerCase()+s.slice(1);
// No plant in the photo: say so, name no disease, show how to take a photo that can be used.
function strange(data){
 $('.views').hidden=true;view='photo';draw();
 stage.innerHTML=`<div class="done"><p class="sure no">${tr('Chưa xem được','No result yet')}</p><h3>${tr('Không nhận ra cây trong ảnh','No plant found in this photo')}</h3>
  <p class="say">${tr('Ảnh này không giống ảnh chụp cây nên AI không gọi tên bệnh. AI chỉ xem được lá, trái, cành và thân cây sầu riêng.','This does not look like a photo of a plant, so the AI names no disease. It only reads leaves, fruit, branches and trunks of durian trees.')}</p>
  <h4>${tr('Chụp thế nào cho đúng','How to take the photo')}</h4><ul>${tr(['Chụp một lá, một trái, một đoạn cành hoặc một khúc thân, nằm gọn giữa khung hình.','Đứng gần để cây chiếm gần hết ảnh.','Chụp ở chỗ đủ sáng, không ngược nắng, giữ chắc tay.'],['One leaf, one fruit, a piece of branch or trunk, in the middle of the picture.','Stand close, so that the tree fills most of the photo.','Good light, not against the sun, with a steady hand.']).map(t=>`<li>${t}</li>`).join('')}</ul>
  <button type="button" class="go still">${tr('Đúng là sầu riêng, vẫn xem','It is a durian tree, look anyway')}</button>
  <p class="time">${tr(`AI nhìn ảnh trong ${number(data.seconds)} giây trên máy này.`,`The AI took ${number(data.seconds)} seconds on this device.`)}</p></div>`;
 $('.still').onclick=()=>{trusted=true;show(data)};
 bring();
}
function bring(){stage.focus({preventScroll:true});if(stage.getBoundingClientRect().top>innerHeight*.75)stage.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}
function show(data){
 answer=data;const foreign=data.plant<card.scope;if(foreign&&!trusted)return strange(data);
 const order=data.chance.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0]),[p,i]=order[0],item=conditions[i],second=conditions[order[1][1]],[,name,cause,signs,todo]=item,sure=!foreign&&!data.flaw&&p>=card.threshold;
 view='heat';$('.views').hidden=false;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===view);draw();
 const say=foreign?tr('Bạn nói đây đúng là sầu riêng nên AI vẫn xem, nhưng ảnh không giống ảnh cây. Tên dưới đây chỉ để tham khảo.','You say that this is a durian tree, so the AI looked anyway, but the photo does not look like a plant. The name is only a hint.')
  :data.flaw?flaws[data.flaw]+' '+tr('Tên dưới đây chỉ để tham khảo.','The name is only a hint.')
  :sure?tr('Khi kiểm thử, cứ 100 ảnh mô hình chắc như thế này thì khoảng 98 ảnh đúng.','In the tests, about 98 of 100 photos with this level of certainty were right.')
  :tr(`Ảnh này giống ${lower(pick(name))} nhất, nhưng cũng có nét của ${lower(pick(second[1]))}. Hãy chụp lại rõ hơn hoặc nhờ cán bộ kỹ thuật xem.`,`This looks most like ${lower(pick(name))}, but also a little like ${lower(pick(second[1]))}. Take a clearer photo or ask an extension officer.`);
 // The samples carry the name that their data set gave them, so a wrong answer shows as well.
 const known=conditions.find(c=>c[0]===photo.label),right=known===item;
 const truth=known?`<p class="truth${right?'':' off'}">${tr('Tên trong bộ ảnh:','Name in the data set:')} <b>${pick(known[1])}</b>. ${right?tr('AI trả lời đúng.','The AI is right.'):tr('AI trả lời sai ảnh này, dù khá chắc. Vì vậy luôn cần người đối chiếu trên cây.','The AI is wrong here although it seems sure. That is why a person has to check the tree.')}</p>`:'';
 stage.innerHTML=`<div class="done"><p class="sure${sure?'':' no'}">${foreign?tr('Chỉ để tham khảo','Only a hint'):(data.flaw?tr('Ảnh chưa đủ rõ','Photo not clear enough'):sure?tr('Khá chắc','Fairly sure'):tr('Chưa chắc','Not sure'))+', '+percent(p)}</p><h3>${pick(name)}</h3><p class="say">${say}</p>${truth}
  <h4>${tr('Dấu hiệu để đối chiếu trên cây','Signs to compare on the tree')}</h4><p>${pick(signs)}</p>
  <h4>${i?tr('Vì sao cây bị','Why it happens'):tr('Nhận xét','Remark')}</h4><p>${pick(cause)}</p>
  <h4>${tr('Việc nên làm','What to do')}</h4><ul>${pick(todo).map(t=>`<li>${t}</li>`).join('')}</ul>
  ${foreign?'':`<h4>${tr('Các khả năng khác','Other possibilities')}</h4><ul class="maybe">${order.slice(1,4).map(([q,k])=>`<li>${pick(conditions[k][1])}<i style="--w:${(q*100).toFixed(1)}"></i><span>${percent(q)}</span></li>`).join('')}</ul>`}
  <p class="time">${tr(`AI nhìn ảnh trong ${number(data.seconds)} giây trên máy này.`,`The AI took ${number(data.seconds)} seconds on this device.`)}</p></div>`;
 bring();
}
input.addEventListener('change',()=>{if(input.files[0])take(input.files[0]);input.value=''});
for(const type of ['dragover','dragleave','drop'])drop.addEventListener(type,event=>{event.preventDefault();drop.classList.toggle('over',type==='dragover');if(type==='drop'&&event.dataTransfer.files[0])take(event.dataTransfer.files[0])});
$('.other').onclick=()=>input.click();
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{view=b.dataset.view;for(const o of document.querySelectorAll('[data-view]'))o.setAttribute('aria-pressed',o===b);draw()};
['anthracnose','healthy','algal_spot','phomopsis_spot','leaf_blight','rhizoctonia_blight','psyllid','field_thrips','field_canker','field_pink_disease','coffee'].forEach((name,i)=>{
 const b=document.createElement('button');b.type='button';b.dataset.name=name;b.setAttribute('aria-pressed','false');b.innerHTML=`<img src="samples/small/${name}.webp" width="110" height="110" alt="${name==='coffee'?tr('Ly cà phê, để thử ảnh không có cây','A cup of coffee, to try a photo without a plant'):tr('Ảnh mẫu','Sample')+' '+(i+1)}" loading="lazy">`;
 b.onclick=async()=>{const r=await fetch(`samples/${name}.jpg`);take(await r.blob(),name)};samples.append(b);
});
// A link of the project page leads straight to the photo without a plant.
if(location.hash==='#ly-ca-phe')samples.querySelector('[data-name="coffee"]').click();
})();
