# Đặng Gia Khánh · Kiểm chứng kết quả dự án

[Portfolio](https://giakhanh22102004abcd-cmyk.github.io/) · [CV PDF](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV.pdf?v=11) · [Nguồn nghiên cứu đột quỵ](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/main/NGUON.md) · [Liên hệ](https://giakhanh22102004abcd-cmyk.github.io/#lien-he)

Tài liệu này chỉ ra cách kiểm tra các con số trong hồ sơ ứng tuyển. Mỗi liên kết GitHub mở đúng phiên bản đã đối chiếu, kể cả khi nhánh chính thay đổi. Các kết quả dưới đây dựa trên báo cáo, bảng số liệu và mã nguồn đã lưu. Lần rà soát ngày 15/12/2026 kiểm tra lại phép tính và phạm vi đo, chưa huấn luyện lại mô hình hay chạy lại toàn bộ kiểm thử. Ngày 25/12/2026 bổ sung nguồn cho các biểu đồ trên website. Ngày 26 và 27/12/2026 thêm số đo mới của sầu riêng, Nghe Tổ, PDF, chấm công và TTS Manager, mỗi số nằm trong mục của dự án đó.

| Câu hỏi khi đọc hồ sơ | Nên xem |
| --- | --- |
| Mô hình còn hiệu quả khi đổi nguồn dữ liệu? | [Sầu riêng](#1-nhận-diện-bệnh-trên-lá-sầu-riêng) · [Nghe Tổ](#3-nghe-tổ) |
| Mức cải thiện được tính so với phương án nào? | [Dự báo doanh thu](#2-dự-báo-doanh-thu-bán-lẻ) · [TTS Manager](#6-tts-manager) |
| Chức năng nào đã được kiểm thử? | [AttendSift AI](#4-attendsift-ai) · [AI-bproduction](#5-ai-bproduction) |
| AI đọc sai, hoặc câu chưa rõ thì sao? | [AttendSift AI](#4-attendsift-ai) · [TTS Manager](#6-tts-manager) |
| Khi nào kết quả dễ bị hiểu sai? | [Khánh AI Notebook](#7-khánh-ai-notebook) · [Stroke Risk Explainer](#8-stroke-risk-explainer) |

## 1. Nhận diện bệnh trên lá sầu riêng

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-leaf) · [Nhật ký dự án](https://app.notion.com/p/Ph-n-lo-i-b-nh-l-s-u-ri-ng-1a99a2d450698315b3a981f905a10451) · [Phiên bản mã nguồn `e19fb34d`](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f)

Trang giới thiệu tập trung vào ảnh lá. Các số liệu dưới đây được tính trên toàn bộ tập kiểm thử của dự án, gồm nhiều bộ phận của cây. Chưa có số đo riêng cho ảnh lá.

**Bản 3 phân loại đúng 2.569/2.637 ảnh kiểm thử, tương đương 97,4%.** Nhóm tinh chỉnh ConvNeXt-Tiny cho 16 lớp trên bốn bộ dữ liệu với tổng cộng 13.133 ảnh sau làm sạch. Macro-F1 đạt 0,977 khi mỗi lớp có trọng số như nhau.

| Nguồn | Số ảnh đúng / số ảnh kiểm thử | Độ chính xác |
| --- | ---: | ---: |
| Mendeley v5 | 503 / 523 | 96,2% |
| Vĩnh Long | 928 / 949 | 97,8% |
| DurianLDD | 879 / 892 | 98,5% |
| VNDurLeaf | 259 / 273 | 94,9% |

**Cách kiểm tra.** Cộng tử số và mẫu số của bốn hàng rồi chia hai tổng. Đối chiếu mục `headline` trong [thông số bản 3](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/models/durian_v3.json). Với ngưỡng tin cậy 0,76, ứng dụng giữ lại 2.585 ảnh và dự đoán đúng 2.544 ảnh trong số đó. Mức 98,4% chỉ áp dụng cho phần được giữ lại, sau khi loại 52 ảnh.

**Giới hạn.** Cả bốn nguồn đều có ảnh trong tập huấn luyện. Con số 98,0% của bản 2 được đo trên 1.472 ảnh cũ. Để so sánh công bằng, xem [kết quả trên cùng tập ảnh](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/more_data.json) và [phân tích dữ liệu mới](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/e19fb34d4eb142bbc8fa6307c7c0791ecd44e26f/reports/phan-tich-du-lieu-moi.md). Trên 709 ảnh DurianLDD có nhãn chung, số dự đoán đúng tăng từ 301 lên 698.

**Bản 3.1, ngày 27/12/2026: những ảnh không giống ảnh đã học.** Trọng số mô hình giữ nguyên. Số liệu nằm trong [báo cáo ngoài phòng thí nghiệm](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/7307cf60ddf733933a7f1fce3c446bfb19c769a4/reports/ngoai-phong-thi-nghiem.md) và [bảng số](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/blob/7307cf60ddf733933a7f1fce3c446bfb19c769a4/reports/outside.json).

| Phép thử | Kết quả |
| --- | --- |
| 1.000 ảnh đời thường bị gọi tên một bệnh | 51,4% ở bản 3, còn 0,5% ở bản 3.1, tức từ 514 xuống 5 ảnh |
| Ảnh sầu riêng bị loại nhầm vì tưởng không có cây | 3 trong 3.812 ảnh |
| Ảnh ly cà phê ở bản 3 | gọi là bọ trĩ, độ chắc 78,6% |
| Nâng ngưỡng lên 0,99 thay cho bước mới | vẫn lọt 5,3% ảnh đời thường, chỉ còn trả lời 44,1% ảnh sầu riêng |
| Phân biệt lá khỏe với lá bệnh ở hai bộ ảnh chưa từng thấy (450 và 420 ảnh) | 99,3% và 96,7% |
| Gọi đúng tên cháy lá ở hai bộ đó | 52,0% và 29,5%, phần sai chủ yếu thành thán thư |

## 2. Dự báo doanh thu bán lẻ

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-retail) · [Nhật ký dự án](https://app.notion.com/p/D-b-o-doanh-thu-b-n-l-3639a2d4506982d99a64018418438f0f) · [Phiên bản mã nguồn `77129149`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/77129149c0d561ecad8f582ffc13b87a3442ca88)

Nhóm phân tích 646.945 đơn hàng. **Sai số tuyệt đối trung bình theo ngày (MAE) giảm 23,0–24,4%** khi so mô hình kết hợp với cách dùng doanh thu cùng ngày năm trước. Bảng giữ đơn vị tiền tệ của dữ liệu gốc.

| Giai đoạn kiểm định | MAE cùng ngày năm trước | MAE mô hình | Mức giảm |
| --- | ---: | ---: | ---: |
| A · Năm 2022 | 837.704 | 643.700 | 23,2% |
| B · Năm 2021 | 704.202 | 542.232 | 23,0% |
| C · 07/2021–06/2022 | 799.740 | 604.593 | 24,4% |

**Cách kiểm tra.** Lọc [bảng kiểm định](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/backtest_metrics.csv) theo `target = Revenue`. Trong từng kỳ, lấy MAE của `ensemble_calibrated` chia cho MAE của `seasonal_naive`. Mức giảm bằng `100 × (1 − tỉ số)`. Dùng số chưa làm tròn trong CSV. Xem thêm [cách chọn trọng số](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/outputs/backtest/blend_by_fold.csv) và [phương pháp dự báo](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/docs/04-phuong-phap-du-bao.md).

**Giới hạn.** Mỗi kỳ dài 365 ngày. Kỳ C trùng sáu tháng với mỗi kỳ A và B, trong khi trọng số của một kỳ được chọn từ hai kỳ còn lại. Vì vậy ba phép đo có dữ liệu chồng lấn. Năm 2022, tổng doanh thu dự báo vẫn thấp hơn thực tế 12,3%. [Báo cáo dự án](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/docs/05-ket-qua.md) có dự báo 548 ngày, chưa đánh giá trọn khoảng đó. [Danh mục dữ liệu](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/77129149c0d561ecad8f582ffc13b87a3442ca88/data/README.md) nêu phạm vi dữ liệu có thể tải để đối chiếu.

## 3. Nghe Tổ

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-hive) · [Nhật ký dự án](https://app.notion.com/p/Ph-n-lo-i-m-thanh-t-ong-71f9a2d45069831b8726812e0b46d84c) · [Phiên bản mã nguồn `4711ecf9`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/4711ecf91bba69c08fac63520215ba71c43f4db8)

**Khi giữ riêng từng tổ để kiểm tra, AUROC đạt 0,81. Khi giữ riêng cả đợt ghi, chỉ số còn 0,59.** Bản 2.0.0 dùng 118 giờ âm thanh từ 4 tổ trong 2 đợt lấy ong chúa. Trong 1.184 bản ghi theo giờ, 417 bản ghi thuộc giai đoạn mất chúa hoặc chúa mới chưa được đàn chấp nhận.

| Phần được giữ riêng | AUROC sau khi gộp 24 giờ | Khoảng ước lượng theo ngày |
| --- | ---: | ---: |
| Từng tổ | 0,81 | 0,70–0,91 |
| Từng máy ghi, hai chiếc cùng kiểu | 0,69 | 0,56–0,82 |
| Cả đợt ghi | 0,59 | 0,45–0,73 |
| Trại khác, ở Montréal, Canada | 0,56 | 0,45–0,73 |

**Cách kiểm tra.** Trong [kết quả mô hình](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/final.json), mở `protocols`, đọc trường `own_mark_day` của `hive`, `device` và `cohort`. So sánh `auroc`, `ci_low`, `ci_high`, `n` và `n_alarm`. Ở phép thử đổi máy ghi, một trong bốn tổ bị xếp ngược. [Nhật ký huấn luyện](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4711ecf91bba69c08fac63520215ba71c43f4db8/reports/nhat_ky_huan_luyen.md) mô tả cách thiết lập mốc âm thanh của từng tổ và gộp điểm theo thời gian.

**Lời nhắc tới sau bao lâu.** Khi chạy lại luật nhắc trên sổ của bốn tổ, cả bốn lần mất chúa đều được nhắc, sau 5, 20, 39 và 45 giờ. Đổi lại, 6 trong 16 lời nhắc là nhầm. Bảng từng tổ nằm trong [tài liệu Trạm ở trại](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/cf0ac786432d7c07e6f41527b915284b744b11a5/docs/tram_o_trai.md). Dòng Montréal đem nguyên mô hình sang 3 tổ khác, 1.315 bản ghi được chấm, theo [README bản ngày 26/12/2026](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/cf0ac786432d7c07e6f41527b915284b744b11a5/README.md). Hướng dẫn tám động tác mở tổ trên trang của dự án lấy từ tài liệu nuôi ong, chưa có người nuôi nào dùng thử ngoài trại.

**Hai chỗ yếu đo thêm ngày 26 và 27/12/2026.** Nhóm phủ tiếng mưa và tiếng gió do máy tính dựng lên 1.222 bản ghi thật. Mưa to ngang tiếng ong trong sáu giờ làm đèn đổi màu ở 53 trong 100 giờ, gió thì 16. Chưa có bản ghi mưa thật nào để thử. Nhóm cũng cho chọn một trong 24 con số mà không nhìn tổ đem chấm: ở tổ lạ được 0,67, kém mô hình; ở máy ghi lạ được 0,69, ngang mô hình. Xem câu 7 và câu 27 của [tài liệu phản biện](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/4242e49b4fb4fea25bdc69fa2f2d487956da8547/docs/phan_bien.md).

**Lấy tiếng lúc khỏe vào lúc khác.** Con số 0,81 dùng mười hai giờ đầu của mỗi tổ. Ngày 27/12/2026 nhóm chấm lại với mười hai giờ khỏe liền nhau bất kỳ, 66.330 cách chọn: ở giữa là 0,76, chín phần mười số cách nằm giữa 0,64 và 0,84. Hai lần lấy mốc của cùng một tổ cho đèn khác màu ở 36 trong 100 giờ. Tiếng ong nội (*Apis cerana*) cao hơn ong ngoại; kéo tiếng lên cao như vậy thì đèn đổi màu ở 27 trong 100 giờ, nên trang của dự án không thắp đèn cho ong nội. Xem câu 34 và câu 40 của [tài liệu phản biện bản 2.1.0](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/f94c3a6c9d46a43bdb8118d566f8dcbb5b7695f7/docs/phan_bien.md).

**Giới hạn.** AUROC đo khả năng xếp giờ có vấn đề cao hơn giờ ổn định. Khi giữ riêng một tổ, dữ liệu huấn luyện vẫn có thể chứa tổ cùng đợt ghi. Khoảng ước lượng khi giữ riêng cả đợt chứa mức ngẫu nhiên 0,50. Cần thêm đợt ghi độc lập trước khi đánh giá khả năng áp dụng tại trại mới.

## 4. AttendSift AI

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-attend) · [Nhật ký dự án](https://app.notion.com/p/AttendSift-AI-c0a9a2d450698389949d014128fe06c3) · [Phiên bản mã nguồn `8e283a26`](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/tree/8e283a26d2b0e8a7f78453306e3547b2d151356e)

**Khi AI đọc sai một tin, 0/4.800 tin giả lập để riêng có cái sai lọt vào bảng công. Bản trước để lọt 63,1%.** Nhóm dựng tin có sẵn đáp án, cho một AI mô phỏng trả lời sai đúng một chỗ, rồi đưa qua nguyên đường ống của ứng dụng. “Lọt” gồm cả trường hợp giờ công mất đi mà không ai được nhắc.

| Tin giả lập, ngày 27/12/2026 | Số tin | Dùng thẳng AI | Bản trước | Bản này | Phải chờ người duyệt ở bản này |
| --- | ---: | ---: | ---: | ---: | ---: |
| Câu theo mẫu trong quy tắc | 4.854 | 83,5% | 0,1% | 0 | 34,2% |
| Câu nói tự do dùng khi phát triển | 7.200 | 100% | 46,8% | 0 | 27,1% |
| Câu nói tự do để riêng | 4.800 | 100% | 63,1% | 0 | 87,5% |
| Dự định, câu hỏi, hai người trong một câu | 2.600 | 100% | 21,5% | 0 | 94,4% và 100% |

**Cách kiểm tra.** Đọc [cách đo](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/27587b8fc4242ad25b40fc161a5eb0d85dd20639/docs/DO_LOI_AI.md), [kết quả trước và sau](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/27587b8fc4242ad25b40fc161a5eb0d85dd20639/docs/verification/ai-errors-2026-12-27.json) và chạy lại [`tools/measure_ai_errors.py`](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/27587b8fc4242ad25b40fc161a5eb0d85dd20639/tools/measure_ai_errors.py). Dòng cuối gộp 1.800 tin dùng khi phát triển và 800 tin để riêng.

**Giới hạn.** AI trong phép đo là mô phỏng, câu do nhóm viết, mỗi tin một lỗi. 0 tin lọt ở đây không có nghĩa là không bao giờ lọt. Tỉ lệ đọc đúng trên tin nhắn thật chưa được đo.

**Bản ngày 21/10/2026 có 542 kiểm thử đạt và 1 bỏ qua.** Ở chế độ có danh sách nhân sự, Excel có 5 trang tính gồm tin gốc, chấm công, tổng kết, các dòng cần kiểm tra và phần riêng cho cộng tác viên.

**Cách kiểm tra.** Đọc `source_tests_passed` và `source_tests_skipped` trong [bản ghi ngày 21/10](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/docs/verification/chamcongmautrang-2026-10-21-phan-loai.json#L6-L7). [Ca kiểm thử hồi quy](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/tests/test_public_regressions.py#L26-L65) minh họa cách xử lý hai nhân viên trùng tên và kiểm tra tên từng trang tính. Tin nhắn mẫu trên website và cách xếp bốn dòng công lấy từ [dòng 35 đến 48](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/tests/test_public_regressions.py#L35-L48). [Trình xuất Excel](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/src/utils/excel_export.py#L282-L284) gọi [hàm tạo trang CTV](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/src/utils/personnel_excel.py#L52) khi bật chế độ nhân sự.

**Giới hạn.** [Hướng dẫn kiểm thử](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/blob/8e283a26d2b0e8a7f78453306e3547b2d151356e/docs/TESTING.md#L5) còn ghi 429/429 cho ngày 18/10, một lần chạy khác. Các con số kiểm thử phần mềm chưa cho biết tỉ lệ trích xuất đúng tin nhắn hay số giờ tiết kiệm. Dòng chưa rõ người nhận công cần được nhân sự xác minh.

## 5. AI-bproduction

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-video) · [Nhật ký dự án](https://app.notion.com/p/AI-bproduction-6369a2d4506982c6b500813897f9d177) · [Phiên bản mã nguồn `1c731174`](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/tree/1c731174b21e6edbafdd672b9ce66dd4ae856861)

**Phiếu yêu cầu hỗ trợ 9 loại video bằng tiếng Việt, Nhật và Anh.** Phiên bản ngày 04/12/2026 có 60 câu hỏi dùng chung. Mỗi loại được gán 24–28 câu trước khi áp dụng điều kiện hiển thị.

| Nội dung | Cách kiểm tra |
| --- | --- |
| Biểu mẫu | Đếm các phần tử `loai`, `cau_hoi` trong [bộ câu hỏi](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/cau_hoi.json) và đọc [danh sách ngôn ngữ](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/web/ngon-ngu.js#L10) |
| 32 loại lỗi | Trong [mã rà soát](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py), có 28 mã trực tiếp và [4 mã dùng chung một vòng lặp](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/control.py#L234-L239). Kiểm tra hai mức `block` và `warn`: 8 loại luôn chặn, 19 loại chỉ cảnh báo, 5 loại chặn hoặc cảnh báo tùy trường hợp |
| 5 tiêu chí duyệt cảnh | Xem `CRITERIA` trong [mã kiểm định](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/OpenMontage/workshop/quality.py) để đối chiếu sản phẩm, chuyển động, chữ, tính nhất quán và yêu cầu của cảnh |
| 182 kiểm thử web đạt, 3 bỏ qua | [Kết quả ngày 05/12/2026](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/README.md#L381-L384) ghi lần chạy trên SQLite tạm. Ba ca đọc mã QR cần OpenCV theo [hướng dẫn của web](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/web-b-productions/README.md#L415) |

**Giới hạn.** [Báo cáo rà soát](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/blob/1c731174b21e6edbafdd672b9ce66dd4ae856861/docs/DANH_GIA.md#L32-L48) dùng mô phỏng cuộc gọi Vertex AI. Những phép thử này chưa đo chất lượng phim, chi phí mỗi lần dựng hay số vòng chỉnh sửa với khách hàng.

## 6. TTS Manager

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-intern) · [Nhật ký dự án](https://app.notion.com/p/TTS-Manager-Qu-n-l-th-c-t-p-sinh-3d09a2d450698201a56681a1526034eb) · [Phiên bản mã nguồn `5ffd3593`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/5ffd35931f748595f1c2be519a29f9c43e0cb39d)

**379 ca mô phỏng cho thấy lỗi đếm thừa buổi ở người dừng thực tập sớm.** Sau khi giới hạn phép đếm tại ngày dừng, cả ba trường kết quả khớp với bộ tính độc lập trên cùng 20.000 ca.

| Trường đối chiếu | Trước sửa | Sau sửa |
| --- | ---: | ---: |
| Ngày kết thúc | 20.000/20.000 | 20.000/20.000 |
| Số buổi cần hoàn thành | 20.000/20.000 | 20.000/20.000 |
| Số buổi đã làm | 19.621/20.000 | 20.000/20.000 |

**Cách kiểm tra.** [Báo cáo tháng 12/2026](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/KET-QUA.md#L5-L35) ghi cách chạy lại trên bản web, bản máy tính và Apps Script. [Trình sinh ca](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/tao-ca.py#L6) dùng hạt giống `20261207`. So sánh [mốc ngày dừng trong Code.gs](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/apps-script/Code.gs#L366-L376) với [bộ tính viết riêng bằng Python](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/bo-tinh-doc-lap.py#L64-L84).

**Lịch nhân sự gõ tay, ngày 27/12/2026: 14/24 câu để riêng bị đọc sai mà không báo, nay còn 0/24.** Bản trước đọc “Sáng T2-T6” thành cả ngày, nên người vào làm 07/12/2026 được báo kết thúc 12/02/2027, sớm hơn quy định 62 ngày.

| Bộ câu | Bản trước đọc đúng | Bản trước sai mà không báo | Bản 1.14.2 đọc đúng | Bản 1.14.2 sai mà không báo | Bản 1.14.2 hỏi lại |
| --- | ---: | ---: | ---: | ---: | ---: |
| 62 câu dùng khi sửa | 20/62 | 40 | 62/62 | 0 | 0 |
| 24 câu để riêng | 9/24 | 14 | 24/24 | 0 | 0 |
| 20.000 câu sinh ngẫu nhiên | 4.068 | 13.777 | 18.395 | 0 | 1.605 |

[Cách đo](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/16c4aa026e0318c7c5d0118d839e96e1fd05849a/kiem-chung/KET-QUA.md#lịch-viết-tay-27122026), [kết quả](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/16c4aa026e0318c7c5d0118d839e96e1fd05849a/kiem-chung/ket-qua-doc-lich.json) và [danh sách câu](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/16c4aa026e0318c7c5d0118d839e96e1fd05849a/kiem-chung/lich-viet-tay.json) nằm trong kho. Trong 1.605 câu hỏi lại, câu nào cũng có hai cách hiểu, như “T2, T4, T7 sáng”. Bộ để riêng được viết và khóa bằng một commit trước lần chạy đầu; lần đầu đúng 23/24, câu còn lại được sửa sau. Câu do nhóm viết và sinh ra, chưa đo trên bảng tính thật. Bản máy tính chưa có phần sửa này.

**Giới hạn.** Các bản dùng chung 20.000 ca giả lập và cùng đầu vào ngày nghỉ. Cần thử Code.gs 1.14.2 trên bảng tính thật. [Dự báo nhân sự 12 tuần](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/web/app.js#L401-L402) tính số người theo lịch vào và kết thúc đã nhập, nên phụ thuộc vào mức độ cập nhật của hồ sơ.

## 7. Khánh AI Notebook

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-pdf) · [Nhật ký dự án](https://app.notion.com/p/Kh-nh-AI-Notebook-2759a2d4506982cca336811d545effdb) · [Phiên bản mã nguồn `401adef7`](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/tree/401adef7ff9995b2e4f856fb7f98c19b08f1dc00)

**Bản 2.1, ngày 27/12/2026: hỏi bằng lời của mình.** Phần mềm trả dấu và sửa chữ gõ sai cho câu hỏi, so theo chữ bằng BM25 và so theo nghĩa bằng multilingual-e5-small chạy trên máy. Kết quả nằm trong [báo cáo đo](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/401adef7ff9995b2e4f856fb7f98c19b08f1dc00/docs/BENCHMARK.md).

57 câu hỏi như khi nói chuyện trên một tài liệu có thật, [viết và khóa lại](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/401adef7ff9995b2e4f856fb7f98c19b08f1dc00/scripts/evaluate_questions_kiem_tra.json) trước khi sửa phần tìm kiếm:

| Phép đo | Bản trước | Chỉ so chữ | Chữ và nghĩa |
| --- | ---: | ---: | ---: |
| Có đoạn đúng trong 5 kết quả đầu | 24/45 | 42/45 | 45/45 |
| Đoạn đúng đứng ngay đầu | 22/45 | 30/45 | 30/45 |
| Recall@5 | 0,489 | 0,870 | 0,959 |
| MRR | 0,507 | 0,750 | 0,803 |
| Tài liệu không có đáp án, ứng dụng nhận ra | 8/12 | 8/12 | 8/12 |

578 câu hỏi công khai do người khác viết (nửa lẻ của XQuAD-vi), tỉ lệ đoạn đúng đứng đầu: 96,0% khi gõ nguyên văn, 95,2% khi gõ không dấu, 95,5% khi sai một chữ. Chỉ so nghĩa mà không trả dấu thì câu không dấu tụt từ 94,5% xuống 31,1%, trả dấu trước thì lên lại 92,4%.

83 câu của bộ phát triển, là bộ đã dùng để chọn trọng số: mở đúng mục 26/26 câu, bản trước 25/26.

**Cách kiểm tra.** Trong kho dự án, chạy `python scripts/evaluate.py --details` và `python scripts/evaluate_xquad.py`. Cột “Chỉ so chữ” chạy lại được ngay trong trình duyệt ở [bản chạy thử](https://giakhanh22102004abcd-cmyk.github.io/demo/pdf/), nút “Chạy lại 140 câu hỏi”. Recall@5 đo phần đoạn liên quan xuất hiện trong năm kết quả đầu. MRR đo thứ hạng nghịch đảo trung bình của kết quả đúng đầu tiên.

**Giới hạn.** Hai bộ câu hỏi đều nhỏ và do phía dự án soạn. Mỗi lượt hỏi áp dụng cho một tệp PDF có lớp chữ. Biết là tài liệu không có đáp án vẫn yếu: 8/12 câu, khoảng một nửa trên XQuAD-vi. Trên máy 2 nhân không có card đồ họa, một câu hỏi tính cả chữ lẫn nghĩa mất 27 ms với tài liệu 200 trang, sau lần đọc đầu tiên 20 giây. [Bộ kiểm thử](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/blob/401adef7ff9995b2e4f856fb7f98c19b08f1dc00/README.md) có 636 ca, 635 đạt và 1 bỏ qua.

## 8. Stroke Risk Explainer

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-health) · [Nhật ký dự án](https://app.notion.com/p/Stroke-Risk-Explainer-f539a2d45069836bbbc0014ea7b398a5) · [Phiên bản mã nguồn `3ee4736c`](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/3ee4736c0221f10983fa7397618dc5d52da14116)

**Suất khám có hạn thì nên mời ai trước?** Phép thử dùng 83.382 người đang đi làm trong khảo sát năm 2025, trong đó 1.224 người từng đột quỵ. Ba cách xếp danh sách nhận cùng số suất: 4.169 người, bằng 5% danh sách.

| Cách xếp danh sách | Tìm ra / 1.224 người từng đột quỵ | Tỉ lệ | Khoảng tin cậy 95% | Vẽ trên trang |
| --- | ---: | ---: | ---: | ---: |
| AI của dự án | 400 | 32,7% | 29,9–35,2% | 33/100 |
| Đếm yếu tố nguy cơ | 312 | 25,5% | 22,9–28,0% | 25/100 |
| Xếp theo tuổi | 212 | 17,3% | 15,1–19,2% | 17/100 |

Khi mời được 37% danh sách, đếm yếu tố nguy cơ chỉ còn kém 1,8 điểm phần trăm. Hai phép so được thêm sau khi nhóm đã xem dữ liệu năm 2025, nên nhóm lặp lại trên 344.224 người của các năm 2019, 2021, 2023 và kết quả cùng chiều: 31,4%, 24,4% và 17,1%. Số liệu lấy từ [báo cáo mục tiêu](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/reports/goal_report.md) và [bảng số lượng](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/reports/tables/goal_capacity.csv), [bản mã nguồn 2.2](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/af91a063f6951b6a4db0e70b2f26ac7be3ccc573).

**Bài toán nghiên cứu là xếp hạng hồ sơ theo tiền sử đột quỵ tự khai trong khảo sát Hoa Kỳ.** Nhóm dùng 647.463 hồ sơ các năm 2019, 2021 và 2023 để phát triển mô hình, sau đó phân tích 162.637 hồ sơ đủ điều kiện của năm 2025. Kết quả dưới đây dùng cùng ngưỡng điểm 3,5% và chưa áp trọng số khảo sát.

| Nhóm | Hồ sơ đạt ngưỡng | Có tiền sử tự khai trong nhóm đạt ngưỡng / tổng có tiền sử | Độ nhạy | Tỉ lệ có tiền sử trong nhóm đạt ngưỡng |
| --- | ---: | ---: | ---: | ---: |
| Toàn bộ 162.637 người | 56.803 | 5.125 / 6.396 | 80,1% | 9,0% |
| 83.382 người đang đi làm | 12.715 | 676 / 1.224 | 55,2% | 5,3% |

**Cách kiểm tra.** Trong [bảng theo tình trạng việc làm](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/tables/test_2025_by_employment.csv), so sánh hai mẫu số. Với toàn bộ mẫu, độ nhạy bằng `5.125 / 6.396`. Tỉ lệ có tiền sử trong nhóm đạt ngưỡng bằng `5.125 / 56.803`. [Kết quả có trọng số khảo sát](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/tables/test_2025_weighted.csv) cho độ nhạy 77,4% trên toàn mẫu. Xem thêm [quy trình kiểm định](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/docs/02_huan_luyen_va_kiem_dinh.md) và [mô tả mô hình](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/model_card.md).

**Ba hồ sơ mẫu trên website.** Biểu đồ lấy số từ [bảng giải thích TreeSHAP](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/3ee4736c0221f10983fa7397618dc5d52da14116/reports/tables/local_explanation_examples.json). Mốc so sánh là điểm trung bình 4,19%. Dòng “Các câu trả lời khác” gộp những đóng góp nhỏ còn lại.

| Hồ sơ mẫu | Điểm | Câu trả lời ảnh hưởng nhiều nhất |
| --- | ---: | --- |
| Nữ, 35 tuổi, không bệnh nền | 0,35% | Tuổi: −1,13 điểm phần trăm |
| Nam, 58 tuổi, tăng huyết áp, hút thuốc | 5,36% | Tăng huyết áp: +1,39 điểm phần trăm |
| Nam, 76 tuổi, từng nhồi máu cơ tim | 26,81% | Từng nhồi máu cơ tim: +9,04 điểm phần trăm |

**Giới hạn.** Nhóm đã xem kết quả năm 2025 trước lần điều chỉnh quy tắc cuối. Mẫu khảo sát tại Hoa Kỳ chưa đủ để suy rộng sang người lao động Việt Nam. Dự án chỉ minh họa phân tích dữ liệu và giải thích điểm mô hình, không dùng để dự báo đột quỵ tương lai, chẩn đoán hoặc ra quyết định y khoa.

## 9. YOLO11 phát hiện người và vùng đầu

[Dự án trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an-yolo) · [Bài thực hành trên Notion](https://app.notion.com/p/YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372)

Dự án thứ chín là bài thực hành thị giác máy tính về phát hiện người, vùng đầu và ước lượng khoảng cách tương đối. Quy trình của nhóm nằm trong bài trên Notion. Mô hình nhóm tự huấn luyện, kho mã và tập đánh giá chưa công bố, nên hồ sơ không nêu độ chính xác của mô hình đó.

**Phép đo dưới đây là của [bản chạy thử trên website](https://giakhanh22102004abcd-cmyk.github.io/demo/yolo/index.html).** Bản này dùng YOLO11n-pose có sẵn của Ultralytics và cách xếp gần xa theo kích thước. Ảnh thử là 120 cảnh phố dựng bằng 3D, có 580 người đứng cách máy ảnh từ 2,6 đến 15 m, nên khoảng cách thật được biết trước.

| Cách đo kích thước | Cặp người xếp đúng thứ tự | Tỉ lệ khoảng cách lệch (trung vị) | Chín phần mười số người lệch dưới |
| --- | ---: | ---: | ---: |
| Chỉ chiều cao khung | 622 / 688 (90,4%) | 11,9% | 43,7% |
| Thêm chiều dài thân khi không thấy chân | 657 / 688 (95,5%) | 6,9% | 21,6% |

| Người đứng thoáng, cách máy ảnh | Tìm thấy |
| --- | ---: |
| Dưới 9 m | 347 / 349 |
| Từ 9 đến 12 m | 54 / 89 |
| Trên 12 m | 12 / 66 |

Thêm 76 người bị che hoặc nằm sát mép ảnh, tìm thấy 25 người. Có 3 khung không trúng ai. Phố có cửa hàng, cây và biển hiệu nên người đứng xa dễ lẫn vào phía sau.

**Cách kiểm tra.** `node scripts/yolo/make.mjs` dựng các cảnh từ công thức cố định trong `scripts/yolo/plan.js`. `python scripts/yolo/measure.py` cho mô hình xem ảnh rồi in lại các số trên. Bản trong trình duyệt giữ trọng số ở 8 bit: trên 40 cảnh, cả 158 người mà bản Python tìm thấy đều có ở bản này, độ chồng khung trung vị 0,993.

**Giới hạn.** Người trong cảnh 3D chỉ có hai chiều cao, 1,63 m và 1,72 m, và ánh sáng tốt. Ảnh đường phố thật có trẻ em, người ngồi, đám đông và trời tối, nên cần đo riêng. Khoảng cách chỉ là tỉ lệ, chưa đổi ra mét.

## 10. [Hỗ trợ sơ cứu hóc dị vật](https://giakhanh22102004abcd-cmyk.github.io/#du-an-m1)

Đang nghiên cứu.

## Quyết định kỹ thuật và điểm yếu

Trang của mỗi dự án có sơ đồ đường đi của dữ liệu, ba hoặc bốn quyết định kỹ thuật, phần còn yếu và bước tiếp theo. Mỗi ý kèm liên kết “Xem tài liệu gốc” mở đúng mục trong kho mã, ở đúng phiên bản dưới đây.

| Dự án | Phiên bản đã đối chiếu | Tài liệu |
| --- | --- | --- |
| Sầu riêng | [`7307cf60`](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/7307cf60ddf733933a7f1fce3c446bfb19c769a4) | README, phân tích 11 lần huấn luyện, báo cáo ngoài phòng thí nghiệm |
| Nghe Tổ | [`6f540a97`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/6f540a9719ca2f045f1cd187802916f338b92cfb) | README, luật thử ở trại |
| Stroke Risk Explainer | [`2bd21a90`](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/2bd21a9026326e193b8c0f168b18b8c8e53b32b1) | README, tài liệu huấn luyện, báo cáo mục tiêu |
| AttendSift AI | [`27587b8f`](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/tree/27587b8fc4242ad25b40fc161a5eb0d85dd20639) | README, loạt bài thiết kế |
| TTS Manager | [`16c4aa02`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/16c4aa026e0318c7c5d0118d839e96e1fd05849a) | README, báo cáo kiểm chứng |
| Khánh AI Notebook | [`401adef7`](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/tree/401adef7ff9995b2e4f856fb7f98c19b08f1dc00) | Kiến trúc, kết quả đo |
| AI-bproduction | [`4c1ca89a`](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/tree/4c1ca89ab066fd58da860c2cbcf33f0852aa7012) | Báo cáo rà soát, mã kiểm soát |
| Dự báo doanh thu | [`1889db48`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/1889db482ac47049f104fc2562ff744a89335149) | Phương pháp dự báo, kết quả |

Trong sơ đồ, nhãn “AI” chỉ dành cho bước dùng mô hình đã huấn luyện. Bước tính bằng mã viết tay ghi là “Quy tắc”. TreeSHAP không tự học, được xếp vào “AI” vì đọc trực tiếp mô hình LightGBM.

## Mô hình giải phẫu

[Xem trên website](https://giakhanh22102004abcd-cmyk.github.io/#y-sinh)

Hai mô hình giới thiệu hai bài toán y sinh. Mô hình đầu cho thấy máu không tới được một phần não. Mô hình thân trên cho thấy không khí không xuống được phổi. Đây là hình minh họa, chưa được bác sĩ duyệt và không dùng để chẩn đoán, điều trị hay giảng dạy.

**Nguồn hình khối.** Xương, cơ, sụn, thực quản, não, phổi, cây phế quản, tim, các mạch máu lớn cạnh tim và da lấy từ [BodyParts3D 3.0](https://lifesciencedb.jp/bp3d/), © The Database Center for Life Science, giấy phép CC Attribution-Share Alike 2.1 Japan. Các tệp `assets/atlas/head.bin`, `chest.bin`, `muscle.avif`, `bone.avif`, `brain.avif` và `chest.avif` là bản rút gọn, tô màu lại và giữ nguyên giấy phép đó. Mỗi cấu trúc được đặt tên theo mã FMA của bộ dữ liệu.

**Phần dựng thêm.** Bộ dữ liệu không có đủ mạch máu ở đầu, các nhánh của cung động mạch chủ, lưỡi, khẩu cái mềm, nắp thanh môn, dây thanh và lòng đường thở. Những phần này được dựng theo mốc xương và các tài liệu dưới đây. Mạch máu nhỏ được vẽ to hơn thật. Mỡ mặt, tuyến nước bọt và dây thần kinh được lược bỏ để dễ nhìn. Cục máu đông, vùng thiếu máu và dị vật là tình huống minh họa. Vùng não thiếu máu và hai lá phổi được tô xám để dễ nhận ra, đây không phải màu thật của mô. Nhịp thở minh họa kéo dài 4,4 giây.

**Mặt cắt dọc giữa.** Viền da và vòm sọ được tính bằng cách cắt chính các khối da, xương trán, xương đỉnh và xương chẩm trong bộ dữ liệu theo mặt phẳng giữa, nên độ dày da đầu và xương sọ là của mô hình gốc. Đường chia da với mỡ và chia hai bản xương với lớp xương xốp là nét vẽ minh họa. Liềm đại não là phần dựng thêm.

| Nội dung trong mô hình | Tài liệu đối chiếu |
| --- | --- |
| Động mạch cảnh chung chia đôi ở khoảng đốt sống cổ C3 đến C4 | [Nghiên cứu vị trí chỗ chia đôi động mạch cảnh](https://pmc.ncbi.nlm.nih.gov/articles/PMC11246274/) |
| Động mạch cảnh trong không cho nhánh ở cổ, vào sọ qua ống động mạch cảnh của xương thái dương | [StatPearls, động mạch cảnh trong](https://www.ncbi.nlm.nih.gov/books/n/statpearls/article-32265/) |
| Động mạch hàm trên chạy phía sau rồi vào trong cổ xương hàm dưới | [Radiopaedia, động mạch hàm trên](https://radiopaedia.org/articles/4665) |
| Động mạch não giữa hay bị tắc nhất khi đột quỵ do thiếu máu | [StatPearls, đột quỵ động mạch não giữa](https://www.ncbi.nlm.nih.gov/books/NBK556132/) · [StatPearls, động mạch não giữa](https://www.ncbi.nlm.nih.gov/books/NBK526002/) |
| Động mạch não giữa nuôi phần lớn mặt ngoài bán cầu não, trừ dải trên cùng và phần dưới thùy thái dương. Hồi trán trên thuộc động mạch não trước, hồi trán giữa thuộc động mạch não giữa | [Radiopaedia, các vùng tưới máu não](https://radiopaedia.org/articles/1085) · [Bản đồ vùng tưới máu, JAMA Neurology](https://jamanetwork.com/journals/jamaneurology/fullarticle/2702590) |
| Đột ngột méo miệng, yếu tay, nói khó, mất thăng bằng hoặc đau đầu dữ dội là dấu hiệu cần gọi cấp cứu | [CDC](https://www.cdc.gov/stroke/signs-symptoms/index.html) · [Bệnh viện Đa khoa Tâm Anh, gọi 115](https://tamanhhospital.vn/be-fast/) |
| Liệt mặt do tổn thương não thường rõ hơn ở nửa dưới mặt | [StatPearls, liệt mặt](https://www.ncbi.nlm.nih.gov/books/NBK549815/) · [Nghiên cứu năm 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11767383/) |
| Sụn nhẫn là vòng sụn kín duy nhất của đường thở | [Radiopaedia, sụn nhẫn](https://radiopaedia.org/articles/cricoid-cartilage) |
| Khe giữa hai dây thanh là chỗ hẹp nhất của đường thở người lớn | [StatPearls, đường thở](https://www.ncbi.nlm.nih.gov/books/NBK564399/) |
| Dị vật ở thanh quản hoặc khí quản có thể chặn hoàn toàn đường thở | [StatPearls, dị vật đường thở](https://www.ncbi.nlm.nih.gov/books/NBK499941/) |
| Người bị hóc nặng không nói được, không ho hoặc không thở được, thường đưa hai tay ôm cổ | [MedlinePlus, hóc dị vật](https://medlineplus.gov/ency/article/000049.htm) · [Mayo Clinic, sơ cứu khi hóc](https://www.mayoclinic.org/first-aid/first-aid-choking/basics/art-20056637) |
| Khí quản chia đôi ở khoảng đốt sống ngực T4 đến T5. Phế quản chính phải rộng hơn, ngắn hơn và dốc hơn bên trái | [AMBOSS, dị vật đường thở](https://www.amboss.com/us/knowledge/foreign-body-aspiration/) |

**Cách kiểm tra.** Đường đi của động mạch đốt sống được dò qua đúng lỗ ngang của các đốt C6 đến C1 trong bộ dữ liệu. Các nhánh trên mặt não đi theo rãnh não đo từ mô hình. Vùng do động mạch não giữa nuôi được khớp theo tên từng hồi não: hồi trán giữa và dưới, ba phần tư dưới của hồi trước và sau trung tâm, hồi trên viền, hồi góc, hồi thái dương trên và giữa. Mỗi nhãn được đặt bằng cách chiếu tia từ góc nhìn của trang, nên điểm đánh dấu luôn nằm trên phần nhìn thấy của cấu trúc đó.

## Phim 3D trong danh sách dự án

[Xem trên website](https://giakhanh22102004abcd-cmyk.github.io/#du-an)

Mỗi dự án có một phim 3D dài 25 đến 29 giây, chia thành năm bước. Người, đồ vật và khung cảnh được dựng bằng máy tính. Bảng dưới đây ghi rõ phần nào lấy từ dự án và phần nào chỉ để minh họa.

| Phim | Lấy từ dự án | Chỉ để minh họa |
| --- | --- | --- |
| Lá sầu riêng | Màn hình ứng dụng chạy với ảnh mẫu của dự án, trả lời “Thán thư”, độ chắc 99,1% | Camera đặt trong vườn, dải băng khoanh vùng. Vòng khoanh trên lá thể hiện vùng ảnh mà mô hình dựa vào, ứng dụng thật tô nổi vùng này ở mục “Chỗ công cụ nhìn vào”. Hiện người trồng tự chụp và gửi ảnh |
| Tiếng ong | Trang Nghe Tổ bản ngày 25/12/2026, ở cỡ điện thoại, với tổ mẫu S4. Bảng cột là phổ của một đoạn ghi thật ở tổ S4 ngày 28/6/2022, lúc đàn chưa nhận chúa mới: 29 bước thời gian nhân 18 dải tần, đúng 522 cột, bằng số đặc trưng của mỗi phút âm thanh. Khuôn kính là mức của chính tổ đó lúc còn chúa. Vòng 24 đoạn là điểm trung bình của 24 giờ quanh đoạn ghi | Phổ được vẽ lại từ âm thanh để nhìn, không phải 522 đặc trưng mà mô hình tính. Máy ghi gắn phía trước tổ, cảnh mở tổ |
| Tiền sử đột quỵ | Hồ sơ mẫu 0142: 6,3%, mức nền 3,8%, ngưỡng cần lưu ý 3,5%, ngưỡng cao 7,8%. Kéo điểm lên: tăng huyết áp +1,6, hút thuốc +1,5, tuổi +0,9, mỡ máu cao +0,7. Kéo điểm xuống: không trầm cảm −0,5, không bệnh phổi tắc nghẽn −0,4, chưa từng nhồi máu cơ tim −0,3, không đái tháo đường −0,3, 11 yếu tố còn lại −0,6. Các số đã làm tròn nên cộng lại lệch 0,1 so với 6,3%. Mười chín hình tròn bay ra từ tờ hồ sơ là đúng [19 thông tin](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/89a171734651dd23ebaee280e624e48affdde254/docs/01_du_lieu_va_dac_trung.md#6-19-đặc-trưng) của dự án: tuổi, giới tính, BMI, tám bệnh, hút thuốc, rượu bia, vận động, PM2.5, ozone, NO₂, ngày không khí xấu (AQI) và nhiệt độ. Bốn hình đỏ là bốn điều kéo điểm lên. Mô hình triển khai có 300 cây ([tham số](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/c3f0ce1b2e17768643411ddceaaf661c67fb1250/reports/tables/best_params.json)) | Mỗi bàn bi gỗ thay cho một cây quyết định. Đường bi rơi, tỉ lệ ô đỏ và ô xanh chỉ để minh họa, mỗi cây thật có tối đa 19 ô kết quả còn bàn trong phim chỉ vẽ 8. Mặt cân chia đều từ 0 đến 10%, quả cân và bóng bay to theo số phần trăm. Phòng khám và cuộc gặp ở đó là dựng, cả tấm phim phổi trên hộp đèn |
| Hóc dị vật | Mô hình thân trên ở mục Mô hình giải phẫu | Toàn bộ tình huống, cả màn hình gọi điện. Phim không phải hướng dẫn sơ cứu |
| Chấm công | Tin nhắn có hai người tên Quân lấy từ ca kiểm thử của dự án: Minh Quân 120 phút, Đức Quân 120 phút, Lan 30 phút, “Quân” 60 phút chờ xác nhận. Tệp Excel có 5 trang tính | Khung chat trên điện thoại, kệ thẻ chấm công, tên của những người không có trong tin. Việc chọn Đức Quân ở bước xác nhận |
| Lịch thực tập | Mặc định 88 buổi. Số người theo 12 tuần là 7, 6, 5, 5, 5, 5, 4, 3, 3, 3, 3, 2 như trên màn hình mẫu. Trang thông báo trên máy tính của nhân sự cũng là màn hình mẫu | Vị trí ngày nghỉ trên lịch, mức cần 4 người mỗi tuần, lịch treo tường và mô hình trên bàn |
| Tra cứu PDF | Ba trang giấy là sổ tay mẫu của dự án, chia thành 38 đoạn. Câu gõ “nop hoan ung” được trả dấu thành “nộp hoàn ứng” và cho đúng ba đoạn 26, 25 và 36, điểm so chữ là 5,46, 2,85 và 2,59. Thanh đồng dưới mỗi đoạn dài theo điểm. Số trên ba thẻ là các đoạn có từ “nộp”, “hoàn” và “ứng”. [Bản chạy thử](https://giakhanh22102004abcd-cmyk.github.io/demo/pdf/index.html) trả lời giống như vậy | Tủ phích thay cho bảng từ khóa trong máy. Chỉ 16 từ được vẽ khi bay vào ngăn |
| Video quảng cáo | Sản phẩm, sáu cảnh, logo và bảng kiểm định từ phim mẫu “Lam Ngọc” | Buổi chụp ảnh và màn hình máy ảnh, bàn xoay với sáu cảnh thu nhỏ, chai bị méo và mục “Không đạt” trên bảng kiểm. Bảng kiểm trong ảnh gốc ghi góc 1, lần 1 và đạt cả |
| Doanh thu bán lẻ | Chiều cao 120 chồng thùng là doanh thu từng tháng 2013–2022, 12 chồng thùng kính cam là dự báo 2023 cộng theo tháng. Ở cả mười năm, tháng 4, 5 và 6 đều cao hơn trung bình tháng của năm đó ít nhất 26%. Ba cặp chồng thùng trên kệ gỗ là MAE 837.704 → 643.700, 704.202 → 542.232 và 799.740 → 604.593 | Cửa hàng, nhà kho và số thùng trong mỗi chồng |
| Phát hiện người | Các bước của bài thực hành: khung người, khung đầu, so kích thước | Đường phố, xe chờ trước vạch và người trong phim. Biển hiệu chỉ ghi tên chung như “Nhà sách”, “Tạp hóa”. Khung và chùm sáng được tính từ vị trí thật của nhân vật trong cảnh dựng, theo phép chiếu của một máy ảnh có góc nhìn dọc 39 độ. Đây không phải kết quả chạy YOLO11 |

Giờ, sóng và pin ở mép trên màn hình điện thoại được vẽ thêm vào ảnh chụp của ứng dụng.

Phim “Cả 10 dự án trong một phút” ghép từ mười phim trên, mỗi dự án hai cảnh. Phim không thêm hình hay số liệu mới.

### Việc người xem tự thử trong cảnh 3D

Khi xoay 360°, dưới mỗi cảnh có vài việc để thử. Cảnh 3D diễn lại đúng kết quả, câu trả lời hiện bên dưới.

| Cảnh | Người xem làm gì | Kết quả lấy từ đâu |
| --- | --- | --- |
| Lá sầu riêng | Đưa một tấm ảnh thật cho ứng dụng | Trang trả lời chụp từ ứng dụng bản 3.1 chạy với đúng ảnh đó: đốm rong 99,4%, bọ trĩ 99,3%, lá khỏe 99,2%. Với ly cà phê, ứng dụng báo “Không nhận ra cây trong ảnh”. Ba ảnh đầu thuộc tập kiểm thử của dự án |
| Tiếng ong | Nghe tiếng tổ S4 lúc còn chúa, sau khi mất chúa và lúc có chúa mới | Ba đoạn 8,7 giây cắt từ bản ghi CC0 của bộ Smart Bee Colony Monitor. Cột đổi màu khi vang hơn mức lúc còn chúa ít nhất 5 dB: 1, 3 và 119 trong 522 cột. Vòng 24 giờ là điểm trung bình trong sổ của tổ S4, mô hình chưa từng nghe tổ này khi học; điểm vượt vạch 4,9 giờ sau khi chúa bị bắt ra. S4 là tổ máy bắt rõ nhất: các tổ khác được nhắc sau 20 đến 45 giờ. Lệnh `python3 scripts/films/hive-sound.py` dựng lại số liệu và âm thanh |
| Tiền sử đột quỵ | Bỏ tăng huyết áp, hút thuốc hoặc mỡ máu khỏi hồ sơ 0142 | Điểm của tám hồ sơ do mô hình trong `demo/health` tính: 6,33%, giữ nguyên trừ tăng huyết áp 2,9%, trừ hút thuốc 3,59%, trừ mỡ máu 4,26%, trừ cả ba 1,37%. Đây là so các hồ sơ khác nhau, không phải dự đoán hiệu quả điều trị. `node scripts/films/health-data.mjs` tính lại |
| Hóc dị vật | Cho dị vật kẹt ở khí quản, phế quản phải hoặc trái | Kiến thức giải phẫu chung: phế quản chính phải rộng và dốc hơn bên trái ở người lớn, theo [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK499941/). Không phải hướng dẫn sơ cứu |
| Chấm công | Trả lời “Quân” là ai | Số phút cộng theo tin nhắn mẫu: 120 + 60 = 180 phút cho người được chọn |
| Lịch thực tập | Chọn một ngày nghỉ trên lịch | 88 buổi được xếp lại quanh ngày nghỉ, ngày kết thúc dời theo |
| Tra cứu PDF | Gõ câu hỏi của mình, có dấu hoặc không dấu | Chính bộ tìm kiếm trong `demo/pdf/search.js` trả lời trên sổ tay mẫu 38 đoạn |
| Video quảng cáo | Trả lại hoặc cho qua cảnh cái chai bị méo | Minh họa vai trò người duyệt: luật tự động đọc chữ, không nhìn ra hình sai, theo [tài liệu của dự án](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction) |
| Doanh thu bán lẻ | Chọn một tháng để nhập hàng | Doanh thu từng năm 2013–2022 và dự báo 2023 của tháng đó. Nhãn −50% ở tháng 8 các năm lẻ là đợt Urban Blowout trong [phương pháp dự báo](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/blob/1889db482ac47049f104fc2562ff744a89335149/docs/04-phuong-phap-du-bao.md), mô hình giả định năm 2023 vẫn có đợt này. Dữ liệu gốc không ghi đơn vị tiền tệ |
| Phát hiện người | Cho một người đi lại gần hoặc ra xa | Khung, chùm sáng và thứ tự tính lại theo phép chiếu của máy ảnh trong cảnh dựng ở từng bước chân |

Người trong phim là nhân vật của thư viện [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), giấy phép MIT, không phải người thật. Bàn tay theo mẫu của nhóm [W3C Immersive Web](https://github.com/immersive-web/webxr-input-profiles), giấy phép MIT.

Bốn phim ở các cảnh lớn dùng lại các cảnh lá sầu riêng, tiếng ong, tiền sử đột quỵ và hóc dị vật, dựng ở khổ ngang và khổ vuông. Tên và con số hiện trên hình là chữ của trang, lấy từ bảng trên: độ chắc 99,1%, 522 con số từ một phút tiếng ong, 300 cây quyết định, 6,3% so với mức cần lưu ý 3,5% và bốn lý do đẩy điểm lên. Mô hình chấm mỗi người từ 19 thông tin, kể cả tuổi, giới tính và số đo môi trường nơi ở ([mô tả của dự án](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/README.md#L59)).

| Ngoài thực tế | Nguồn |
| --- | --- |
| Nông dân chụp cây bệnh bằng điện thoại để biết tên bệnh | [GSMA, ứng dụng Plantix](https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/blog/detecting-and-managing-crop-pests-and-diseases-with-ai-insights-from-plantix/) |
| Tiếng đàn ong đổi rõ một giờ sau khi mất chúa | [Biology, 2023](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10669568/) |
| Điểm QRISK3 giúp tìm người cần tư vấn về tim mạch, dự báo 10 năm tới | [NICE](https://nice.org.uk/guidance/qs100/chapter/Quality-statement-1-Full-formal-risk-assessment-using-QRISK3) |
| Người bị hóc nặng không nói, không ho được, thường ôm cổ | [MedlinePlus](https://medlineplus.gov/ency/article/000049.htm) |
| Mỗi lượt đọc tin Chatwork tối đa 100 tin | [Chatwork API](https://developer.chatwork.com/reference/get-rooms-room_id-messages) |
| Ngày 24/11 là ngày nghỉ có lương từ năm 2026 | [Thư Viện Pháp Luật, Nghị quyết 28/2026/QH16](https://thuvienphapluat.vn/hoi-dap-phap-luat/ngay-24-11-duoc-nghi-may-ngay-138093476.html) |
| BM25 là cách xếp hạng mặc định của Elasticsearch | [Elastic](https://www.elastic.co/what-is/bm25) |
| Veo nhận tối đa ba ảnh tham chiếu cho một sản phẩm | [Google Cloud](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/video/generate-videos-from-references) |
| Số cùng kỳ năm trước là mốc so sánh cho dữ liệu có mùa vụ | [Forecasting: Principles and Practice](https://otexts.com/fpp3/toolbox.html) |
| Khoảng cách tính từ ảnh phẳng chỉ là ước lượng | [Ultralytics](https://ultralytics.com/blog/how-to-calculate-distance-using-computer-vision-models) |

## Bản chạy thử trên trang

Chín dự án chạy trọn trong trình duyệt. [Thư mục demo](demo/README.md) ghi phiên bản mã của từng bản.

| Bản chạy thử | Điều đã kiểm tra | Giới hạn |
| --- | --- | --- |
| [Nhận bệnh lá sầu riêng](https://giakhanh22102004abcd-cmyk.github.io/demo/leaf/) | Mô hình trong trình duyệt giữ trọng số ở 8 bit, bản gốc giữ 16 bit. Trên 68 ảnh (17 ảnh mẫu của kho, mỗi ảnh thêm bản cắt, xoay và làm tối), hai bản cho cùng kết luận ở 68/68 ảnh, xác suất lệch nhiều nhất 0,026. Với mười ảnh mẫu trên trang, xác suất cao nhất trong trình duyệt lệch bản gốc không quá 0,2 điểm phần trăm. Bước hỏi “trong ảnh có cây không” dùng nguyên tệp 5 KB của dự án: cả 68 ảnh cây đều được nhận, điểm lệch bản gốc nhiều nhất 0,07, và ảnh ly cà phê bị từ chối ở cả hai bản | Con số 97,4% thuộc về mô hình gốc, chưa đo lại trên toàn bộ 2.637 ảnh với bản nhẹ. Mô hình trả lời sai một trong mười ảnh mẫu, trang nói rõ |
| [Xếp thứ tự mời khám đột quỵ](https://giakhanh22102004abcd-cmyk.github.io/demo/health/) | Chép nguyên trang của dự án. Bộ kiểm thử của dự án giữ cho trang này cho cùng con số với phần mềm. Hồ sơ nhập vào được tính ngay trong trình duyệt | 50 người trong danh sách là hồ sơ mẫu. Hình cơ thể 3D từ Z-Anatomy chỉ để minh họa. Không dùng để chẩn đoán |
| [Tra cứu PDF](https://giakhanh22102004abcd-cmyk.github.io/demo/pdf/) | Phần tìm theo chữ của bản 2.1, gồm cả trả dấu và sửa chữ, viết lại từ Python sang JavaScript. Với 140 câu hỏi có nhãn và 1.000 câu tạo ngẫu nhiên, hai bản trả lời giống hệt ở 1.140/1.140 câu, điểm lệch dưới 0,0001. Chạy lại 140 câu trong trình duyệt ra đúng cột “Chỉ so chữ” của báo cáo: 42/45, 30/45, 8/12 và 26/26. Kiểm tra bằng `node scripts/pdf.mjs` | Chưa có phần so theo nghĩa vì mô hình nặng 135 MB. Tệp của người xem được đọc bằng pdf.js thay cho PyMuPDF. Ba tệp mẫu đọc ra 134/134 đoạn văn giống bản Python. Trên tám tệp khác xuất từ Word, Chrome và LaTeX, 91–100% đoạn văn giống, khác nhiều nhất ở bảng biểu. Chưa cắt riêng từng hình như ứng dụng gốc |
| [Chấm công từ tin nhắn](https://giakhanh22102004abcd-cmyk.github.io/demo/attend/) | Chạy nguyên các tệp Python của dự án về đối chiếu tin gốc, nhận diện nhân viên, kiểm tra và xuất Excel. Trên 240 tin tạo ngẫu nhiên, 387 dòng công giống hệt khi chạy bằng Python thường. Tệp Excel có đủ năm trang. Phần “Nếu AI đọc sai một tin” dựng câu trả lời của AI từ kết quả đúng, làm sai một chỗ rồi đưa qua cùng các luật. Kiểm tra bằng `node scripts/attend/check.mjs` | Không gọi mô hình AI, nên câu viết tự do có thể phải chờ người xem hoặc chưa ra dòng nào. Tin và tên người là giả |
| [Soát cảnh video](https://giakhanh22102004abcd-cmyk.github.io/demo/video/) | Chạy nguyên `control.py` cùng các tệp nó dùng. Trên 180 cảnh tạo ngẫu nhiên, lỗi báo ra và câu lệnh gửi đi giống hệt khi chạy bằng Python thường. Kiểm tra bằng `node scripts/video/check.mjs` | Không dựng video. Luật tìm theo từ ngữ nên có thể bỏ sót ý viết cách khác |
| [Nghe Tổ](https://giakhanh22102004abcd-cmyk.github.io/demo/hive/), [bán lẻ](https://giakhanh22102004abcd-cmyk.github.io/demo/retail/), [TTS Manager](https://giakhanh22102004abcd-cmyk.github.io/demo/intern/) | Chép nguyên mã từ kho dự án. TTS Manager chạy ở chế độ dữ liệu mẫu có sẵn của ứng dụng, tên thực tập sinh là tên giả | Giao diện chỉ có tiếng Việt |

## Đối chiếu tin tuyển dụng

[Ô dán tin](https://giakhanh22102004abcd-cmyk.github.io/#tuyen-dung) tìm 130 yêu cầu theo từ khóa, bằng tiếng Việt và tiếng Anh. Ô tìm dự án và ô hỏi nhanh dùng chung danh sách đó: gõ “LLM” là thấy từng dự án đã làm gì với mô hình ngôn ngữ, kèm đoạn mã; gõ “Kubernetes” thì trang nói thẳng hồ sơ chưa có. Yêu cầu chỉ được ghi “đã làm” khi có tệp mã hoặc kết quả của dự án để dẫn tới. Khi dự án mới đáp ứng một phần, trang ghi rõ phần thiếu, ví dụ Khánh AI Notebook có bước tìm đoạn nhưng chưa sinh câu trả lời. Kỹ năng chỉ có chứng chỉ nằm ở nhóm “đã học”. Trang không chấm điểm phần trăm và nhắc người đọc rằng cách so từ khóa có thể bỏ sót.

Đề tài hóc dị vật đang nghiên cứu nên không được dùng làm bằng chứng cho yêu cầu nào.

---

[Đặng Gia Khánh](https://giakhanh22102004abcd-cmyk.github.io/) · [Liên hệ](https://giakhanh22102004abcd-cmyk.github.io/#lien-he) · [GitHub](https://github.com/giakhanh22102004abcd-cmyk)
