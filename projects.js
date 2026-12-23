'use strict';
// Hồ sơ dùng chung cho danh mục, liên kết trực tiếp và biểu mẫu trao đổi.
const categories=['Tất cả','Tự động hóa','Nông nghiệp','Dự báo','Nghiên cứu'];
const projects=[
  {
    "id": "attend",
    "name": "AttendSift AI · Chấm công từ Chatwork",
    "cat": 1,
    "question": "Một tin báo tăng ca cho nhiều người được tính thế nào?",
    "domain": "Chấm công",
    "approach": "Tôi cùng nhóm tách người, ngày và giờ công từ tin nhắn Chatwork. Bộ phận nhân sự có thể mở lại tin gốc để kiểm tra những dòng còn nghi vấn trước khi chốt bảng công.",
    "stack": "Python · Flask · PostgreSQL · openpyxl",
    "result": "Bản ngày 21/10/2026 ghi nhận 542 ca kiểm thử đạt và 1 ca bỏ qua. Khi có danh sách nhân sự, tệp Excel gồm 5 trang tính, trong đó có một trang riêng cho cộng tác viên.",
    "notion": "AttendSift-AI-c0a9a2d450698389949d014128fe06c3",
    "repo": "AttendSift-AI",
    "summary": "Đối chiếu giờ công với tin gốc trước khi xuất Excel. 542 ca kiểm thử đạt.",
    "limit": "Số ca kiểm thử phản ánh hoạt động của phần mềm. Độ chính xác trích xuất trên dữ liệu thực tế cần được đo riêng.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/docs/verification/chamcongmautrang-2026-10-21-phan-loai.json",
    "card": {
      "title": "AttendSift AI",
      "description": "Đối chiếu giờ công với tin nhắn Chatwork trước khi xuất Excel.",
      "metric": "542",
      "context": "ca kiểm thử đạt, 1 ca bỏ qua",
      "method": "Tách tên, ngày và giờ làm từ tin nhắn. Nhân sự có thể đối chiếu từng dòng với tin gốc."
    }
  },
  {
    "id": "video",
    "name": "AI-bproduction · Sản xuất video",
    "cat": 1,
    "question": "Làm sao giữ đúng hình ảnh sản phẩm trong từng cảnh?",
    "domain": "Sản xuất video",
    "approach": "Tại B Productions, tôi phụ trách nhóm AI thiết kế quy trình nhận yêu cầu và tách tư liệu theo mục đích. Đội sản xuất có thể kiểm tra từng cảnh, sửa chỉ dẫn và duyệt phiên bản trước khi xuất phim.",
    "stack": "Python · Gemini · Veo · Vertex AI · FFmpeg",
    "result": "Bộ 60 câu hỏi dùng chung hỗ trợ 9 loại video với giao diện tiếng Việt, Anh và Nhật. Hệ thống kiểm tra 32 loại lỗi trước khi tạo hình, chia theo mức chặn và cảnh báo.",
    "notion": "AI-bproduction-6369a2d4506982c6b500813897f9d177",
    "repo": "AI-bproduction",
    "summary": "Từ phiếu yêu cầu đến bản dựng cho 9 loại video bằng 3 ngôn ngữ.",
    "limit": "Đây là phạm vi chức năng. Chất lượng phim và chi phí cần đo riêng trên từng đơn hàng.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py",
    "card": {
      "title": "AI-bproduction",
      "description": "Dựng video quảng cáo và duyệt từng cảnh.",
      "metric": "9",
      "context": "loại video · Giao diện 3 ngôn ngữ",
      "method": "Kiểm tra 32 loại lỗi trong chỉ dẫn tạo hình và tách cảnh báo khỏi lỗi cần sửa."
    }
  },
  {
    "id": "intern",
    "name": "TTS Manager · Quản lý thực tập sinh",
    "cat": 1,
    "question": "Tuần nào đội ngũ sẽ thiếu thực tập sinh?",
    "domain": "Quản lý nhân sự",
    "approach": "Tôi phân tích quy tắc tính buổi thực tập, thiết kế phần đồng bộ và kiểm tra kết quả trên web, ứng dụng máy tính và Google Apps Script. Nhân sự có thể xem kế hoạch 12 tuần tới.",
    "stack": "JavaScript · Google Apps Script · Go",
    "result": "Bản cũ tính thừa buổi trong 379 trường hợp dừng sớm. Sau khi sửa, cả ba phiên bản khớp với bộ tính Python độc lập trên 20.000/20.000 tình huống giả lập.",
    "notion": "TTS-Manager-Qu-n-l-th-c-t-p-sinh-3d09a2d450698201a56681a1526034eb",
    "repo": "D-n-HR-Hoanh-",
    "summary": "Sửa lỗi đếm thừa buổi khi nghỉ sớm, đối chiếu trên 20.000 tình huống giả lập.",
    "limit": "Đây là các trường hợp kiểm thử sinh tự động. Dữ liệu nhân sự thực tế được giữ riêng.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/KET-QUA.md",
    "card": {
      "title": "TTS Manager",
      "description": "Tính số buổi thực tập và xem lịch 12 tuần tới.",
      "metric": "20.000",
      "context": "ca mô phỏng khớp trên cả 3 phiên bản",
      "method": "Đối chiếu web, ứng dụng máy tính và Apps Script với bộ tính Python độc lập."
    }
  },
  {
    "id": "pdf",
    "name": "Khánh AI Notebook · Tra cứu PDF",
    "cat": 1,
    "question": "Quy định cần tìm nằm ở trang nào trong tệp PDF?",
    "domain": "Tra cứu tài liệu",
    "approach": "Tôi cùng nhóm trích xuất mục lục và nội dung từng trang, lập chỉ mục và dùng BM25 để xếp hạng đoạn văn. Mỗi kết quả dẫn về trang PDF gốc.",
    "stack": "Python · PyMuPDF · Streamlit · BM25",
    "result": "Trong 83 câu hỏi do nhóm xây dựng, hệ thống mở đúng mục ở vị trí đầu cho 25/26 câu hỏi theo tên mục. Với 27 câu hỏi theo nội dung, Recall@5 đạt 0,660.",
    "notion": "Kh-nh-AI-Notebook-2759a2d4506982cca336811d545effdb",
    "repo": "aio-main-",
    "summary": "Tìm đúng mục ở vị trí đầu với 25/26 câu hỏi có tên mục.",
    "limit": "Mỗi lần tra cứu một tệp PDF có lớp văn bản. Với câu hỏi diễn đạt tự nhiên, 12/20 câu có đoạn liên quan trong 5 kết quả đầu.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/19892d57ececb566a8671412f6ca800921bee2a5/docs/BENCHMARK.md",
    "card": {
      "title": "Khánh AI Notebook",
      "description": "Tìm quy định trong tài liệu PDF và mở ngay trang chứa kết quả.",
      "metric": "25/26",
      "context": "lượt tìm theo tên xếp đúng mục lên đầu",
      "method": "Trích mục lục, lập chỉ mục theo trang và xếp hạng đoạn văn bằng BM25."
    }
  },
  {
    "id": "leaf",
    "name": "Phân loại bệnh trên cây sầu riêng",
    "cat": 2,
    "question": "Cây nào trong vườn cần được kiểm tra trước?",
    "domain": "Thị giác máy tính",
    "approach": "Nhóm tôi tinh chỉnh ConvNeXt-Tiny để phân loại 16 tình trạng trên ảnh lá, trái, cành và thân cây. Ứng dụng đánh dấu vùng ảnh ảnh hưởng đến dự đoán để người trồng kiểm tra lại.",
    "stack": "ConvNeXt-Tiny · PyTorch · FastAPI",
    "result": "Phiên bản 3 phân loại đúng 2.569 trong 2.637 ảnh kiểm thử (97,4%). Macro-F1 đạt 0,977. Cả bốn nguồn ảnh đều góp mặt trong tập huấn luyện và tập kiểm thử.",
    "notion": "Ph-n-lo-i-b-nh-l-s-u-ri-ng-1a99a2d450698315b3a981f905a10451",
    "repo": "durian-leaf-disease-classification",
    "summary": "Phân loại đúng 2.569/2.637 ảnh kiểm thử từ 4 nguồn, đạt 97,4%.",
    "limit": "Cần đánh giá riêng trên vườn mới trước khi áp dụng ở nơi khác.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/more_data.json",
    "card": {
      "title": "Bệnh trên cây sầu riêng",
      "description": "Nhận diện 16 tình trạng từ ảnh lá, cành, thân và trái sầu riêng.",
      "metric": "97,4%",
      "context": "ảnh kiểm thử được phân loại đúng",
      "method": "Tinh chỉnh ConvNeXt-Tiny để phân loại 16 tình trạng và làm nổi bật vùng ảnh chi phối dự đoán."
    }
  },
  {
    "id": "retail",
    "name": "Dự báo doanh thu bán lẻ",
    "cat": 3,
    "question": "Dự báo doanh thu mỗi ngày chính xác hơn được bao nhiêu?",
    "domain": "Dự báo doanh thu",
    "approach": "Nhóm tôi phân tích 646.945 đơn hàng và kết hợp Ridge, LightGBM với dự báo theo mùa. Tôi so sánh dự báo doanh thu mỗi ngày với cách lấy doanh thu cùng ngày năm trước.",
    "stack": "Python · Ridge · LightGBM · SQL",
    "result": "Qua ba kỳ kiểm định chồng lấn trong năm 2021 và 2022, sai số tuyệt đối trung bình (MAE) giảm 23,0–24,4%. Hệ số R² đạt 0,73–0,80.",
    "notion": "D-b-o-doanh-thu-b-n-l-3639a2d4506982d99a64018418438f0f",
    "repo": "Retail-Analytics-Forecasting-main",
    "summary": "Sai số MAE theo ngày giảm 23,0–24,4% so với cùng ngày năm trước.",
    "limit": "Các kỳ có ngày trùng nhau. Mức giảm sai số này chỉ phản ánh dữ liệu lịch sử đã đánh giá.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/backtest_metrics.csv",
    "card": {
      "title": "Dự báo doanh thu bán lẻ",
      "description": "So sánh dự báo từng ngày với doanh thu cùng ngày năm trước.",
      "metric": "23,0–24,4%",
      "context": "mức giảm sai số tuyệt đối trung bình",
      "method": "Kết hợp Ridge, LightGBM và yếu tố mùa vụ. Kiểm định trên ba giai đoạn có ngày trùng nhau."
    }
  },
  {
    "id": "hive",
    "name": "Nghe Tổ · Phân loại âm thanh tổ ong",
    "cat": 2,
    "question": "Nghe tiếng ong có giúp chọn tổ cần kiểm tra trước?",
    "domain": "Phân tích âm thanh",
    "approach": "Từ 522 đặc trưng âm thanh, nhóm tôi kết hợp hồi quy logistic và rừng ngẫu nhiên để tìm dấu hiệu đàn mất chúa hoặc chưa chấp nhận chúa mới.",
    "stack": "Python · scikit-learn · Hồi quy logistic · Random Forest",
    "result": "Với dữ liệu từ 4 tổ trong 2 đợt lấy ong chúa, AUROC sau khi gộp 24 giờ đạt 0,81 khi giữ riêng từng tổ để kiểm thử. Khi giữ riêng cả một đợt, chỉ số giảm còn 0,59.",
    "notion": "Ph-n-lo-i-m-thanh-t-ong-71f9a2d45069831b8726812e0b46d84c",
    "repo": "beehive-audio-classification",
    "summary": "AUROC gộp 24 giờ đạt 0,81 khi tách theo tổ và 0,59 khi tách theo đợt.",
    "limit": "Kết quả thay đổi nhiều theo cách chia dữ liệu. Người nuôi vẫn cần kiểm tra tại tổ.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/final.json",
    "card": {
      "title": "Nghe Tổ",
      "description": "Phân tích tiếng ong để chọn tổ cần kiểm tra dấu hiệu mất chúa.",
      "metric": "0,81 / 0,59",
      "context": "AUROC theo tổ và theo đợt",
      "method": "Gộp điểm theo 24 giờ và so sánh hai cách tách tập kiểm thử theo tổ hoặc theo đợt."
    }
  },
  {
    "id": "health",
    "name": "Nghiên cứu AI về tiền sử đột quỵ",
    "cat": 4,
    "question": "Vì sao hai người cùng tuổi có điểm mô hình khác nhau?",
    "domain": "AI có thể giải thích",
    "approach": "Ngoài tuổi, mô hình còn xét các câu trả lời khác trong khảo sát sức khỏe BRFSS của Hoa Kỳ. Nhóm tôi dùng LightGBM để xếp hạng hồ sơ theo tiền sử đột quỵ tự khai và TreeSHAP để giải thích từng câu trả lời làm điểm tăng hay giảm.",
    "stack": "LightGBM · TreeSHAP · Python",
    "result": "Trong 162.637 hồ sơ năm 2025, 34,9% đạt ngưỡng điểm 3,5%. Nhóm này gồm 5.125/6.396 người tự khai từng đột quỵ (độ nhạy 80,1%). Trong số hồ sơ đạt ngưỡng, 9,0% có tiền sử tự khai.",
    "notion": "Stroke-Risk-Explainer-f539a2d45069836bbbc0014ea7b398a5",
    "repo": "stroke-risk-explainer",
    "summary": "Giải thích điểm mô hình trên 162.637 hồ sơ khảo sát về tiền sử đột quỵ.",
    "limit": "Kết quả chưa áp trọng số khảo sát. Độ nhạy ở nhóm đang đi làm là 55,2%. Nhóm nghiên cứu đã xem dữ liệu năm 2025 trước khi điều chỉnh quy tắc lần cuối. Mô hình không dùng để chẩn đoán hoặc dự báo đột quỵ tương lai.",
    "proof": "https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/model_card.md",
    "card": {
      "title": "Nghiên cứu AI về tiền sử đột quỵ",
      "description": "Giải thích cách mô hình tính điểm từ khảo sát về tiền sử đột quỵ tự khai.",
      "metric": "162.637",
      "context": "hồ sơ khảo sát năm 2025",
      "method": "Dùng TreeSHAP để giải thích điểm LightGBM. Nghiên cứu không dùng để chẩn đoán."
    }
  },
  {
    "id": "yolo",
    "name": "YOLO11 · Phát hiện người và vùng đầu",
    "cat": 4,
    "question": "Làm sao nhận biết người ở gần hoặc xa trong ảnh?",
    "domain": "Thị giác máy tính",
    "approach": "Tôi dùng YOLO11 để phát hiện người và vùng đầu trong ảnh, sau đó so sánh kích thước vùng phát hiện để minh họa khoảng cách tương đối.",
    "stack": "Python · YOLO11",
    "result": "Bài thực hành môn Thị giác máy tính minh họa các bước từ ảnh đầu vào đến vùng phát hiện.",
    "notion": "YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372",
    "summary": "Bài thực hành nhận diện đối tượng và ước lượng khoảng cách tương đối.",
    "limit": "Chưa công bố tập kiểm thử và sai số đo khoảng cách.",
    "proof": "",
    "card": {
      "title": "YOLO11",
      "description": "Phát hiện người và vùng đầu để minh họa khoảng cách tương đối.",
      "metric": "Thực hành",
      "context": "thị giác máy tính",
      "method": "So sánh kích thước vùng phát hiện. Bài thực hành chưa công bố tập kiểm thử hay sai số."
    }
  },
  {
    "id": "m1",
    "cat": 4,
    "stack": "",
    "name": "Hỗ trợ sơ cứu hóc dị vật",
    "domain": "Sơ cứu",
    "card": {
      "title": "Hỗ trợ sơ cứu hóc dị vật",
      "description": "Đang nghiên cứu"
    }
  }
];
