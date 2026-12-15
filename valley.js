/* Coordinates refer to the same valley photograph at both resolutions.
   The foreground desk has a cut-out silhouette and hides the effects behind it. */
(() => {
  'use strict';
  const sky = document.querySelector('.sky');
  const valley = sky.querySelector('.valley');
  const picture = valley.querySelector('img');
  const buttons = document.querySelector('.hero-actions');
  const canvas = document.createElement('canvas');
  canvas.className = 'valley-life';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mist = document.createElement('div');
  mist.className = 'valley-air';
  mist.append(document.createElement('i'),document.createElement('i'));
  valley.append(mist,canvas);

  const {PI, sin, cos, min, max} = Math;
  const clamp = n => max(0, min(1, n));
  let w, h, scale, ox, oy, bottom, level = 1, live = false, time = 0;
  const eddies = [[774,225,4],[781,229,2],[775,231,3],[752,238,4],[768,247,5],
    [774,249,4],[766,253,3],[756,256,5],[725,261,5],[681,267,5],[644,270,6],
    [583,277,4],[563,281,5],[537,284,4],[492,290,5],[458,300,6],[467,313,5]];
  // Fixed seed prevents lights from jumping when battery mode changes.
  let seed = 895;
  const random = () => (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const lights = Array.from({length:48},(_,i) => ({
    u:(i%2 ? .54 : .035)+random()*.425, v:random(), phase:random()*PI*2,
    distance:.26+.74*random(), speed:.64+random()*.56, pulse:1.3+random()*1.4
  }));
  const glow = document.createElement('canvas');
  glow.width = glow.height = 64;
  const brush = glow.getContext('2d');
  const bloom = brush.createRadialGradient(32,32,0,32,32,32);
  for(const [at,col] of [[0,'#fffde6'],[.12,'#fff6bd'],[.22,'#ffdc78af'],[.38,'#ffbc5954'],[1,'#ffa23000']])bloom.addColorStop(at,col);
  brush.fillStyle=bloom;
  brush.fillRect(0,0,64,64);

  function fit(){
    if(!live)return;
    const rect=valley.getBoundingClientRect();
    w=rect.width; h=rect.height;
    if(!w||!h)return;
    const dpr = min(window.devicePixelRatio||1,level===3?1.6:1.1, Math.sqrt(1600000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    // Use the image's cover crop, including its mobile focal point.
    const pos=getComputedStyle(picture).objectPosition.split(' ').map(n=>parseFloat(n)/100);
    scale=max(w/1080,h/360);
    ox=(w-1080*scale)*pos[0]; oy=(h-360*scale)*pos[1];
    bottom=buttons.getBoundingClientRect().bottom-rect.top;
  }
  function water(t){
    ctx.fillStyle='#ffe6bd';
    for(const [x,y,r] of eddies){
      const shimmer=.5+.5*sin(3.6*t+x)*cos(1.9*t+y);
      const width=r*scale*(.28+.72*shimmer);
      ctx.globalAlpha=.16+.72*shimmer**2;
      ctx.fillRect(ox+x*scale-width*.5+sin(t*1.9+y)*scale,oy+y*scale,width,.9*scale);
    }
  }
  function fireflies(t){
    const lower=min(h*.83,bottom+max(12,h*.022));
    const n=level===3?min(48,Math.ceil(w/32)):min(23,Math.ceil(w/49));
    for(let i=0;i<n;i++){
      const p=lights[i], a=p.phase+p.speed*t;
      const x=w*p.u+sin(a*.54)*24+cos(a*.87)*11;
      const y=lower+(h*.89-lower)*p.v+cos(a*.5)*10+sin(a*.86)*5;
      if(y<bottom+8&&x>w*.23&&x<w*.77)continue;
      const pulse=(.5+.5*sin(a*p.pulse))**2;
      const r=(3.8+6.6*p.distance)*(.76+.38*pulse);
      ctx.globalAlpha=(.14+.82*pulse)*(.5+.5*p.distance);
      ctx.drawImage(glow,x-r,y-r,2*r,2*r);
    }
  }
  // Brief flights over the ridge. A flock turns as it climbs, then glides.
  function swifts(t){
    const cycle=w<740?21:29;
    const phase=(t+5.8)%cycle;
    const length=cycle*.71;
    if(phase>length)return;
    const f=phase/length;
    const mid=min(h*.73,max(bottom+27,h*.495));
    const x=w*(.035+.92*f),y=mid+sin(f*PI*2.35)*h*.042;
    const fade=clamp(f*9)*clamp((1-f)*6);
    const spacing=min(1.3,max(.7,w/1250));
    const group=[[0,0,1],[-29,-10,.84],[-48,5,.66],[-69,-7,.75],[-88,13,.55]];
    for(let i=0;i<(level===3?5:3);i++){
      const [dx,dy,k]=group[i], a=t*2.7+i*1.81;
      const X=x+spacing*(dx+5*sin(.5*a)),Y=y+dy*spacing+3*sin(.94*a)+6*cos(a*.32);
      if(X<0||X>w||Y<bottom+8)continue;
      const wing=.56*sin(6.8*a)*clamp(3*cos(a*.82))-.24;
      const radius=(w<740?6.5:8.2)*spacing*k*(1.14-f*.38);
      ctx.save();
      ctx.translate(X,Y);ctx.rotate(.16*cos(a*.6)-.08);
      ctx.scale(radius,radius);
      ctx.globalAlpha=fade*(.54+.34*k);ctx.fillStyle='#091b2a';
      ctx.beginPath();ctx.moveTo(-1,wing*.83);
      ctx.quadraticCurveTo(-.48,wing*.8-.31,0,-.04);
      ctx.quadraticCurveTo(.43,wing-.31,1,wing);
      ctx.quadraticCurveTo(.41,wing+.015,.08,.11);
      ctx.lineTo(-.04,.22);ctx.quadraticCurveTo(-.47,wing+.015,-1,wing*.83);
      ctx.fill();ctx.restore();
    }
  }
  window.portfolioFX.watch(valley,(visible,quality)=>{
    level=quality;live=visible&&level>1;
    mist.classList.toggle('still',!live);
    if(live)fit();
    else canvas.width=canvas.height=1;
  },dt=>{
    time+=dt;
    if(w&&h){
      ctx.clearRect(0,0,w,h);
      water(time);fireflies(time);swifts(time);
      ctx.globalAlpha=1;
    }
    return level===3?30:22;
  });
  const observer=new ResizeObserver(fit);
  for(const el of [valley,buttons,sky])observer.observe(el);
  picture.addEventListener('load',fit);
  document.fonts?.ready.then(fit);
})();
