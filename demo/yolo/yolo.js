/* The page around the person model. worker.js finds the people, this file measures them, puts them in order
   from near to far and draws the scene from above. */
(()=>{
'use strict';
const english=/[?&]lang=en/.test(location.search),tr=(vi,en)=>english?en:vi,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const number=(v,digits=0)=>v.toLocaleString(english?'en':'vi',{minimumFractionDigits:digits,maximumFractionDigits:digits});
if(english){
 document.documentElement.lang='en';document.title='Who is near, who is far in a photo · Đặng Gia Khánh';
 for(const e of $$('main [data-en]'))e.textContent=e.dataset.en;
 for(const e of $$('[data-en-label]'))e.setAttribute('aria-label',e.dataset.enLabel);
}
const canvas=$('.frame canvas'),pen=canvas.getContext('2d'),video=$('video'),engine=$('.engine'),map=$('.map'),list=$('.people'),truth=$('.truth'),live=$('.live');
const sizes=[3798987,2523996],megabytes=Math.round((sizes[0]+sizes[1])/1e6);
/* Shoulders to hips are about three tenths of a person. The number serves people whose legs are not in the picture. */
const TORSO=.3;
const names={near:tr('Gần','Near'),middle:tr('Trung bình','Middle'),far:tr('Xa','Far')},colours={near:'#d0532a',middle:'#c08a1e',far:'#3f82bb'};
let samples=[],shown=null,answer=null,worker=null,ready=null,turn=0,busy=false,stream=null;

// ---- the model
function call(){
 return ready??=new Promise((done,failed)=>{
  worker=new Worker('worker.js',{type:'module'});
  worker.onerror=e=>{e.preventDefault();failed(Error(e.message||'worker'))};
  worker.onmessage=({data})=>{
   if(data.type==='load'&&!stream){engine.innerHTML=`${tr('Đang tải mô hình','Loading the model')} ${Math.round(data.part*megabytes)} / ${megabytes} MB<progress max="1" value="${data.part}"></progress>`}
   else if(data.type==='ready')done();
   else if(data.type==='failed'){busy=false;ready?failed(Error(data.text)):0;broken()}
   else if(data.type==='answer'){busy=false;if(data.turn===turn)got(data)}
  };
  worker.postMessage({type:'open',sizes});
 }).catch(error=>{ready=null;throw error});
}
const broken=()=>{engine.textContent=tr('Trình duyệt này chưa chạy được mô hình. Bạn thử Chrome, Edge, Safari hay Firefox bản mới.','This browser could not run the model. Please try a recent Chrome, Edge, Safari or Firefox.')};
/* The picture goes in with its own proportions. Grey bars fill it up to a multiple of 32, as Ultralytics does. */
const bench=document.createElement('canvas'),hand=bench.getContext('2d',{willReadFrequently:true});let fitted=null;
function ask(source,w,h,long){
 const s=Math.min(1,long/Math.max(w,h)),iw=Math.round(w*s),ih=Math.round(h*s),W=Math.ceil(iw/32)*32,H=Math.ceil(ih/32)*32,x=(W-iw)/2|0,y=(H-ih)/2|0;
 bench.width=W;bench.height=H;hand.fillStyle='rgb(114,114,114)';hand.fillRect(0,0,W,H);hand.imageSmoothingQuality='high';hand.drawImage(source,x,y,iw,ih);
 fitted={x,y,sx:iw/w,sy:ih/h};busy=true;const {data}=hand.getImageData(0,0,W,H);worker.postMessage({type:'look',turn,pixels:data,width:W,height:H},[data.buffer]);
}
function got({people,milliseconds}){
 const {x,y,sx,sy}=fitted;
 answer=people.map(p=>({sure:p.sure,box:[(p.box[0]-x)/sx,(p.box[1]-y)/sy,(p.box[2]-x)/sx,(p.box[3]-y)/sy],points:p.points.map(([a,b,c])=>[(a-x)/sx,(b-y)/sy,c])}));
 const n=answer.length;engine.textContent=stream?tr(`Máy bạn xem ${number(1000/milliseconds,1)} hình mỗi giây.`,`Your device looks at ${number(1000/milliseconds,1)} pictures a second.`)
  :n?tr(`Tìm thấy ${n} người trong ${number(milliseconds/1000,1)} giây, ngay trên máy bạn.`,`Found ${n} ${n===1?'person':'people'} in ${number(milliseconds/1000,1)} seconds, on your device.`):tr('Chưa thấy ai trong ảnh này. Thử ảnh có người đứng rõ hơn.','Nobody found in this photo. Try one where people stand out more.');
 draw();
}

// ---- near and far
const middle=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
/* The size of a person: the height of the box, or, when the legs are missing, the height that the torso tells of. */
function measure({box,points},H){
 const tall=box[3]-box[1],[a,b,c,d]=[5,6,11,12].map(k=>points[k]),legs=points[15][2]>.5&&points[16][2]>.5&&box[3]<H-4;
 if(legs||[a,b,c,d].some(p=>p[2]<=.5))return{size:tall,whole:legs};
 const [x,y]=middle(a,b),[u,v]=middle(c,d);return{size:Math.max(tall,Math.hypot(x-u,y-v)/TORSO),whole:false};
}
const levels=()=>({near:+$('[name=near]').value/100,far:+$('[name=far]').value/100});
function order(){
 const {near,far}=levels(),H=shown.h;
 return answer.map(p=>{const {size,whole}=measure(p,H),part=size/H;return{...p,size,whole,part,level:part>=near?'near':part<far?'far':'middle'}}).sort((a,b)=>b.size-a.size);
}

// ---- drawing
function head(p){
 const seen=p.points.slice(0,5).filter(q=>q[2]>.5);if(!seen.length)return null;
 const x=seen.reduce((s,q)=>s+q[0],0)/seen.length,y=seen.reduce((s,q)=>s+q[1],0)/seen.length,r=p.size*.074;return[x-r,y-r*1.15,2*r,2.2*r];
}
function draw(){
 const {source,w,h}=shown,people=answer?order():[];
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 pen.drawImage(source,0,0,w,h);const line=Math.max(2,w/420),type=Math.max(13,w/52);
 for(const [i,p] of [...people.entries()].reverse()){
  const [x,y,X,Y]=p.box,c=colours[p.level];pen.strokeStyle=c;pen.lineWidth=line;pen.strokeRect(x,y,X-x,Y-y);
  const q=head(p);if(q){pen.lineWidth=line*.7;pen.strokeStyle='#fff';pen.strokeRect(...q)}
  const r=type*.92,cx=Math.max(r,Math.min(w-r,x+r)),cy=Math.max(r,y-r*.2);pen.fillStyle=c;pen.beginPath();pen.arc(cx,cy,r,0,7);pen.fill();pen.fillStyle='#fff';pen.font=`600 ${type}px Inter,sans-serif`;pen.textAlign='center';pen.textBaseline='middle';pen.fillText(i+1,cx,cy+type*.05);
 }
 canvas.setAttribute('aria-label',people.length?tr(`Ảnh có ${people.length} người được khoanh`,`Photo with ${people.length} marked people`):tr('Bức ảnh','The photo'));
 above(people);
 list.innerHTML=people.slice(0,12).map((p,i)=>`<li class="${p.level}"><i>${i+1}</i><b>${names[p.level]}</b><span>${i?tr(`xa gấp ${number(people[0].size/p.size,1)} lần người số 1`,`${number(people[0].size/p.size,1)} times as far as number 1`):tr('gần máy ảnh nhất','nearest to the camera')}</span></li>`).join('')+(people.length>12?`<li class="none">${tr(`và ${people.length-12} người nữa`,`and ${people.length-12} more`)}</li>`:'');
}
/* From above: the direction comes from the place in the picture, the distance from the size. */
function above(people){
 const W=400,H=330,cx=W/2,cy=H-26,{near,far}=levels(),half=Math.tan((shown.wide||62)*Math.PI/360),f=1/(2*half); // f in widths of the picture
 const spots=people.map(p=>({z:1/p.part,x:((p.box[0]+p.box[2])/2/shown.w-.5)/f/p.part,p}));
 const real=shown.truth&&truth.querySelector('input').checked&&spots.length?place(spots):[];
 const reach=Math.max(1/far*1.12,...spots.map(s=>s.z*1.08),...real.map(s=>s.z*1.08)),scale=Math.min((cy-20)/reach,(cx-16)/Math.max(.1,...spots.map(s=>Math.abs(s.x)),...real.map(s=>Math.abs(s.x)))),X=x=>(cx+x*scale).toFixed(1),Y=z=>(cy-z*scale).toFixed(1);
 const zone=(from,to,c)=>`<path d="M${X(-from*half)} ${Y(from)}L${X(-to*half)} ${Y(to)}L${X(to*half)} ${Y(to)}L${X(from*half)} ${Y(from)}Z" fill="${c}"/>`,end=Math.min(reach,(cy-14)/scale);
 // The names of the zones stand beside them, so no person covers them.
 const label=(from,to,text)=>(to-from)*scale<15?'':`<text x="${Math.max(62,+X(-(from+to)/2*half)-12)}" y="${+Y((from+to)/2)+4}">${text}</text>`;
 map.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr('Sơ đồ nhìn từ trên cao, máy ảnh ở dưới cùng','Map from above, the camera at the bottom')}"><defs><clipPath id="edge"><rect width="${W}" height="${H}" rx="10"/></clipPath></defs><g clip-path="url(#edge)">
 <g class="zone">${zone(0,1/near,'#f6ddd2')}${zone(1/near,1/far,'#f5ead0')}${zone(1/far,end,'#dbe7f1')}${label(0,1/near,names.near)}${label(1/near,1/far,names.middle)}${label(1/far,end,names.far)}</g>
 ${real.map(s=>`<path d="M${X(s.x)} ${Y(s.z)}m0 -15v30M${X(s.x)} ${Y(s.z)}m-15 0h30" stroke="#0c1614" stroke-width="1.8" fill="none"/>`).join('')}
 ${spots.map((s,i)=>`<circle cx="${X(s.x)}" cy="${Y(s.z)}" r="11" fill="${colours[s.p.level]}" fill-opacity=".94"/><text x="${X(s.x)}" y="${+Y(s.z)+4.6}" fill="#fff">${i+1}</text>`).reverse().join('')}
 <path d="M${cx-13} ${cy+4}h7l3 -5h6l3 5h7v15h-26z" fill="#0c1614"/><circle cx="${cx}" cy="${cy+11}" r="4.4" fill="#fff"/></g></svg>`;
}
/* True places of a drawn street. Only proportions count, so they are scaled until the nearest one fits its dot. */
function place(spots){
 const real=shown.truth.map(([far,side])=>({z:far*Math.cos(side),x:far*Math.sin(side)})),first=spots[0],near=real.reduce((a,b)=>Math.abs(b.x/b.z-first.x/first.z)*2+Math.abs(b.z)/40<Math.abs(a.x/a.z-first.x/first.z)*2+Math.abs(a.z)/40?b:a),k=first.z/near.z;
 return real.map(q=>({z:q.z*k,x:q.x*k}));
}

// ---- hands
async function show(source,w,h,more={}){
 stop();const s=Math.min(1,1280/Math.max(w,h));shown={source,w:Math.round(w*s),h:Math.round(h*s),...more};truth.hidden=!shown.truth;answer=more.answer||null;turn++;
 for(const b of $$('.samples button'))b.setAttribute('aria-pressed',b.dataset.n===String(more.n??''));
 draw();if(answer){engine.textContent=tr('Kết quả tính sẵn. Chọn ảnh khác thì mô hình chạy ngay trên máy bạn.','Worked out beforehand. Choose another photo and the model runs on your device.');return}
 const mine=turn;engine.textContent=tr('AI đang tìm người trong ảnh…','The AI is looking for people…');
 try{await call();if(mine===turn)ask(source,shown.w,shown.h,640)}catch{if(mine===turn)broken()}
}
const picture=src=>new Promise((done,failed)=>{const i=new Image();i.onload=()=>done(i);i.onerror=failed;i.src=src});
async function sample(n){const s=samples[n],i=await picture(`mau/${s.file}.webp`);show(i,i.naturalWidth,i.naturalHeight,{n,wide:s.wide,truth:s.truth,answer:s.answer})}
$('.own input').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{b=await picture(URL.createObjectURL(file))}show(b,b.width||b.naturalWidth,b.height||b.naturalHeight)}
 catch{engine.textContent=tr('Không mở được tệp này. Hãy chọn ảnh JPG, PNG hoặc WebP.','This file does not open. Please choose a JPG, PNG or WebP photo.')}
});
function stop(){if(!stream)return;for(const t of stream.getTracks())t.stop();stream=null;video.srcObject=null;live.setAttribute('aria-pressed','false');live.textContent=tr('Dùng camera','Use the camera')}
live.addEventListener('click',async()=>{
 if(stream){stop();engine.textContent=tr('Đã tắt camera.','The camera is off.');return}
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}},audio:false})}
 catch{engine.textContent=tr('Chưa mở được camera. Bạn kiểm tra quyền camera của trình duyệt, hoặc chọn một bức ảnh.','The camera did not open. Check the camera permission of the browser, or choose a photo.');return}
 live.setAttribute('aria-pressed','true');live.textContent=tr('Tắt camera','Turn the camera off');video.srcObject=stream;await video.play();
 for(const b of $$('.samples button'))b.setAttribute('aria-pressed','false');
 const w=video.videoWidth,h=video.videoHeight,s=Math.min(1,960/Math.max(w,h)),mine=++turn;shown={source:video,w:Math.round(w*s),h:Math.round(h*s)};answer=null;truth.hidden=true;engine.textContent=tr('Đang tải mô hình…','Loading the model…');
 try{await call()}catch{stop();broken();return}
 const step=()=>{if(!stream||turn!==mine)return;if(!busy)ask(video,shown.w,shown.h,448);draw();(video.requestVideoFrameCallback?.bind(video)||requestAnimationFrame)(step)};step();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)stop()});
const mark=()=>{for(const i of $$('.levels input'))i.nextElementSibling.textContent=i.value+tr('% ảnh','% of photo')};
for(const i of $$('.levels input'))i.addEventListener('input',()=>{const a=$('[name=near]'),b=$('[name=far]');if(+a.value<=+b.value)i===a?b.value=+a.value-1:a.value=+b.value+1;mark();draw()});
truth.addEventListener('change',draw);mark();
fetch('mau/mau.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
 samples=d.samples;$('.samples').innerHTML=samples.map((s,n)=>`<button type="button" data-n="${n}" aria-pressed="false"><img src="mau/${s.file}-nho.webp" width="240" height="150" alt="${tr('Cảnh phố','Street scene')} ${n+1}"></button>`).join('');
 $('.samples').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sample(+b.dataset.n)});
 $('.samples').addEventListener('pointerenter',()=>{if(!navigator.connection?.saveData)call().catch(()=>{})},{once:true});
 const m=d.measured;$('.measured').innerHTML=[
  [number(m.right/m.pairs*100,1)+'%',tr(`cặp người được xếp đúng thứ tự gần xa, thử trên ${m.scenes} cảnh phố dựng 3D, nơi biết trước khoảng cách thật. Nếu chỉ nhìn chiều cao khung thì được ${number(m.boxOnly/m.pairs*100,1)}%. Thêm chiều dài thân cho người bị cắt mất chân mới lên mức này.`,`of pairs are put in the right order from near to far, measured on ${m.scenes} street scenes made in 3D, where the true distances are known. The height of the box alone gives ${number(m.boxOnly/m.pairs*100,1)}%. Using the length of the torso for people whose legs are cut off brings it up to this.`)],
  [m.near.map(v=>number(v)).join('/'),tr(`người đứng thoáng trong vòng 9 m đều được tìm thấy. Từ 12 m trở ra chỉ còn ${m.distant[0]} trong ${m.distant[1]} người, vì khi đó mỗi người chỉ cao khoảng một phần sáu bức ảnh.`,`people in clear view within 9 m were all found. Beyond 12 m only ${m.distant[0]} of ${m.distant[1]} were, because by then a person is only about a sixth of the picture high.`)],
  [number(m.off*100)+'%',tr(`là mức lệch thường gặp của câu “xa gấp mấy lần”. Chín phần mười số người lệch dưới ${Math.ceil(m.worst*100)}%.`,`is the usual error of “how many times as far”. For nine people in ten it stays below ${Math.ceil(m.worst*100)}%.`)]
 ].map(([a,b])=>`<li><strong>${a}</strong>${b}</li>`).join('');
 sample(0);
}).catch(()=>{engine.textContent=tr('Không tải được ảnh mẫu. Bạn vẫn có thể chọn ảnh của mình.','The samples did not load. You can still choose your own photo.')});
})();
