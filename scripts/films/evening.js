/* Two rooms after sunset, for the films in which it is late: the office of a production house, where somebody still has
   overtime to report, and a dining room at home. Only paint.mjs builds them. Films and live scenes show the pictures that
   it has painted, and load this file only if such a picture is missing. */
/* What one sees from the third floor after sunset: a last red behind the houses of the town, three rows of them, lit windows. */
const town=(w,h,horizon=.74)=>sheet(w,h,x=>{
 const g=x.createLinearGradient(0,0,0,h),bar=(a,b,c,d,f)=>{x.fillStyle=f;x.fillRect(a,b,c,d)};
 [[0,'#0d1b31'],[horizon*.45,'#1f3a5e'],[horizon*.78,'#5b5f86'],[horizon*.94,'#c98568'],[horizon,'#f0b06a'],[1,'#f0b06a']].forEach(([a,b])=>g.addColorStop(a,b));bar(0,0,w,h,g);
 for(const [tone,low,more,wide,many,size] of [['#54607c',.03,.13,.045,.30,.7],['#2b3850',.05,.26,.065,.38,1],['#131c2b',-.05,.22,.095,.42,1.5]]){
  let a=-.02*w;while(a<w){const b=w*wide*(.6+.9*random()),t=h*(horizon-low-more*random()**1.6);bar(a,t,b,h-t,tone);if(random()<.3)bar(a+b*.45,t-h*.05,3,h*.05,tone);
   const u=h*.015*size,v=h*.022*size;for(let y=t+v*.9;y<h;y+=v*1.9){const floorOn=many*(random()<.3?.35:1.15);for(let q=a+u;q<a+b-u*1.5;q+=u*1.75)if(random()<floorOn)bar(q,y,u,v,['#ffcf8a','#ffe2b0','#ffb765','#cfe4ff'][floor(3.4*random())])}a+=b+w*.004*random()}}
});
/* The office: steel windows over a long low cabinet, a wall of story boards under spots, globes of glass, a camera on its legs. */
const eveningPlate=()=>plateOfRoom(async s=>{
 shell(s,0xc9c8c0,0x8b8a84,0xb9bab5,{skirt:0x2b3135,tiles:['#8d8b85','#93918b','#878580']});
 const black=clay(0x14181b,{roughness:.45}),walnut=clay(0x74513a,{roughness:.55}),steel=metal(0x9aa2a7,{roughness:.32}),cream=clay(0xefe8da,{roughness:.7});
 const X=-1.75,W=5.5,Y=1.86,H=1.84,view=new T.MeshBasicMaterial({map:town(1900,636),toneMapped:false});view.userData.glow=1.15;put(new T.PlaneGeometry(W,H),view,X,Y,.03,s).userData.lamp=true;
 for(let i=0;i<=8;i++)put(rbox(i%4?.034:.062,H+.08,.07,.006),black,X-W/2+i*W/8,Y,.06,s);for(const y of [-H/2,H*.24,H/2])put(rbox(W+.08,.05,.07,.006),black,X,Y+y,.06,s);
 // The cabinet under the windows and what stands on it.
 put(rbox(5.3,.60,.42,.012),walnut,X,.33,.26,s);put(rbox(5.36,.035,.46,.008),black,X,.645,.26,s);for(let i=1;i<7;i++)put(rbox(.008,.52,.01,.002),black,X-2.65+i*.757,.33,.472,s);
 for(const [x,k] of [[-3.72,1.0],[-1.55,.85],[.35,1.1]]){const p=potPlant(k);p.position.set(x,.66,.26);s.add(p)}
 for(const [x,n] of [[-2.55,4],[-2.20,2]])for(let i=0;i<n;i++)put(new T.CylinderGeometry(.155,.155,.030,40),i%2?steel:metal(0x6f777c,{roughness:.4}),x,.68+i*.033,.27,s);
 boxes([...Array(11)].map((_,i)=>[-.98+i*.036,.665+.12,.25,.032,.22+.03*sin(i*2),.17,[0xc4543a,0xe4dccb,0x2f6f6a,0xd9a23a,0x33414a][i%5]]),s);
 // Story boards: twelve small pictures of a film to come, each with two lines under it.
 const tones=[['#2f6f6a','#e8b25a','#f3e3c0'],['#d3603a','#27364a','#f0d9b0'],['#8fb7ac','#2b4a52','#f6efe0'],['#e0a13c','#5b2f2a','#fbe8c2']];
 const board=sheet(1500,810,(x,w,h)=>{x.fillStyle='#1d2428';x.fillRect(0,0,w,h);for(let i=0;i<12;i++){const a=34+(i%4)*364,b=30+floor(i/4)*256,[sky,thing,sun]=tones[(i*3+floor(i/4))%4];x.fillStyle='#f4efe4';x.fillRect(a,b,340,226);x.save();x.beginPath();x.rect(a+12,b+12,316,160);x.clip();x.fillStyle=sky;x.fillRect(a,b,340,200);x.fillStyle=sun;x.beginPath();x.arc(a+90+i*37%180,b+70,34,0,7);x.fill();x.fillStyle=thing;
   if(i%3===0){x.beginPath();x.moveTo(a,b+180);x.lineTo(a+120,b+80);x.lineTo(a+210,b+150);x.lineTo(a+270,b+100);x.lineTo(a+340,b+180);x.fill()}else if(i%3===1){x.fillRect(a+150,b+70,50,110);x.fillRect(a+163,b+48,24,24)}else{x.beginPath();x.arc(a+210,b+84,24,0,7);x.fill();x.fillRect(a+178,b+112,64,70)}x.restore();x.fillStyle='#9a958a';x.fillRect(a+14,b+186,220,9);x.fillRect(a+14,b+204,150,9)}});
 put(rbox(2.66,1.47,.05,.012),walnut,3.05,1.84,.03,s);put(new T.PlaneGeometry(2.54,1.37),clay(0xffffff,{map:board,roughness:.8}),3.05,1.84,.058,s);
 put(rbox(2.9,.03,.04,.008),black,3.05,3.06,.98,s);for(const x of [2.2,3.05,3.9]){const l=put(new T.CylinderGeometry(.045,.05,.17,24),black,x,2.95,.95,s);l.rotation.x=.62}
 // The sideboard: cases of a film crew, a clapperboard, a lamp with a shade.
 put(rbox(2.5,.70,.44,.012),walnut,3.05,.37,.26,s);put(rbox(2.56,.03,.48,.008),black,3.05,.735,.26,s);
 boxes([[2.12,.86,.27,.42,.22,.30,0x23292e],[2.10,1.04,.27,.34,.13,.26,0x3a434a],[3.02,.80,.28,.30,.10,.24,0xc4543a]],s,{r:.04,rough:.5});const clap=group(s);clap.position.set(2.66,.93,.32);clap.rotation.x=-.16;put(rbox(.32,.24,.02,.004),black,0,0,0,clap);for(let i=0;i<5;i++)put(rbox(.034,.045,.024,.002),cream,-.13+i*.064,.142,0,clap).rotation.z=-.4;
 put(new T.CylinderGeometry(.075,.085,.02,36),black,3.78,.76,.27,s);put(new T.CylinderGeometry(.010,.010,.34,14),black,3.78,.93,.27,s);put(new T.CylinderGeometry(.11,.16,.20,44,1,true),lit(0xffd9a2,1.0,{side:T.DoubleSide,userData:{glow:1.5}}),3.78,1.14,.27,s);
 const tall=potPlant(2.8);tall.position.set(1.42,0,.52);s.add(tall);
 // A camera on its three legs, dark before the evening sky.
 {const g=group(s);g.position.set(-4.02,0,1.05);for(let i=0;i<3;i++){const a=.5+i*2.094;link(v3(0,1.22,0),v3(.36*cos(a),.01,.36*sin(a)),.016,black,g)}put(new T.CylinderGeometry(.05,.05,.09,24),black,0,1.27,0,g);put(rbox(.13,.16,.30,.02),black,0,1.43,0,g);const lens=put(new T.CylinderGeometry(.052,.060,.18,28),black,.0,1.43,.23,g);lens.rotation.x=PI/2;put(rbox(.10,.08,.16,.012),black,.0,1.56,-.05,g);g.rotation.y=.9}
 for(const x of [-3.15,-1.05,1.05,3.15]){put(ball3(.105,28),lit(0xffd49a,1.0,{userData:{glow:3.2}}),x,2.46,1.65,s).userData.lamp=true;put(new T.CylinderGeometry(.006,.006,.74,8),black,x,2.93,1.65,s);put(new T.CylinderGeometry(.032,.032,.05,20),metal(0xb08a4a,{roughness:.3}),x,2.58,1.65,s)}
},{fov:ROOM.fov,back:0x3a4348,sky:1.1,sunny:1.6,light:{bright:1.30,shade:[.64,.61,.55],windows:[inWall(-1.75,1.86,5.4,1.75,0).map((q,i)=>i>8?[.22,.36,.62][i-9]:q),
 // The globes shine to every side: once down, once towards the wall, once up to the ceiling.
 ...[-3.15,-1.05,1.05,3.15].flatMap(x=>[[x-.09,2.35,1.56,.18,0,0,0,0,.18,64,49,31],[x-.09,2.55,1.54,.18,0,0,0,-.18,0,46,35,22],[x+.09,2.57,1.56,-.18,0,0,0,0,.18,30,23.4,15.4]]),
 ...[2.2,3.05,3.9].map(x=>[x-.045,2.90,.90,.09,0,0,0,-.072,.054,190,160,120]),[3.70,1.03,.19,.16,0,0,0,0,.16,16,11.6,7],[-3.2,3.22,3.6,6.4,0,0,0,0,1.4,5.2,4.4,3.3]]}});
/* The dining room: as in many houses the lower part of the wall has a coat of green paint. A cabinet for the bowls with a
   light in it, a sideboard with the rice cooker, a clock, a calendar of which one sheet is torn off every day, a window. */
const homePlate=()=>plateOfRoom(async s=>{
 shell(s,0xf1ebdd,0xb9aa92,0xf2ede1,{skirt:0x5f422e,tiles:['#d3cab8','#d8cfbd','#cec4b1']});
 const wood=clay(0x7b5236,{roughness:.55}),deep=clay(0x5a3b27,{roughness:.6}),white=clay(0xf4f0e6,{roughness:.4}),steel=metal(0xb9bfc3,{roughness:.28}),brass=metal(0xb08a4a,{roughness:.3});
 put(new T.PlaneGeometry(20,1.13),clay(0x86a08b,{roughness:.6}),0,.62,.004,s);put(rbox(20,.05,.03,.008),wood,0,1.20,.014,s);
 // The window with its curtain.
 {const view=new T.MeshBasicMaterial({map:town(620,620,.80),toneMapped:false});view.userData.glow=.9;put(new T.PlaneGeometry(1.44,1.46),view,-3.30,2.0,.03,s).userData.lamp=true;for(const q of [-1,0,1])put(rbox(.055,1.56,.07,.008),wood,-3.30+q*.73,2.0,.06,s);for(const q of [-1,.25,1])put(rbox(1.52,.055,.07,.008),wood,-3.30,2.0+q*.75,.06,s);put(rbox(1.72,.045,.20,.01),wood,-3.30,1.22,.11,s);
  put(new T.CylinderGeometry(.016,.016,2.5,16),brass,-3.30,2.90,.20,s).rotation.z=PI/2;for(const [x,w] of [[-4.28,.66],[-2.36,.60]]){const f=new T.PlaneGeometry(w,2.52,80,10),p=f.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.05*sin(p.getX(i)*52)+.012*sin(p.getX(i)*19+p.getY(i)*2));f.computeVertexNormals();put(f,clay(0xd98f5e,{roughness:.95,side:T.DoubleSide}),x,1.63,.20,s)}}
 // The sideboard: rice cooker, flask, a bowl of oranges, a stack of trays.
 put(rbox(2.5,.80,.46,.014),wood,-.20,.42,.28,s);put(rbox(2.58,.035,.50,.010),deep,-.20,.835,.28,s);for(let i=0;i<4;i++){put(rbox(.58,.62,.012,.006),clay(0x8a6042,{roughness:.55}),-1.10+i*.605,.44,.512,s);put(ball3(.016,14),brass,-1.10+i*.605+(i%2?-.22:.22),.50,.53,s)}
 {const g=group(s);g.position.set(-1.02,.85,.28);put(new T.CylinderGeometry(.145,.135,.18,48),white,0,.10,0,g);const lid=put(new T.SphereGeometry(.146,44,16,0,2*PI,0,PI/2),clay(0xd8483a,{roughness:.35}),0,.19,0,g);lid.scale.y=.42;put(rbox(.09,.025,.03,.01),deep,0,.265,0,g);put(rbox(.09,.05,.012,.005),clay(0x2a3034),0,.07,.138,g)}
 {const g=group(s);g.position.set(-.50,.85,.25);put(new T.CylinderGeometry(.062,.066,.24,36),clay(0x2f6f8f,{roughness:.35}),0,.12,0,g);put(new T.CylinderGeometry(.050,.058,.07,36),steel,0,.275,0,g)}
 {const g=group(s);g.position.set(.12,.85,.30);put(new T.LatheGeometry([[0,.01],[.07,.01],[.10,.05],[.17,.10],[.16,.10],[.09,.06],[0,.03]].map(p=>new T.Vector2(...p)),44),clay(0xe9efee,{roughness:.25,side:T.DoubleSide}),0,0,0,g);for(let i=0;i<7;i++)put(ball3(.047,20),clay([0xe88b2a,0xd9772a,0x9dbb46][i%3],{roughness:.6}),i===6?0:.082*cos(i*1.05),i===6?.155:.095,i===6?0:.082*sin(i*1.05),g)}
 {const p=potPlant(1.15);p.position.set(.74,.85,.27);s.add(p)}
 // On the wall: a clock, two pictures, the calendar.
 put(new T.CylinderGeometry(.19,.19,.04,56),deep,-.98,2.28,.03,s).rotation.x=PI/2;put(new T.CircleGeometry(.165,56),white,-.98,2.28,.052,s);for(const [a,l,w] of [[2.35,.085,.012],[.15,.13,.008]]){const h=put(rbox(w,l,.004,.001),deep,-.98+l/2*sin(a),2.28+l/2*cos(a),.057,s);h.rotation.z=-a}
 const scene2=(sky,hill,sun)=>clay(0xffffff,{roughness:.6,map:sheet(360,260,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,sky);g.addColorStop(1,'#f5e3bd');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=sun;x.beginPath();x.arc(w*.68,h*.38,24,0,7);x.fill();x.fillStyle=hill;x.beginPath();x.moveTo(0,h);x.lineTo(0,h*.7);x.quadraticCurveTo(w*.3,h*.35,w*.55,h*.68);x.quadraticCurveTo(w*.8,h*.48,w,h*.72);x.lineTo(w,h);x.fill()})});
 for(const [x,y,w,h,m] of [[-.22,2.22,.66,.48,scene2('#5f9fb0','#2f6a5a','#f6d58a')],[.55,2.26,.40,.56,scene2('#d9986a','#5b4a6a','#fff1cf')]]){put(rbox(w+.07,h+.07,.03,.006),deep,x,y,.02,s);put(rbox(w+.02,h+.02,.034,.004),white,x,y,.021,s);put(new T.PlaneGeometry(w-.06,h-.06),m,x,y,.0395,s)}
 put(rbox(.25,.42,.03,.006),clay(0xc23a2e,{roughness:.6}),1.18,2.06,.02,s);put(rbox(.19,.24,.05,.004),white,1.18,1.99,.035,s);put(new T.PlaneGeometry(.17,.21),clay(0xffffff,{map:sheet(170,210,(x,w,h)=>{x.fillStyle='#fdfbf4';x.fillRect(0,0,w,h);x.fillStyle='#1f6a4a';x.font='700 120px "DejaVu Serif",serif';x.textAlign='center';x.textBaseline='middle';x.fillText('15',w/2,h*.55)}),roughness:.8}),1.18,1.99,.0615,s);
 // The cabinet for the bowls: an open upper part. Its lamps sit behind the front edge of the shelves, where nobody sees them.
 {const g=group(s);g.position.set(2.62,0,.27);const W=1.75,H=2.22;for(const q of [-1,1])put(rbox(.045,H,.44,.008),wood,q*W/2,H/2,0,g);put(rbox(W,H,.02,.004),clay(0xd8b98c,{roughness:.8}),0,H/2,-.205,g);for(const y of [.03,.86,1.30,1.72,H])put(rbox(W+(y===H?.14:0),y===H?.06:.03,y===H?.52:.42,.008),wood,0,y,0,g);for(const q of [-1,1]){put(rbox(W/2-.03,.80,.022,.008),clay(0x8a6042,{roughness:.55}),q*W/4,.445,.208,g);put(ball3(.017,14),brass,q*.06,.50,.23,g)}
  const pile=(x,y,r,h,n,c)=>{for(let i=0;i<n;i++)put(new T.CylinderGeometry(r,r*.55,h,34),clay(c[i%c.length],{roughness:.3}),x,y+.015+h/2+i*h*.62,.02,g)};for(const [x,r,h,n,c] of [[-.66,.075,.055,5,[0xf4f2ec,0x7fa7c4]],[-.40,.085,.055,4,[0xe9efee]],[-.06,.12,.018,9,[0xf6f3ea,0xdfe8ea]],[.28,.06,.05,6,[0xf4f2ec,0xc98a5a]],[.60,.11,.018,7,[0x9dbcc9,0xf4f2ec]]])pile(x,.86,r,h,n,c);
  for(const [x,r,h,n,c] of [[-.60,.13,.018,8,[0xf6f3ea]],[-.18,.045,.10,1,[0xbfd4dc]],[-.06,.045,.10,1,[0xbfd4dc]],[.06,.045,.10,1,[0xbfd4dc]],[.52,.10,.08,3,[0xd98f5e,0xf4f2ec]]])pile(x,1.30,r,h,n,c);for(const [x,r,h,c] of [[-.55,.08,.26,0x2f6f8f],[-.12,.10,.18,0xc9574a],[.30,.07,.24,0xe4d6b8],[.64,.09,.20,0x6f8f6a]])put(new T.CylinderGeometry(r*.7,r,h,34),clay(c,{roughness:.3}),x,1.735+h/2,.02,g);}
 {const p=potPlant(3.0);p.position.set(4.12,0,.62);s.add(p);const q=potPlant(2.3);q.position.set(-1.88,0,.62);s.add(q)}
 // Two lamps of woven cane over the table. Their light falls through the cane as well.
 for(const x of [-2.1,2.1]){put(new T.SphereGeometry(.30,44,20,0,2*PI,0,PI*.52),lit(0xe9b06a,.42,{side:T.DoubleSide,userData:{glow:1.1}}),x,2.36,1.9,s).userData.lamp=true;put(ball3(.055,16),lit(0xffe2b0,1.4,{userData:{glow:3}}),x,2.40,1.9,s).userData.lamp=true;put(new T.CylinderGeometry(.006,.006,.66,8),deep,x,2.98,1.9,s)}
},{fov:ROOM.fov,back:0xe8dcc6,sky:1.3,sunny:1.8,light:{bright:1.34,shade:[.76,.73,.66],windows:[inWall(-3.30,2.0,1.4,1.42,0).map((q,i)=>i>8?[.16,.26,.44][i-9]:q),
 ...[-2.1,2.1].flatMap(x=>[[x-.14,2.33,1.76,.28,0,0,0,0,.28,38,32.5,24.5],[x-.15,2.55,1.60,.30,0,0,0,-.18,0,7,5.6,3.8]]),
 ...[1.265,1.685,2.14].map(y=>[1.86,y,.30,1.52,0,0,0,0,.05,30,22.5,13.5]),[-3.4,3.22,4.2,6.8,0,0,0,0,1.0,3.2,2.85,2.35]]}});
