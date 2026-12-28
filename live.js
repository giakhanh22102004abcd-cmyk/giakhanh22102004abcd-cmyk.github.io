/* "Turn it yourself": the scene of a film stands still at the moment that the visitor was looking at, and he turns
   it, comes nearer, presses a thing to be brought to it, and lets it run on. A worker draws it with the stage of the film (scripts/films/live-engine.js).
   films.js loads this file when the button is pressed. Slow machines draw fewer points, not fewer pictures. */
'use strict';
window.liveScene=(()=>{
const english=document.documentElement.lang==='en',tr=(vi,en)=>english?en:vi,revision=new URL(document.currentScript.src).search,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),calm=matchMedia('(prefers-reduced-motion: reduce)');
/* box: the frame of the film. onTime: the second that is shown. onReady, onFail: the scene stands, or this
   machine cannot draw it. things: what has a name on the picture, onPlaces gets their places. For the
   first screen: shape (wide or square), and part() says how large the whole film would be in this frame and where
   the frame begins in it. rests: the second at which each step is best looked at when it stands still. seat(row): where the row of things to try goes, if not right under the picture. */
function open(box,{name,label,total,time,shape,part,things,rests,before=null,seat,onTime,onReady,onFail,onPlaces}){
 const canvas=document.createElement('canvas'),pen=canvas.getContext('bitmaprenderer'),hint=box.querySelector('.film-hint.building')||document.createElement('p'),worker=new Worker('scripts/films/live-engine.js'+revision),fingers=new Map(),view={turn:0,tilt:0,near:1,way:1,trip:0},glide={turn:0,tilt:0};
 let rich=false,poor=false; // the shade in the corners: always on a fast machine, on others as soon as the scene stands still
 let act=null,bar=null,t=time,playing=false,busy=false,ready=false,closed=false,seen=true,fresh=true,fine=false,scale=1,usual=30,room=[-1.4,1.4],drag=null,held=false,last=0,loop=0,times=[],sent=0,rest=0,hello=0,movedAt=0,press=null,flight=null,visiting=false,told=0;
 canvas.className='film-live';canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tr('Cảnh 3D: ','3D scene: ')+label+'. '+tr('Phím mũi tên để xoay, phím cộng và trừ để lại gần hoặc lùi ra, phím Enter để tới vật ở giữa, phím Esc để về toàn cảnh.','Arrow keys turn it, plus and minus come nearer or go back, Enter goes to the thing in the middle, Escape back to the whole scene.'));
 hint.className='film-hint building';hint.setAttribute('role','status');hint.textContent=tr('Đang dựng cảnh 3D…','Building the 3D scene…');box.insertBefore(canvas,before);box.append(hint);
 const fail=reason=>{if(closed)return;console.warn('live scene: '+reason);close();onFail(String(reason))};
 const patience=setTimeout(()=>{if(!ready)fail('took too long')},45000);
 worker.onerror=e=>fail(e.message);
 worker.onmessage=({data:d})=>{
  if(closed)return;
  if(d.type==='failed')return fail(d.reason);
  if(d.type==='progress'){hint.style.setProperty('--far',d.far.toFixed(3));return}
  if(d.type==='ready'){ready=true;hint.style.setProperty('--far',1);clearTimeout(patience);fresh=true;wake();return}
  if(d.type==='acted')return acted(d);
  if(d.type==='picked')return fly(d);
  busy=false;pen.transferFromImageBitmap(d.picture);
  // A still picture that fell between two shots: the worker moved on to the next clear moment.
  if(d.rest!==undefined&&!playing&&!act&&d.t===t){t=d.rest;onTime(t)}
  if(d.room&&!flight)room=d.room;if(d.places)onPlaces?.(d.places);
  if(d.lost&&visiting&&!flight)pick({back:true});
  if(fine)fine=false;else{
   // How long a picture takes decides how many points the next ones have.
   times.push(performance.now()-sent);if(times.length>9)times.shift();usual=[...times].sort((a,b)=>a-b)[times.length>>1];
   if(times.length>=5){if(usual>46&&scale>.42){scale=Math.max(.42,scale*.8);times=[]}else if(usual<15&&scale<1){scale=Math.min(1,scale*1.2);times=[]}
    if(!rich&&!poor&&scale===1&&usual<9){rich=true;times=[]}else if(rich&&usual>17){rich=false;poor=true;times=[]}}
   // As soon as the scene stands still, it is drawn once more with all its points.
   clearTimeout(rest);if(scale<1||!rich)rest=setTimeout(()=>{if(!closed&&!busy&&!fresh&&!playing&&!moving()&&(!act||act.over)){fine=true;draw(1,usual<140)}},220);
  }
  if(!box.classList.contains('turning')){
   box.classList.add('turning');hint.classList.remove('building');hint.textContent=matchMedia('(pointer:coarse)').matches?tr('Vuốt ngang để xoay, chạm vào vật để tới gần','Swipe to turn, tap a thing to go to it'):tr('Kéo để xoay, bấm vào vật để tới gần','Drag to turn, press a thing to go to it');
   if(!calm.matches)hello=performance.now()+500;setTimeout(()=>hint.classList.add('gone'),7000);bar=tryOut(name,box,seat,key=>{if(ready){hello=0;worker.postMessage({type:'act',key})}});onReady();
  }
  wake();
 };
 worker.postMessage({type:'open',name,shape,things,rests});
 const size=k=>{const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),q=Math.min(1,1600/(r.width*d))*d*k;return [Math.max(2,Math.round(r.width*q)),Math.max(2,Math.round(r.height*q))]};
 const draw=(k,full=rich)=>{busy=true;sent=performance.now();const [W,H]=size(k);worker.postMessage({type:'look',t,still:!playing&&!act,...view,W,H,part:part?.(),clock:act?.clock||0,rich:full})};
 // A sound that goes with what was tried leads the clock. Some browsers say only now and then how far it has come.
 const heardAt=next=>{const s=bar.sound;if(!s)return next;const at=s.currentTime;return at&&!s.paused&&Math.abs(next-at)<.3?next:at};
 const wake=()=>{if(!loop&&!closed)loop=requestAnimationFrame(step)};
 const moving=()=>!!hello||!!flight||!drag&&(Math.abs(outside())>.002||Math.abs(glide.turn)>.0004||Math.abs(glide.tilt)>.0004);
 // room: how far the scene can be tilted and, where it matters, turned at this moment.
 const turn=(a,b)=>{const [down,up,left,right]=room;view.tilt=clamp(view.tilt+b,down,up);view.turn+=a;if(right===undefined)view.turn-=2*Math.PI*Math.round(view.turn/(2*Math.PI));else view.turn=clamp(view.turn,left,right)};
 const outside=()=>room.length>2?clamp(view.turn,room[2],room[3])-view.turn:0;
 function step(now){
  loop=0;const past=Math.min(.1,(now-(last||now))/1000);last=now;
  if(playing&&seen){t+=past;if(t>=total)t-=total;fresh=true;onTime(t)}
  // Something that the visitor tried runs by a clock of its own, and the film moves from one second to another with it.
  if(act&&!act.over&&seen){act.clock=calm.matches?act.run:Math.min(act.run,heardAt(act.clock+past));const u=act.clock/act.run;t=act.from+(act.to-act.from)*u;fresh=true;onTime(t);if(u>=1||bar.sound?.ended){act.over=true;act.clock=act.run}}
  if(!drag&&Math.abs(outside())>.002){view.turn+=outside()*(1-.9**(past*60||1));fresh=true}
  if(flight){
   const u=clamp((now-flight.at)/flight.time,0,1),e=u*u*(3-2*u);if(!flight.only)view.way=e;if(!flight.free)for(const k of ['turn','tilt','near'])view[k]=flight.from[k]+(flight.to[k]-flight.from[k])*e;
   fresh=true;if(u>=1)flight=null;
  }
  // A short swing to one side and back shows that the scene can be turned.
  if(hello&&now>hello){const u=(now-hello)/2600;view.turn=u<1?.3*Math.sin(Math.PI*u)**2:0;if(u>=1)hello=0;fresh=true}
  else if(!hello&&!flight&&moving()){turn(glide.turn,glide.tilt);const k=.9**(past*60);glide.turn*=k;glide.tilt*=k;fresh=true}
  if(fresh&&ready&&!busy&&seen&&!document.hidden){fresh=false;draw(scale)}
  if(playing&&seen||act&&!act.over&&seen||fresh&&!busy&&seen||moving())wake();else last=0;
 }
 /* A press without a pull: the worker looks which thing lies under it, and the view goes there. A press beside it, the
    Escape key or the next step of the film lead back to the view of the film. */
 const pick=o=>{if(ready&&!flight)worker.postMessage({type:'pick',...o})};
 // The answer of the scene to what the visitor tried: from which second to which the film moves, how long that takes, and what to say.
 function acted(d){
  if(d.none)return;playing=false;act={clock:0,over:false,...d};bar?.tell(d);box.classList.add('tried');box.classList.toggle('bare',!!d.bare);if(visiting&&!d.stay){visiting=false;flight=null;Object.assign(view,{turn:0,tilt:0,near:1});worker.postMessage({type:'pick',back:true,now:true})}
  hint.classList.add('gone');t=d.from;onTime(t);dispatchEvent(new CustomEvent('gk-act',{detail:d.key}));last=0;fresh=true;wake();
 }
 const forget=()=>{if(!act)return;act=null;box.classList.remove('bare','tried');bar?.tell(null);worker.postMessage({type:'act',key:null})};
 function fly(d){
  if(d.none)return;
  if(d.zoom){hello=glide.turn=glide.tilt=0;const {turn,tilt,near}=view;flight={at:performance.now(),time:calm.matches?1:700,from:{turn,tilt,near},to:{turn,tilt,near:near>.8?.56:1},free:false,only:true};last=0;wake();return}
  visiting=!d.home;view.trip=d.trip;view.way=0;hello=glide.turn=glide.tilt=0;const short=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
  const from={turn:view.turn,tilt:view.tilt,near:view.near},to=d.home?{turn:view.turn-short(view.turn),tilt:0,near:1}:{turn:view.turn+short(d.turn-view.turn),tilt:d.tilt,near:1};
  flight={at:performance.now(),time:calm.matches?1:950,from,to,free:false};last=0;
  if(visiting&&!told++){hint.textContent=tr('Bấm ra ngoài để về toàn cảnh','Press beside it to go back');hint.classList.remove('gone');box.classList.remove('touched');setTimeout(()=>hint.classList.add('gone'),3600)}
  wake();
 }
 const touched=()=>{hello=0;fresh=true;if(ready)box.classList.add('touched');wake()};
 const zoom=k=>{if(visiting&&view.near*k>1.7){pick({back:true});return}if(flight)flight.free=true;view.near=clamp(view.near*k,.34,1.7);touched()};
 // One finger or the mouse turns, two fingers come nearer. An upward swipe still scrolls the page.
 const hold=e=>{if(e.pointerType==='mouse'&&e.button>0)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);glide.turn=glide.tilt=0;hello=0;held=true;drag={x:e.clientX,y:e.clientY,gap:0};press=fingers.size===1?{x:e.clientX,y:e.clientY,at:performance.now()}:null;if(fingers.size===2){const [a,b]=[...fingers.values()];drag.gap=Math.hypot(a[0]-b[0],a[1]-b[1])}canvas.classList.add('held')};
 canvas.addEventListener('pointerdown',hold);
 // A drag may begin on a name as well. A press that does not move still leads to the thing.
 let onName=null;const touchName=e=>{onName=!(e.button>0)&&e.target.closest?.('.names [data-goes]')?[e.pointerId,e.clientX,e.clientY]:null},dragName=e=>{if(!onName||e.pointerId!==onName[0]||Math.hypot(e.clientX-onName[1],e.clientY-onName[2])<(e.pointerType==='mouse'?4:10))return;onName=null;hold(e);press=null};
 box.addEventListener('pointerdown',touchName);box.addEventListener('pointermove',dragName);
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(press){if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<(e.pointerType==='mouse'?4:10))return;press=null}if(flight)flight.free=true;
  if(fingers.size===2){const [a,b]=[...fingers.values()],gap=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag.gap)zoom(drag.gap/gap);drag.gap=gap;return}
  const w=canvas.clientWidth||1,a=-(e.clientX-drag.x)/w*3.2,b=(e.clientY-drag.y)/w*2.4,now=performance.now(),k=clamp(16/Math.max(1,now-movedAt),.05,1);
  drag.x=e.clientX;drag.y=e.clientY;movedAt=now;glide.turn=clamp(a*k,-.05,.05);glide.tilt=clamp(b*k,-.03,.03);turn(a,b);touched();
 });
 const lift=e=>{if(!fingers.delete(e.pointerId))return;if(press&&e.type==='pointerup'&&performance.now()-press.at<450){const r=canvas.getBoundingClientRect();pick({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height})}press=null;if(fingers.size){const [x,y]=[...fingers.values()][0];drag={x,y,gap:0};return}drag=null;canvas.classList.remove('held');if(calm.matches||performance.now()-movedAt>90)glide.turn=glide.tilt=0;wake()};
 canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',lift);canvas.addEventListener('pointerleave',()=>{held=false});
 // The wheel comes nearer only after the visitor has taken hold of the scene, so that the page can still be scrolled.
 canvas.addEventListener('wheel',e=>{if(!held&&!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0014))},{passive:false});
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,-.09],ArrowDown:[0,.09]}[e.key];if(k){turn(...k);touched()}else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14);else if(e.key==='Enter')pick({x:.5,y:.5});else if(e.key==='Escape'&&visiting)pick({back:true});else return;e.preventDefault();e.stopPropagation()});
 const wide=new ResizeObserver(()=>{fresh=true;wake()});wide.observe(box);const near=new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0;if(seen)wake()});near.observe(box);
 const back=()=>{if(!document.hidden){last=0;fresh=true;wake()}};document.addEventListener('visibilitychange',back);
 function close(){if(closed)return;closed=true;clearTimeout(patience);clearTimeout(rest);cancelAnimationFrame(loop);worker.terminate();bar?.close();wide.disconnect();near.disconnect();document.removeEventListener('visibilitychange',back);box.removeEventListener('pointerdown',touchName);box.removeEventListener('pointermove',dragName);box.classList.remove('turning','touched','bare','tried');hint.remove();setTimeout(()=>canvas.remove(),450)}
 return {close,get t(){return t},get playing(){return playing},play(on=true){if(on)forget();playing=on;hello=0;last=0;wake()},act:key=>worker.postMessage({type:'act',key}),seek(s){forget();if(visiting){visiting=false;flight=null;Object.assign(view,{turn:0,tilt:0,near:1});worker.postMessage({type:'pick',back:true,now:true})}t=s;hello=0;fresh=true;onTime(t);wake()},focus(){canvas.focus({preventScroll:true})},visit(n){pick({n})},view};
}
/* The row under the picture: one sentence, and what can be tried. The scene itself says what comes of it. */
function tryOut(name,box,seat,go){
 const plan=trials[name];if(!plan)return null;
 const row=document.createElement('div'),ask=document.createElement('p'),chips=document.createElement('div'),say=document.createElement('p');
 row.className='trial';ask.className='trial-ask';ask.textContent=tr(...plan.ask);chips.className='trial-chips';chips.setAttribute('role','group');chips.setAttribute('aria-label',ask.textContent);say.className='trial-say';say.setAttribute('role','status');
 let sound=null;const quiet=()=>{sound?.pause();sound=null};
 const list=plan.chips.map(([key,vi,en,file,look])=>{const b=document.createElement('button');b.type='button';b.textContent=tr(vi,en);if(file){b.classList.add('loud');b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.6V5.4L7.6 9.5zM15.2 9a4.2 4.2 0 0 1 0 6M17.8 6.4a7.9 7.9 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>')}if(look){const i=new Image(36,36);i.src=look;i.alt='';b.prepend(i);b.classList.add('seen')}b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{quiet();if(file){sound=new Audio(file+revision);sound.play().catch(()=>{sound=null})}go(key)});chips.append(b);return [key,b]});
 if(plan.type){const form=document.createElement('form'),field=document.createElement('input'),send=document.createElement('button');form.className='trial-type';field.type='text';field.maxLength=60;field.autocomplete='off';field.placeholder=tr(...plan.type);field.setAttribute('aria-label',field.placeholder);send.type='submit';send.textContent=tr('Hỏi','Ask');form.append(field,send);form.addEventListener('submit',e=>{e.preventDefault();if(field.value.trim())go('ask:'+field.value.trim())});for(const kind of ['keydown','keyup'])form.addEventListener(kind,e=>e.stopPropagation());chips.append(form)}
 row.append(ask,chips,say);if(seat)seat(row);else box.after(row);
 return {get sound(){return sound},tell(d){const on=d?.on||(d?[d.key]:[]);for(const [key,b] of list)b.setAttribute('aria-pressed',String(on.includes(key)));if(!d)quiet();say.textContent=d?.say?tr(...d.say):'';if(d&&plan.then)ask.textContent=tr(...plan.then);row.classList.toggle('used',!!d)},close(){quiet();row.remove()}};
}
/* What can be tried in every scene. ask stands there at first, then as soon as the thing itself is in the picture.
   chips: the key for self.act in the script of the film, its words, a sound that comes with it, and a small picture. */
const trials={
 intern:{ask:['Thử cho nghỉ thêm một ngày, xem ngày kết thúc dời đi','Add a day off and watch the end date move'],then:['Bấm thẳng vào một ô trên lịch cũng được','You can also press any day on the calendar'],chips:[['day:7','Nghỉ thứ Tư, tuần 2','Wednesday off, week 2'],['day:24','Nghỉ thứ Sáu, tuần 5','Friday off, week 5'],['clear','Bỏ hết ngày nghỉ','No holidays at all']]},
 health:{ask:['Đổi một điều trong hồ sơ, xem kim cân chạy tới đâu','Change one thing in the record and watch the needle'],then:['So hai hồ sơ chỉ khác điều vừa bấm, không phải dự đoán hiệu quả điều trị','Two records that differ only in what you pressed, not a forecast of what treatment does'],chips:[['pressure','Không tăng huyết áp','No high blood pressure'],['smoke','Chưa từng hút thuốc','Never smoked'],['fat','Mỡ máu bình thường','Normal cholesterol']]},
 airway:{ask:['Thả một vật vào đường thở, xem phổi nào còn nhận được khí','Drop an object into the airway and see which lung still gets air'],then:['Bên phải, bên trái là của người trong hình','Right and left are those of the person in the picture'],chips:[['windpipe','Kẹt ở khí quản','Stuck in the windpipe'],['right','Rơi vào phế quản phải','Into the right bronchus'],['left','Rơi vào phế quản trái','Into the left bronchus']]},
 attend:{ask:['“Quân OT 1h” là của ai? Bạn quyết thay nhân sự','“Quân OT 1h”: whose hour is it? Decide for HR'],then:['Tên khớp hai người thì phần mềm giữ lại, chờ người quyết định','A name that fits two people is held until a person decides'],chips:[['minh','Là Minh Quân','It is Minh Quân'],['duc','Là Đức Quân','It is Đức Quân']]},
 pdf:{ask:['Hỏi sổ tay mẫu này một câu, xem ngăn nào mở','Ask this sample handbook a question and see which drawers open'],then:['Gõ không dấu cũng được, máy tự thêm dấu','Vietnamese without accents works too'],chips:[['ask:mat khau dai bao nhieu','mat khau dai bao nhieu','mat khau dai bao nhieu (password)'],['ask:nghi om bao truoc may gio','nghi om bao truoc may gio','nghi om bao truoc may gio (sick leave)']],type:['Câu hỏi của bạn','Your question in Vietnamese']},
 retail:{ask:['Bạn định nhập hàng cho tháng mấy?','Which month are you buying stock for?'],then:['Bấm thẳng vào chồng thùng của tháng khác cũng được','You can also press the boxes of another month'],chips:[['m:4','Tháng 4, mùa cao điểm','April, busy season'],['m:8','Tháng 8, năm cao năm thấp','August, up and down'],['m:12','Tháng 12','December']]},
 yolo:{ask:['Cho một người đi lại gần hoặc ra xa, xem khung đổi cỡ','Send someone nearer or farther and watch the frame change size'],then:['Bấm thẳng vào một người cũng được','You can also press a person'],chips:[['last','Người xa nhất bước lại gần','The farthest one comes nearer'],['first','Người gần nhất đi ra xa','The nearest one walks away'],['home','Về chỗ cũ','Everyone back']]},
 video:{ask:['Cảnh số 5 quay ra cái chai bị méo. Bạn duyệt thế nào?','Scene 5 shows a melted bottle. What do you decide?'],chips:[['back','Trả lại, quay lại cảnh này','Send it back'],['pass','Cho qua','Let it through']]},
 leaf:{ask:['Đưa một tấm ảnh thật cho ứng dụng, xem nó trả lời gì','Give the app a real photo and see what it answers'],then:['Ba ảnh đầu là ảnh kiểm thử, AI chưa từng thấy khi học','The first three are test photos the AI never learned from'],chips:[['algal','Lá đốm rong','Algal spot',,'demo/leaf/samples/small/algal_spot.webp'],['thrips','Con bọ trĩ','Thrips',,'demo/leaf/samples/small/field_thrips.webp'],['healthy','Lá khỏe','Healthy leaf',,'demo/leaf/samples/small/healthy.webp'],['coffee','Ly cà phê','A cup of coffee',,'demo/leaf/samples/small/coffee.webp']]},
 hive:{ask:['Bật loa, nghe tiếng thật của một tổ ong rồi xem máy so thế nào','Turn on the sound: listen to a real hive and see how it is compared'],then:['Đây là tổ máy bắt rõ nhất trong bốn tổ đã thử','This is the clearest case of the four hives that were tested'],chips:[['queen','Lúc còn chúa','With its queen','assets/sound/hive-queen.mp3'],['queenless','Sau khi mất chúa','After losing her','assets/sound/hive-queenless.mp3'],['newqueen','Có chúa mới','A new queen','assets/sound/hive-newqueen.mp3']]}
};
return {open};
})();
