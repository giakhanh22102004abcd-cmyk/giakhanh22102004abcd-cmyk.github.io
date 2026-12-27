/* "Turn it yourself": the scene of a film stands still at the moment that the visitor was looking at, and he turns
   it, comes nearer, presses a thing to be brought to it, and lets it run on. A worker draws it with the stage of the film (scripts/films/live-engine.js).
   films.js loads this file when the button is pressed. Slow machines draw fewer points, not fewer pictures. */
'use strict';
window.liveScene=(()=>{
const english=document.documentElement.lang==='en',tr=(vi,en)=>english?en:vi,revision=new URL(document.currentScript.src).search,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),calm=matchMedia('(prefers-reduced-motion: reduce)');
/* box: the frame of the film. onTime: the second that is shown. onReady, onFail: the scene stands, or this
   machine cannot draw it. things: what has a name on the picture, onPlaces gets their places. For the
   first screen: shape (wide or square), and part() says how large the whole film would be in this frame and where
   the frame begins in it. */
function open(box,{name,label,total,time,shape,part,things,before=null,onTime,onReady,onFail,onPlaces}){
 const canvas=document.createElement('canvas'),pen=canvas.getContext('bitmaprenderer'),hint=document.createElement('p'),worker=new Worker('scripts/films/live-engine.js'+revision),fingers=new Map(),view={turn:0,tilt:0,near:1,way:1,trip:0},glide={turn:0,tilt:0};
 let t=time,playing=false,busy=false,ready=false,closed=false,seen=true,fresh=true,fine=false,scale=1,usual=30,room=[-1.4,1.4],drag=null,held=false,last=0,loop=0,times=[],sent=0,rest=0,hello=0,movedAt=0,press=null,flight=null,visiting=false,told=0;
 canvas.className='film-live';canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tr('Cảnh 3D: ','3D scene: ')+label+'. '+tr('Phím mũi tên để xoay, phím cộng và trừ để lại gần hoặc lùi ra, phím Enter để tới vật ở giữa, phím Esc để về toàn cảnh.','Arrow keys turn it, plus and minus come nearer or go back, Enter goes to the thing in the middle, Escape back to the whole scene.'));
 hint.className='film-hint';hint.setAttribute('role','status');hint.textContent=tr('Đang dựng cảnh 3D…','Building the 3D scene…');box.insertBefore(canvas,before);box.append(hint);
 const fail=reason=>{if(closed)return;console.warn('live scene: '+reason);close();onFail()};
 const patience=setTimeout(()=>{if(!ready)fail('took too long')},45000);
 worker.onerror=e=>fail(e.message);
 worker.onmessage=({data:d})=>{
  if(closed)return;
  if(d.type==='failed')return fail(d.reason);
  if(d.type==='ready'){ready=true;clearTimeout(patience);fresh=true;wake();return}
  if(d.type==='picked')return fly(d);
  busy=false;pen.transferFromImageBitmap(d.picture);if(d.room&&!flight)room=d.room;if(d.places)onPlaces?.(d.places);
  if(d.lost&&visiting&&!flight)pick({back:true});
  if(fine)fine=false;else{
   // How long a picture takes decides how many points the next ones have.
   times.push(performance.now()-sent);if(times.length>9)times.shift();usual=[...times].sort((a,b)=>a-b)[times.length>>1];
   if(times.length>=5){if(usual>46&&scale>.42){scale=Math.max(.42,scale*.8);times=[]}else if(usual<15&&scale<1){scale=Math.min(1,scale*1.2);times=[]}}
   // As soon as the scene stands still, it is drawn once more with all its points.
   clearTimeout(rest);if(scale<1)rest=setTimeout(()=>{if(!closed&&!busy&&!fresh&&!playing&&!moving()){fine=true;draw(1)}},220);
  }
  if(!box.classList.contains('turning')){
   box.classList.add('turning');hint.textContent=matchMedia('(pointer:coarse)').matches?tr('Vuốt ngang để xoay, chạm vào vật để tới gần','Swipe to turn, tap a thing to go to it'):tr('Kéo để xoay, bấm vào vật để tới gần','Drag to turn, press a thing to go to it');
   if(!calm.matches)hello=performance.now()+500;setTimeout(()=>hint.classList.add('gone'),7000);onReady();
  }
  wake();
 };
 worker.postMessage({type:'open',name,shape,things});
 const size=k=>{const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),q=Math.min(1,1600/(r.width*d))*d*k;return [Math.max(2,Math.round(r.width*q)),Math.max(2,Math.round(r.height*q))]};
 const draw=k=>{busy=true;sent=performance.now();const [W,H]=size(k);worker.postMessage({type:'look',t,...view,W,H,part:part?.()})};
 const wake=()=>{if(!loop&&!closed)loop=requestAnimationFrame(step)};
 const moving=()=>!!hello||!!flight||!drag&&(Math.abs(outside())>.002||Math.abs(glide.turn)>.0004||Math.abs(glide.tilt)>.0004);
 // room: how far the scene can be tilted and, where it matters, turned at this moment.
 const turn=(a,b)=>{const [down,up,left,right]=room;view.tilt=clamp(view.tilt+b,down,up);view.turn+=a;if(right===undefined)view.turn-=2*Math.PI*Math.round(view.turn/(2*Math.PI));else view.turn=clamp(view.turn,left,right)};
 const outside=()=>room.length>2?clamp(view.turn,room[2],room[3])-view.turn:0;
 function step(now){
  loop=0;const past=Math.min(.1,(now-(last||now))/1000);last=now;
  if(playing&&seen){t+=past;if(t>=total)t-=total;fresh=true;onTime(t)}
  if(!drag&&Math.abs(outside())>.002){view.turn+=outside()*(1-.9**(past*60||1));fresh=true}
  if(flight){
   const u=clamp((now-flight.at)/flight.time,0,1),e=u*u*(3-2*u);if(!flight.only)view.way=e;if(!flight.free)for(const k of ['turn','tilt','near'])view[k]=flight.from[k]+(flight.to[k]-flight.from[k])*e;
   fresh=true;if(u>=1)flight=null;
  }
  // A short swing to one side and back shows that the scene can be turned.
  if(hello&&now>hello){const u=(now-hello)/2600;view.turn=u<1?.3*Math.sin(Math.PI*u)**2:0;if(u>=1)hello=0;fresh=true}
  else if(!hello&&!flight&&moving()){turn(glide.turn,glide.tilt);const k=.9**(past*60);glide.turn*=k;glide.tilt*=k;fresh=true}
  if(fresh&&ready&&!busy&&seen&&!document.hidden){fresh=false;draw(scale)}
  if(playing&&seen||fresh&&!busy&&seen||moving())wake();else last=0;
 }
 /* A press without a pull: the worker looks which thing lies under it, and the view goes there. A press beside it, the
    Escape key or the next step of the film lead back to the view of the film. */
 const pick=o=>{if(ready&&!flight)worker.postMessage({type:'pick',...o})};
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
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);glide.turn=glide.tilt=0;hello=0;held=true;drag={x:e.clientX,y:e.clientY,gap:0};press=fingers.size===1?{x:e.clientX,y:e.clientY,at:performance.now()}:null;if(fingers.size===2){const [a,b]=[...fingers.values()];drag.gap=Math.hypot(a[0]-b[0],a[1]-b[1])}canvas.classList.add('held')});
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
 function close(){if(closed)return;closed=true;clearTimeout(patience);clearTimeout(rest);cancelAnimationFrame(loop);worker.terminate();wide.disconnect();near.disconnect();document.removeEventListener('visibilitychange',back);box.classList.remove('turning','touched');hint.remove();setTimeout(()=>canvas.remove(),450)}
 return {close,get t(){return t},get playing(){return playing},play(on=true){playing=on;hello=0;last=0;wake()},seek(s){if(visiting){visiting=false;flight=null;Object.assign(view,{turn:0,tilt:0,near:1});worker.postMessage({type:'pick',back:true,now:true})}t=s;hello=0;fresh=true;onTime(t);wake()},focus(){canvas.focus({preventScroll:true})},visit(n){pick({n})},view};
}
return {open};
})();
