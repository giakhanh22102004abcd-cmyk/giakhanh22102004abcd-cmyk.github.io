// Where the scene stands in the picture of the first screen, step by step, and how long every step lasts.
// opening.mjs reads this to draw the films, live-engine.js to draw the same scene while a visitor turns it.
// wide: 2 to 1, for screens where the words stand on the left. square: for phones, where they stand below.
{
const views={
 leaf:{wide:{cx:[.63,.72,.665,.66,.655],cy:[.45,.45,.475,.46,.41],zoom:[1.12,1.25,1.06,1.20,1.16],leaf:.375},square:{tall:1,cx:[.47,.57,.5,.52,.53],cy:[.47,.47,.46,.46,.45],zoom:[1.06,1.10,1.10,1.18,1.20],leaf:.36}},
 hive:{wide:{cx:[.55,.52,.53,.50,.53],cy:[.45,.46,.41,.46,.42],zoom:[1.08,1.05,1.14,1.12,1.18]},square:{tall:1,cx:[.5,.5,.5,.50,.5],cy:[.46,.5,.45,.46,.45],zoom:[1.08,1.36,1.70,1.20,1.22]}},
 health:{wide:{cx:[.55,.55,.53,.53,.53],cy:[.44,.43,.37,.41,.43],zoom:[1.10,1.18,1.12,1.18,1.08]},square:{tall:1,cx:[.58,.5,.5,.5,.42],cy:[.46,.47,.44,.46,.45],zoom:[1.52,1.42,1.22,1.24,1.36]}},
 airway:{wide:{cx:[.55,.52,.50,.50,.54],cy:[.43,.50,.50,.50,.42],zoom:[1.06,1.24,1.20,1.20,1.08]},square:{tall:1,cx:[.57,.5,.5,.5,.44],cy:[.45,.50,.50,.50,.45],zoom:[1.24,1.26,1.24,1.24,1.22]}}
};
const pace={leaf:[4.2,4,5,4.6,6.8],hive:[4.2,4.2,4.4,4.2,7.4],health:[4.2,4.6,3.8,5.4,4.8],airway:[4.4,4.4,4,4.6,4.6]};
const sizes={wide:[1920,960],square:[900,900]};
// Film time for a moment of the page. The speed changes softly from one step to the next (monotone cubic).
function warp(film,page){
 const x=[0],y=[0];page.forEach((d,i)=>{x.push(x[i]+d);y.push(y[i]+film[i])});
 const n=page.length,d=page.map((w,i)=>film[i]/w),m=[...Array(n+1)].map((_,i)=>{const a=d[(i-1+n)%n],b=d[i%n],wa=page[(i-1+n)%n],wb=page[i%n];return 3*(wa+wb)/((2*wb+wa)/a+(wb+2*wa)/b)});
 return t=>{t=Math.max(0,Math.min(x[n],t));let i=n-1;while(i&&t<x[i])i--;const h=page[i],u=(t-x[i])/h,a=u*u*(3-2*u);return y[i]+h*m[i]*u*(1-u)**2-h*m[i+1]*u*u*(1-u)+film[i]*a};
}
// The quality of the films: large and small copy for computers, copy for phones. Leaves and grass are pressed harder.
const press={leaf:[34,32,31],hive:[33,31,30],other:[28,27,27]};
// Which thing gets a name, and from when to when. An empty name stands on the picture without a line.
const names={
 leaf:[['camera',0.6,3.7],['leaf',4.3,6],['wound2',10.5,12.8],['phone',14.9,17.5],['fence',20.9,24]],
 hive:[['box',1.2,3.9],['grid',6.6,8.2],['odd',10.9,12.5],['phone',14.6,16.8],['lens',21.9,23.4]],
 health:[['fork0',4.9,6.3],['',7.4,8.7],['needle',11.3,12.5],['r1',13.75,15.75],['r2',14.1,15.75],['r3',14.45,15.75],['r4',14.8,15.75],['low',16.2,17.6],['card',20.5,22.3]],
 airway:[['thing',7,9],['lung',10.2,12.4],['goal',15.2,16.9],['phone',18.0,19.4]]
};
globalThis.openingPlan={views,pace,sizes,warp,press,names};
}
