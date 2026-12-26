/* The first screen. One 3D film acts out a whole project, from the first look to the last step: a
   camera scans a durian tree, photographs a leaf, the AI marks and names the disease, the phone
   tells the grower and the tree is fenced off. Three more films follow in the same way.
   The films carry no words. Names, captions and steps are part of the page and follow the clock of
   the film, so they stay sharp and exist in both languages. opening-marks.js says where the named
   things are in the picture. Every machine that plays a video can show all of this. On a machine that can
   draw 3D the visitor can also stop the film and turn its scene, see live.js: the names stay on their things. */
(()=>{
'use strict';
const opening=document.querySelector('.opening'),films=window.projectFilms?.films,marks=window.openingMarks;
if(!opening||!films||!marks)return;
const pick=s=>opening.querySelector(s),screen=pick('.screen'),telling=pick('.telling'),intro=pick('.intro');
const caption=pick('.telling-now span'),number=pick('.telling-now b'),list=pick('.telling-steps'),note=pick('.telling-note'),toggle=pick('.telling-play'),more=pick('.telling-more'),turner=pick('.telling-turn');
const chapters=[...opening.querySelectorAll('[data-chapter]')];
const {min,max,abs,hypot}=Math,revision=new URL(document.currentScript.src).search,line=navigator.connection;
const calm=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:760px)');

/* film: the name of the file. seconds: how long each step lasts. short: the step in a word or two,
   the full sentence comes from films.js. names: text, its place on the wide and on the square
   picture (0 to 1), and the kind. find is the result, say a message to a person, row a line of a
   list, whose place is its left edge. A second text is smaller. */
const stories={
 leaf:{film:'leaf',field:'agri',seconds:[4.2,4,5,4.6,6.8],
  short:tr(['Quét cây','Chụp lá','Khoanh bệnh','Báo tin','Khoanh vùng'],['Scan','Capture','Mark','Alert','Fence off']),
  note:tr('Phim 3D minh họa. Màn hình điện thoại là ứng dụng thật.','A 3D illustration. The phone shows the real app.'),
  names:[
   [tr('Camera trong vườn','Orchard camera'),[.90,.40],[.79,.50]],
   [tr('Lá nghi bệnh','Suspicious leaf'),[.485,.23],[.25,.17]],
   [tr('Thán thư','Anthracnose'),[.905,.36],[.79,.73],'find',tr('bệnh do nấm','a fungal disease')],
   [tr('Bệnh thán thư,\nđộ chắc 99,1%','Anthracnose,\n99.1% sure'),[.925,.60],[.25,.88],'say'],
   [tr('Khoanh vùng cây bệnh','The sick tree is fenced off'),[.89,.66],[.70,.90]]
  ]},
 hive:{film:'hive',field:'agri',seconds:[4.2,4.2,4.4,4.2,7.4],
  short:tr(['Nghe tổ ong','Đổi ra số','So sánh','Báo tin','Mở đúng tổ'],['Listen','To numbers','Compare','Alert','Open the hive']),
  note:tr('Phim 3D minh họa. Màn hình điện thoại là trang của dự án.','A 3D illustration. The phone shows the project’s own page.'),
  names:[
   [tr('Máy ghi tiếng ong','Hive audio recorder'),[.89,.26],[.74,.13]],
   [tr('522 con số','522 numbers'),[.90,.25],[.72,.20],'find',tr('từ một phút tiếng ong','from one minute of sound')],
   [tr('Khác lúc tổ còn khỏe','Unlike when it was healthy'),[.88,.22],[.68,.16],'find'],
   [tr('Nghi có vấn đề\nvề ong chúa','Something may be\nwrong with the queen'),[.925,.62],[.27,.89],'say'],
   [tr('Ong chúa','The queen'),[.93,.50],[.80,.60]]
  ]},
 health:{film:'health',field:'bio',seconds:[4.2,4.6,3.8,5.4,4.8],
  short:tr(['Nhập hồ sơ','300 cây chấm','Ra điểm','Nói lý do','Mời khám'],['Record','300 trees','Score','Reasons','Invite']),
  note:tr('Phim 3D minh họa. Điểm giúp xếp thứ tự mời khám, không phải chẩn đoán.','A 3D illustration. The score helps decide whom to invite first. It is not a diagnosis.'),
  names:[
   [tr('Một bảng là một cây quyết định','One board is one decision tree'),[.88,.15],[.68,.09]],
   [tr('300 cây quyết định','300 decision trees'),[.70,.15],[.5,.10],'find'],
   [tr('6,3%','6.3%'),[.90,.30],[.76,.13],'find',tr('vượt mức cần lưu ý 3,5%','above the 3.5% attention level')],
   [tr('Tăng huyết áp +1,6','High blood pressure +1.6'),[.825,.16],[.62,.06],'row'],
   [tr('Hút thuốc +1,5','Smoking +1.5'),[.825,.235],[.62,.13],'row'],
   [tr('Tuổi +0,9','Age +0.9'),[.825,.31],[.62,.20],'row'],
   [tr('Mỡ máu cao +0,7','High cholesterol +0.7'),[.825,.385],[.62,.27],'row'],
   [tr('Không đái tháo đường −0,3','No diabetes −0.3'),[.90,.46],[.70,.075]],
   [tr('6,3%: nên mời\nkhám chuyên sâu','6.3%: invite for\na full check-up'),[.86,.56],[.74,.56],'say']
  ]},
 m1:{film:'airway',field:'bio',seconds:[4.4,4.4,4,4.6,4.6],
  short:tr(['Bị hóc','Bít đường thở','Phổi thiếu khí','Mục tiêu','Gọi 115'],['Choking','Blocked airway','No air','The goal','Call 115']),
  note:tr('Đang nghiên cứu. Phim minh họa tình huống, không phải hướng dẫn sơ cứu.','Research in progress. The film illustrates a situation. It is not first-aid advice.'),
  names:[
   [tr('Dị vật chặn đường thở','An object blocks the airway'),[.87,.30],[.77,.16],'find'],
   [tr('Phổi không nhận được khí','No air reaches the lungs'),[.87,.60],[.75,.87],'find'],
   [tr('Không khí xuống phổi trở lại','Air reaches the lungs again'),[.885,.42],[.74,.13]],
   [tr('Gọi 115 ngay','Call 115 at once'),[.86,.71],[.76,.78],'find']
  ]}
};
const order=Object.keys(stories),after=id=>order[(order.indexOf(id)+1)%order.length];
for(const s of Object.values(stories)){s.starts=s.seconds.map((_,i)=>s.seconds.slice(0,i).reduce((a,b)=>a+b,0));s.total=s.seconds.reduce((a,b)=>a+b,0)}

/* The page starts the first film by itself unless the visitor or the machine asks for quiet. */
let wanted=!calm.matches&&!line?.saveData&&document.documentElement.dataset.fxChoice!=='off';
let live=null,places=null,resting=false,current='leaf',step=-1,seen=false,chosen=false,reel={id:'leaf',shape:'',box:pick('.reel'),video:null},spare=null,labels=[],clock=0;
const shape=()=>narrow.matches?'square':'wide';

/* The names on the film */
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),layer=document.createElement('div');
layer.className='names';layer.setAttribute('aria-hidden','true');layer.append(svg);screen.append(layer);
const draw=(name,parent)=>parent.appendChild(document.createElementNS('http://www.w3.org/2000/svg',name));
function rename(id){
 for(const l of labels){l.tag.remove();l.group?.remove()}
 labels=stories[id].names.map(([text,wide,square,kind='',small],i)=>{
  const tag=document.createElement('span'),mark=marks[stories[id].film][i];tag.className=kind;tag.textContent=text;
  if(small)tag.append(Object.assign(document.createElement('small'),{textContent:small}));
  layer.append(tag);
  let group=null,path,dot;
  if(mark.wide&&kind!=='say'){group=draw('g',svg);path=draw('path',group);dot=draw('circle',group);dot.setAttribute('r',4)}
  return {tag,mark,wide,square,group,path,dot,on:false};
 });
 lay();
}
/* Where object-fit puts the film, and the part of it that no words cover. */
let film={x:0,y:0,w:1,h:1};
function lay(){
 const w=screen.clientWidth,h=screen.clientHeight,ratio=shape()==='wide'?2:1,fw=max(w,h*ratio),fh=fw/ratio;
 const [ox,oy]=getComputedStyle(reel.box.querySelector('img')).objectPosition.split(' ').map(v=>parseFloat(v)/100);
 film={x:(w-fw)*ox,y:(h-fh)*oy,w:fw,h:fh};
 const box=screen.getBoundingClientRect(),over=getComputedStyle(screen).position==='absolute';
 const left=over?max(10,intro.getBoundingClientRect().right-box.left+14):8,top=over?document.getElementById('header').offsetHeight+6:8,bottom=over?telling.getBoundingClientRect().top-box.top-10:h-62;
 const row=l=>l.tag.className.includes('row'),longest=max(0,...labels.filter(row).map(l=>l.tag.offsetWidth));
 for(const l of labels){
  const [u,v]=l[shape()],a=l.tag.offsetWidth/2,b=l.tag.offsetHeight/2;
  l.x=row(l)?min(w-10-longest,film.x+u*film.w)+a:max(left+a,min(w-10-a,film.x+u*film.w));l.y=max(top+b,min(bottom-b,film.y+v*film.h));l.a=a;l.b=b;
  l.tag.style.left=l.x.toFixed(1)+'px';l.tag.style.top=l.y.toFixed(1)+'px';
 }
 tie(clock);
}
function tie(t){
 for(const [n,l] of labels.entries()){
  const on=t>=l.mark.from&&t<=l.mark.to;
  if(on!==l.on){l.on=on;l.tag.classList.toggle('on',on);l.group?.classList.toggle('on',on)}
  if(!l.group||t<l.mark.start||t>l.mark.to+.4)continue;
  if(places){const p=places[n],w=screen.clientWidth,h=screen.clientHeight;if(p&&p[0]>0&&p[0]<1&&p[1]>0&&p[1]<1)point(l,p[0]*w,p[1]*h);else{l.path.setAttribute('d','');l.dot.style.opacity=0}continue}
  const track=l.mark[shape()],at=max(0,min(track.length/2-1.001,(t-l.mark.start)*5)),i=at|0,k=at-i,read=n=>(track[2*i+n]+(track[2*i+2+n]-track[2*i+n])*k)/1000;
  point(l,film.x+read(0)*film.w,film.y+read(1)*film.h);
 }
}
// The line from a name to the place x, y of its thing.
function point(l,x,y){
 const dx=x-l.x,dy=y-l.y,cut=min(l.a/max(.01,abs(dx)),l.b/max(.01,abs(dy)));
 // The rows of a list have no ground of their own, so their lines leave from the left end and cross no other row.
 // On a phone the rows stand too close to their things for lines. They come up together with them.
 const row=l.tag.classList.contains('row');if(row&&shape()==='square'){l.path.setAttribute('d','');l.dot.style.opacity=0;return}
 const from=!row?[l.x+dx*cut,l.y+dy*cut]:x<l.x-l.a-10?[l.x-l.a-7,l.y+2]:[max(x,l.x-l.a+4),l.y+l.b];
 l.path.setAttribute('d',cut<1?`M${from[0].toFixed(1)} ${from[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`:'');
 l.dot.setAttribute('cx',x.toFixed(1));l.dot.setAttribute('cy',y.toFixed(1));l.dot.style.opacity=hypot(dx,dy)>max(l.a,l.b)?1:0;
}

/* Caption, steps and the row of films */
function tell(id){
 const s=stories[id],full=films[id].steps;
 opening.dataset.field=s.field;note.textContent=s.note;more.dataset.detail=id;
 list.replaceChildren(...s.short.map((text,i)=>{
  const item=document.createElement('li'),button=document.createElement('button');
  button.type='button';button.textContent=text;button.title=full[i];
  button.addEventListener('click',()=>{chosen=true;wanted=true;jump(s.starts[i]+.03)});
  item.append(button);return item;
 }));
 for(const c of chapters){const on=c.dataset.chapter===id;c.setAttribute('aria-pressed',String(on));if(!on)c.style.removeProperty('--go')}
 step=-1;rename(id);show(0);
}
function show(t){
 clock=t;
 const s=stories[current];let i=s.starts.length-1;while(i&&t<s.starts[i]-.02)i--;
 if(i!==step){
  step=i;number.textContent=i+1;caption.textContent=films[current].steps[i];
  [...list.children].forEach((item,n)=>{item.className=n===i?'on':n<i?'done':'';if(n===i)item.firstChild.setAttribute('aria-current','step');else item.firstChild.removeAttribute('aria-current')});
 }
 list.children[i].style.setProperty('--go',min(1,(t-s.starts[i])/s.seconds[i]).toFixed(3));
 chapters[order.indexOf(current)].style.setProperty('--go',min(1,t/s.total).toFixed(4));
 tie(t);
}

/* The films. A sharper copy goes to large screens on a good line. */
function address(id){
 const file='assets/opening/'+stories[id].film+'-'+shape();
 if(shape()==='square')return file+'.mp4'+revision;
 const sharp=screen.clientWidth*min(2,devicePixelRatio||1)>1420&&!line?.saveData&&!/[23]g/.test(line?.effectiveType||'');
 return file+(sharp?'':'-small')+'.mp4'+revision;
}
function build(id){
 const box=document.createElement('div'),file='assets/opening/'+stories[id].film+'-'+shape();
 box.className='reel';box.innerHTML=`<picture><source type="image/avif" srcset="${file}.avif${revision}"><img src="${file}.webp${revision}" alt=""></picture>`;
 screen.prepend(box);
 return thread({id,shape:shape(),box,video:null});
}
function thread(r){
 const video=document.createElement('video');
 Object.assign(video,{muted:true,playsInline:true,disablePictureInPicture:true,preload:'auto',tabIndex:-1});
 video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');
 video.src=address(r.id);r.video=video;r.shape=shape();r.box.append(video);
 video.addEventListener('playing',()=>{r.box.classList.add('live');if(r===reel){state();watch(r)}});
 video.addEventListener('pause',()=>{if(r===reel)state()});
 video.addEventListener('seeked',()=>{if(r===reel)show(video.currentTime)});
 video.addEventListener('ended',()=>{if(r!==reel)return;if(chosen||narrow.matches){video.currentTime=0;video.play().catch(()=>{})}else go(after(current))});
 video.addEventListener('error',()=>{if(r===reel){wanted=false;opening.classList.add('still');state()}});
 return r;
}
function watch(r){
 if(r!==reel||r.video.paused)return;
 show(r.video.currentTime);
 const left=stories[current].total-r.video.currentTime;
 // The next film starts to load shortly before it is due.
 if(!chosen&&!narrow.matches&&left<7&&!spare)spare=build(after(current));
 if(r.video.requestVideoFrameCallback)r.video.requestVideoFrameCallback(()=>watch(r));else requestAnimationFrame(()=>watch(r));
}
function drop(r){
 if(!r)return;
 if(r.video){r.video.pause();r.video.removeAttribute('src');r.video.load()}
 r.box.remove();
}
function go(id,at=0){
 leave();
 const old=reel;
 if(spare&&spare.id!==id){drop(spare);spare=null}
 reel=spare||build(id);spare=null;current=id;
 requestAnimationFrame(()=>requestAnimationFrame(()=>reel.box.classList.add('on')));
 old.box.classList.remove('on');setTimeout(()=>drop(old),800);
 tell(id);if(at)jump(at);else sync();
}
function jump(t){
 if(live){live.seek(t);return}
 if(!reel.video)thread(reel);
 const v=reel.video,set=()=>{v.currentTime=t;sync()};
 if(v.readyState)set();else{v.addEventListener('loadedmetadata',set,{once:true});sync()}
 show(t);
}
function sync(){
 // A project page over the first screen stops the scene as well. It goes on when the page is closed.
 if(live){const covered=!!document.querySelector('dialog[open]');if(covered&&live.playing){live.play(false);resting=true}else if(!covered&&resting){resting=false;live.play(true)}}
 if(wanted&&!live&&seen&&!document.hidden&&!document.querySelector('dialog[open]')){
  if(!reel.video)thread(reel);
  if(reel.video.paused)reel.video.play().catch(error=>{if(error.name==='NotAllowedError'){wanted=false;state()}});
 }else reel.video?.pause();
 state();
}
function state(){
 const on=live?live.playing:wanted&&!(reel.video?.paused&&!seen),text=on?tr('Dừng phim','Pause the film'):tr('Phát phim','Play the film');
 toggle.dataset.on=String(on);toggle.setAttribute('aria-label',text);toggle.title=text;
}
toggle.addEventListener('click',()=>{if(live){live.play(!live.playing);state();return}wanted=!wanted;sync()});
/* "Turn it in 3D": the film stops and the scene of the same moment takes its place. */
const kit=window.projectFilms.live,face=on=>{turner.innerHTML=(on?kit.film:kit.turn)+`<span>${on?tr('Về phim','Back to film'):tr('Xoay cảnh 3D','Turn it in 3D')}</span>`};
// Leaves the scene. The film goes on from the moment that it showed.
function leave(){const t=live?live.t:0;live?.close();live=places=null;resting=false;if(!kit?.can())return t;face(false);turner.disabled=false;screen.classList.remove('waiting');return t}
async function enter(){
 const s=stories[current],id=current,resume=wanted;chosen=true;wanted=false;sync();turner.disabled=true;screen.classList.add('waiting');
 const cannot=()=>{live=places=null;turner.hidden=true;screen.classList.remove('waiting');note.textContent=tr('Máy này chưa dựng được cảnh 3D, phim vẫn xem bình thường.','This machine cannot build the 3D scene. The film still plays.');wanted=resume;sync()};
 let open;try{({open}=await kit.load())}catch{cannot();return}
 if(id!==current){leave();return}
 live=open(screen,{name:s.film,shape:shape(),label:films[id].steps[max(0,step)],total:s.total,time:reel.video?.currentTime||clock,before:layer,
  part:()=>{const w=screen.clientWidth,h=screen.clientHeight;return [film.w/w,film.h/h,-film.x/w,-film.y/h]},
  onTime:show,onPlaces:list=>{places=list;tie(clock)},onFail:cannot,onReady:()=>{turner.disabled=false;screen.classList.remove('waiting');face(true);state();live.focus()}});
 state();
}
if(kit?.can()){turner.hidden=false;face(false);turner.addEventListener('click',()=>{if(live){const t=leave();wanted=true;jump(t)}else enter()})}
for(const c of chapters)c.addEventListener('click',()=>{
 chosen=true;wanted=true;
 if(c.dataset.chapter===current)jump(0);else go(c.dataset.chapter);
 telling.querySelector('.telling-now').setAttribute('aria-live','polite');
});
narrow.addEventListener('change',()=>{if(live){leave();wanted=true}const old=reel;drop(spare);spare=null;reel=build(current);reel.box.classList.add('on');drop(old);rename(current);sync()});
new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()},{threshold:.15}).observe(screen);
document.addEventListener('visibilitychange',sync);
new MutationObserver(sync).observe(document.getElementById('panel'),{attributeFilter:['open']});
document.addEventListener('close',sync,true);
let choice=document.documentElement.dataset.fxChoice;
new MutationObserver(()=>{const now=document.documentElement.dataset.fxChoice;if(now!==choice){choice=now;wanted=now!=='off';sync()}}).observe(document.documentElement,{attributeFilter:['data-fx-choice']});
{const size=new ResizeObserver(lay);size.observe(opening);size.observe(telling)}
document.fonts?.ready.then(lay);
reel.shape=shape();
const begin=()=>{tell(current);sync()};
opening.classList.add('ready');tell(current);state();
if(document.readyState==='complete')begin();else addEventListener('load',begin,{once:true});
})();
