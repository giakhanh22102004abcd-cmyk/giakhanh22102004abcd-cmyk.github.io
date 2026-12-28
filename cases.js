'use strict';
/* What stands behind each project: the way the data takes, three engineering decisions, where the result
   still falls short and what comes next. The project page reads it in the browser, scripts/pages.mjs reads it
   to write one page with its own address per project. Every pair is [Vietnamese, English]. Every fact comes
   from the file that "src" names, at the fixed version "at" of that repository.
   Kinds of steps: in = input, ai = a trained model, rule = plain code, man = a person, out = output. */
(()=>{
const cases={
 leaf:{
  at:'7307cf60ddf733933a7f1fce3c446bfb19c769a4',
  flow:[
   {is:'in',t:['Một ảnh lá, thân hoặc quả','A photo of a leaf, stem or fruit'],d:['chụp bằng điện thoại','taken with a phone']},
   {is:'ai',t:['Trong ảnh có cây không?','Is there a plant in it?'],d:['xét trên đặc trưng của chính mô hình','judged from the model’s own features'],side:{t:['Không có cây','No plant'],d:['nói rõ và không gọi tên bệnh','says so and names no disease']}},
   {is:'ai',t:['ConvNeXt-Tiny chấm 16 tình trạng','ConvNeXt-Tiny scores 16 conditions'],d:['ảnh 320 × 320 px, chạy trên CPU','320 × 320 px, runs on a CPU']},
   {is:'rule',t:['Đủ chắc mới nêu tên bệnh','Names a disease only when sure enough'],d:['điểm cao nhất từ 0,76 trở lên','top score of 0.76 or more'],side:{t:['Chưa đủ chắc','Not sure enough'],d:['nhờ chụp lại: 52 trong 2.637 ảnh thử','asks for another photo: 52 of 2,637 test photos']}},
   {is:'ai',t:['Tô sáng vùng ảnh hưởng dự đoán','Highlights what drove the answer'],d:['tính từ chính mô hình đó','computed from the same model']},
   {is:'man',t:['Người trồng so với lá thật','The grower checks the real leaf'],d:['rồi mới quyết định xử lý','and decides what to do']}
  ],
  picks:[
   {q:['Thêm ảnh vườn mới, không chỉnh mô hình','Add new orchard photos, leave the model alone'],
    a:['Bản 2 đúng 98,0% trên ảnh quen nhưng chỉ 42,5% trên 709 ảnh từ vườn khác. Học thêm ảnh của chính vườn đó, bản 3 đúng 98,4% trên cùng 709 ảnh. Cái giá là bản 3 sai thêm 11 ảnh trong 1.472 ảnh cũ.','Version 2 was right on 98.0% of familiar photos but only 42.5% of 709 photos from another orchard. After learning from that orchard’s own photos, version 3 got 98.4% of the same 709 right. The price is 11 more mistakes in the 1,472 old photos.'],
    src:'README.md#vì-sao-bổ-sung-ảnh-từ-hai-nguồn-mới'},
   {q:['Hỏi “trong ảnh có cây không” trước khi gọi tên bệnh','Ask “is there a plant?” before naming a disease'],
    a:['Mô hình luôn phải chọn một trong 16 tên, nên một ly cà phê từng thành bọ trĩ với độ chắc 78,6%. Thêm một phép hồi quy nhỏ trên đặc trưng sẵn có, số ảnh đời thường bị gọi tên bệnh giảm từ 51,4% xuống 0,5%. Cái giá là 3 trong 3.812 ảnh sầu riêng bị loại nhầm. Nếu chỉ nâng ngưỡng thì phải bỏ hơn một nửa số ảnh thật.','The model always has to pick one of 16 names, so a cup of coffee once became thrips with 78.6% certainty. One small regression on features it already computes cut the everyday photos that get a disease name from 51.4% to 0.5%. The price is 3 of 3,812 durian photos turned away by mistake. A stricter threshold alone would drop more than half of the real photos.'],
    src:'reports/ngoai-phong-thi-nghiem.md#1-ảnh-không-có-cây',try:{go:'demo/leaf/index.html',at:'#ly-ca-phe',t:['Đưa ly cà phê cho AI xem','Show the AI a cup of coffee']}},
   {q:['Gỡ ảnh trùng trước khi chia tập','Remove duplicates before the split'],
    a:['122 ảnh của bộ mới trùng với bộ cũ, trong đó 23 ảnh đã nằm trong tập kiểm thử. Nhóm bỏ cả 122 ảnh. Các bản xoay hoặc lật của cùng một ảnh nằm về cùng một phía, để điểm kiểm thử không đẹp giả.','122 photos in the new set were copies of old ones, 23 of them already in the test set. The team dropped all 122. Rotated or flipped copies of one photo stay on the same side of the split, so the test score is not flattered.'],
    src:'reports/phan-tich-du-lieu-moi.md#1-bốn-bộ-ảnh'}
  ],
  miss:{a:['Ở hai bộ ảnh từ vườn chưa từng thấy, mô hình phân biệt lá khỏe với lá bệnh đúng 99,3% và 96,7%. Gọi tên bệnh thì chưa chắc như vậy: cháy lá chỉ đúng 52,0% và 29,5%, phần sai chủ yếu thành thán thư. Lá của cây khác thì ứng dụng chưa phân biệt được.','On two photo sets from orchards it had never seen, the model told healthy from diseased leaves in 99.3% and 96.7% of the photos. Names are less safe: leaf blight was right in only 52.0% and 29.5%, and the misses were mostly called anthracnose. Leaves of other trees are not told apart yet.'],src:'reports/ngoai-phong-thi-nghiem.md#3-hai-vườn-chưa-từng-thấy'},
  next:{a:['Xin ảnh thật từ vườn của người dùng, thêm nút báo đúng hoặc sai rồi học lại. Trong 11 lần huấn luyện, chưa cách nào khác giúp được nhiều như vậy.','Collect real photos from users’ orchards, add a right-or-wrong button and train again. In 11 training runs nothing else helped as much.'],src:'reports/phan-tich-du-lieu-moi.md#4-muốn-tốt-hơn-nữa-thì-làm-gì'}
 },
 hive:{
  at:'ecc604c90f309c3c2f13e621da8e335afd0dbdc3',
  flow:[
   {is:'in',t:['Micro trong tổ, máy ghi ngoài vách','Microphone inside, recorder outside'],d:['mỗi giờ ghi năm phút','five minutes every hour']},
   {is:'rule',t:['Mỗi phút thành 522 con số','Each minute becomes 522 numbers'],d:['tả tiếng ong dao động ra sao','that describe how the sound fluctuates']},
   {is:'ai',t:['Hai mô hình cùng chấm','Two models score together'],d:['hồi quy logistic và rừng ngẫu nhiên','logistic regression and a random forest']},
   {is:'rule',t:['So với chính tổ đó lúc còn khỏe','Compared with the same hive when healthy'],d:['rồi lấy trung bình 24 giờ','then averaged over 24 hours'],side:{t:['Tiếng hơi lạ','Slightly odd'],d:['đèn vàng, ghi thêm 1–2 ngày','yellow light, record 1–2 more days']}},
   {is:'out',t:['Đèn đỏ kèm lý do','A red light with its reason'],d:['tổ nào, nghi chuyện gì','which hive, what is suspected']},
   {is:'man',t:['Người nuôi mở tổ xem','The beekeeper opens the hive'],d:['rồi ghi lại điều đã thấy','and writes down what is there']}
  ],
  picks:[
   {q:['So tổ ong với chính nó','Compare a hive with itself'],
    a:['Tiếng ong đổi theo ngày và đêm. Trừ đi điểm lúc tổ còn khỏe rồi gộp cả ngày đưa AUROC trên tổ chưa từng nghe từ 0,60 lên 0,81.','The sound changes between day and night. Subtracting the score from the healthy period and pooling a full day lifts AUROC on an unheard hive from 0.60 to 0.81.'],
    src:'README.md#cách-hoạt-động',try:{go:'demo/hive/index.html',at:'#soi',t:['Xem điểm từng giờ của một tổ','See one hive hour by hour']}},
   {q:['Bỏ mô hình có điểm cao hơn','Drop the model with the higher score'],
    a:['Có mô hình đạt 0,84 trên bốn tổ này. Đem sang trại khác, nó chỉ còn 0,47, thấp hơn đoán mò. Nhóm giữ mô hình 0,81.','One model reached 0.84 on these four hives. At another apiary it fell to 0.47, worse than guessing. The team kept the one at 0.81.'],
    src:'README.md#kết-quả'},
   {q:['Không dùng cảm biến nhiệt độ, độ ẩm','Leave out the temperature and humidity sensors'],
    a:['Chỉ học từ hai cảm biến này, AUROC trên tổ lạ được 0,46. Chúng không giúp được gì nên mô hình chỉ nghe tiếng.','Trained on those two sensors alone, AUROC on an unheard hive was 0.46. They did not help, so the model only listens.'],
    src:'README.md#mục-tiêu-và-đã-tới-đâu'}
  ],
  miss:{a:['Chưa có người nuôi thật nào dùng, và máy ghi tự ráp mới chạy trong máy giả lập. Điểm 0,81 lấy tiếng lúc khỏe ở mười hai giờ đầu của mỗi tổ. Lấy mười hai giờ khỏe khác thì ở giữa là 0,76. Mưa to suốt sáu giờ, dựng trên máy, làm đèn đổi màu ở 53 trong 100 giờ, nên phải chờ đủ 24 giờ khô ráo. Gặp máy ghi lạ, 522 con số không hơn việc chỉ nhìn một con số: cả hai cùng 0,69. Ở mức theo dõi, máy bỏ sót 35% số giờ có vấn đề. Ong nội kêu cao hơn nên đèn chưa dùng được cho giống này.','No beekeeper has used it yet, and the self-built recorder has only run in a simulator. The 0.81 takes the first twelve healthy hours of each hive as its reference. With twelve other healthy hours the middle result is 0.76. Six hours of computer-made heavy rain changed the light in 53 of 100 hours, so one has to wait for 24 dry hours. With an unfamiliar recorder the 522 numbers do no better than a single one: both reach 0.69. At the watch level it misses 35% of the hours with a problem. The Asian honey bee sounds higher, so the lights cannot be used for it yet.'],src:'README.md#giới-hạn'},
  next:{a:['Thử ở một trại thật theo luật chấm đã viết trước: mở 40 tổ đèn đỏ và 40 tổ đèn xanh để đối chứng. Nhóm chỉ xét thay mô hình khi có thêm 5 lần mất chúa độc lập, hiện có 2.','Try it at a real apiary under scoring rules written in advance: open 40 red hives and 40 green ones as a control. The team will consider a new model only after 5 more independent queen losses; it has 2 so far.'],src:'docs/thu_o_trai.md'}
 },
 health:{
  at:'a1e9f2c949ea14653c2f87e9c2b7c10eabb6cd9f',
  flow:[
   {is:'in',t:['Danh sách người, mỗi người 19 thông tin','A list of people, 19 facts each'],d:['tệp Excel nhân sự đang dùng, cần có tuổi và giới tính','the Excel file HR already uses; age and sex are required']},
   {is:'ai',t:['LightGBM chấm từng hồ sơ','LightGBM scores each record'],d:['học từ 647.463 hồ sơ khảo sát','learned from 647,463 survey records']},
   {is:'ai',t:['TreeSHAP nói rõ vì sao','TreeSHAP says why'],d:['các lý do cộng lại đúng bằng điểm','the reasons add up to the score'],side:{t:['Lý do trái y khoa','Reasons against medical advice'],d:['không được đưa ra làm lý do mời','are never given as a reason']}},
   {is:'rule',t:['Mời từ trên xuống cho đủ suất','Invites from the top until slots are full'],d:['ai từng đột quỵ hoặc có rung nhĩ được mời trước','a past stroke or atrial fibrillation goes first']},
   {is:'man',t:['Bác sĩ khám và quyết định','The doctor examines and decides'],d:['có lý do của từng người bên cạnh','with each person’s reasons at hand']},
   {is:'out',t:['Người bệnh xem bệnh của mình trên hình 3D','Patients see their own illness in 3D'],d:['qua một đường dẫn riêng, rồi chọn một việc làm trong tuần','through a private link, then choose one thing to do this week']}
  ],
  picks:[
   {q:['Giữ một mô hình cây, không ghép nhiều mô hình','Keep one tree model, do not blend'],
    a:['Nhóm so 12 mô hình. Ghép thêm chỉ hơn 0,0004 đến 0,0015 AUC-PR, dưới mốc 0,005 đã định trước. Đổi lại sẽ mất lời giải thích chính xác cho từng người.','The team compared 12 models. Blending added only 0.0004 to 0.0015 AUC-PR, below the 0.005 set in advance, and would cost the exact explanation for each person.'],
    src:'docs/02_huan_luyen_va_kiem_dinh.md#5-so-sánh-mô-hình',try:{go:'demo/health/index.html',at:'#danh-sach',t:['Bấm một người, xem bệnh trên cơ thể 3D','Pick a person and see the illness on a 3D body']}},
   {q:['Chia kiểm định theo vùng đô thị','Split the validation by metro area'],
    a:['145 vùng đô thị được giữ nguyên khối, nên mô hình luôn bị thử trên vùng chưa từng thấy. Luật chọn mô hình chỉ đọc kết quả này, không đọc kết quả năm 2025.','145 metro areas are kept whole, so the model is always tested on areas it has not seen. The selection rule reads only these results, not those of 2025.'],
    src:'README.md#chọn-từ-12-mô-hình-giải-thích-được-từng-người'},
   {q:['Ngưỡng riêng cho người đang đi làm','A separate cut-off for working people'],
    a:['Ngưỡng chung 3,5% bắt được 80,1% số ca trên mọi người trưởng thành, nhưng chỉ 55,2% ở người đang đi làm. Vì vậy ứng dụng có thêm bộ ngưỡng riêng cho họ.','The shared 3.5% cut-off catches 80.1% of cases among all adults but only 55.2% among working people, so the app has a separate set of cut-offs for them.'],
    src:'README.md#chọn-từ-12-mô-hình-giải-thích-được-từng-người'},
   {q:['Không có chữ trích thì bỏ','No quote, no value'],
    a:['Bác sĩ có thể chụp bệnh án thay vì gõ lại. Claude đọc ảnh thành 14 mục, mục nào cũng phải kèm câu trích nguyên văn, thiếu thì coi như bệnh án không ghi. Tuổi và BMI do máy chủ tính, mô hình ngôn ngữ không được tính thay.','Doctors can photograph a record instead of typing it. Claude reads the photo into 14 fields, each with a quote from the page. Without a quote the field counts as not recorded. The server computes age and BMI, never the language model.'],
    src:'docs/03_web_va_quy_trinh.md#73-chụp-ảnh-bệnh-án-có-nguy-cơ-không-vì-đang-có-gì-hồ-sơ-còn-thiếu-gì'}
  ],
  miss:{a:['Nhóm đặt mốc tìm đủ 80% số ca và chưa đạt: mời 37% danh sách mới gặp 79,4%. Chưa bác sĩ nào duyệt câu chữ và hình 3D của trang bệnh nhân. Bước đọc ảnh chưa được đo trên bệnh án thật.','The team aimed to find 80% of cases and has not reached it: inviting 37% of the list finds 79.4%. No doctor has yet reviewed the wording or the 3D pictures of the patient page. Reading photos has not been measured on real records.'],src:'reports/goal_report.md'},
  next:{a:['Đưa phiếu duyệt đã làm sẵn cho bác sĩ: bản đầy đủ 18 trang, bản 2 trang cho người chỉ có 10 phút. Sau đó cần dữ liệu người Việt để thử lại, vì mô hình mới học từ người Mỹ.','Give doctors the review sheet that is ready: 18 pages in full, 2 pages for those with only ten minutes. After that it needs Vietnamese data for a new test, because the model has only learned from Americans.'],src:'README.md#bác-sĩ-duyệt-được-từng-câu-từng-hình'}
 },
 attend:{
  at:'27587b8fc4242ad25b40fc161a5eb0d85dd20639',
  flow:[
   {is:'in',t:['Tin nhắn Chatwork và danh sách nhân sự','Chatwork messages and the staff list'],d:['lưu nguyên trạng theo từng kỳ','kept as they were for each period']},
   {is:'ai',t:['Mô hình ngôn ngữ gợi ý từng dòng công','A language model suggests each entry'],d:['người nào, ngày nào, bao nhiêu phút','who, which day, how many minutes']},
   {is:'rule',t:['Đối chiếu từng dòng với tin gốc','Each entry is checked against its message'],d:['người, ngày, số phút phải có căn cứ','person, date and minutes need evidence'],side:{t:['Chưa đủ căn cứ','Not enough evidence'],d:['sang trang Cần kiểm tra, chưa cộng công','goes to the review sheet, not counted']}},
   {is:'man',t:['Nhân sự chọn đúng người','HR picks the right person'],d:['tin gốc mở ngay bên cạnh','with the message open beside it']},
   {is:'out',t:['Tệp Excel 5 trang tính','An Excel file with 5 sheets'],d:['cộng tác viên có trang riêng','contractors get their own sheet']}
  ],
  picks:[
   {q:['AI gợi ý, quy tắc quyết định','AI suggests, rules decide'],
    a:['Tin nhắn viết đủ kiểu nên cần AI để đọc. Nhưng một dòng chỉ được cộng công khi tìm thấy căn cứ trong tin gốc. AI có tỏ ra chắc chắn cũng không được bỏ qua bước này.','People write messages in every possible way, so AI is needed to read them. But an entry counts only when the original message backs it. The AI’s confidence never lets it skip that step.'],
    src:'docs/articles/02-AI_VA_BANG_CHUNG.md'},
   {q:['Trùng tên thì chờ người chọn','Wait for a person when names clash'],
    a:['Danh sách có Minh Quân và Đức Quân, tin chỉ ghi “Quân OT 1h”. Dòng đó đứng chờ nhân sự. Tài khoản của người báo hộ cũng không được dùng để đoán.','The list has Minh Quân and Đức Quân, the message only says “Quân OT 1h”. That entry waits for HR. The account of the person who reported it is not used to guess either.'],
    src:'README.md#một-tình-huống-dễ-tính-sai'},
   {q:['Vẫn xuất Excel khi còn dòng chưa rõ','Export even with open entries'],
    a:['Chặn cả tệp thì cả kỳ công đứng lại vì một dòng. Nhóm chọn xuất kèm trang Cần kiểm tra. Cái giá là có thể quên dòng chưa tính, nên trang đó ghi nhãn rõ và phiên có thể mở lại.','Blocking the file would stop a whole period because of one entry. The team exports it with a review sheet. The price is that an open entry can be forgotten, so the sheet is clearly labeled and the session can be reopened.'],
    src:'docs/articles/05-LUA_CHON_VA_DANH_DOI.md#bảng-quyết-định-có-điều-kiện-thay-đổi'},
   {q:['Cố ý cho AI sai để thử lưới an toàn','Make the AI wrong on purpose'],
    a:['Nhóm dựng tin có sẵn đáp án rồi cho một AI giả trả lời sai đúng một chỗ: thiếu người, sai giờ, sai ngày, bịa thêm người. Bản trước để lọt 63,1% trong 4.800 câu để riêng, bản này không để lọt câu nào. Cái giá là người duyệt phải xem nhiều dòng hơn.','The team wrote messages with known answers and had a stand-in AI answer each with exactly one mistake: a person left out, wrong hours, a wrong day, someone made up. The version before let 63.1% of 4,800 sentences kept aside through, this one none. The price is that reviewers have more entries to look at.'],
    src:'docs/DO_LOI_AI.md',try:{go:'demo/attend/index.html',at:'#cho-ai-sai',t:['Tự cho AI đọc sai một tin','Make the AI misread a message']}}
  ],
  miss:{a:['Mỗi lần gọi, Chatwork chỉ trả về một số tin nhất định. Kỳ nào tải thiếu thì bảng công thiếu theo, nên phải xem khoảng thời gian đã đồng bộ trước khi chốt.','Chatwork returns only a limited number of messages per request. If a period was not fully fetched, its timesheet is short too, so the synced range must be checked before closing.'],src:'README.md#từ-tin-nhắn-đến-bảng-công'},
  next:{a:['Đo trên tin nhắn thật đã được người khác gán nhãn. Có phép đo đó mới nêu được AI đọc đúng bao nhiêu phần trăm và tiết kiệm mấy giờ.','Measure on real messages labeled by someone else. Only then can the project say how often the AI reads correctly and how many hours it saves.'],src:'README.md#kết-quả-và-phạm-vi'}
 },
 intern:{
  at:'16c4aa026e0318c7c5d0118d839e96e1fd05849a',
  flow:[
   {is:'in',t:['Hồ sơ trên Google Sheets','Records in Google Sheets'],d:['ngày vào, lịch sáng chiều, nghỉ, làm bù','start date, shifts, absences, make-up shifts']},
   {is:'rule',t:['Đếm từng buổi theo lịch','Counts every shift on the calendar'],d:['mặc định 88 buổi, bỏ ngày lễ','88 shifts by default, holidays skipped']},
   {is:'rule',t:['Đồng bộ hai chiều với bản máy tính','Two-way sync with the desktop app'],d:['khoảng 20 giây một lần khi đang mở','about every 20 seconds while open']},
   {is:'rule',t:['Đếm người cho 12 tuần tới','Headcount for the next 12 weeks'],d:['theo lịch vào và lịch kết thúc','from start and end dates'],side:{t:['Thấp hơn định biên','Below the target'],d:['báo tuần đầu tiên bị thiếu','flags the first short week']}},
   {is:'man',t:['Nhân sự tuyển thêm hoặc dời lịch','HR recruits or reschedules'],d:['trước khi tuần đó tới','before that week arrives']}
  ],
  picks:[
   {q:['Viết thêm một bộ tính độc lập để soát','Write a second calculator as a check'],
    a:['Bộ tính Python được viết lại từ chữ của quy định, không chép mã của ứng dụng. So trên 20.000 lịch giả lập, nó chỉ ra 379 ca ứng dụng đếm thừa buổi.','The Python calculator was written again from the wording of the rules, not from the app’s code. On 20,000 simulated schedules it exposed 379 cases where the app counted too many shifts.'],
    src:'kiem-chung/KET-QUA.md#bộ-ca-ngẫu-nhiên-20000-ca'},
   {q:['Đếm từng ngày, không ước theo tuần','Count days, do not estimate weeks'],
    a:['Trên 1.498 hồ sơ giả lập, ước theo số tuần cho ngày kết thúc sai ở 93,5% hồ sơ. Quên ngày lễ sai ở 92,4%, có hồ sơ lệch 19 ngày.','On 1,498 simulated records, estimating by weeks gave the wrong end date for 93.5% of them. Forgetting holidays was wrong for 92.4%, by up to 19 days.'],
    src:'kiem-chung/KET-QUA.md#cách-tính-tay-nhanh-sai-bao-nhiêu',try:{go:'demo/intern/index.html',at:'#/doi-chieu/mau',t:['Đối chiếu thử một bảng mẫu','Check a sample sheet']}},
   {q:['Một quy tắc đếm cho cả ba phiên bản','One counting rule for all three versions'],
    a:['Bản web, bản máy tính và Apps Script phải cho cùng một ngày kết thúc. Sau khi sửa, cả ba khớp với bộ tính độc lập trên 20.000/20.000 lịch.','The web app, the desktop app and Apps Script must give the same end date. After the fix all three match the independent calculator on 20,000 of 20,000 schedules.'],
    src:'kiem-chung/KET-QUA.md#bộ-ca-ngẫu-nhiên-20000-ca'},
   {q:['Câu chưa rõ thì hỏi lại, không đoán','Ask when a line is unclear'],
    a:['Nhân sự gõ lịch bằng tay, như “Sáng T2-T6”. Bản trước hiểu câu đó thành cả ngày, nên báo kết thúc sớm 62 ngày. Trong 24 câu để riêng, nó đọc sai 14 câu mà không báo. Bản này không sai câu nào, và câu có hai cách hiểu thì hồ sơ hiện “Thiếu dữ liệu”.','HR types schedules by hand, such as “Sáng T2-T6”, mornings from Monday to Friday. The version before took that for full days, so the end date came 62 days early. Of 24 lines kept aside it misread 14 without a word. This version misreads none, and a line with two meanings marks the record as missing data.'],
    src:'kiem-chung/KET-QUA.md#lịch-viết-tay-27122026'}
  ],
  miss:{a:['Bản máy tính chưa có phần đọc lịch viết tay mới sửa, chỉ chạy trong mạng nội bộ và chưa có đăng nhập theo từng người. Nếu hai nơi cùng sửa một ô, giá trị ghi sau được giữ lại.','The desktop app does not have the new reading of typed schedules yet. It runs only on the local network and has no personal sign-in. If two places edit the same cell, the later value stays.'],src:'README.md#giới-hạn-và-tài-liệu'},
  next:{a:['Chạy thử Apps Script 1.14.2 trên bản sao bảng tính thật trước khi dùng chính thức. Các phép so đến nay đều chạy trên dữ liệu giả lập và câu do nhóm viết.','Try Apps Script 1.14.2 on a copy of the real sheet before regular use. So far every comparison has run on simulated data and on lines the team wrote.'],src:'README.md#cách-kiểm-chứng'}
 },
 pdf:{
  at:'401adef7ff9995b2e4f856fb7f98c19b08f1dc00',
  flow:[
   {is:'in',t:['Tệp PDF có lớp chữ','A PDF with real text'],d:['tối đa 50 MB','up to 50 MB']},
   {is:'rule',t:['Dựng lại đoạn văn từ tọa độ chữ','Rebuilds paragraphs from letter positions'],d:['kèm số trang và tên mục','with the page number and the heading']},
   {is:'rule',t:['Trả dấu, sửa chữ gõ sai','Puts accents back, mends slips'],d:['theo chữ có trong chính tài liệu','from the words of the document itself']},
   {is:'ai',t:['So cả chữ lẫn nghĩa','Compares words and meaning'],d:['BM25 và multilingual-e5-small, chạy trên máy','BM25 and multilingual-e5-small, on the computer'],side:{t:['Đoạn gần nhất vẫn xa','The closest is still far off'],d:['nói rõ có thể tài liệu không nhắc tới','says the document may not cover it']}},
   {is:'out',t:['Nguyên văn kèm số trang','The original words and page number'],d:['tối đa năm kết quả','five results at most']},
   {is:'man',t:['Người đọc xem lại trên trang gốc','The reader checks the original page'],d:['không phải tin một câu viết lại','no rewritten answer to trust']}
  ],
  picks:[
   {q:['Trích nguyên văn, không để mô hình viết thay','Quote the document, let no model rewrite it'],
    a:['Câu trả lời là chữ của chính tài liệu kèm số trang, nên không thể bịa. Mô hình chỉ dùng để tìm đoạn. Mọi thứ chạy trên máy: tài liệu nội bộ không rời khỏi công ty, không cần khóa API.','The answer is the document’s own text with its page number, so nothing can be made up. A model only helps to find the passage. Everything runs on the computer: internal documents stay in the company and no API key is needed.'],
    src:'docs/ARCHITECTURE.md#10-các-quyết-định-thiết-kế'},
   {q:['Trả dấu trước khi hỏi mô hình','Put the accents back before asking the model'],
    a:['Mô hình đa ngữ gần như không đọc được tiếng Việt không dấu: đoạn đúng đứng đầu tụt từ 94,5% xuống 31,1%. Trả dấu trước thì lên lại 92,4%, cộng thêm điểm so chữ thành 95,2%. Đo trên 578 câu hỏi do người khác viết.','The multilingual model can hardly read Vietnamese without accents: the right passage comes first in 31.1% of cases instead of 94.5%. With the accents put back it is 92.4% again, and 95.2% together with the word score. Measured on 578 questions written by others.'],
    src:'docs/BENCHMARK.md#đối-chiếu-trên-bộ-câu-hỏi-công-khai-xquad-vi',try:{go:'demo/pdf/index.html',ask:'doc=so-tay-nhan-vien&amp;q=nop%20hoan%20ung',t:['Hỏi thử một câu không dấu','Ask without accents']}},
   {q:['Khóa đề kiểm tra trước khi sửa','Lock the test before changing the search'],
    a:['57 câu hỏi và đáp án được viết và lưu riêng trước khi sửa phần tìm kiếm. Trong 45 câu có đáp án, số câu có đoạn đúng ở năm kết quả đầu tăng từ 24 lên 45. Riêng các quy tắc, chưa cần mô hình, đã đưa lên 42.','57 questions with their answers were written and saved before the search was changed. Of the 45 that have an answer, those with the right passage among the first five rose from 24 to 45. The rules alone, without the model, reach 42.'],
    src:'docs/BENCHMARK.md#bộ-kiểm-tra-57-câu'}
  ],
  miss:{a:['Biết là tài liệu không có câu trả lời vẫn là phần yếu nhất: nhận ra 8 trong 12 câu. Đoạn đúng đứng ngay đầu mới được 30 trong 45 câu, nên ứng dụng luôn hiện nguyên văn và số trang để người đọc tự chọn.','Knowing that a document has no answer is still the weakest part: 8 of 12 questions. The right passage comes first in only 30 of 45, so the app always shows the original text and the page and leaves the choice to the reader.'],src:'docs/BENCHMARK.md#đọc-kết-quả'},
  next:{a:['Tìm trên nhiều tài liệu cùng lúc, rồi đưa các đoạn đã kèm trang, tên mục và độ chắc cho một mô hình ngôn ngữ để viết câu trả lời tổng hợp.','Search several documents at once, then hand the passages, which already carry page, heading and certainty, to a language model that writes a summary.'],src:'docs/ARCHITECTURE.md#11-mở-rộng'}
 },
 video:{
  at:'4c1ca89ab066fd58da860c2cbcf33f0852aa7012',
  flow:[
   {is:'in',t:['Phiếu yêu cầu và ảnh thật của khách','The client’s brief and real photos'],d:['9 loại video, 4 loại ảnh','9 video types, 4 kinds of photo']},
   {is:'ai',t:['AI lập kịch bản từng cảnh','AI drafts the shots'],d:['người dựng sửa được từng cảnh','the editor can change each shot']},
   {is:'rule',t:['32 luật soát trước khi trả tiền','32 rules check before anything is paid for'],d:['hai mức: chặn và lưu ý','two levels: block and warn'],side:{t:['Bị chặn','Blocked'],d:['sửa lại, hoặc ghi lý do rồi mới gửi','fix it, or write down why it goes anyway']}},
   {is:'ai',t:['Veo tạo cảnh từ ảnh thật','Veo makes the shot from the real photo'],d:['khung đầu dựng từ ảnh sản phẩm','the first frame comes from the product photo']},
   {is:'man',t:['Người dựng duyệt theo 5 câu hỏi','The editor approves on 5 questions'],d:['AI chỉ soi giúp vài khung hình','AI only helps to look at a few frames'],side:{t:['Không đạt','Rejected'],d:['quay lại sửa chỉ dẫn','back to the instructions']}},
   {is:'out',t:['Ghép chữ, logo và tiếng bằng FFmpeg','FFmpeg adds text, logo and sound'],d:['chữ và logo không do AI vẽ','text and logo are never drawn by AI']}
  ],
  picks:[
   {q:['Soát bằng luật trước khi trả tiền','Check with rules before paying'],
    a:['Trước đây Xưởng gửi bất cứ chỉ dẫn nào cho mô hình. Nay mỗi lần báo giá đều qua 32 loại lỗi. Muốn vượt mức chặn phải ghi lý do, và lý do được lưu vào dự án.','The studio used to send any instruction to the model. Now every quote passes 32 kinds of mistakes first. Overriding a block needs a written reason, which is kept with the project.'],
    src:'docs/DANH_GIA.md#5-khâu-kiểm-soát-trước-khi-gửi-model',try:{go:'demo/video/index.html',t:['Sửa thử một cảnh','Edit a scene yourself']}},
   {q:['Sản phẩm phải bắt đầu từ ảnh thật','Products start from a real photo'],
    a:['Khi khách đã gửi ảnh, cảnh có sản phẩm mà không bám ảnh thật nào sẽ bị chặn. Mục tiêu là nhãn, màu và hình dáng trong phim giống sản phẩm khách bán.','Once the client has sent photos, a product shot that is not tied to one of them is blocked. The aim is that label, color and shape match what the client sells.'],
    src:'OpenMontage/workshop/control.py#L202-L224'},
   {q:['Chữ và logo ghép sau, không để AI vẽ','Text and logo are added later, not drawn by AI'],
    a:['Số điện thoại, địa chỉ web hay giá nằm trong chỉ dẫn hình đều bị chặn. Chữ lấy từ kịch bản, sửa được từng dòng và chỉ ghép khi xuất phim.','Phone numbers, web addresses or prices inside an image instruction are blocked. Text comes from the script, can be edited line by line and is added only at export.'],
    src:'docs/DANH_GIA.md#7-kiểm-định-take-chữ-ghép-mẫu-dựng'}
  ],
  miss:{a:['Phần đọc chữ là luật từ khóa, nên có thể bắt nhầm hoặc bỏ sót câu viết lạ. Luật cũng không nhìn ảnh: ảnh sai phải chờ người duyệt loại.','Reading the text is keyword rules, so they can flag a harmless sentence or miss an unusual one. The rules do not look at pictures either: a wrong image waits for the person who approves it.'],src:'docs/DANH_GIA.md#5-khâu-kiểm-soát-trước-khi-gửi-model'},
  next:{a:['Chạy trọn một dự án thật trên Vertex AI, chấm theo 5 câu hỏi và ghi tỉ lệ cảnh đạt. Trong kho mã, phần gọi mô hình mới được thử bằng bộ giả lập.','Run one real project on Vertex AI from start to end, score it on the 5 questions and record the share of shots that pass. In the repository, calls to the model have only been tested with a simulator.'],src:'docs/DANH_GIA.md#11-việc-nên-làm-tiếp'}
 },
 retail:{
  at:'1889db482ac47049f104fc2562ff744a89335149',
  flow:[
   {is:'in',t:['646.945 đơn hàng cũ','646,945 past orders'],d:['cộng lại thành doanh thu từng ngày','added up to revenue per day']},
   {is:'rule',t:['80 đặc trưng rút từ ngày tháng','80 features taken from the calendar'],d:['mùa, kỳ lương, Tết, khuyến mãi','season, payday, Tết, promotions']},
   {is:'ai',t:['Trộn ba mô hình','Three models blended'],d:['LightGBM 75%, Ridge 15%, mùa vụ 10%','LightGBM 75%, Ridge 15%, seasonal 10%']},
   {is:'rule',t:['Chấm cạnh cách làm đơn giản nhất','Scored beside the simplest method'],d:['lấy lại số cùng ngày năm trước','reuse the same day of last year']},
   {is:'out',t:['548 ngày kèm khoảng dao động','548 days, each with a range'],d:['mức 80% và mức 95%','80% and 95% levels']},
   {is:'man',t:['Người phụ trách lên kế hoạch','A manager makes the plan'],d:['theo tuần và tháng, chưa theo từng ngày','by week and month, not yet by day']}
  ],
  picks:[
   {q:['Chỉ nhìn lịch, không nhìn doanh thu hôm trước','Look at the calendar, not at yesterday'],
    a:['Phải dự báo trước 548 ngày nên không có số của hôm trước để dùng. Mỗi ngày được tính thẳng từ lịch, nên sai số không cộng dồn từ ngày này sang ngày khác.','The forecast reaches 548 days ahead, so there is no figure of the day before to use. Each day is computed straight from the calendar, so errors do not pile up from one day to the next.'],
    src:'docs/04-phuong-phap-du-bao.md#41-ý-tưởng-chung'},
   {q:['Không để mô hình tự chấm điểm','Never let the blend grade itself'],
    a:['Trọng số trộn dùng để chấm một kỳ được chọn từ hai kỳ còn lại. Chọn trên chính kỳ đang chấm thì điểm sẽ đẹp hơn thật.','The blend weights used to score one period are chosen on the other two. Choosing them on the same period would make the score look better than it is.'],
    src:'docs/04-phuong-phap-du-bao.md#47-ensemble-trộn-rồi-hiệu-chỉnh'},
   {q:['Đưa ra khoảng, không chỉ một con số','Give a range, not just one number'],
    a:['Khoảng 80% được thử trên kỳ giữ lại và chứa đúng 77,0–79,5% số ngày doanh thu. Người lập kế hoạch biết con số có thể lệch bao nhiêu.','The 80% range was tested on a held-out period and contained 77.0–79.5% of the revenue days. Whoever plans knows how far off a figure can be.'],
    src:'docs/05-ket-qua.md#b4-khoảng-dự-báo-và-độ-phủ',try:{go:'demo/retail/index.html',at:'#forecast/chart-forecast-daily',t:['Xem khoảng dự báo từng ngày','See the daily range']}}
  ],
  miss:{a:['Mô hình giỏi về hình dạng, yếu về mức. Tổng doanh thu năm 2022 bị dự báo thấp hơn thực tế 12,3%. Lấy lại số năm trước còn lệch ít hơn: 10,8%. Chỉ nhìn lịch thì không biết trước năm nào hồi phục.','The model is good at shape and weak at level. It forecast total revenue for 2022 12.3% too low. Simply reusing last year was closer: 10.8% too low. A calendar alone cannot tell that a year will recover.'],src:'docs/05-ket-qua.md#b3-đọc-kết-quả-một-cách-trung-thực'},
  next:{a:['Thêm tín hiệu ngoài lịch như giá và nguồn hàng. Khoảng dự báo cũng cần được chấm lại, vì đến nay mới kiểm chứng trong 12 tháng.','Add signals beyond the calendar, such as prices and supply. The ranges need another test too: so far they are verified for 12 months only.'],src:'docs/04-phuong-phap-du-bao.md#412-giới-hạn'}
 },
 yolo:{
  // No code repository yet: these come from the project notes on Notion, which the last link opens.
  page:'https://app.notion.com/p/YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372?pvs=23',
  flow:[
   {is:'in',t:['Ảnh có nhiều người','A photo with several people'],d:['đứng xa gần khác nhau','at different distances']},
   {is:'man',t:['Nhóm gán nhãn người và đầu','The team labels people and heads'],d:['một quy ước chung, soát lại từng khung','one shared rule, every box checked again']},
   {is:'ai',t:['YOLO11 học rồi tìm khung','YOLO11 learns, then finds the boxes'],d:['nhìn ảnh một lần là ra khung và nhãn','one look gives boxes and labels']},
   {is:'rule',t:['Chia ba mức theo kích thước khung','Three levels from the size of a box'],d:['gần, trung bình, xa','near, middle, far']},
   {is:'man',t:['Nhóm xem lại ca nhận sai','The team reviews the mistakes'],d:['sửa nhãn hoặc thêm ảnh khó, rồi học lại','mend labels or add hard photos, train again']}
  ],
  picks:[
   {q:['Chốt quy ước gán nhãn từ đầu','Settle the labeling rules first'],
    a:['Không có quy ước chung thì mỗi người gán một kiểu và mô hình học sai theo. Nhóm chọn hai lớp là toàn thân và đầu, rồi kiểm tra lại từng khung.','Without shared rules everyone labels in their own way and the model learns the mistakes. The team chose two classes, whole body and head, and checked every box again.']},
   {q:['Chọn mô hình nhìn ảnh một lần','Choose a model that looks once'],
    a:['YOLO11 cho ra khung và nhãn trong một lượt, đủ nhanh để chạy thời gian thực. Bộ công cụ đi kèm theo dõi được quá trình học, hợp để cả nhóm cùng làm.','YOLO11 gives boxes and labels in a single pass, fast enough for real time. Its tools follow the training, which suits a team working together.']},
   {q:['Nói ba mức, chưa nói mét','Say three levels, not meters'],
    a:['Người càng xa máy ảnh thì khung càng nhỏ. Từ đó nhóm chia ba mức gần, trung bình, xa. Khi chưa hiệu chỉnh máy ảnh, con số mét sẽ không đáng tin nên nhóm không đưa ra.','The further a person is from the camera, the smaller the box. From that the team derives near, middle and far. Without a calibrated camera a figure in meters would not be reliable, so there is none.'],try:{go:'demo/yolo/index.html',t:['Thử trên ảnh mẫu','Try it on a sample picture']}}
  ],
  miss:{a:['Phần lớn lỗi đến từ nhãn và ảnh khó, như người bị che hoặc đứng quá xa. Cảnh đông và thiếu sáng vẫn là chỗ yếu. Nhóm chưa công bố tập kiểm thử.','Most mistakes come from labels and hard photos, such as people who are hidden or too far away. Crowds and poor light are still weak spots. The test set has not been published.']},
  next:{a:['Hiệu chỉnh máy ảnh để đổi ra mét, thêm ảnh cảnh đông và thiếu sáng, rồi đưa mã nguồn lên GitHub.','Calibrate the camera to get meters, add crowded and dark photos, then put the code on GitHub.']}
 }
};
const kinds={in:['Đầu vào','Input'],ai:['AI','AI'],rule:['Quy tắc','Rules'],man:['Con người','Person'],out:['Đầu ra','Output']};
const words={
 way:['Cách làm','How it works'],wayGoal:['Bước nào dùng AI, bước nào là quy tắc, và ai quyết định cuối cùng.','Which steps use AI, which are plain rules, and who has the last word.'],
 picks:['Ba quyết định kỹ thuật','Three engineering decisions'],picks4:['Bốn quyết định kỹ thuật','Four engineering decisions'],source:['Xem tài liệu gốc','Read the source'],notes:['Xem nhật ký dự án','Read the project notes'],
 miss:['Còn yếu ở đâu','Where it still falls short'],next:['Bước tiếp theo','What comes next']
};
const esc=text=>text.replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* The same markup serves the project page in the browser and the pages with their own address. */
function render(id,lang,repo){
 const item=cases[id];if(!item)return null;
 const n=lang==='en'?1:0,say=pair=>esc(pair[n]).replace(/macro-F1/g,'<span class="nb">macro-F1</span>'),word=key=>say(words[key]);
 const link=(src,label)=>item.page?(label===words.next?`<a class="src" href="${item.page}" target="_blank" rel="noopener">${word('notes')}</a>`:''):`<a class="src" href="${encodeURI(repo+'/blob/'+item.at+'/'+src)}" target="_blank" rel="noopener">${word('source')}<span class="sr">: ${say(label)}</span></a>`;
 const node=step=>`<li class="is-${step.is}"><div class="step"><p class="kind">${say(kinds[step.is])}</p><h4>${say(step.t)}</h4><p class="what">${say(step.d)}</p></div>${step.side?`<div class="branch"><strong>${say(step.side.t)}</strong> <span>${say(step.side.d)}</span></div>`:''}</li>`;
 const flow=`<ol class="flow" style="--steps:${item.flow.length}">${item.flow.map(node).join('')}</ol>`;
 if(!item.picks)return{flow,goal:word('wayGoal'),more:''};
 const more=`<section class="picks"><h3>${word(item.picks.length===4?'picks4':'picks')}</h3><div${item.picks.length===4?' class="four"':''}>${item.picks.map(p=>`<article><h4>${say(p.q)}</h4><p>${say(p.a)}</p>${link(p.src,p.q)}${p.try?`<a class="src try" href="${p.try.go+(n||p.try.ask?'?':'')+[n&&'lang=en',p.try.ask].filter(Boolean).join('&amp;')+(p.try.at||'')}" target="_blank" rel="noopener">${say(p.try.t)}</a>`:''}</article>`).join('')}</div></section>
 <section class="after"><div><h3>${word('miss')}</h3><p>${say(item.miss.a)}</p>${link(item.miss.src,words.miss)}</div><div><h3>${word('next')}</h3><p>${say(item.next.a)}</p>${link(item.next.src,words.next)}</div></section>`;
 return{flow,goal:word('wayGoal'),more};
}
(typeof window==='undefined'?globalThis:window).cases={list:cases,kinds,words,render};
})();
