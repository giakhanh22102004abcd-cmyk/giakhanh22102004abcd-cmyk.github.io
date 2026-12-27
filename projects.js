'use strict';
// Hồ sơ dùng chung cho danh mục, liên kết trực tiếp và biểu mẫu trao đổi.
// "page" là địa chỉ trang riêng của dự án, do scripts/pages/make.mjs dựng.
// Mỗi nhóm có một mục tiêu. Mỗi dự án có mục tiêu và kết quả riêng trong "card".
const groups=[
 {"name": "Nông nghiệp", "goal": "Giúp người trồng và người nuôi ong biết chỗ cần kiểm tra trước.", "projects": ["leaf", "hive"]},
 {"name": "Y sinh", "goal": "Chỉ ra ai nên khám trước, nói rõ vì sao và hỗ trợ người sơ cứu.", "projects": ["health", "m1"]},
 {"name": "Tự động hóa cho doanh nghiệp", "goal": "Bớt việc làm tay mà người phụ trách vẫn kiểm tra lại được.", "projects": ["attend", "intern", "pdf", "video"]},
 {"name": "Dự báo và thị giác máy tính", "goal": "Dự báo doanh thu từ đơn hàng cũ và nhận ra người trong ảnh.", "projects": ["retail", "yolo"]}
];
const projects=[
  {
    "id": "leaf",
    "page": "du-an/benh-la-sau-rieng/",
    "role": "Dự án nhóm",
    "name": "Nhận diện bệnh trên lá sầu riêng",
    "question": "Dấu hiệu nào trên lá khiến AI đưa ra dự đoán này?",
    "domain": "Thị giác máy tính",
    "approach": "Nhóm tôi tinh chỉnh ConvNeXt-Tiny để phân loại ảnh lá sầu riêng. Ứng dụng làm nổi bật những chỗ trên ảnh đã ảnh hưởng đến dự đoán. Ảnh không có cây thì ứng dụng nói rõ và không gọi tên bệnh.",
    "stack": "ConvNeXt-Tiny · PyTorch · FastAPI",
    "result": "Mô hình nhận đúng 2.569 trong 2.637 ảnh thử nghiệm (97,4%), gồm ảnh lá, thân và quả. Người trồng có thể đối chiếu vùng được đánh dấu với dấu hiệu trên lá thật.",
    "notion": "Ph-n-lo-i-b-nh-l-s-u-ri-ng-1a99a2d450698315b3a981f905a10451",
    "repo": "durian-leaf-disease-classification",
    "limit": "Kết quả chung chưa cho biết độ chính xác riêng trên ảnh lá. Ở hai bộ ảnh từ vườn chưa từng thấy, mô hình phân biệt lá khỏe với lá bệnh đúng 99,3% và 96,7%, nhưng tên bệnh thì hay sai hơn.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/more_data.json",
    "card": {
      "headline": "Chụp một chiếc lá, biết cây bị bệnh gì",
      "title": "Nhận diện bệnh trên lá sầu riêng",
      "goal": "Nhận ra bệnh từ ảnh lá và chỉ rõ dấu hiệu để người trồng đối chiếu.",
      "metric": "97,4%",
      "context": "ảnh thử nghiệm được nhận đúng"
    }
  },
  {
    "id": "hive",
    "page": "du-an/nghe-tieng-ong/",
    "role": "Trưởng nhóm",
    "name": "Nghe Tổ · Phân loại âm thanh tổ ong",
    "question": "Nghe tiếng ong có giúp chọn tổ cần kiểm tra trước?",
    "domain": "Phân tích âm thanh",
    "approach": "Mỗi phút tiếng ong thành 522 con số. Hồi quy logistic và rừng ngẫu nhiên cùng chấm khả năng đàn mất chúa hoặc chưa chấp nhận chúa mới. Điểm được so với chính tổ đó lúc còn khỏe rồi gộp cả ngày. Người nuôi thấy tổ nào ở khu nào cần mở, vì sao, và xem hình 3D làm mẫu tám động tác mở tổ.",
    "stack": "Python · scikit-learn · Hồi quy logistic · Random Forest · three.js",
    "result": "Với dữ liệu từ 4 tổ trong 2 đợt lấy ong chúa, AUROC sau khi gộp 24 giờ đạt 0,81 khi giữ riêng từng tổ để kiểm thử. Khi giữ riêng cả một đợt, chỉ số giảm còn 0,59. Chạy lại luật nhắc trên bốn tổ này, cả bốn lần mất chúa đều được nhắc, chậm nhất sau 45 giờ. Đổi lại, 6 trong 16 lời nhắc là nhầm.",
    "notion": "Ph-n-lo-i-m-thanh-t-ong-71f9a2d45069831b8726812e0b46d84c",
    "repo": "beehive-audio-classification",
    "limit": "Ở một trại khác tại Canada, kết quả chỉ 0,56, chưa hơn đoán bừa. Điểm 0,81 lấy tiếng lúc khỏe ở mười hai giờ đầu, lấy giờ khỏe khác thì ở giữa là 0,76. Đèn chưa dùng được cho ong nội. Chưa có người nuôi ong nào dùng thử ngoài trại, và người nuôi vẫn cần mở tổ kiểm tra.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/final.json",
    "card": {
      "headline": "Nghe tiếng ong, biết nên mở tổ nào trước",
      "title": "Phân tích tiếng ong",
      "goal": "Nghe tiếng ong để chọn tổ cần kiểm tra dấu hiệu mất ong chúa.",
      "metric": "0,81",
      "context": "trên 1 khi nghe tổ mới, còn 0,59 với đợt ghi âm mới"
    }
  },
  {
    "id": "health",
    "page": "du-an/uu-tien-kham-dot-quy/",
    "role": "Trưởng nhóm",
    "name": "Nghiên cứu AI về tiền sử đột quỵ",
    "question": "Suất khám có hạn thì nên mời ai trước?",
    "domain": "AI có thể giải thích",
    "approach": "LightGBM chấm mỗi hồ sơ sức khỏe từ 19 thông tin, theo mức giống người từng tự khai đột quỵ trong dữ liệu khảo sát BRFSS của Hoa Kỳ. Phần mềm mời từ trên xuống cho đủ số suất khám. Ai từng đột quỵ hoặc có rung nhĩ được mời trước. TreeSHAP nói rõ vì sao từng người được mời. Bệnh nhân có trang riêng để xem bệnh của mình trên cơ thể 3D và ghi huyết áp đo ở nhà.",
    "stack": "LightGBM · TreeSHAP · Python · FastAPI · Claude API · three.js",
    "result": "Thử trên 83.382 người đang đi làm trong khảo sát năm 2025. Khi mời 5% danh sách, AI tìm ra 400 trong 1.224 người từng đột quỵ (32,7%). Đếm yếu tố nguy cơ tìm ra 312 người (25,5%), xếp theo tuổi tìm ra 212 người (17,3%). Trên toàn bộ 162.637 hồ sơ, ngưỡng điểm 3,5% bắt được 80,1% số người từng đột quỵ.",
    "notion": "Stroke-Risk-Explainer-f539a2d45069836bbbc0014ea7b398a5",
    "repo": "stroke-risk-explainer",
    "limit": "Dữ liệu là người Mỹ, chưa thử ở Việt Nam. Khi mời được 37% danh sách, đếm yếu tố nguy cơ chỉ kém 1,8 điểm phần trăm. Phép so này được thêm sau khi nhóm đã xem dữ liệu năm 2025, nên nhóm lặp lại trên dữ liệu 2019–2023 và kết quả cùng chiều. Mô hình không dùng để chẩn đoán hoặc dự báo đột quỵ tương lai.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/reports/goal_report.md",
    "card": {
      "headline": "Suất khám có hạn, nên mời ai trước?",
      "title": "Nghiên cứu AI về tiền sử đột quỵ",
      "goal": "Khi suất khám có hạn, chọn người nên mời trước và nói rõ vì sao.",
      "metric": "33/100",
      "context": "người từng đột quỵ được tìm ra khi chỉ mời 5%, xếp theo tuổi được 17"
    }
  },
  {
    "id": "m1",
    "name": "Hỗ trợ sơ cứu hóc dị vật",
    "domain": "Sơ cứu",
    "card": {
      "headline": "Khi không khí không xuống được phổi",
      "title": "Hỗ trợ sơ cứu hóc dị vật",
      "status": "Đang nghiên cứu"
    }
  },
  {
    "id": "attend",
    "page": "du-an/cham-cong-tu-tin-nhan/",
    "role": "Trưởng nhóm",
    "name": "AttendSift AI · Chấm công từ Chatwork",
    "question": "Một tin báo tăng ca cho nhiều người được tính thế nào?",
    "domain": "Chấm công",
    "approach": "Tôi cùng nhóm dùng mô hình ngôn ngữ (Gemini, Claude hoặc OpenAI) để tách người, ngày và giờ công từ tin nhắn Chatwork. Quy tắc trong mã đối chiếu từng dòng với tin gốc. Nhân sự mở lại được tin gốc để kiểm tra những dòng còn nghi vấn trước khi chốt bảng công.",
    "stack": "Python · Flask · PostgreSQL · openpyxl · Gemini, Claude, OpenAI",
    "result": "Nhóm cố ý cho AI trả lời sai một chỗ ở từng tin trong 4.800 tin giả lập để riêng. Không tin nào để cái sai lọt vào bảng công, bản trước để lọt 63,1%. Đổi lại, 87,5% số tin đó phải chờ người duyệt.",
    "notion": "AttendSift-AI-c0a9a2d450698389949d014128fe06c3",
    "repo": "AttendSift-AI",
    "limit": "AI trong phép thử là mô phỏng và câu do nhóm viết. Nhóm chưa đo máy đọc đúng bao nhiêu phần trăm tin nhắn thật.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/27587b8fc4242ad25b40fc161a5eb0d85dd20639/docs/DO_LOI_AI.md",
    "card": {
      "headline": "Tin nhắn tăng ca thành bảng công, không đoán bừa",
      "title": "Chấm công từ Chatwork",
      "goal": "Lấy giờ làm từ tin nhắn, đối chiếu với tin gốc rồi mới xuất Excel.",
      "metric": "0/4.800",
      "context": "tin giả lập bị AI đọc sai lọt vào bảng công, bản trước 63,1%"
    }
  },
  {
    "id": "intern",
    "page": "du-an/lich-thuc-tap/",
    "role": "Phụ trách chính",
    "name": "TTS Manager · Quản lý thực tập sinh",
    "question": "Tuần nào đội ngũ sẽ thiếu thực tập sinh?",
    "domain": "Quản lý nhân sự",
    "approach": "Tôi phân tích quy tắc tính buổi thực tập, thiết kế phần đồng bộ và kiểm tra kết quả trên web, ứng dụng máy tính và Google Apps Script. Nhân sự có thể xem kế hoạch 12 tuần tới.",
    "stack": "JavaScript · Google Apps Script · Go",
    "result": "Bản cũ tính thừa buổi trong 379 trường hợp dừng sớm. Sau khi sửa, cả ba phiên bản khớp với bộ tính Python độc lập trên 20.000/20.000 tình huống giả lập. Lịch gõ tay như “Sáng T2-T6” nay được đọc đúng, câu chưa rõ thì ứng dụng hỏi lại.",
    "notion": "TTS-Manager-Qu-n-l-th-c-t-p-sinh-3d09a2d450698201a56681a1526034eb",
    "repo": "D-n-HR-Hoanh-",
    "limit": "Đây là các trường hợp kiểm thử sinh tự động. Dữ liệu nhân sự thực tế được giữ riêng.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/KET-QUA.md",
    "card": {
      "headline": "Thấy trước 12 tuần khi nào thiếu người",
      "title": "Quản lý lịch thực tập",
      "goal": "Đếm đúng số buổi và thấy trước tuần thiếu người trong 12 tuần tới.",
      "metric": "20.000",
      "context": "lịch giả lập được đếm đúng trên cả 3 phiên bản"
    }
  },
  {
    "id": "pdf",
    "page": "du-an/tra-cuu-pdf/",
    "role": "Trưởng nhóm",
    "name": "Khánh AI Notebook · Tra cứu PDF",
    "question": "Quy định cần tìm nằm ở trang nào trong tệp PDF?",
    "domain": "Tra cứu tài liệu",
    "approach": "Gõ không dấu, sai một chữ hay dùng từ khác tài liệu vẫn ra đúng đoạn. Nhóm tôi trả dấu cho câu hỏi, so theo chữ bằng BM25 và theo nghĩa bằng một mô hình chạy ngay trên máy. Mỗi kết quả là nguyên văn, dẫn về trang PDF gốc.",
    "stack": "Python · PyMuPDF · Streamlit · BM25 · ONNX Runtime",
    "result": "Với 45 câu hỏi như khi nói chuyện, cả 45 câu có đoạn đúng trong năm kết quả đầu, bản trước được 24. Trên 578 câu hỏi công khai do người khác viết, đoạn đúng đứng đầu ở 96,0% số câu, gõ không dấu là 95,2%.",
    "notion": "Kh-nh-AI-Notebook-2759a2d4506982cca336811d545effdb",
    "repo": "aio-main-",
    "limit": "Mỗi lần tra cứu một tệp PDF có lớp chữ. Khi tài liệu không có đáp án, ứng dụng nhận ra 8/12 câu, nên người đọc luôn cần xem lại nguyên văn.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/401adef7ff9995b2e4f856fb7f98c19b08f1dc00/docs/BENCHMARK.md",
    "card": {
      "headline": "Gõ một câu hỏi, mở đúng trang cần đọc",
      "title": "Tra cứu tài liệu PDF",
      "goal": "Tìm quy định trong tài liệu dài và mở đúng trang chứa câu trả lời.",
      "metric": "45/45",
      "context": "câu hỏi như khi nói chuyện ra đúng đoạn trong năm kết quả đầu"
    }
  },
  {
    "id": "video",
    "page": "du-an/dung-video-quang-cao/",
    "role": "Phụ trách nhóm AI",
    "name": "AI-bproduction · Sản xuất video",
    "question": "Làm sao giữ đúng hình ảnh sản phẩm trong từng cảnh?",
    "domain": "Sản xuất video",
    "approach": "Tại B Productions, tôi phụ trách nhóm AI thiết kế quy trình nhận yêu cầu và tách tư liệu theo mục đích. Đội sản xuất có thể kiểm tra từng cảnh, sửa chỉ dẫn và duyệt phiên bản trước khi xuất phim.",
    "stack": "Python · Gemini · Veo · Vertex AI · FFmpeg",
    "result": "Bộ 60 câu hỏi dùng chung hỗ trợ 9 loại video với giao diện tiếng Việt, Anh và Nhật. Hệ thống kiểm tra 32 loại lỗi trước khi tạo hình, chia theo mức chặn và cảnh báo.",
    "notion": "AI-bproduction-6369a2d4506982c6b500813897f9d177",
    "repo": "AI-bproduction",
    "limit": "Đây là phạm vi chức năng. Chất lượng phim và chi phí cần đo riêng trên từng đơn hàng.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py",
    "card": {
      "headline": "Cảnh nào sai, trả lại trước khi ghép phim",
      "title": "Dựng video quảng cáo",
      "goal": "Dựng video quảng cáo mà vẫn duyệt được từng cảnh trước khi xuất.",
      "metric": "32",
      "context": "loại lỗi được soát trước khi tạo hình, lúc còn dễ sửa"
    }
  },
  {
    "id": "retail",
    "page": "du-an/du-bao-doanh-thu/",
    "role": "Trưởng nhóm",
    "name": "Dự báo doanh thu bán lẻ",
    "question": "Dự báo doanh thu mỗi ngày chính xác hơn được bao nhiêu?",
    "domain": "Dự báo doanh thu",
    "approach": "Nhóm tôi phân tích 646.945 đơn hàng và kết hợp Ridge, LightGBM với dự báo theo mùa. Tôi so sánh dự báo doanh thu mỗi ngày với cách lấy doanh thu cùng ngày năm trước.",
    "stack": "Python · Ridge · LightGBM · SQL",
    "result": "Qua ba kỳ kiểm định chồng lấn trong năm 2021 và 2022, sai số tuyệt đối trung bình (MAE) giảm 23,0–24,4%. Hệ số R² đạt 0,73–0,80.",
    "notion": "D-b-o-doanh-thu-b-n-l-3639a2d4506982d99a64018418438f0f",
    "repo": "Retail-Analytics-Forecasting-main",
    "limit": "Các kỳ có ngày trùng nhau. Mức giảm sai số này chỉ phản ánh dữ liệu lịch sử đã đánh giá.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/backtest_metrics.csv",
    "card": {
      "headline": "Dự báo doanh thu từng ngày, sai số giảm 23%",
      "title": "Dự báo doanh thu bán lẻ",
      "goal": "Dự báo doanh thu từng ngày sát hơn cách lấy số cùng ngày năm trước.",
      "metric": "23,0–24,4%",
      "context": "sai số giảm so với cách lấy số năm trước"
    }
  },
  {
    "id": "yolo",
    "page": "du-an/phat-hien-nguoi/",
    "role": "Trưởng nhóm",
    "name": "YOLO11 · Phát hiện người và vùng đầu",
    "question": "Làm sao nhận biết người ở gần hoặc xa trong ảnh?",
    "domain": "Thị giác máy tính",
    "approach": "Nhóm tôi gán nhãn người và vùng đầu, kiểm tra từng khung rồi huấn luyện YOLO11. Kích thước khung cho biết mỗi người đang ở mức gần, trung bình hay xa.",
    "stack": "Python · YOLO11",
    "result": "Quy trình chạy trọn từ gán nhãn, huấn luyện tới chia mức gần xa, và được dùng làm bài thực hành môn Thị giác máy tính. Bản chạy thử trên website xếp đúng thứ tự gần xa 657 trong 688 cặp người (95,5%), đo trên 120 cảnh phố dựng 3D biết trước khoảng cách.",
    "notion": "YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372",
    "limit": "Phép đo này dùng YOLO11n-pose có sẵn và cảnh dựng 3D, chưa phải ảnh đường phố thật. Khoảng cách là tương đối, chưa đổi ra mét. Mô hình nhóm tự huấn luyện, mã nguồn và tập kiểm thử chưa công bố.",
    "proof": "",
    "card": {
      "headline": "Nhìn một bức ảnh, đoán ai gần ai xa",
      "title": "Phát hiện người trong ảnh",
      "goal": "Khoanh vùng người và đầu để ước tính ai ở gần, ai ở xa.",
      "metric": "95,5%",
      "context": "cặp người xếp đúng gần xa, thử trên cảnh phố 3D"
    }
  }
];
