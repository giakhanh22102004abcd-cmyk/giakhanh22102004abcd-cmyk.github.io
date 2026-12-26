/* "Turn it yourself": the scene of a film stands still at the moment that the visitor was looking at, and he turns
   it, comes nearer and lets it run on. A worker draws it with the stage of the film (scripts/films/live-engine.js).
   films.js loads this file when the button is pressed. Slow machines draw fewer points, not fewer pictures. */
'use strict';
window.liveScene=(()=>{
const english=document.documentElement.lang==='en',tr=(vi,en)=>english?en:vi,revision=new URL(document.currentScript.src).search,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),calm=matchMedia('(prefers-reduced-motion: reduce)');
/* box: the frame of the film. onTime: the second that is shown. onReady, onFail: the scene stands, or this
   machine cannot draw it. things: what has a name on the picture, onPlaces gets their places. For the
   first screen: shape (wide or square), and part() says how large the whole film would be in this frame and where
   the frame begins in it. */
function open(box,{name,label,total,time,shape,part,things,before=null,onTime,onReady,onFail,onPlaces}){
 const canvas=document.createElement('canvas'),pen=canvas.getContext('bitmaprenderer'),hint=document.createElement('p'),worker=new Worker('scripts/films/live-engine.js'+revision),fingers=new Map(),view={turn:0,tilt:0,near:1},glide={turn:0,tilt:0};
 let t=time,playing=false,busy=false,ready=false,closed=false,seen=true,fresh=true,fine=false,scale=1,usual=30,room=[-1.4,1.4],drag=null,held=false,last=0,loop=0,times=[],sent=0,rest=0,hello=0,movedAt=0;
 canvas.className='film-live';canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',tr('Cảnh 3D: ','3D scene: ')+label+'. '+tr('Phím mũi tên để xoay, phím cộng và trừ để lại gần hoặc lùi ra.','Arrow keys turn it, plus and minus come nearer or go back.'));
 hint.className='film-hint';hint.setAttribute('role','status');hint.textContent=tr('Đang dựng cảnh 3D…','Building the 3D scene…');box.insertBefore(canvas,before);box.append(hint);
 const fail=reason=>{if(closed)return;console.warn('live scene: '+reason);close();onFail()};
 const patience=setTimeout(()=>{if(!ready)fail('took too long')},45000);
 worker.onerror=e=>fail(e.message);
 worker.onmessage=({data:d})=>{
  if(closed)return;
  if(d.type==='failed')return fail(d.reason);
  if(d.type==='ready'){ready=true;clearTimeout(patience);fresh=true;wake();return}
  busy=false;pen.transferFromImageBitmap(d.picture);if(d.room)room=d.room;if(d.places)onPlaces?.(d.places);
  if(fine)fine=false;else{
   // How long a picture takes decides how many points the next ones have.
   times.push(performance.now()-sent);if(times.length>9)times.shift();usual=[...times].sort((a,b)=>a-b)[times.length>>1];
   if(times.length>=5){if(usual>46&&scale>.42){scale=Math.max(.42,scale*.8);times=[]}else if(usual<15&&scale<1){scale=Math.min(1,scale*1.2);times=[]}}
   // As soon as the scene stands still, it is drawn once more with all its points.
   clearTimeout(rest);if(scale<1)rest=setTimeout(()=>{if(!closed&&!busy&&!fresh&&!playing&&!moving()){fine=true;draw(1)}},220);
  }
  if(!box.classList.contains('turning')){
   box.classList.add('turning');hint.textContent=matchMedia('(pointer:coarse)').matches?tr('Vuốt ngang để xoay, chụm hai ngón để lại gần','Swipe sideways to turn, pinch to come nearer'):tr('Kéo để xoay cảnh này','Drag to turn this scene');
   if(!calm.matches)hello=performance.now()+500;setTimeout(()=>hint.classList.add('gone'),7000);onReady();
  }
  wake();
 };
 worker.postMessage({type:'open',name,shape,things});
 const size=k=>{const r=box.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),q=Math.min(1,1600/(r.width*d))*d*k;return [Math.max(2,Math.round(r.width*q)),Math.max(2,Math.round(r.height*q))]};
 const draw=k=>{busy=true;sent=performance.now();const [W,H]=size(k);worker.postMessage({type:'look',t,...view,W,H,part:part?.()})};
 const wake=()=>{if(!loop&&!closed)loop=requestAnimationFrame(step)};
 const moving=()=>!!hello||!drag&&(Math.abs(outside())>.002||Math.abs(glide.turn)>.0004||Math.abs(glide.tilt)>.0004);
 // room: how far the scene can be tilted and, where it matters, turned at this moment.
 const turn=(a,b)=>{const [down,up,left,right]=room;view.tilt=clamp(view.tilt+b,down,up);view.turn+=a;if(right===undefined)view.turn-=2*Math.PI*Math.round(view.turn/(2*Math.PI));else view.turn=clamp(view.turn,left,right)};
 const outside=()=>room.length>2?clamp(view.turn,room[2],room[3])-view.turn:0;
 function step(now){
  loop=0;const past=Math.min(.1,(now-(last||now))/1000);last=now;
  if(playing&&seen){t+=past;if(t>=total)t-=total;fresh=true;onTime(t)}
  if(!drag&&Math.abs(outside())>.002){view.turn+=outside()*(1-.9**(past*60||1));fresh=true}
  // A short swing to one side and back shows that the scene can be turned.
  if(hello&&now>hello){const u=(now-hello)/2600;view.turn=u<1?.3*Math.sin(Math.PI*u)**2:0;if(u>=1)hello=0;fresh=true}
  else if(!hello&&moving()){turn(glide.turn,glide.tilt);const k=.9**(past*60);glide.turn*=k;glide.tilt*=k;fresh=true}
  if(fresh&&ready&&!busy&&seen&&!document.hidden){fresh=false;draw(scale)}
  if(playing&&seen||fresh&&!busy&&seen||moving())wake();else last=0;
 }
 const touched=()=>{hello=0;fresh=true;if(ready)box.classList.add('touched');wake()};
 const zoom=k=>{view.near=clamp(view.near*k,.34,1.7);touched()};
 // One finger or the mouse turns, two fingers come nearer. An upward swipe still scrolls the page.
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);glide.turn=glide.tilt=0;hello=0;held=true;drag={x:e.clientX,y:e.clientY,gap:0};if(fingers.size===2){const [a,b]=[...fingers.values()];drag.gap=Math.hypot(a[0]-b[0],a[1]-b[1])}canvas.classList.add('held')});
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===2){const [a,b]=[...fingers.values()],gap=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag.gap)zoom(drag.gap/gap);drag.gap=gap;return}
  const w=canvas.clientWidth||1,a=-(e.clientX-drag.x)/w*3.2,b=(e.clientY-drag.y)/w*2.4,now=performance.now(),k=clamp(16/Math.max(1,now-movedAt),.05,1);
  drag.x=e.clientX;drag.y=e.clientY;movedAt=now;glide.turn=clamp(a*k,-.05,.05);glide.tilt=clamp(b*k,-.03,.03);turn(a,b);touched();
 });
 const lift=e=>{if(!fingers.delete(e.pointerId))return;if(fingers.size){const [x,y]=[...fingers.values()][0];drag={x,y,gap:0};return}drag=null;canvas.classList.remove('held');if(calm.matches||performance.now()-movedAt>90)glide.turn=glide.tilt=0;wake()};
 canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',lift);canvas.addEventListener('pointerleave',()=>{held=false});
 // The wheel comes nearer only after the visitor has taken hold of the scene, so that the page can still be scrolled.
 canvas.addEventListener('wheel',e=>{if(!held&&!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-120,120)*.0014))},{passive:false});
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,-.09],ArrowDown:[0,.09]}[e.key];if(k){turn(...k);touched()}else if(e.key==='+'||e.key==='=')zoom(.88);else if(e.key==='-')zoom(1.14);else return;e.preventDefault()});
 const wide=new ResizeObserver(()=>{fresh=true;wake()});wide.observe(box);const near=new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0;if(seen)wake()});near.observe(box);
 const back=()=>{if(!document.hidden){last=0;fresh=true;wake()}};document.addEventListener('visibilitychange',back);
 function close(){if(closed)return;closed=true;clearTimeout(patience);clearTimeout(rest);cancelAnimationFrame(loop);worker.terminate();wide.disconnect();near.disconnect();document.removeEventListener('visibilitychange',back);box.classList.remove('turning','touched');hint.remove();setTimeout(()=>canvas.remove(),450)}
 return {close,get t(){return t},get playing(){return playing},play(on=true){playing=on;hello=0;last=0;wake()},seek(s){t=s;hello=0;fresh=true;onTime(t);wake()},focus(){canvas.focus({preventScroll:true})},view};
}
return {open};
})();
