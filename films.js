/* One short 3D film for every project: who starts, what the AI does, who gets the answer and what
   they do next. The steps stand beside the picture and light up as the film reaches them.
   On the wall of the main page and on the page of a project the film plays by itself. In the list it stays a
   picture until a mouse rests on it, and only one film plays at a time, so the page stays calm and light.
   The films carry no words of their own. */
window.projectFilms=(()=>{
'use strict';
// seconds: how long each step lasts. say: what a person in the film is told, from second to second.
// real: the same thing outside this page, with its source. note: what in the film is an illustration.
const films={
 leaf:{seconds:[5,4.8,5.6,5.4,6.2],
  steps:tr(['Camera trong vườn quét cây sầu riêng','Chụp chiếc lá nghi bệnh','AI phóng to lá và khoanh vết bệnh','Điện thoại báo tên bệnh và việc nên làm','Người trồng tới đúng cây, kiểm tra và khoanh vùng'],
   ['A camera in the orchard scans the tree','It photographs a suspicious leaf','The AI zooms in and marks the diseased areas','The phone names the disease and what to do','The grower goes to that tree, checks it and fences it off']),
  say:[[17.2,20.7,tr('Bệnh thán thư, độ chắc 99,1%','Anthracnose, 99.1% sure')]],
  real:[tr('Nông dân nhiều nước đã chụp cây bệnh bằng điện thoại để biết tên bệnh, ví dụ với ứng dụng Plantix.','Farmers in many countries already photograph sick crops with a phone to learn the disease, for example with the Plantix app.'),'https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/blog/detecting-and-managing-crop-pests-and-diseases-with-ai-insights-from-plantix/','GSMA'],
  note:tr('Camera đặt trong vườn là ý tưởng minh họa. Vòng khoanh thể hiện vùng ảnh mà AI dựa vào. Màn hình điện thoại là ứng dụng thật, chạy với ảnh mẫu của dự án.','The orchard camera illustrates an idea. The circles stand for the parts of the photo that the AI relies on. The phone shows the real app with the project’s sample photo.')},
 hive:{seconds:[5.2,4.8,5.2,4.8,7],
  steps:tr(['Micro ở tổ ghi lại tiếng ong','Mỗi phút âm thanh thành 522 con số','AI so 24 giờ gần nhất với lúc tổ này còn ổn','Sổ theo dõi trên điện thoại báo động cho người nuôi','Người nuôi mở đúng tổ đó để tìm ong chúa'],
   ['A microphone at the hive records the bees','Each minute of sound becomes 522 numbers','The AI compares the last 24 hours with when this hive was fine','The log on the phone alerts the beekeeper','The beekeeper opens that hive and looks for the queen']),
  say:[[16.6,19.7,tr('Nghi có vấn đề về ong chúa','Something may be wrong with the queen')]],
  real:[tr('Một nghiên cứu năm 2023 ghi nhận tiếng đàn ong đổi rõ chỉ một giờ sau khi ong chúa bị lấy ra.','A 2023 study found that the sound of a colony changes clearly within an hour of the queen’s removal.'),'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10669568/','Biology, 2023'],
  note:tr('Màn hình điện thoại là trang của dự án ở bản ngày 25/12/2026, với dữ liệu mẫu của tổ S4. Ngoài thật, micro nằm giữa khung cầu và hộp pin ở ngoài vách, phim đặt micro ra ngoài cho dễ thấy.','The phone shows the project’s page as of 25/12/2026 with the sample data of hive S4. In a real hive the microphone sits between the frames and the battery box hangs outside. The film puts it outside so that you can see it.')},
 health:{seconds:[5.2,5.4,4.4,6,5.6],rest:[4.3],
  steps:tr(['Cán bộ y tế nhập 19 thông tin: tuổi, bệnh đã có, thói quen','300 cây quyết định cùng chấm hồ sơ này','Ra điểm 6,3%, vượt mức cần lưu ý 3,5%','AI nói rõ từng lý do đẩy điểm lên hoặc kéo xuống','Cán bộ y tế đối chiếu rồi mời người này khám trước'],
   ['Medical staff enter 19 facts: age, illnesses, habits','300 decision trees score the record together','The score is 6.3%, above the 3.5% attention level','The AI states each reason that raised or lowered the score','The staff check the reasons and invite this person first']),
  say:[[22.2,25.4,tr('6,3%: nên mời khám chuyên sâu','6.3%: invite for a full check-up')]],
  real:[tr('Ở Anh, điểm QRISK3 giúp tìm người cần được tư vấn sớm về tim mạch. QRISK3 dự báo 10 năm tới, còn dự án này chỉ so với tiền sử tự khai.','In England, the QRISK3 score helps find people who need early advice on heart disease. QRISK3 looks ten years ahead, while this project only compares with self-reported history.'),'https://nice.org.uk/guidance/qs100/chapter/Quality-statement-1-Full-formal-risk-assessment-using-QRISK3','NICE'],
  note:tr('Hồ sơ mẫu số 0142 trong phần mềm của dự án. Điểm số giúp xếp thứ tự mời khám, không phải chẩn đoán.','Sample record 0142 in the project’s software. The score helps decide whom to invite first. It is not a diagnosis.')},
 m1:{file:'airway',seconds:[5.4,5.2,4.6,5.2,5],
  steps:tr(['Người đang ăn bỗng không nói, không ho được','Một vật nhỏ chặn ngang đường thở','Không khí không xuống được hai lá phổi','Mục tiêu: không khí xuống phổi trở lại','Khi gặp thật: gọi 115 ngay'],
   ['Someone who is eating suddenly cannot speak or cough','A small object blocks the airway','No air reaches the lungs','The goal: air reaches the lungs again','In real life: call 115 at once']),
  real:[tr('Người bị hóc nặng không nói, không ho được và thường đưa hai tay ôm cổ.','A person who is choking badly cannot speak or cough and often clutches the throat with both hands.'),'https://medlineplus.gov/ency/article/000049.htm','MedlinePlus'],
  note:tr('Phim chỉ minh họa tình huống hóc dị vật, không phải hướng dẫn sơ cứu.','The film only illustrates choking. It is not first-aid advice.')},
 attend:{seconds:[5,6.2,5.2,5.6,5.4],
  steps:tr(['Nhân viên báo giờ làm thêm trong nhóm Chatwork','AI tách tin thành từng thẻ: người, ngày, số phút','“Quân” có thể là hai người nên được giữ lại, không đoán','Nhân sự đọc lại tin gốc rồi xếp vào đúng người','Xuất bảng công Excel gồm 5 trang tính'],
   ['Staff report overtime in the Chatwork group','The AI turns the message into cards: person, day, minutes','“Quân” could be two people, so it is held, not guessed','HR reads the original message and files it under the right person','The timesheet is exported as an Excel file with 5 sheets']),
  say:[[14.3,17,tr('Chờ nhân sự xác nhận','Waiting for HR to confirm')]],
  real:[tr('Chatwork có cổng chính thức để phần mềm đọc tin trong nhóm, mỗi lượt tối đa 100 tin.','Chatwork has an official interface that lets software read group messages, up to 100 per call.'),'https://developer.chatwork.com/reference/get-rooms-room_id-messages','Chatwork'],
  note:tr('Tin nhắn và số phút lấy từ bài kiểm tra của dự án. Màn hình máy tính là ứng dụng thật với dữ liệu mẫu. Khung chat trên điện thoại, kệ thẻ và các tên còn lại được dựng để minh họa.','The message and the minutes come from the project’s own tests. The laptop shows the real app with sample data. The chat on the phone, the card rack and the other names were made as an illustration.')},
 intern:{seconds:[5.2,5.8,4.6,5.8,5.4],
  steps:tr(['Thực tập sinh đi làm theo buổi sáng, buổi chiều','Công cụ đếm từng buổi cho đến đủ 88 buổi','Ngày nghỉ được bỏ qua nên ngày kết thúc luôn đúng','Nhìn trước 12 tuần để thấy tuần nào thiếu người','Nhân sự nhận thông báo và tuyển người kịp lúc'],
   ['Interns come in for mornings and afternoons','The tool counts every half day up to 88','Holidays are skipped, so the end date is right','Looking 12 weeks ahead shows which weeks are short of people','HR gets a notice and hires in time']),
  say:[[22.4,25.8,tr('Sắp có người kết thúc, cần tuyển thay','An intern is about to leave, hire a replacement')]],
  real:[tr('Ngày nghỉ lễ có thể thay đổi: từ năm 2026 có thêm ngày 24/11. Công cụ đã tính ngày này và cho nhân sự tự sửa danh sách.','Public holidays change: 24 November was added in 2026. The tool already counts it, and HR can edit the list.'),'https://thuvienphapluat.vn/hoi-dap-phap-luat/ngay-24-11-duoc-nghi-may-ngay-138093476.html','Thư Viện Pháp Luật'],
  note:tr('Màn hình là ứng dụng thật với dữ liệu mẫu. Mức cần 4 người mỗi tuần là ví dụ, chỗ thiếu người hiện bằng hình đỏ.','The screens show the real app with sample data. The need for four people a week is an example. A red shape marks a missing person.')},
 pdf:{seconds:[5.2,5.7,5.6,5.4,5.8],
  steps:tr(['Nhân viên lật từng trang sổ tay để tìm một quy định','Phần mềm chia trang thành đoạn, ghi từ nào nằm ở đoạn nào','Gõ “nop hoan ung”, máy trả dấu: cả ba từ chỉ về đoạn 26','Xếp hạng: đoạn khớp nhất đứng đầu','Mở đúng trang gốc để người đọc đối chiếu'],
   ['An employee leafs through a handbook for one rule','The software splits the pages into passages and notes which words stand in each','Typed without accents, read as “nộp hoàn ứng” (claiming expenses): all three words point to passage 26','Ranking: the best matching passage comes first','The original page opens, so the reader can check it']),
  say:[[23.2,26.7,tr('Trang 2, mục 6: nộp trong 10 ngày làm việc','Page 2, section 6: file within 10 working days')]],
  real:[tr('BM25, cách xếp hạng trong dự án, cũng là mặc định của công cụ tìm kiếm Elasticsearch.','BM25, the ranking used in this project, is also the default of the search engine Elasticsearch.'),'https://www.elastic.co/what-is/bm25','Elastic'],
  note:tr('Trang giấy, số đoạn và thứ hạng là kết quả thật trên sổ tay mẫu của dự án. Tủ phích được dựng để minh họa. Gõ lại câu này ở bản chạy thử sẽ ra đúng như phim.','The pages, the passage numbers and the ranking are real results for the project’s sample handbook. The card catalog was made as an illustration. Typing this question into the demo gives the same answer.')},
 video:{seconds:[5,5,7,5.8,5.6],
  steps:tr(['Khách hàng gửi sản phẩm và ảnh chụp','Ảnh được xếp theo vai: sản phẩm, phong cách, logo','AI dựng từng cảnh theo bản phác thảo','Cảnh sai hình sản phẩm bị trả lại để làm lại','Duyệt đủ các cảnh rồi mới ghép thành phim'],
   ['The client sends the product and photos of it','Photos are sorted by role: product, style, logo','The AI builds each scene from a sketch','A scene that distorts the product goes back','Only when every scene passes is the film joined']),
  say:[[18.3,19.9,tr('Không đạt: sản phẩm bị méo','Rejected: the product is distorted')]],
  real:[tr('Veo của Google nhận tối đa ba ảnh tham chiếu để giữ đúng hình dáng của một sản phẩm.','Google’s Veo takes up to three reference images to keep the look of a product.'),'https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/generate-videos-from-references','Google Cloud'],
  note:tr('Sản phẩm, sáu cảnh phim và bảng kiểm lấy từ phim mẫu của dự án. Màn hình máy ảnh, bàn xoay, sáu cảnh thu nhỏ và lần dựng bị méo được làm ra để minh họa.','The product, the six scenes and the check list come from the project’s sample film. The camera screen, the turntable, the small sets and the distorted take were made as an illustration.')},
 retail:{seconds:[5.2,6,4.6,5.2,5.8],
  steps:tr(['Cửa hàng thời trang có 646.945 đơn hàng cũ','Mỗi chồng thùng là một tháng: tháng 4 đến tháng 6 luôn cao','Dự báo doanh thu từng ngày cho năm tới','Sai số giảm 23,0–24,4% so với cách lấy số năm trước','Chủ cửa hàng nhập hàng trước mùa bán chạy'],
   ['A fashion shop has 646,945 past orders','Every stack is one month: April to June are high every year','Revenue is forecast for every day of the next year','The error is 23.0–24.4% lower than with last year’s numbers','The owner restocks before the busy season']),
  real:[tr('Với dữ liệu có mùa vụ, lấy số cùng kỳ năm trước là mốc so sánh chuẩn trong ngành dự báo.','For seasonal data, taking the same season of last year is the standard benchmark in forecasting.'),'https://otexts.com/fpp3/toolbox.html','Forecasting: Principles and Practice'],
  note:tr('Chiều cao mỗi chồng thùng là số liệu thật của dự án: doanh thu từng tháng 2013–2022, dự báo 2023 cộng theo tháng (thùng kính) và sai số của ba kỳ kiểm định. Nhà kho được dựng để minh họa.','The height of every stack is a real figure of the project: monthly revenue 2013–2022, the 2023 forecast added up by month (glass boxes) and the errors of three test periods. The warehouse was made as an illustration.')},
 yolo:{seconds:[5,4.6,4,6.6,6],
  steps:tr(['Chụp một bức ảnh trên đường phố','YOLO11 đóng khung từng người','Đóng thêm khung cho vùng đầu','Người gần chiếm góc nhìn rộng nên khung lớn, người xa thì nhỏ','Nhìn từ trên cao để kiểm tra lại thứ tự gần, xa'],
   ['A photo is taken in the street','YOLO11 puts a frame round every person','A second frame marks the head','A near person fills a wide angle, so the frame is large; a far one is small','A view from above checks the order of the distances']),
  real:[tr('Khoảng cách tính từ một ảnh phẳng chỉ là ước lượng, chính hãng làm ra YOLO11 cũng lưu ý như vậy.','A distance taken from a flat picture is only an estimate, as the makers of YOLO11 also point out.'),'https://ultralytics.com/blog/how-to-calculate-distance-using-computer-vision-models','Ultralytics'],
  note:tr('Đường phố và người trong phim được dựng bằng máy tính. Khung và chùm sáng vẽ đúng theo phép chiếu của máy ảnh trong cảnh.','The street and the people were made on a computer. The frames and the light follow the projection of the camera in the scene.')}
};
/* All ten films in one minute, for whoever has little time. It opens with the ten together, then gives every
   project two scenes: the AI at work and the person it helps. It starts only when the visitor asks. */
const tour={file:'tour',manual:true,lead:3.05,seconds:[5.65,5.55,5.35,5.55,5.45,5.45,5.55,5.45,5.55,5.55],order:['leaf','hive','health','m1','attend','intern','pdf','video','retail','yolo'],
 lines:tr(['AI khoanh vết bệnh trên lá, điện thoại báo cho người trồng.','Micro nghe tổ ong, người nuôi được báo khi nghi có vấn đề về ong chúa.','AI chấm hồ sơ, cán bộ y tế mời người cần khám trước.','Dị vật chặn đường thở. Khi gặp thật, gọi 115 ngay. Đề tài đang nghiên cứu.','AI đọc giờ làm thêm trong tin nhắn. Tên trùng hai người thì giữ lại cho nhân sự chọn.','Công cụ đếm đủ 88 buổi, nhân sự được báo trước khi thiếu người.','Gõ câu hỏi, phần mềm mở đúng trang có đoạn trả lời.','AI dựng từng cảnh, cảnh sai hình sản phẩm bị trả lại để làm lại.','AI dự báo doanh thu từng ngày, chủ cửa hàng nhập hàng trước mùa bán chạy.','YOLO11 khoanh từng người, rồi so kích thước để ước tính ai ở gần.'],
  ['The AI marks the disease on a leaf and the phone tells the grower.','A microphone listens to the hive and the beekeeper is told when the queen may be in trouble.','The AI scores a record and medical staff invite the people to see first.','An object blocks the airway. In real life, call 115 at once. Research in progress.','The AI reads overtime from chat messages. A name that fits two people is held for HR.','The tool counts 88 sessions and HR is told before people run short.','Type a question and the software opens the page that answers it.','The AI makes each scene, and a scene that shows the product wrongly is sent back.','The AI forecasts daily sales and the shop owner stocks up before the busy season.','YOLO11 frames every person, then compares sizes to estimate who is near.'])};
const revision=new URL(document.currentScript.src).search;
const icons={play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13M16 5.5v13"/></svg>',
 turn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.2 16.6 9.8v5L12 17.4l-4.6-2.6v-5z"/><path d="M7.4 9.8 12 12.4l4.6-2.6M12 12.4v5"/><path d="M4.2 15.2C2.6 14.2 2 13 2.3 11.6M19.8 8.8c1.6 1 2.2 2.2 1.9 3.6M20.2 15.4l1.5-3 2 2.4M3.8 8.6l-1.5 3-2-2.4"/></svg>',film:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5l-7 7 7 7M3 12h18"/></svg>',
 more:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.2V4h5.2M14.8 4H20v5.2M20 14.8V20h-5.2M9.2 20H4v-5.2"/></svg>',less:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 4v5.2H4M20 9.2h-5.2V4M14.8 20v-5.2H20M4 14.8h5.2V20"/></svg>'};
const filmOf=id=>id==='tour'?tour:films[id],fileOf=id=>filmOf(id).file||id,start=film=>film.seconds.map((s,i)=>film.seconds.slice(0,i).reduce((a,b)=>a+b,film.lead||0));
// A sharper copy, 1280 pixels wide, goes to large sharp screens on a good line. Everyone else gets 960.
const line=navigator.connection;
const wide=box=>box.clientWidth>=560&&box.clientWidth*devicePixelRatio>1080&&document.documentElement.dataset.fx!=='1'&&(navigator.hardwareConcurrency||4)>=4&&!line?.saveData&&!/[23]g/.test(line?.effectiveType||'');
// The scene of a film can be turned where a worker can draw 3D and the machine is not a weak one. How fast the line
// is does not matter here: the scene loads only when the visitor asks for it.
let flat=false;const canTurn=()=>!flat&&typeof OffscreenCanvas==='function'&&'transferToImageBitmap' in OffscreenCanvas.prototype&&'ImageBitmapRenderingContext' in window&&typeof WebGL2RenderingContext==='function'&&document.documentElement.dataset.fx!=='1'&&(navigator.hardwareConcurrency||4)>=4&&(navigator.deviceMemory||8)>=4;
/* A browser can have the surface and still refuse to draw 3D on it, as Safari did before version 17. What one scene
   learned holds for all of them. Safari is asked beforehand, once the page has settled. */
const refused=reason=>{if(!flat&&/getContext|WebGL/i.test(reason||'')){flat=true;for(const offer of offers)offer()}};
if(window.GestureEvent)setTimeout(()=>{try{if(!new OffscreenCanvas(1,1).getContext('webgl2'))refused('WebGL')}catch{refused('WebGL')}},1500);
const load=(file,thing)=>async()=>window[thing]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=file+revision;s.onload=()=>ok(window[thing]);s.onerror=no;document.head.append(s)}),loadLive=load('live.js','liveScene'),loadNames=load('film-names.js','filmNames');
/* A scene asks for its files one after the other. Far from the server every one of them costs a third of a second, so
   they are fetched side by side: as soon as the film of the scene has been playing for a moment, or at the latest
   when the visitor asks for the scene. */
const ui='scripts/films/ui/',shared=['live.js','film-names.js','vendor/three-films.min.js','world-kit.js','assets/film-scenes.webp','assets/live/surroundings.json','assets/hand.json',...['live-engine','engine','opening-plan','kit','man','people','hands','places'].map(f=>'scripts/films/'+f+'.js')];
const place=n=>'assets/live/'+n+'.avif',own={leaf:['durian-model.js','field-world.js','assets/bark.webp',ui+'durian-1.webp',ui+'durian-2.webp',ui+'durian-3.webp'],hive:['hive-model.js',ui+'hive-2.webp',ui+'hive-try.json'],health:['scripts/films/clinic.js',place('clinic'),ui+'health-08.webp',ui+'health-try.json'],airway:['anatomy-kit.js','chest-model.js',place('home')],
 attend:[place('evening'),ui+'attend-overview.webp'],intern:[place('office'),ui+'intern-dashboard.webp',ui+'intern-notifications.webp',ui+'intern-interns.webp'],pdf:[place('library'),ui+'pdf-demo.webp',ui+'pdf.json','demo/pdf/search.js','demo/pdf/data/tu-thuong-gap.txt','demo/pdf/data/so-tay-nhan-vien.json',...[1,2,3].map(n=>'demo/pdf/tai-lieu/so-tay-nhan-vien-'+n+'.webp')],video:[place('studio'),ui+'video-19.webp',ui+'video-27.webp'],retail:[place('shop'),place('hall'),ui+'retail-overview.webp',ui+'retail-plan.webp',ui+'retail.json'],yolo:['scripts/films/crossing.js','scripts/films/mopeds.js','scripts/films/town.js',place('town')]};
// The people of every scene, a quarter of a megabyte each: they are fetched when the scene is asked for, and ahead of it only on a computer.
const crew={leaf:['grower'],hive:['keeper'],health:['doctor','patient'],airway:['blue','helper'],attend:['runner','cardigan'],intern:['hr','intern','newcomer'],pdf:['office'],video:['client','producer'],retail:['owner','courier'],yolo:['blue','producer','helper','runner','cardigan','courier','intern']},
 faces={blue:'bus-male-02',keeper:'bus-male-02',cardigan:'female-03',client:'female-03',helper:'female-03',newcomer:'female-03',doctor:'med-female-01',hr:'med-female-01',owner:'med-female-01',grower:'male-10',intern:'male-10',runner:'male-10',office:'male-09',producer:'male-09',courier:'wood-male-01',patient:'male-14'},bald=['courier','patient'],glasses=['doctor','hr'],
 peopleOf=name=>(crew[name]||[]).flatMap(who=>[...['.bin','-body.webp','-body-n.webp',...(glasses.includes(who)?['-things.webp']:[])].map(x=>'assets/people/'+who+x),...['head','head-n',...(bald.includes(who)?[]:['hair'])].map(x=>`assets/people/face-${faces[who]}-${x}.webp`)]);
const fetched=new Set();
// The answer to the press comes at once, also on a slow line. live.js goes on with the same words.
const announce=box=>{const p=document.createElement('p');p.className='film-hint building';p.setAttribute('role','status');p.textContent=tr('Đang dựng cảnh 3D…','Building the 3D scene…');box.append(p);return p};
const ahead=(name,now)=>{if(!now&&line?.saveData||!canTurn())return;for(const f of [...shared,'scripts/films/'+name+'.js',...(own[name]||[]),...(now||innerWidth>=1000&&!matchMedia('(pointer:coarse)').matches?peopleOf(name):[])])if(!fetched.has(f)){fetched.add(f);fetch(f+revision,now?{}:{priority:'low'}).then(r=>r.arrayBuffer()).catch(()=>{})}};

/* A film may show how one thing becomes the next. A scene that stands still shows a step best while most of its
   things have their names on. spans: from when to when each name is there. known: moments that a film names itself. */
const rests=(starts,seconds,spans,known)=>starts.map((a,i)=>{
 if(known?.[i])return known[i];
 let most=0,run=[];for(let t=a+.35;t<a+seconds[i]-.3;t+=.1){const n=spans.filter(([p,q])=>t>p+.25&&t<q-.15).length;if(n>most){most=n;run=[t]}else if(n&&n===most&&t-run.at(-1)<.11)run.push(t)}
 return most?run[run.length>>1]:a+seconds[i]*.62;
});

const image=(id,alt)=>`<picture><source type="image/avif" srcset="assets/film/${fileOf(id)}.avif${revision}"><img src="assets/film/${fileOf(id)}.webp${revision}" width="960" height="600" alt="${alt}"></picture>`;
// The list shows a plate of its own: the thing that the project is about, on a plain dark ground.
const still=id=>`<div class="film" aria-hidden="true"><picture><source type="image/avif" srcset="assets/works/${fileOf(id)}.avif${revision}"><img src="assets/works/${fileOf(id)}.webp${revision}" width="1400" height="875" alt="" loading="lazy"></picture></div>`;
function markup(id,alt){
 const film=films[id];
 if(!film)return null;
 return {
  picture:`<div class="film" data-film="${id}">${image(id,alt)}<p class="film-say" hidden></p><button type="button" class="film-turn" hidden>${icons.turn}<span>${tr('Xoay 360° và tự thử','Turn it and try it')}</span></button><button type="button" class="film-toggle" aria-label="${tr('Phát phim','Play the film')}: ${alt}">${icons.play}</button></div>`,
  steps:`<ol class="film-steps" aria-label="${tr('Các bước trong phim','Steps in the film')}">${film.steps.map(s=>`<li><button type="button">${s}</button></li>`).join('')}</ol>`,
  real:`<p class="film-real"><b>${tr('Ngoài thực tế','In practice')}</b> ${film.real[0]} <a href="${film.real[1]}" target="_blank" rel="noopener">${film.real[2]}</a></p>`,
  note:`<p class="film-note">${film.note}</p>`
 };
}

/* A film on the wall: the film, five short bars that show how far it is, and one line that says what happens. */
function markupTile(id,alt){
 const film=films[id];
 return markup(id,alt).picture+`<ol class="film-steps">${film.steps.map(s=>`<li><button type="button" aria-label="${s}" title="${s}"></button></li>`).join('')}</ol><p class="film-line">${film.steps[0]}</p>`;
}

/* titles: the names of the projects by their id. */
function markupTour(titles){
 const name=tr('Cả 10 dự án trong một phút','All 10 projects in one minute');
 return `<div class="tour-left"><div class="film" data-film="tour">${image('tour',tr('Hình ghép từ phim của 10 dự án','Pictures from the films of the 10 projects'))}<p class="film-say" hidden></p><button type="button" class="film-toggle" aria-label="${tr('Phát phim 1 phút','Play the 1-minute film')}: ${name}">${icons.play}<span>${tr('Phát phim 1 phút','Play the 1-minute film')}</span></button></div>
 <p class="tour-now">${tr('Mỗi dự án gói trong 6 giây. Phim đầy đủ nằm ở trang của từng dự án.','Every project takes 6 seconds. The full films are on the pages of the projects.')}</p></div>
 <div class="tour-right"><h2 id="panel-title">${name}</h2><p>${tr('Bấm tên một dự án để tới đúng đoạn đó.','Press a project to jump to its scene.')}</p><ol class="film-steps">${tour.order.map(id=>`<li><button type="button">${titles[id]}</button></li>`).join('')}</ol></div>`;
}

/* In the list: the film of a project plays while a mouse rests on it. */
function preview(row){
 const box=row.querySelector('.film'),id=row.dataset.project;let video=null,timer=0;
 row.addEventListener('pointerenter',event=>{
  if(event.pointerType!=='mouse'||!mayStart())return;
  timer=setTimeout(()=>{
   if(!video){
    video=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true,disablePictureInPicture:true,tabIndex:-1,src:'assets/film/'+fileOf(id)+'.mp4'+revision});
    video.addEventListener('playing',()=>box.classList.add('live'));box.querySelector('picture').after(video);
   }
   video.play().catch(()=>{});
  },220);
 });
 row.addEventListener('pointerleave',()=>{clearTimeout(timer);video?.pause();box.classList.remove('live')});
}

/* root holds the picture and the steps of one film. now: the visitor has just asked for this film. */
const players=new Set(),offers=new Set();
let chosen=null,rested=null; // the film that the visitor started, or null while the page chooses; the one under his mouse
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const mayStart=()=>!calm.matches&&!navigator.connection?.saveData&&document.documentElement.dataset.fxChoice!=='off';
function mount(root,now=false){
 const box=root.querySelector('.film'),id=box.dataset.film,film=filmOf(id),from=start(film),caption=root.querySelector('.tour-now'),before=caption?.innerHTML,line=root.querySelector('.film-line'),tile=!!line;
 const items=[...root.querySelectorAll('.film-steps li')],toggle=box.querySelector('.film-toggle'),say=box.querySelector('.film-say'),name=toggle.getAttribute('aria-label').split(': ').slice(1).join(': ');
 let video=null,frame=0,step=-1,wanted=false,stopped=false,seen=0,pending=null,live=null,names=null,gone=false;const turner=box.querySelector('.film-turn');
 function show(t){
  let i=from.length-1;while(i>=(film.lead?0:1)&&t<from[i]-.02)i--;
  if(i!==step){step=i;if(caption)tell(i);if(line)line.textContent=film.steps[i];items.forEach((li,n)=>{li.classList.toggle('on',n===i);li.classList.toggle('done',n<i);if(n===i)li.firstElementChild.setAttribute('aria-current','step');else li.firstElementChild.removeAttribute('aria-current')})}
  items[i]?.style.setProperty('--go',Math.min(1,(t-from[i])/film.seconds[i]).toFixed(3));
  const now=film.say?.find(([a,b])=>t>=a&&t<b);
  if(now){if(say.hidden||say.textContent!==now[2]){say.textContent=now[2];say.hidden=false}}else say.hidden=true;
  names?.tie(t);
 }
 // The line under the overview film: which project this is and what happens in it.
 const tell=i=>{caption.innerHTML=i<0?before:`<b>${items[i].textContent}</b> ${film.lines[i]} <button type="button" data-detail="${film.order[i]}" aria-haspopup="dialog">${tr('Mở dự án','Open project')}</button>`};
 const tick=()=>{frame=0;if(!video||video.paused)return;show(video.currentTime);frame=requestAnimationFrame(tick)};
 const label=()=>{const on=live?live.playing:!!video&&!video.paused;toggle.innerHTML=on?icons.pause:icons.play;toggle.setAttribute('aria-label',(on?tr('Dừng phim','Pause the film'):tr('Phát phim','Play the film'))+': '+name);box.classList.toggle('playing',on)};
 function make(){
  video=document.createElement('video');video.muted=true;video.loop=!film.manual;video.playsInline=true;video.disablePictureInPicture=true;video.preload='auto';video.setAttribute('aria-hidden','true');video.tabIndex=-1;
  video.src='assets/film/'+fileOf(id)+(wide(box)?'-hd':'')+'.mp4'+revision;box.querySelector('picture').after(video);
  video.addEventListener('playing',()=>{box.classList.add('live');label();if(!frame)tick();if(turner)setTimeout(()=>{if(video&&!video.paused)ahead(fileOf(id))},1500)});
  video.addEventListener('pause',label);
  video.addEventListener('loadedmetadata',()=>{if(pending!==null){video.currentTime=pending;pending=null}});
  video.addEventListener('error',()=>{box.classList.add('broken');toggle.hidden=true});
  // The overview film stops at its end and offers to start again.
  video.addEventListener('ended',()=>{wanted=false;stopped=true;if(chosen===player)chosen=null;box.classList.remove('live');label();toggle.insertAdjacentHTML('beforeend','<span>'+tr('Xem lại','Play again')+'</span>');toggle.setAttribute('aria-label',tr('Xem lại','Play again')+': '+name);show(0)});
 }
 const play=()=>{wanted=true;if(!video)make();video.play().catch(()=>{wanted=false;label()})};
 const pause=()=>{wanted=false;video?.pause()};
 const player={root,box,play,pause,tile,manual:!!film.manual,get seen(){return seen},set seen(v){seen=v},get stopped(){return stopped},get on(){return wanted}};
 toggle.addEventListener('click',()=>{if(live){live.play(!live.playing);label();return}if(video&&!video.paused){stopped=true;chosen=null;pause()}else{stopped=false;chosen=player;for(const p of players)if(p!==player)p.pause();play()}});
 items.forEach((li,i)=>li.firstElementChild.addEventListener('click',()=>{
  const t=from[i]+.04;if(live){live.seek(stills()[i]);return}
  stopped=false;chosen=player;for(const p of players)if(p!==player)p.pause();
  if(!video||video.readyState<1){pending=t;play()}else{video.currentTime=t;play()}
  show(t);
 }));
 /* The names of the things: on the page of a project they belong to the film. On the wall, where the films carry no
    words, they come with the scene that the visitor turns, and go with it. */
 const nameThings=()=>names?null:loadNames().then(all=>{if(!gone&&!names){names=all.attach(box,id);if(names)names.press=n=>live?.visit(n);names?.tie(live?.t??video?.currentTime??0)}}).catch(()=>{});
 const stills=()=>rests(from,film.seconds,names?.spans||[],film.rest);
 const unname=()=>{if(tile){names?.close();names=null}else names?.turned(null)};
 /* The scene over the whole screen, with what can be tried under it or beside it. An iPhone has no full screen for
    anything but films, so there it fills the window. A phone that can be told to turns the picture on its side. */
 const host=box.parentElement,sheet=host.closest('dialog'),page=document.documentElement;let whole=null,scrolled=0,after=null;
 const isWhole=()=>host.classList.contains('whole');
 const dress=()=>{const on=isWhole(),words=on?tr('Thu nhỏ lại','Leave full screen'):tr('Phóng ra cả màn hình','Fill the whole screen');whole.innerHTML=on?icons.less:icons.more;whole.setAttribute('aria-label',words);whole.title=words};
 const plain=()=>{const then=after;after=null;host.classList.remove('whole');page.classList.remove('whole-on');if(whole)dress();requestAnimationFrame(()=>{(sheet||window).scrollTo({top:scrolled,behavior:'instant'});then?.();queue()})};
 const fill=on=>{
  if(on===isWhole())return;
  if(!on){if(document.fullscreenElement===host)document.exitFullscreen().catch(plain);else plain();return}
  scrolled=sheet?sheet.scrollTop:scrollY;host.classList.add('whole');page.classList.add('whole-on');dress();queue();
  Promise.resolve(host.requestFullscreen?.({navigationUI:'hide'})).then(()=>{if(document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)return screen.orientation?.lock?.('landscape')}).catch(()=>{});
 };
 const shrunk=()=>{if(isWhole()&&!document.fullscreenElement)plain()},small=e=>{if(e.key==='Escape'&&isWhole()){e.preventDefault();e.stopPropagation();fill(false)}};
 const widen=()=>{if(whole)return;whole=document.createElement('button');whole.type='button';whole.className='film-whole';dress();whole.addEventListener('click',()=>fill(!isWhole()));box.append(whole)};
 const narrow=()=>{whole?.remove();whole=null;fill(false)};
 if(turner){document.addEventListener('fullscreenchange',shrunk);host.addEventListener('keydown',small)}
 /* "Turn the scene": the film stops, and the scene of the same second takes its place, see live.js. */
 const back=()=>{const t=live.t;narrow();live.close();live=null;unname();if(tile)grow(false);turner.innerHTML=icons.turn+`<span>${tr('Xoay 360° và tự thử','Turn it and try it')}</span>`;stopped=false;chosen=player;if(!video||video.readyState<1)pending=t;else video.currentTime=t;show(t);play();label()};
 async function enter(){
  const t=video?.currentTime||pending||film.still||0;stopped=true;chosen=null;pause();turner.disabled=true;box.classList.add('waiting');const note=announce(box);
  const cannot=reason=>{note.remove();refused(reason);live=null;narrow();unname();if(tile)grow(false);box.classList.remove('waiting');broken=true;offer();label();const p=Object.assign(document.createElement('p'),{className:'film-hint',textContent:tr('Máy này chưa dựng được cảnh 3D, phim vẫn xem bình thường.','This machine cannot build the 3D scene. The film still plays.')});p.setAttribute('role','status');box.append(p);setTimeout(()=>p.remove(),6000);stopped=false;queue()};
  ahead(fileOf(id),true);try{await Promise.all([loadLive(),nameThings()])}catch{turner.disabled=false;return cannot()}
  if(!box.isConnected)return;
  // Only one scene is alive at a time. On the wall it takes the whole row, so that there is room to look around.
  dispatchEvent(new CustomEvent('gk-scene',{detail:box}));if(tile)grow(true);
  live=window.liveScene.open(box,{name:fileOf(id),label:name,things:names?.things,rests:stills(),before:names?.layer||null,onPlaces:places=>names?.turned(places),total:film.seconds.reduce((a,b)=>a+b,0),time:t,onTime:show,onFail:cannot,onReady:()=>{box.classList.remove('waiting');turner.disabled=false;turner.innerHTML=icons.film+`<span>${tr('Về phim','Back to film')}</span>`;show(t);label();widen();live.focus()}});
 }
 const grow=on=>{root.classList.toggle('big',on);requestAnimationFrame(()=>{const top=document.getElementById('header')?.offsetHeight||0;scrollBy({top:on?box.getBoundingClientRect().top-top-14:box.getBoundingClientRect().top-(innerHeight-box.offsetHeight)/2,behavior:calm.matches?'instant':'smooth'})})};
 // The button comes and goes with the effects switch.
 let broken=false;const offer=()=>{const can=!!live||!broken&&canTurn();turner.hidden=!can;box.classList.toggle('graspable',can)};
 if(turner){turner.addEventListener('click',()=>{if(!live)enter();else if(isWhole()){after=back;fill(false)}else back()});grasp(box,()=>{if(!live&&!turner.hidden&&!turner.disabled)enter()});offer();offers.add(offer)}
 const alone=e=>{if(live&&e.detail!==box){narrow();live.close();live=null;unname();if(tile)root.classList.remove('big');turner.innerHTML=icons.turn+`<span>${tr('Xoay 360° và tự thử','Turn it and try it')}</span>`;stopped=false;label();queue()}};
 addEventListener('gk-scene',alone);
 if(tile){root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){rested=player;queue()}});root.addEventListener('pointerleave',()=>{if(rested===player)rested=null})}
 if(turner&&!tile)nameThings();
 players.add(player);watch.observe(box);
 if(now){chosen=player;seen=1;play()}
 return ()=>{gone=true;offers.delete(offer);removeEventListener('gk-scene',alone);document.removeEventListener('fullscreenchange',shrunk);host.removeEventListener('keydown',small);if(isWhole())plain();live?.close();live=null;names?.close();cancelAnimationFrame(frame);watch.unobserve(box);players.delete(player);if(chosen===player)chosen=null;if(video){video.pause();video.removeAttribute('src');video.load();video.remove()}};
}
/* Whoever pulls at a film sideways wants to turn it: that opens the scene as the button does. */
function grasp(box,open){
 let from=null;
 box.addEventListener('pointerdown',e=>{from=e.isPrimary&&!e.button&&!e.target.closest('button,a,.film-live')?[e.clientX,e.clientY]:null});
 box.addEventListener('pointermove',e=>{if(!from||!e.isPrimary)return;const dx=Math.abs(e.clientX-from[0]),dy=Math.abs(e.clientY-from[1]);if(dy>14&&dy>dx)from=null;else if(dx>14){from=null;open()}});
 for(const end of ['pointerup','pointercancel','pointerleave'])box.addEventListener(end,()=>{from=null});
}
/* The film nearest to the middle of the window plays, on the wall with its neighbour in the row. One that
   the visitor started keeps playing as long as it can be seen. */
const watch=new IntersectionObserver(entries=>{
 for(const e of entries)for(const p of players)if(p.box===e.target)p.seen=e.intersectionRatio;
 queue();
},{threshold:[0,.2,.4,.6,.8,1]});
let queued=0;
const queue=()=>{if(!queued)queued=setTimeout(choose,140)};
function choose(){
 queued=0;
 if(document.documentElement.classList.contains('whole-on')){for(const p of players)if(p.on)p.pause();return}
 const dialog=document.querySelector('dialog[open]'),here=p=>!dialog||dialog.contains(p.box);
 if(chosen&&(chosen.seen<.2||!here(chosen)))chosen=null;
 let best=chosen||(rested&&!rested.stopped&&rested.seen>.4&&here(rested)&&mayStart()?rested:null);
 if(!best&&mayStart()){
  let near=1e9;
  for(const p of players){if(p.stopped||p.manual||p.seen<.6||!here(p))continue;const r=p.box.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<near-1){near=d;best=p}}
 }
 // The two films of a row on the wall play together, unless the visitor picked one or the machine is on its lowest setting.
 const row=best?.tile&&best!==chosen&&document.documentElement.dataset.fx!=='1'?best.box.getBoundingClientRect().top:null;
 const plays=p=>p===best||row!==null&&p.tile&&!p.stopped&&p.seen>=.6&&Math.abs(p.box.getBoundingClientRect().top-row)<4;
 for(const p of players)if(p.on&&!plays(p))p.pause();
 for(const p of players)if(!p.on&&plays(p))p.play();
}
addEventListener('scroll',queue,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const p of players)p.pause();else queue()});
document.addEventListener('close',queue,true);
new MutationObserver(()=>{queue();for(const offer of offers)offer()}).observe(document.documentElement,{attributeFilter:['data-fx','data-fx-choice']});
return {films,tour,still,preview,markup,markupTile,markupTour,mount,refresh:queue,live:{can:canTurn,refused,offers,ahead,announce,load:loadLive,rests,grasp,turn:icons.turn,film:icons.film}};
})();
