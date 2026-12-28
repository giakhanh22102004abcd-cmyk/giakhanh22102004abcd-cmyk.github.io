/* The names of things on the project films. The films carry no words: a name is a part of the page, tied by a line
   to its thing, so it stays sharp, exists in both languages and stays on its thing when the scene is turned (live.js).
   films.js loads this file with the page of a project. */
'use strict';
window.filmNames=(()=>{
/* One row for every name: the thing (see self.anchors in the script of the film, empty for none), from and to in
   seconds, where the name stands on the picture (0 to 1 from the left and from the top), the name, and its kind:
   find is a result, wide a name that a small screen leaves out. A last text is a smaller line under the name. */
const names={
 leaf:[
  ['camera',.7,4.3,.88,.60,tr('Camera trong vườn','Orchard camera')],
  ['leaf',5.2,7.2,.40,.20,tr('Lá nghi bệnh','Suspicious leaf')],
  ['wound2',12.4,15,.84,.24,tr('Thán thư','Anthracnose'),'find',tr('bệnh do nấm','a fungal disease')],
  ['fence',23.6,26.4,.84,.70,tr('Khoanh vùng cây bệnh','The sick tree is fenced off')]],
 hive:[
  ['box',1.4,4.8,.86,.22,tr('Máy ghi tiếng ong','Hive audio recorder')],
  ['grid',8,9.9,.84,.20,tr('522 con số','522 numbers'),'find',tr('từ một phút tiếng ong','from one minute of sound')],
  ['odd',12.6,14.9,.72,.14,tr('Khác lúc tổ còn khỏe','Unlike when it was healthy'),'find'],
  ['lens',25.4,26.35,.88,.66,tr('Ong chúa','The queen')]],
 health:[
  ['fork0',5.9,7.9,.74,.10,tr('Một bảng là một cây quyết định','One board is one decision tree'),'',tr('mỗi nút hỏi một điều trong hồ sơ','every node asks one thing about the record')],
  ['',9.1,10.5,.50,.10,tr('300 cây quyết định','300 decision trees'),'find'],
  ['needle',13.7,14.9,.74,.11,tr('6,3%','6.3%'),'find',tr('vượt mức cần lưu ý 3,5%','above the 3.5% attention level')],
  ['r1',16.3,18.4,.80,.14,tr('Tăng huyết áp +1,6','High blood pressure +1.6')],
  ['r2',16.65,18.4,.80,.26,tr('Hút thuốc +1,5','Smoking +1.5')],
  ['r3',17.05,18.4,.80,.38,tr('Tuổi +0,9','Age +0.9')],
  ['r4',17.4,18.4,.80,.58,tr('Mỡ máu cao +0,7','High cholesterol +0.7')],
  ['low',19.2,21.2,.62,.08,tr('Không đái tháo đường −0,3','No diabetes −0.3')]],
 m1:[
  ['thing',8.5,10.6,.82,.20,tr('Dị vật chặn đường thở','An object blocks the airway'),'find'],
  ['lung',12,14.8,.84,.70,tr('Phổi không nhận được khí','No air reaches the lungs'),'find'],
  ['goal',17.4,20,.84,.36,tr('Không khí xuống phổi trở lại','Air reaches the lungs again')],
  ['phone',21.1,22.6,.84,.24,tr('Gọi 115 ngay','Call 115 at once'),'find']],
 attend:[
  ['chat',1.8,4.7,.18,.22,tr('Tin báo làm thêm giờ','A message about overtime')],
  ['words',5.9,7.4,.42,.90,tr('AI đọc: ai, ngày nào, bao lâu','The AI reads who, when and how long')],
  ['card',11.8,14.1,.86,.62,tr('Quân nào?','Which Quân?'),'find',tr('Minh Quân hay Đức Quân','Minh Quân or Đức Quân')],
  ['reader',17.4,20.4,.60,.08,tr('Nhân sự tự xếp','HR files it by hand')],
  ['book',24.4,26.9,.42,.91,tr('Excel 5 trang tính','Excel file with 5 sheets')]],
 intern:[
  ['intern',1.2,4.6,.84,.16,tr('Thực tập sinh','Intern')],
  ['morning',7,9.4,.38,.91,tr('Vàng: buổi sáng','Yellow: morning')],
  ['afternoon',7.6,9.4,.60,.91,tr('Xanh: buổi chiều','Blue: afternoon')],
  ['holiday',11.6,13.6,.58,.92,tr('Ngày nghỉ, không đếm','Holiday, not counted')],
  ['end',13.9,16.2,.88,.70,tr('Buổi thứ 88','Half day 88'),'find',tr('đúng ngày kết thúc','the right end date')],
  ['line',18.2,19.6,.44,.84,tr('Cần 4 người mỗi tuần','4 people needed a week')],
  ['missing',19.8,21.2,.60,.90,tr('Thiếu người','Too few people'),'find']],
 pdf:[
  ['page',5.9,7.8,.87,.38,tr('Sổ tay 3 trang','A handbook of 3 pages')],
  ['slip',8.4,10.7,.40,.86,tr('Mỗi từ một thẻ','A card for every word')],
  ['card',14.4,16.2,.84,.78,tr('Các đoạn có từ “ứng”','Passages with “ứng”')],
  ['shared',15.7,16.6,.40,.22,tr('Đoạn 26','Passage 26'),'find'],
  ['best',19.2,21.6,.84,.20,tr('Khớp nhất','Best match'),'find'],
  ['found',22.6,24.4,.20,.92,tr('Trang gốc trong PDF','The page in the PDF'),'wide']],
 video:[
  ['product',1.8,4.6,.16,.62,tr('Sản phẩm thật','The real product')],
  ['tray0',8.6,9.9,.42,.74,tr('Sản phẩm','Product')],
  ['tray1',8.6,9.9,.66,.74,tr('Phong cách','Style')],
  ['tray2',8.6,9.9,.88,.74,tr('Logo','Logo')],
  ['monitor',11.4,16.4,.46,.90,tr('Khung hình máy quay thấy','What the camera sees')],
  ['list',20,22.4,.70,.27,tr('Bảng kiểm','Check list')],
  ['reel',24.8,28,.58,.91,tr('Phim ghép từ sáu cảnh','Six scenes joined into one film')]],
 retail:[
  ['stack',8,9.4,.74,.10,tr('Mỗi chồng: doanh thu một tháng','Each stack: one month of revenue')],
  ['season',9.7,11.2,.72,.14,tr('Tháng 4 đến tháng 6','April to June'),'find',tr('mùa bán chạy','the busy season')],
  ['next',13,15.6,.54,.92,tr('Dự báo năm 2023','Forecast for 2023'),'find'],
  ['before',17.8,20.8,.40,.14,tr('Lấy số năm trước','Last year’s numbers')],
  ['after',18.4,20.8,.52,.88,tr('Mô hình của nhóm','Our model'),'find',tr('sai số giảm 23,2%','the error is 23.2% lower')],
  ['plan',21.6,22.9,.87,.12,tr('Kế hoạch theo tháng','Plan by month')]],
 yolo:[
  ['phone',.8,3.2,.74,.12,tr('Người chụp ảnh','The photographer')],
  ['body',6,8.4,.60,.92,tr('Khung toàn thân','Whole-body frame')],
  ['head',10.2,12.6,.60,.12,tr('Khung vùng đầu','Head frame')],
  ['near',16,19.9,.50,.86,tr('Gần: khung lớn','Near: large frame')],
  ['far',17,19.9,.70,.12,tr('Xa: khung nhỏ','Far: small frame')],
  ['ground',22.6,25,.84,.30,tr('Khoảng cách trên mặt đất','Distance on the ground')]]
};
/* Where the thing of every name is, five times a second from .4 s before the name appears: x and y in thousandths
   of the picture. Made by scripts/films/names.mjs. */
const tracks={
 leaf:[[664,349,667,349,670,349,675,350,680,351,685,352,690,353,696,353,699,354,699,353,696,353,694,355,694,357,695,357,697,357,696,358,694,359,691,360,689,361,688,362,687,362,686,362,687,363],[464,388,460,397,454,411,447,432,439,459,432,490,425,521,421,548,419,564,419,565,420,565,420,565,419,566,419,567,418,568],[635,520,636,518,637,516,637,514,636,512,634,510,631,507,627,506,624,504,621,503,619,502,618,502,618,502,620,503,623,504,627,506,631,508,638,513],[720,553,717,553,711,555,704,558,700,560,698,562,691,572,678,592,661,623,642,665,626,713,615,760,610,797,608,812,607,816,604,823,608,823,623,814,628,798]],
 hive:[[554,547,555,544,556,540,557,535,559,529,561,522,563,513,565,504,568,493,571,482,575,470,579,457,582,446,586,435,589,426,591,420,592,416,592,417,591,423,589,432,588,441,586,449],[699,485,699,483,700,481,701,480,702,478,703,477,704,477,705,476,706,476,707,477,708,478,709,479,710,481,711,483,711,485],[663,418,664,421,666,425,668,428,669,432,671,435,672,439,673,442,674,445,675,448,676,451,677,454,678,456,678,458,680,460,673,475,586,563],[715,375,717,374,718,374,719,373,720,372,721,372,708,379,682,393,655,408,636,419]],
 health:[[577,333,573,326,570,320,569,318,568,316,567,312,564,307,562,300,558,294,556,288,554,284,553,282,544,322,526,398,512,459],0,[520,576,542,591,550,603,550,605,549,606,548,607,548,607,547,607,545,613,438,619,444,842],[399,-227,399,-115,402,298,403,312,405,323,407,335,409,346,411,356,413,364,414,371,415,373,412,374,391,376,358,380,319,384],[462,-215,464,-120,466,298,467,340,469,350,471,361,472,369,473,376,474,380,473,380,456,382,425,385,385,390,346,394],[534,-138,534,-4,534,383,534,399,534,407,535,413,535,416,534,417,517,417,484,420,443,424,403,428],[602,-80,600,21,597,416,596,423,595,426,594,427,582,427,552,430,511,433,469,437],[543,418,506,424,480,429,471,431,473,431,474,430,474,428,474,426,474,423,473,421,470,420,468,420,466,420,4490,-965,4570,-957]],
 m1:[[509,398,509,404,509,404,508,405,507,406,504,408,502,410,500,411,497,413,495,414,493,412,491,403,489,388,488,371,487,357],[532,609,530,598,528,597,528,597,528,597,528,596,529,596,530,596,531,595,533,595,534,594,536,594,537,593,539,593,540,592,541,592,541,592,542,592,542,592],[730,194,729,194,729,195,729,195,728,196,728,196,727,197,727,197,727,198,726,198,726,198,726,199,726,199,726,199,726,199,726,199,726,198,729,195],[525,489,525,489,526,489,526,489,527,489,527,489,528,489,528,489,529,489,529,489,529,489,442,376,440,376]],
 attend:[[490,458,490,458,490,457,490,457,490,457,490,456,490,456,490,455,490,454,490,453,490,453,490,452,490,451,490,450,490,449,490,449,490,448,490,447,490,447,490,446],[490,607,485,611,480,615,475,619,470,623,466,625,463,627,462,628,447,643,412,678,370,717,333,750,306,771],[685,174,691,184,696,194,700,201,701,204,702,203,702,200,703,195,704,190,705,185,706,179,707,174,708,170,709,167,709,166,710,170],[941,369,865,364,825,361,810,358,804,357,804,357,805,357,805,358,806,358,807,358,809,359,810,360,811,360,813,361,814,362,816,362,817,363,818,364,819,364,820,365],[456,365,442,320,442,318,443,316,443,314,444,312,445,309,446,307,447,305,448,302,448,300,449,298,450,297,450,296,450,295,450,295,451,295,451,295]],
 intern:[[758,380,762,382,764,385,764,387,761,390,755,392,744,395,730,397,713,399,693,401,672,403,653,405,637,407,634,409,637,410,641,411,645,412,650,413,655,415,660,416,665,418,670,419],[193,379,194,381,194,381,194,381,194,381,193,381,193,381,192,381,191,381,190,381,190,381,189,381,189,381,189,381,189,381,189,381,189,381],[359,381,359,381,358,381,357,381,356,381,355,381,353,381,352,381,351,381,350,381,348,381,348,381,347,381,346,381],[588,691,588,693,589,695,589,697,589,699,589,702,589,703,589,705,589,705,589,705,589,703,588,700,587,696,586,691,584,686],[817,486,816,483,814,478,831,473,833,469,830,465,828,462,827,460,827,459,829,439,833,384,838,300,844,192,850,70,855,-54,858,-159],[92,712,91,707,90,702,90,697,89,691,89,686,88,680,89,674,89,669,89,664,90,659,90,655],[725,612,723,617,721,621,718,625,717,628,715,631,714,633,713,634,713,634,712,635,711,636,710,637]],
 pdf:[[527,-470,601,-171,549,97,516,275,506,310,503,302,500,294,498,288,496,284,495,281,495,281,496,280,498,279,500,277],[169,850,167,844,164,837,162,830,161,822,160,813,159,805,159,797,159,790,160,784,160,779,161,776,161,775,161,774,161,771,162,766],[601,844,602,798,604,717,604,693,605,694,605,694,605,694,606,694,606,694,606,697,609,719,614,759,620,862,627,1022],[487,273,486,273,486,273,486,282,485,306,485,343,484,388,484,437,484,485,484,525],[744,424,745,423,747,422,750,422,752,421,755,421,757,420,759,420,761,420,763,419,765,419,766,419,767,418,767,418,767,418,767,417,767,415],[658,588,661,590,663,592,667,595,671,598,675,601,680,605,685,609,689,612,693,616,696,619,699,621,557,636,557,637]],
 video:[[297,-50,300,-51,303,-52,306,-54,309,-56,311,-59,314,-62,316,-65,318,-69,321,-73,323,-76,325,-80,328,-84,330,-87,333,-91,335,-94,338,-97,341,-100,344,-102],[246,413,248,412,249,411,250,410,251,410,252,410,252,410,236,412,119,430,-66,465,-274,514,-472,568],[576,414,578,420,579,425,580,429,580,433,581,435,581,437,563,439,436,454,237,484,14,529,-194,579],[800,415,803,425,805,434,806,442,808,448,809,453,809,456,790,458,657,470,447,497,214,539,-3,586],[99,537,100,536,103,536,106,534,109,533,114,531,119,528,125,526,132,523,139,519,147,516,155,512,164,508,172,504,181,500,190,496,199,492,208,488,216,484,224,480,232,477,239,473,245,470,251,468,255,466,258,464,260,463,261,463,245,455,202,435],[621,505,615,506,609,506,604,506,600,507,598,507,597,507,598,507,601,509,605,511,610,515,614,519,619,524,623,529,626,534,628,540,629,545],[799,791,800,791,801,793,802,796,804,800,806,805,808,811,810,817,812,823,813,828,815,834,816,840,817,844,817,848,818,850,818,851,853,851,939,857,1043,874,1134,898,1173,912]],
 retail:[[725,585,705,599,684,613,667,623,654,631,650,633,649,634,647,635,644,637,640,639,636,641,631,643],[450,652,443,649,435,645,427,640,420,636,414,632,409,629,406,627,404,626,404,624,403,617,401,608,399,597],[451,737,450,732,450,732,452,731,455,730,459,729,465,728,470,726,476,724,482,722,487,721,491,719,493,718,494,718,495,718,496,718,498,719,500,719],[94,308,91,305,89,303,89,303,89,302,88,301,88,300,88,298,88,295,88,293,89,291,91,289,93,287,95,286,97,285,98,284,98,284,99,284,101,283,104,283],[250,423,250,423,249,422,248,421,246,419,245,417,244,415,243,413,242,411,242,410,242,408,242,407,242,406,242,406,242,406,243,405,244,405],[543,503,556,441,557,441,558,441,559,441,560,440,561,440,562,440,563,440,397,527,395,526]],
 yolo:[[894,598,888,597,878,595,866,591,851,587,834,581,816,574,796,566,777,558,760,550,746,543,737,538,734,536,731,536,722,533,705,529,682,523],[431,598,431,598,431,599,431,599,431,599,431,599,431,599,431,599,430,599,430,600,430,600,430,600,430,600,430,601,429,601,429,601,429,602],[392,376,391,375,391,375,391,374,390,374,390,374,390,373,389,373,389,373,389,372,388,372,388,372,388,371,388,371,388,371,388,371,387,371],[410,530,420,529,420,529,420,528,419,528,419,527,418,527,418,526,417,525,416,525,415,524,415,523,414,522,413,521,412,520,412,520,411,519,411,518,410,518,410,517,410,517,410,517,409,516,406,514],[745,378,771,371,778,370,784,369,791,369,798,368,805,367,812,367,818,367,824,367,830,367,835,367,840,367,844,367,847,367,849,367,850,367,851,366,860,358],[387,418,389,415,395,406,404,394,417,379,432,365,450,352,468,341,486,334,502,331,515,329,523,329,526,329,553,344,611,405,656,518,653,637]]
};/* end of tracks */
const {min,max,abs,hypot}=Math,GAP=9;
/* Puts the names on one film. tie(t) shows what belongs to the second t. */
function attach(box,id){
 const rows=names[id];if(!rows)return null;
 const layer=document.createElement('div'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),draw=(name,parent)=>parent.appendChild(document.createElementNS('http://www.w3.org/2000/svg',name));
 layer.className='names';layer.setAttribute('aria-hidden','true');layer.append(svg);box.querySelector('picture').after(layer);
 let film={x:0,y:0,w:1,h:1},clock=0,places=null;
 const list=rows.map(([thing,from,to,u,v,text,kind='',small],i)=>{
  const tag=document.createElement('span');tag.className=kind;tag.textContent=text;if(small)tag.append(Object.assign(document.createElement('small'),{textContent:small}));layer.append(tag);if(thing){tag.dataset.goes='';tag.addEventListener('click',()=>me.press?.(i))}
  const track=tracks[id]?.[i],l={thing,from,to,u,v,tag,track,on:false};if(thing&&track){l.group=draw('g',svg);l.path=draw('path',l.group);l.dot=draw('circle',l.group);l.dot.setAttribute('r',4)}return l});
 /* What a name must not cover: the buttons on the film, and the words beside it where the picture runs under them. */
 function walls(){
  const o=box.getBoundingClientRect(),all=[];
  for(const e of [...box.querySelectorAll('.film-turn,.film-toggle,.film-whole'),...box.closest('dialog')?.querySelectorAll('.dismiss')||[]])if(!e.hidden)all.push(e.getBoundingClientRect());
  for(const e of box.closest('.page')?.querySelectorAll('.page-words>*')||[]){const r=document.createRange();r.selectNodeContents(e);all.push(...r.getClientRects())}
  return all.map(r=>({l:r.left-o.left-GAP,r:r.right-o.left+GAP,t:r.top-o.top-GAP,b:r.bottom-o.top+GAP})).filter(r=>r.r-r.l>2*GAP&&r.r>0&&r.l<o.width&&r.b>0&&r.t<o.height);
 }
 /* The nearest free place for a name: beside, above or below what is in the way. */
 function free(l,taken,w,h){
  const {a,b}=l,hits=(x,y)=>taken.some(r=>x+a>r.l&&x-a<r.r&&y+b>r.t&&y-b<r.b);if(!hits(l.x,l.y))return;
  let best=null;const seek=(x,y,deep)=>{for(const r of taken){if(!(x+a>r.l&&x-a<r.r&&y+b>r.t&&y-b<r.b))continue;for(const [p,q] of [[r.l-a,y],[r.r+a,y],[x,r.t-b],[x,r.b+b]]){
   if(p<8+a||p>w-8-a||q<8+b||q>h-8-b)continue;const far=hypot(p-l.x,q-l.y);if(best&&far>=best[2])continue;if(!hits(p,q))best=[p,q,far];else if(deep)seek(p,q,deep-1)}}};
  seek(l.x,l.y,2);if(best)[l.x,l.y]=best;
 }
 function lay(){
  const w=box.clientWidth,h=box.clientHeight,whole=box.classList.contains('turning'),fw=whole?w:max(w,h*1.6),fh=fw/1.6;film={x:(w-fw)/2,y:(h-fh)/2,w:fw,h:fh};
  const shut=walls();for(const [i,l] of list.entries()){const a=l.tag.offsetWidth/2,b=l.tag.offsetHeight/2;l.a=a;l.b=b;l.x=max(8+a,min(w-8-a,film.x+l.u*fw));l.y=max(8+b,min(h-8-b,film.y+l.v*fh));
   if(a)free(l,[...shut,...list.slice(0,i).filter(q=>q.a&&q.from<l.to&&l.from<q.to).map(q=>({l:q.x-q.a-6,r:q.x+q.a+6,t:q.y-q.b-6,b:q.y+q.b+6}))],w,h);
   l.tag.style.left=l.x.toFixed(1)+'px';l.tag.style.top=l.y.toFixed(1)+'px'}
  tie(clock);
 }
 function point(l,x,y){const dx=x-l.x,dy=y-l.y,cut=min(l.a/max(.01,abs(dx)),l.b/max(.01,abs(dy)));l.path.setAttribute('d',cut<1?`M${(l.x+dx*cut).toFixed(1)} ${(l.y+dy*cut).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`:'');l.dot.setAttribute('cx',x.toFixed(1));l.dot.setAttribute('cy',y.toFixed(1));l.dot.style.opacity=cut<1?1:0}
 function tie(t){
  clock=t;
  for(const [i,l] of list.entries()){
   // In a turned scene a thing can be outside the picture. Then its name goes as well.
   const p=places?.[i],out=p===false||!!places&&!!l.group&&!(p&&p[0]>.01&&p[0]<.99&&p[1]>.01&&p[1]<.99),on=t>=l.from&&t<=l.to&&!out&&l.a>0;if(on!==l.on){l.on=on;l.tag.classList.toggle('on',on);l.group?.classList.toggle('on',on)}
   if(!l.group||t<l.from-.4||t>l.to+.4)continue;
   if(places){if(!out)point(l,p[0]*box.clientWidth,p[1]*box.clientHeight);continue}
   const at=max(0,min(l.track.length/2-1.001,(t-l.from+.4)*5)),n=at|0,k=at-n,read=q=>(l.track[2*n+q]+(l.track[2*n+2+q]-l.track[2*n+q])*k)/1000;point(l,film.x+read(0)*film.w,film.y+read(1)*film.h);
  }
 }
 const size=new ResizeObserver(lay);size.observe(box);for(const e of box.querySelectorAll('.film-turn'))size.observe(e);document.fonts?.ready.then(lay);
 // press: what happens when a name in a turned scene is pressed, set by films.js.
 const me={press:null,layer,things:rows.map(r=>r[0]),spans:rows.map(r=>[r[1],r[2]]),tie,turned(p){const other=!p!==!places;places=p;if(other)lay();else tie(clock)},close(){size.disconnect();layer.remove()}};
 return me;
}
return {names,tracks,attach};
})();
