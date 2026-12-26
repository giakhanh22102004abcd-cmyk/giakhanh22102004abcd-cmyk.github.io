/* Three regions on the 820 × 547 branch. The stamens share the same
   transformed stem coordinates and animation clock as their pollinators. */
window.createBlossoms = function (canvas,ctx,flowers,dirty) {
  const {sin,cos,PI,random,min,max,exp} = Math;
  const buds = [
    {u:658,v:271,r:152,angle:.8},
    {u:349,v:456,r:116,angle:0},
    {u:174,v:305,r:103,angle:-.38}
  ];
  let pieces=[],clock=0,scale=1,level=1,branch,width,height,kick;
  const range=(a,b)=>a+(b-a)*random();
  const ease=n=>n<=0?0:n>=1?1:n*n*(3-2*n);

  function point(u,v){
    const m=branch.matrix,dx=(u/820-.5)*branch.w,dy=(v/547-.5)*branch.h;
    return [branch.x+(m?m.a*dx+m.c*dy:dx),branch.y+(m?m.b*dx+m.d*dy:dy)];
  }
  function release(id,x,y,hand=false){
    if(level===1||!branch)return;
    const bud=buds[id];
    if(clock-bud.last<.16)return;
    bud.last=clock;
    const n=level===3?(hand?24:13):(hand?15:8);
    const stems=hand?4:2;
    const size=max(.68,min(1.32,scale*2.8));
    // The first filaments leave from the point of contact. Fine pollen has
    // lower terminal velocity, higher drag and drifts behind the filaments.
    for(let j=0;j<n;j++){
      const filament=j<stems, phase=range(0,2*PI);
      const len=filament?range(11,25)*size:range(.65,1.65)*size;
      const dir=bud.angle+range(-.65,.65);
      const depth=range(.78,1.1);
      pieces.push({filament,len,dir,phase,depth,x:x+range(-7,7)*size,y:y+range(-5,5)*size,
        born:clock+(j?range(0,.14):0),vx:range(-60,73)*size,vy:range(-51,8)*size,
        spin:range(1.25,3.85)*(random()<.5?-1:1),speed:filament?range(116,181):range(44,87),
        life:filament?range(1.6,2.45):range(1.1,2.1)});
    }
    if(pieces.length>100)pieces.splice(0,pieces.length-100);
    // The heavier branch settles after the fine filaments have sprung loose.
    kick?.cancel();
    if(flowers.animate){
      const a=(hand?3:1.8)*size;
      kick=flowers.animate([0,a,-.46*a,.19*a,0].map(n=>({translate:'0 '+n+'px'})),
        {duration:hand?630:470,easing:'ease-out'});
    }
  }
  buds.forEach((bud,i)=>{
    const target=document.createElement('button');
    target.className='stamen';target.type='button';target.hidden=true;
    target.setAttribute('aria-label',tr('Chạm nhị hoa '+(i+1)+' để phấn rơi', 'Tap stamen '+(i+1)+' to release pollen'));
    target.title=tr('Chạm nhị hoa', 'Tap a stamen');
    target.addEventListener('click',e=>{
      if(level===1||!branch)return;
      const base=canvas.getBoundingClientRect();
      const [x,y]=e.detail?[e.clientX-base.left,e.clientY-base.top]:point(bud.u,bud.v);
      release(i,x,y,true);
    });
    canvas.parentElement.append(target);
    bud.target=target;bud.last=-10;
  });
  function layout(stem,w,h,quality){
    branch=stem;width=w;height=h;level=quality;scale=branch.w/820;
    const taken=[];
    for(const bud of buds){
      const [x,y]=point(bud.u,bud.v);
      const rx=max(20,bud.r*scale),ry=max(19,bud.r*scale*.76);
      const left=max(0,x-rx);
      const button=bud.target;
      Object.assign(button.style,{left:left+'px',top:y-ry+'px',width:(min(width,x+rx)-left)+'px',height:2*ry+'px'});
      // On a narrow screen a flower may leave the picture or sit on another one: then it is no button.
      const box=[left,y-ry,min(width,x+rx),y+ry];
      button.hidden=x<14||x>width-14||taken.some(q=>box[0]<q[2]&&q[0]<box[2]&&box[1]<q[3]&&q[1]<box[3]);
      if(!button.hidden)taken.push(box);
    }
  }
  function filament(p,x,y,t){
    ctx.save();ctx.translate(x,y);
    ctx.rotate(-p.dir+p.spin*t+.33*sin(5*t+p.phase));
    const length=p.len*(.74+.26*cos(4.5*t+p.phase));
    const side=cos(p.phase+5*t);
    ctx.lineCap='round';
    ctx.strokeStyle='#ffedc5';ctx.lineWidth=max(.83,p.len*.055);
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(side*length*.29,length*.48,0,length);ctx.stroke();
    ctx.fillStyle='#f2b65c';ctx.beginPath();ctx.ellipse(0,0,1.45*p.depth,2.4*p.depth,.5*side,0,2*PI);ctx.fill();
    ctx.fillStyle='#ffeab1';ctx.fillRect(-.8,-1,1,1.6);
    ctx.restore();
  }
  function draw(t){
    clock=t;
    if(!pieces.length)return;
    ctx.save();
    for(let i=pieces.length-1;i>=0;i--){
      const p=pieces[i],age=t-p.born;
      if(age<0)continue;
      const drag=p.filament?2.4:3.8;
      const integral=(1-exp(-drag*age))/drag;
      const x=p.x+p.vx*integral+age*14+9*(sin(p.phase+age*3)-sin(p.phase));
      const y=p.y+p.vy*integral+p.speed*(age-integral);
      const f=age/p.life;
      if(f>=1||y>height+24||x>width+24){pieces.splice(i,1);continue}
      const pad=p.len+5;
      dirty(x-pad,y-pad,pad*2,pad*2);
      ctx.globalAlpha=min(1,p.depth)*(1-ease((f-.63)/.37));
      if(p.filament)filament(p,x,y,age);
      else{
        ctx.fillStyle=sin(6*age+p.phase)>.1?'#fff0ac':'#eabe65';
        ctx.beginPath();ctx.arc(x,y,p.len*(.9+.16*cos(p.phase+8*age)),0,2*PI);ctx.fill();
      }
    }
    ctx.restore();
  }
  function pause(){
    level=1;pieces.length=0;kick?.cancel();
    for(const bud of buds)bud.target.hidden=true;
  }
  return {layout,release,draw,pause};
};
