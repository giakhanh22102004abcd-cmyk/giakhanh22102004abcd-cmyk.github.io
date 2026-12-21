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
 categories.splice(0,categories.length,...englishCategories);
 for(const project of projects){
  Object.assign(project,englishProjects[project.id]);
  project.stack=project.stack.replace('Hồi quy logistic','Logistic regression');
 }
 document.title='Đặng Gia Khánh · AI Engineer Intern | Da Nang';
 document.querySelector('meta[name="description"]').content='AI student at FPT University in Da Nang seeking an AI engineering internship. Explore computer vision, hive audio analysis and PDF retrieval with code and evaluation results.';
 document.querySelector('meta[property="og:description"]').content='A one-page CV, nine AI projects and documented test results.';
 const copy={
  'Đến nội dung chính':'Skip to content',
  'Điều hướng chính':'Main navigation',
  'Trang chủ':'Home',
  '9 dự án':'9 projects',
  'Danh sách 9 dự án':'Browse 9 projects',
  'Mô hình':'Models',
  'Chọn mô hình 3D':'Choose a 3D model',
  'Vườn sầu riêng':'Durian orchard',
  'Mô hình não bộ':'Brain model',
  'Về tôi':'About me',
  'Sẵn sàng cộng tác':'Available for collaboration',
  'AI · tốt nghiệp 09/2027':'AI · graduating 09/2027',
  'Phụ trách AI · từ 11/2026':'AI lead · since 11/2026',
  'AI Engineer Intern':'AI Engineer Intern',
  'Automation':'Automation',
  'Applied AI':'Applied AI',
  'Biến quy trình lặp lại thành hệ thống AI dễ dùng, đo được và bàn giao rõ ràng.':'I turn repetitive work into AI systems that are easy to use, measurable and easy to hand over.',
  'Công cụ và sản phẩm đã triển khai':'Tools and shipped work',
  'Chuyên môn':'Skills',
  'Cách làm việc':'How I work',
  'AI & dữ liệu':'AI and data',
  'Engineering':'Engineering',
  'Kỹ năng mềm':'Soft skills',
  'Tư duy hệ thống':'Systems thinking',
  'Giao tiếp rõ ràng':'Clear communication',
  'Làm việc nhóm':'Teamwork',
  'Chủ động học':'Self-directed learning',
  'Quản lý thời gian':'Time management',
  'Hiểu bài toán':'Understand the problem',
  'Làm rõ đầu vào, người dùng và kết quả cần đo.':'Clarify inputs, users and measurable outcomes.',
  'Tạo nguyên mẫu':'Prototype quickly',
  'Chọn công cụ vừa đủ, thử nhanh trên dữ liệu thật.':'Choose the right tools and test on real data.',
  'Đo lường':'Measure',
  'Đối chiếu kết quả, tìm lỗi và ghi lại tiêu chí kiểm thử.':'Compare results, find errors and document test criteria.',
  'Bàn giao':'Hand over',
  'Viết hướng dẫn ngắn, bàn giao rõ và sẵn sàng cải tiến.':'Write a short guide, hand over clearly and keep improving.',
  'công cụ AI':'AI tools',
  'dự án & bài thực hành':'projects and experiments',
  'tình huống mô phỏng':'simulated cases',
  'Xem hồ sơ và CV':'Profile and CV',
  'Liên hệ':'Contact',
  'Ngôn ngữ':'Language',
  'Mở trình đơn':'Open menu',
  'Chân dung Đặng Gia Khánh':'Portrait of Đặng Gia Khánh',
  'AI cho':'AI for',
  'nông nghiệp':'agriculture',
  'và tự động hóa':'and automation',
  'Tôi học AI tại FPT Đà Nẵng và đang tìm':'I study AI at FPT University in Da Nang and I’m looking for',
  'vị trí thực tập':'an internship',
  '. Tôi dùng AI để nhận diện bệnh trên cây sầu riêng và phân tích tiếng ong. Tại B Productions, tôi cùng nhóm xây dựng 4 công cụ nội bộ.':'. I use AI to identify durian diseases and analyze hive audio. My team at B Productions built four internal tools.',
  'Xem dự án':'Projects',
  'Xem CV':'View CV',
  'Khám phá theo nhu cầu':'Explore by goal',
  'Giải pháp doanh nghiệp':'Business solutions',
  'Từ chấm công đến sản xuất video':'From time tracking to video production',
  'Mã nguồn dự án':'Source code',
  '8 kho GitHub và kết quả kiểm thử':'8 GitHub repositories and test results',
  'Mô hình tương tác':'Interactive models',
  'Vườn sầu riêng và mô hình não bộ 3D':'A durian orchard and a 3D brain model',
  'và bài thực hành AI':'and AI experiments',
  'Góc nhìn dự án':'Project view',
  'Danh sách dự án':'Project list',
  'Kết quả':'Results',
  'Kỹ thuật':'Technical',
  'Xem các dự án trên GitHub':'See projects on GitHub',
  'Liên hệ qua email':'Email me',
  'Lọc dự án theo lĩnh vực':'Filter projects by field',
  'Nguồn số liệu':'Sources',
  'Khám phá':'Explore',
  'mô hình 3D':'3D models',
  'Chọn mô hình':'Choose a model',
  'Nông nghiệp':'Agriculture',
  'Sức khỏe':'Health',
  'Mở rộng mô hình':'Expand model',
  'Vườn sầu riêng với camera hướng về phía cây và micro gắn dưới cửa tổ ong':'Durian orchard with a tree-facing camera and a microphone at the hive entrance',
  'Hình minh họa bán cầu đại não, tiểu não, thân não và mạch máu trên bề mặt não':'Illustration of the cerebral hemisphere, cerebellum, brain stem and surface blood vessels',
  'Mô hình vườn sầu riêng, tổ ong và camera':'Durian orchard with a hive and camera',
  'Chế độ xem':'View mode',
  'Cận cảnh':'Close-up',
  'Xoay 3D':'Rotate 3D',
  'Góc nhìn':'View controls',
  'Thu nhỏ':'Zoom out',
  'Phóng to':'Zoom in',
  'Xoay trái':'Rotate left',
  'Xoay phải':'Rotate right',
  'Đặt lại góc nhìn':'Reset view',
  'Đặng Gia Khánh mặc vest đen':'Đặng Gia Khánh in a black suit',
  'Ảnh cá nhân':'Portraits',
  'Tôi học ngành Trí tuệ Nhân tạo tại Đại học FPT Đà Nẵng, dự kiến tốt nghiệp tháng 9/2027. Từ tháng 11/2026, tôi phụ trách bộ phận AI tại B Productions, cùng hai thành viên xây dựng quy trình sản xuất video quảng cáo.':'I study artificial intelligence at FPT University in Da Nang and expect to graduate in September 2027. Since November 2026, I have led the AI team at B Productions, working with two teammates to build a workflow for producing video ads.',
  'Khi một tin nhắn báo tăng ca cho cả nhóm, làm sao để nhân sự kiểm tra giờ của từng người? Với':"When a single message reports overtime for a whole team, how can HR verify each person’s hours? With",
  ', người duyệt có thể mở tin nhắn gốc ngay từ từng dòng chấm công trước khi xuất Excel.':', reviewers can open the original message from any timesheet entry before exporting to Excel.',
  'Kỹ năng của Khánh':'Skills and working style',
  'Chuyên môn':'Skills',
  'Cách làm việc':'How I work',
  'Tự động hóa':'Automation',
  'Tổng hợp giờ công từ Chatwork, đồng bộ Google Sheets và Notion bằng Apps Script.':'I compile timesheets from Chatwork and sync Google Sheets with Notion using Apps Script.',
  'AI ứng dụng':'Applied AI',
  'Kiểm tra yêu cầu sản xuất video và tra cứu tài liệu theo nội dung với BM25.':'I check video briefs and use BM25 to search documents by content.',
  'Dữ liệu & dự báo':'Data and forecasting',
  'Dự báo doanh thu với LightGBM và giải thích dự đoán bằng SHAP.':'I forecast sales with LightGBM and explain predictions with SHAP.',
  'Phát triển ứng dụng':'App development',
  'Xây dựng API bằng Python, FastAPI và Flask, lưu trữ dữ liệu với PostgreSQL.':'I build APIs with Python, FastAPI and Flask, and store data in PostgreSQL.',
  'Đặt câu hỏi':'Asking questions',
  'Khi vườn vào mùa hoa, làm sao biết nên kiểm tra cây nào và tổ ong nào trước?':'When the orchard blooms, which trees and hives should we inspect first?',
  'Tự nghiên cứu':'Independent research',
  'Tôi học cách nhận biết dấu hiệu bệnh trên lá và phân tích âm thanh từ tổ ong.':'I learned to spot signs of disease on leaves and analyze sounds from beehives.',
  'Dẫn dắt nhóm':'Team leadership',
  'Tôi phân công công việc và cùng hai thành viên đánh giá kết quả hằng tuần.':'I assign tasks and review results with my two teammates every week.',
  'Kiên trì thử nghiệm':'Testing and iteration',
  'Tôi sửa lỗi đếm thừa buổi thực tập trong 379 trường hợp, rồi đối chiếu lại trên 20.000 tình huống giả lập.':'I fixed an overcount of internship sessions in 379 cases, then checked the fix against 20,000 simulated scenarios.',
  'CV một cột':'Single-column CV',
  'Chứng chỉ':'Certificates',
  'Hồ sơ Notion':'Notion profile',
  'Làm việc':'Work',
  'cùng Khánh':'with Khánh',
  'Chia sẻ công việc bạn muốn tự động hóa và kết quả mong đợi.':'Describe the task you want to automate and the result you need.',
  'Giới thiệu vị trí tuyển dụng và đề xuất thời gian gặp.':'Tell me about the role and suggest a time to meet.',
  'Trao đổi dự án':'Discuss a project',
  'Mời phỏng vấn':'Invite for an interview',
  'Đặng Gia Khánh · Về đầu trang':'Đặng Gia Khánh · Back to top',
  'Đà Nẵng':'Da Nang',
  'Việt Nam':'Vietnam',
  'Lên đầu trang':'Back to top',
  'AI Engineer Intern · Đà Nẵng':'AI Engineer Intern · Da Nang',
  'Mạng xã hội và liên hệ':'Social profiles and contact',
  'GitHub của Khánh':'Khánh on GitHub',
  'Giải pháp':'Solutions',
  '9 dự án AI':'9 AI projects',
  'Mô hình 3D':'3D models',
  'Hồ sơ':'Profile',
  'CV có ảnh':'CV with photo',
  'Dự án nổi bật':'Featured work',
  'Dự án khác':'Other projects',
  'Bệnh cây sầu riêng':'Durian tree diseases',
  'Dự báo bán lẻ':'Retail forecast',
  'Đóng':'Close'
 };
 // Translate only the initial static markup. No user input or generated HTML is rewritten.
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  const key=node.data.trim().replace(/\s+/g,' ');
  if(Object.hasOwn(copy,key))node.data=node.data.replace(node.data.trim(),copy[key]);
 }
 for(const key of ['title','alt','aria-label']){
  for(const element of document.querySelectorAll('['+key+']')){
   const label=element.getAttribute(key);
   if(Object.hasOwn(copy,label))element.setAttribute(key,copy[label]);
  }
 }
})();
