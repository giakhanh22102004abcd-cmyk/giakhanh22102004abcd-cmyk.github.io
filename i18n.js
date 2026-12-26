'use strict';

// Explicit language links override the preference set by the visitor.
const isEnglish=(()=>{
 const requested=new URLSearchParams(location.search).get('lang');
 if(requested==='en'||requested==='vi')return requested==='en';
 try{return localStorage.getItem('gk-language')==='en'}catch{return false}
})();
const tr=(vi,en)=>isEnglish?en:vi;
(()=>{
 const code=tr('vi','en');
 document.documentElement.lang=code;
 const languageControls=document.querySelectorAll('.language');
 const sync=()=>languageControls.forEach(box=>{
  box.querySelector('select').value=code;
  box.querySelector('span').textContent=box.closest('header')?code.toUpperCase():tr('Tiếng Việt','English');
  box.hidden=false;
 });
 sync();
 addEventListener('pageshow',sync);
 for(const box of languageControls){
  box.querySelector('select').addEventListener('change',e=>{
   const next=e.target.value;
   if(!['en','vi'].includes(next)||next===code)return;
   try{localStorage.setItem('gk-language',next)}catch{}
   const url=new URL(location.href);
   url.searchParams.set('lang',next);
   const targets=[...document.querySelectorAll('main section[id],footer')];
   const here=targets.filter(node=>node.getBoundingClientRect().top<=innerHeight*.33).at(-1);
   if(box.closest('footer'))url.hash='chan-trang';
   else if(here)url.hash=here.id==='trang-chu'?'':here.id;
   dispatchEvent(new CustomEvent('gk-switch',{detail:url.href}));
   location.assign(url);
  });
 }
 if(!isEnglish)return;
 groups.forEach((group,i)=>Object.assign(group,englishGroups[i]));
 for(const project of projects){
  Object.assign(project,englishProjects[project.id]);
  project.stack=project.stack?.replace('Hồi quy logistic','Logistic regression');
 }
 document.title='Đặng Gia Khánh · AI Engineer | Da Nang';
 document.querySelector('meta[name="description"]').content='Gia Khanh is seeking an AI engineering role in agriculture and biomedicine. Explore work on durian leaf diseases, hive audio, stroke survey data and choking first aid research.';
 document.querySelector('meta[property="og:description"]').content='AI for agriculture and biomedicine. See 10 projects, measured results and 3D models.';
 document.querySelector('link[rel=canonical]').href+='?lang=en';
 const copy={
  "Dự án": "Projects",
  "Y sinh": "Biomedicine",
  "Khu vườn nhìn từ mọi phía": "The garden from every side",
  "Kết quả đo được": "Measured results",
  "Đối chiếu với tin tuyển dụng": "Compare with your job post",
  "Hỏi nhanh về hồ sơ": "Ask the profile",
  "AI Engineer, Đà Nẵng": "AI Engineer, Da Nang",
  "Trên trang này": "On this page",
  "Đối chiếu tin tuyển dụng": "Match a job post",
  "Hỏi nhanh": "Quick questions",
  "Dùng thử": "Try it",
  "Hồ sơ sức khỏe": "Health record",
  "Khu vườn AI": "AI garden",
  "Camera trong vườn quét cây sầu riêng": "A camera in the orchard scans the tree",
  "Phụ trách AI tại B Productions, đang tìm việc AI Engineer": "Leading AI at B Productions, looking for an AI Engineer role",
  "Phim 3D: dự án hoạt động thế nào": "3D film: how the project works",
  "Chọn phim": "Choose a film",
  "Phát phim": "Play the film",
  "Quét cây": "Scan",
  "Chụp lá": "Capture",
  "Khoanh bệnh": "Mark",
  "Báo tin": "Alert",
  "Khoanh vùng": "Fence off",
  "Phim 3D minh họa. Màn hình điện thoại là ứng dụng thật.": "A 3D illustration. The phone shows the real app.",
  "Vườn sầu riêng 3D: camera trên cột quét tán cây để tìm lá bệnh": "3D durian orchard: a camera on a post scans the tree for sick leaves",
  "tìm đúng dự án giống việc bạn đang cần. Bấm một dự án để xem phim 3D và kết quả.": "find the project closest to what you need. Open one to watch its 3D film and see the results.",
  "Xem cả 10 dự án trong một phút": "See all 10 projects in one minute",
  "biết cây nào, tổ ong nào cần kiểm tra trước, thay vì đi xem cả vườn. Bấm từng bước hoặc kéo để xoay. Vườn và thiết bị ở đây là mô phỏng.": "know which tree and which hive to check first instead of walking the whole orchard. Choose a step or drag to turn it. The orchard and its devices are a simulation.",
  "Hai ca cấp cứu, hai bài toán khác nhau": "Two emergencies, two different problems",
  "Đột quỵ là chuyện của máu và não. Hóc dị vật là chuyện của không khí và phổi. Mỗi bài toán có một mục tiêu riêng.": "A stroke is about blood and the brain. Choking is about air and the lungs. Each problem has a goal of its own.",
  "Máu không tới được một phần não": "Blood cannot reach part of the brain",
  "Phần lớn ca đột quỵ là do cục máu đông chặn một động mạch não. Vùng não mà mạch đó nuôi thiếu oxy và tổn thương dần.": "Most strokes happen when a clot blocks an artery of the brain. The area it feeds runs short of oxygen and is slowly damaged.",
  "Đầu nhìn từ bên trái, hộp sọ mở. Một cục máu đông chặn động mạch não giữa, vùng não phía ngoài chuyển sang xám tím.": "A head from the left with the skull open. A clot blocks the middle cerebral artery, and the outer side of the brain turns a greyish purple.",
  "Mô hình 3D đầu và não. Kéo hoặc dùng phím trái, phải để xoay.": "3D model of the head and brain. Drag it or use the left and right keys to turn it.",
  "Máu theo động mạch lên nuôi não": "Blood climbs the arteries to feed the brain",
  "Cục máu đông chặn ngang động mạch": "A clot blocks the artery",
  "Vùng não này thiếu oxy": "This part of the brain lacks oxygen",
  "Bóc từng lớp": "Peel layer by layer",
  "Da": "Skin",
  "Cơ": "Muscles",
  "Não và mạch máu": "Brain and vessels",
  "Tên các cấu trúc trong hình": "Names of the structures in the picture",
  "Xem như sách giải phẫu": "View as an anatomy atlas",
  "Mục tiêu của tôi": "My goal",
  "Mục tiêu của đề tài": "Goal of this research",
  "Đang nghiên cứu": "Research in progress",
  "Khi chấm điểm một hồ sơ sức khỏe, AI phải nói rõ vì sao.": "When AI scores a health record, it must say why.",
  "Ví dụ: một người đàn ông 76 tuổi được chấm": "For example, a man of 76 scores",
  ", mức trung bình là 4,19%. AI chỉ ra ba lý do lớn nhất:": ", while the average is 4.19%. The AI names the three biggest reasons:",
  "26,81%": "26.81%",
  "+9,04": "+9.04",
  "+3,67": "+3.67",
  "+3,13": "+3.13",
  "Từng nhồi máu cơ tim": "Past heart attack",
  "Bệnh mạch vành": "Coronary disease",
  "Bệnh thận mạn": "Chronic kidney disease",
  "Điểm cho biết hồ sơ giống người từng đột quỵ đến mức nào. Đã thử trên": "The score shows how closely a record resembles people who had a stroke. Tested on",
  "162.637": "162,637",
  "hồ sơ khảo sát tại Mỹ. Không dùng để chẩn đoán hay dự báo.": "survey records from the US. Not for diagnosis or prediction.",
  "Mở dự án đột quỵ": "Open the stroke project",
  "So sánh ba hồ sơ mẫu": "Compare three sample records",
  "Gọi 115 ngay": "Call an ambulance at once",
  "khi một người đột ngột méo miệng, yếu một bên tay hoặc nói khó.": "(115 in Vietnam) if someone’s mouth suddenly droops, one arm goes weak or speech is slurred.",
  "Không khí không xuống được phổi": "Air cannot reach the lungs",
  "Miếng thức ăn hoặc một vật nhỏ mắc ngang đường thở. Phổi không nhận được khí và người bị hóc có thể ngạt trong vài phút.": "A piece of food or a small object blocks the airway. No air reaches the lungs, and the person can suffocate within minutes.",
  "Thân người trong suốt nhìn từ phía trước. Một dị vật màu cam chặn thanh quản, hai lá phổi chuyển sang xám.": "A see-through body from the front. An orange object blocks the larynx, and both lungs turn gray.",
  "Mô hình 3D đường thở và hai lá phổi. Kéo hoặc dùng phím trái, phải để xoay.": "3D model of the airway and both lungs. Drag it or use the left and right keys to turn it.",
  "Không khí theo khí quản xuống phổi": "Air runs down the trachea to the lungs",
  "Dị vật chặn ngang đường thở": "An object blocks the airway",
  "Phổi không còn nhận được khí": "No more air reaches the lungs",
  "Lồng ngực": "Rib cage",
  "Phổi và tim": "Lungs and heart",
  "Cây phế quản": "Bronchial tree",
  "Hỗ trợ sơ cứu để không khí xuống phổi trở lại.": "Support first aid so that air reaches the lungs again.",
  "Nhận ra người bị hóc:": "How to recognize choking:",
  "Không nói được": "Cannot speak",
  "Không ho, không thở được": "Cannot cough or breathe",
  "Hai tay ôm cổ": "Hands at the throat",
  "Mở đề tài hóc dị vật": "Open the choking topic",
  "khi người bị hóc không nói, không ho hoặc không thở được.": "(115 in Vietnam) if a choking person cannot speak, cough or breathe.",
  "Hình minh họa giải phẫu, không dùng để chẩn đoán.": "An illustration of anatomy, not for diagnosis.",
  "Xương, cơ, não, phổi và tim lấy từ": "Bones, muscles, brain, lungs and heart come from",
  ". Mạch máu ở đầu, các nhánh của cung động mạch chủ và phần trên của đường thở được dựng thêm theo mốc giải phẫu. Mạch nhỏ vẽ to hơn thật. Màu xám của não và phổi là quy ước để dễ nhìn.": ". The vessels of the head, the branches of the aortic arch and the upper airway were added along anatomical landmarks. Small vessels are drawn thicker than life. The gray of the brain and the lungs is a convention that makes them easier to see.",
  "Tài liệu y khoa đã đối chiếu": "Medical sources used",
  "Mục tiêu của tôi:": "My goal:",
  "Mục tiêu:": "Goal:",
  "AI chỉ ra chỗ cần xem trước và nói rõ vì sao. Con người vẫn là người quyết định.": "AI that points to what needs a look first and says why. People still make the decision.",
  "bạn tự kiểm tra được từng con số, kể cả chỗ AI còn sai. Hãy chọn một câu hỏi.": "let you check every figure yourself, including where the AI still fails. Choose a question.",
  "Tra cứu tài liệu PDF": "Searching PDFs",
  "Xem dự án": "View projects",
  "Đến nội dung chính": "Skip to content",
  "Điều hướng chính": "Main navigation",
  "Danh sách 10 dự án": "Browse 10 projects",
  "Xem hồ sơ và CV": "Profile and CV",
  "Liên hệ": "Contact",
  "Ngôn ngữ": "Language",
  "Mở trình đơn": "Open menu",
  "Chân dung Đặng Gia Khánh": "Portrait of Đặng Gia Khánh",
  "AI cho": "AI for",
  "nông nghiệp": "agriculture",
  "và": "and",
  "y sinh": "biomedicine",
  "Xem CV": "View CV",
  "Kết quả": "Results",
  "Vườn 3D": "3D garden",
  "Kinh nghiệm": "Experience",
  "Bạn muốn xem gì trước?": "What would you like to see first?",
  "Bạn đang tuyển dụng?": "Are you hiring?",
  "Dán tin tuyển dụng để xem khớp tới đâu": "Paste a job post to see how it matches",
  "Thẻ liên hệ và mã QR": "Contact card and QR code",
  "Thử với một chiếc lá": "Try it on a leaf",
  "Nghe thử bản ghi thật": "Listen to real recordings",
  "Dán tin tuyển dụng. Trang đối chiếu từng yêu cầu với dự án và nói rõ cả phần còn thiếu.": "Paste a job post. The page compares each requirement with the projects and says plainly what is missing.",
  "Tin tuyển dụng, tiếng Việt hoặc tiếng Anh": "Job post, in Vietnamese or English",
  "Dán phần mô tả công việc và yêu cầu vào đây.": "Paste the duties and requirements here.",
  "Tin tuyển dụng đã tô màu": "Job post with colors",
  "Đối chiếu": "Compare",
  "Sửa tin": "Edit the post",
  "Dùng tin mẫu": "Use a sample post",
  "Xóa": "Clear",
  "Tin chỉ được đọc trong trình duyệt của bạn, không gửi đi đâu.": "The post is read in your browser only. Nothing is sent.",
  "Đã làm trong dự án": "Done in a project",
  "Kèm dự án và đoạn mã để bạn kiểm tra.": "With the project and the code, so you can check.",
  "Mới làm một phần": "Partly done",
  "Nói rõ phần nào chưa có.": "Says which part is not there.",
  "Đã học, chưa có dự án": "Studied, no project yet",
  "Kèm chứng chỉ.": "With the certificate.",
  "Chưa có trong hồ sơ": "Not in the profile",
  "Kèm thứ gần nhất Khánh đã dùng.": "With the nearest thing Khánh has used.",
  "Bạn là kỹ sư?": "Are you an engineer?",
  "Xem 8 dự án có mã nguồn GitHub": "See 8 projects with source on GitHub",
  "Bạn làm nông nghiệp?": "Do you farm?",
  "Xem vườn 3D bốn bước": "Walk through the 3D garden",
  "Bạn đang tuyển": "Hiring an",
  "AI Engineer?": "AI Engineer?",
  "Tôi ở Đà Nẵng và đang tìm việc trong lĩnh vực AI ứng dụng cho nông nghiệp và y sinh.": "I’m based in Da Nang and looking for applied AI roles in agriculture and biomedicine.",
  "Tìm trong 10 dự án": "Search the 10 projects",
  "Tìm dự án hoặc công nghệ": "Search projects or technologies",
  "Tìm: LLM, y sinh, Docker…": "Search: LLM, healthcare, Docker…",
  "Có mã nguồn GitHub": "With GitHub source",
  "Xóa bộ lọc": "Clear filters",
  "Nguồn số liệu": "Sources",
  "Đặng Gia Khánh mặc vest đen": "Đặng Gia Khánh in a black suit",
  "Ảnh cá nhân": "Portraits",
  "CV một cột": "Single-column CV",
  "Chứng chỉ": "Certificates",
  "Hồ sơ Notion": "Notion profile",
  "Sao chép địa chỉ email": "Copy email address",
  "Sao chép số điện thoại": "Copy phone number",
  "Giới thiệu vị trí và đề xuất thời gian gặp.": "Share the role and suggest a time to meet.",
  "Chia sẻ bài toán và kết quả bạn mong đợi.": "Describe the challenge and your goals.",
  "Bạn đang cần việc nào?": "What do you need done?",
  "Chọn một việc để xem phim 3D của dự án giống nhất.": "Pick one to watch the 3D film of the closest project.",
  "Nhận ra bệnh qua ảnh": "Spot a disease in a photo",
  "Nghe âm thanh để báo sớm": "Listen for early warnings",
  "Chấm điểm hồ sơ, nói rõ lý do": "Score records and give the reasons",
  "Dự báo doanh thu từng ngày": "Forecast sales day by day",
  "Tìm quy định trong tài liệu dài": "Find a rule in a long document",
  "Lấy giờ công từ tin nhắn": "Turn chat messages into timesheets",
  "Xếp lịch và báo thiếu người": "Plan schedules and flag gaps",
  "Dựng video có người duyệt": "Make videos that people approve",
  "Trao đổi dự án": "Discuss a project",
  "Mời phỏng vấn": "Invite to interview",
  "Lên đầu trang": "Back to top",
  "Mạng xã hội và liên hệ": "Social profiles and contact",
  "GitHub của Khánh": "Khánh on GitHub",
  "Hồ sơ": "Profile",
  "CV có ảnh": "CV with photo",
  "Bệnh trên lá sầu riêng": "Durian leaf diseases",
  "Đóng": "Close",
  "Hiệu ứng": "Effects",
  "Mở dự án": "Open project",
  "Xoay cảnh 3D": "Turn it in 3D",
  "Lá sầu riêng": "Durian leaf",
  "Tiếng ong": "Bee sounds",
  "Đột quỵ": "Stroke",
  "Hóc dị vật": "Choking",
  "AI nhận đúng bao nhiêu ảnh?": "How many photos does the AI get right?",
  "Suất khám có hạn, AI mời đúng người không?": "With few check-up slots, does the AI invite the right people?",
  "Nhập thử một hồ sơ": "Enter a record yourself",
  "Vì sao hai người có điểm khác nhau?": "Why do two people get different scores?",
  "Tiền sử đột quỵ": "Stroke history",
  "Nghe tiếng ong đã đủ tin chưa?": "Can we trust bee sounds yet?",
  "Tìm đàn mất ong chúa": "Finding hives without a queen",
  "Dự báo doanh thu sát hơn bao nhiêu?": "How much closer are the sales forecasts?",
  "Doanh thu bán lẻ": "Retail sales",
  "Ai gần, ai xa": "Near or far",
  "Hỏi thế nào thì tìm trúng?": "Which questions find the right page?",
  "AI đọc sai thì giờ công có sai theo?": "If the AI misreads, are the hours wrong too?",
  "Sinh viên năm cuối ngành Trí tuệ nhân tạo, đang phụ trách nhóm AI tại một công ty sản xuất video.": "Final-year AI student, currently leading the AI team at a video production company.",
  "11/2026 đến nay": "Nov 2026 to now",
  "Phụ trách bộ phận AI": "AI team lead",
  "Điều phối 2 thành viên. Cùng nhóm xây 4 công cụ nội bộ và thiết kế quy trình sản xuất video 7 bước.": "I coordinate 2 people. Together we built 4 internal tools and designed a 7-step video production process.",
  "Chấm công": "Time tracking",
  "Lịch thực tập": "Intern schedule",
  "Chấm công từ tin nhắn": "Timesheets from messages",
  "Tra cứu PDF": "PDF search",
  "Soát cảnh video": "Video shot checks",
  "Tra cứu PDF": "PDF search",
  "Dựng video": "Video production",
  "Trưởng ban Mentor": "Head of mentors",
  "Đào tạo cố vấn và hướng dẫn đội học sinh THPT giành giải Nhất vòng AI, giữa 5 cơ sở tham gia.": "I trained mentors and coached a high school team that won the AI round across 5 campuses.",
  "Dự kiến 09/2027": "Expected Sep 2027",
  "Tốt nghiệp ngành Trí tuệ nhân tạo": "Graduating in Artificial Intelligence",
  "Đại học FPT Đà Nẵng": "FPT University, Da Nang",
  "Thành tích": "Achievements",
  "Giải Nhì": "Second prize",
  "3 giải Nhất": "3 first prizes",
  "dẫn đội thi Open Day 2023, Open Day 2024 và Next Leader 2025": "leading teams at Open Day 2023, Open Day 2024 and Next Leader 2025",
  "1.000/1.000": "1,000/1,000",
  "Module 2, khóa AIO 2026 của AI VIETNAM": "Module 2 of the AIO 2026 course by AI VIETNAM",
  "Kỹ năng": "Skills",
  "Bấm một kỹ năng để xem dự án đã dùng.": "Select a skill to see the projects that used it.",
  "AI và tìm kiếm": "AI and search",
  "Lập trình và dữ liệu": "Programming and data",
  "Tự động hóa và kiểm thử": "Automation and testing",
  "Xem cả 13 chương trình": "See all 13 programs",
  "Gõ câu hỏi, trang sẽ tìm đoạn trả lời trong hồ sơ và chỉ ra nguồn.": "Type a question. The page finds the passage that answers it and shows the source.",
  "Tìm": "Search",
  "Chọn câu hỏi": "Choose a question",
  "Bốn công cụ nội bộ": "Four internal tools",
  "Câu hỏi về Khánh": "A question about Khánh",
  "Câu hỏi gợi ý": "Suggested questions",
  "Khánh đã dẫn dắt nhóm nào?": "Which teams has he led?",
  "Camera chụp lá": "A camera photographs the leaves",
  "Ảnh lá, thân và quả sầu riêng được đưa vào mô hình nhận diện bệnh.": "Photos of durian leaves, stems and fruit go into the disease model.",
  "AI khoanh vết bệnh": "The AI marks the disease",
  "Mô hình chỉ ra vùng ảnh dẫn đến dự đoán để người trồng tự đối chiếu.": "The model shows which part of the photo led to its prediction, so growers can check it themselves.",
  "ảnh thử nghiệm được nhận đúng": "of test photos recognized correctly",
  "Mở dự án lá sầu riêng": "Open the durian leaf project",
  "97,4%": "97.4%",
  "0,81": "0.81",
  "Micro nghe tổ ong": "A microphone listens to the hive",
  "Mô hình tìm dấu hiệu đàn mất ong chúa trong âm thanh của từng tổ.": "The model looks for signs of a missing queen in the sound of each hive.",
  "trên 1 khi nghe tổ mới. Đổi đợt ghi âm thì còn 0,59.": "out of 1 on a new hive. In a new recording season it drops to 0.59.",
  "Mở dự án tiếng ong": "Open the hive sound project",
  "Biết chỗ cần kiểm tra trước": "Growers know what to check first",
  "AI gợi ý thứ tự, con người kiểm tra và quyết định. Hai mô hình hiện được đánh giá riêng.": "The AI suggests the order. People check and decide. For now the two models are evaluated separately.",
  "Xem AI đúng đến đâu": "See how often the AI is right",
  "Vườn sầu riêng 3D với một camera trên cột và hai thùng ong": "3D durian garden with a camera on a post and two beehives",
  "Vườn sầu riêng 3D với camera và thùng ong. Kéo hoặc dùng phím trái, phải để xoay.": "3D durian garden with a camera and beehives. Drag or use the left and right arrow keys to turn it."
 };
 // Translate only the initial static markup. No user input or generated HTML is rewritten.
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  const key=node.data.trim().replace(/\s+/g,' ');
  if(Object.hasOwn(copy,key))node.data=node.data.replace(node.data.trim(),copy[key]);
 }
 for(const key of ['title','alt','aria-label','placeholder']){
  for(const element of document.querySelectorAll('['+key+']')){
   const label=element.getAttribute(key);
   if(Object.hasOwn(copy,label))element.setAttribute(key,copy[label]);
  }
 }
})();
