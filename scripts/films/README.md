# Xưởng phim 3D của trang

Thư mục này chứa mã nguồn của mười phim trong [danh sách dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an) và bốn phim ở các cảnh lớn của trang chủ. Phim được vẽ từng khung hình bằng three.js, từ chính các mô hình cây sầu riêng, thùng ong, thân người và nhân vật của trang.

| Tệp | Nội dung |
| --- | --- |
| `engine.js` | Máy quay, ánh sáng, biểu tượng và cách vẽ một khung hình tại giây `t`. `film.cut` là một hoặc nhiều chỗ chuyển cảnh. Cảnh cận khai `soft` trong `camera(t)`: vật trong `self.subject` giữ nét, phần còn lại mờ như qua ống kính |
| `places.js`, `kit.js` | Vườn, trại ong, văn phòng, thư viện, phim trường, cửa hàng và đồ vật dùng chung. Mỗi căn phòng được dựng đúng kích thước thật, vẽ một lần rồi làm mờ nhẹ như ống kính máy ảnh |
| `clinic.js` | Phòng khám trong phim đột quỵ: rèm, giường khám, bảng đo thị lực, hộp đèn xem phim phổi, tủ thuốc |
| `crossing.js` | Ngã qua đường trong phim phát hiện người: mặt đường, vạch kẻ, lề, cây, đèn cho người đi bộ, dãy nhà phố nhìn quanh đủ 360 độ |
| `street.js` | Cảnh phố dùng để đo ở `scripts/yolo`, giữ nguyên để số đo dựng lại được. Không nằm trong phim nào |
| `man.js`, `wear.js`, `face.js` | Nhân vật của trang: tư thế, tóc, quần áo, giày, khuôn mặt, cùng điện thoại và máy tính bảng đúng kích thước thật. Vải được tính lại theo từng tư thế để không rách ở khớp. Mắt chớp, lông mày và miệng đổi theo cảnh. Da mặt được tô theo từng điểm ảnh: môi, lỗ chân lông, mí mắt, chân râu, nếp nhăn theo tuổi. Môi khép kín, da cổ liền xuống ngực và chân cổ đứng yên khi đầu quay. `onto()` đặt máy quay vào mắt người đang cầm máy, `statusBar()` vẽ giờ, sóng và pin trên màn hình điện thoại |
| `hands.js` | Bàn tay: một lớp da liền phủ lên xương, đo theo tay người lớn, có móng và nếp gấp. Mỗi tư thế cầm có tên, chẳng hạn cầm điện thoại, giữ máy tính bảng, chạm màn hình, bắt tay. Góc của từng ngón được tính để đầu ngón chạm đúng mép máy. Da có vân, nếp ở khớp, gân và tĩnh mạch trên mu bàn tay và móng khi nhìn gần, và nối liền với cẳng tay |
| `leaf.js` … `yolo.js` | Kịch bản của từng phim. `airway.js` là phim của đề tài hóc dị vật |
| `live-engine.js` | Vẽ cảnh của một phim ngay trên máy người xem để họ tự xoay, `live.js` ở thư mục gốc gọi tệp này. Phim giữ góc quay của mình, người xem chỉ cộng thêm góc xoay. Mọi cảnh xoay được trọn 360 độ. `self.clearing` cho người xem đi xuyên tán cây, `self.pivot` là điểm mà cảnh xoay quanh. Khi người xem bấm vào một vật, tệp này tìm vật nằm dưới chỗ bấm (bỏ qua ánh sáng, kính, phông nền và những thứ lớn bằng căn phòng) rồi đưa góc nhìn tới đó |
| `opening-plan.js` | Bốn phim ở các cảnh lớn: chỗ đứng của cảnh trong khổ ngang và khổ vuông, độ dài từng bước, lúc hiện từng tên |
| `make.mjs`, `opening.mjs` | Vẽ phim của dự án, vẽ phim ở các cảnh lớn |
| `names.mjs` | Ghi vào `film-names.js` ở thư mục gốc đường đi của từng vật có tên trong phim. Tên, thời điểm và chỗ đặt nhãn sửa tay trong tệp đó, vật khai trong `self.anchors` của kịch bản |
| `plates.mjs` | Vẽ ảnh của từng dự án trong danh sách: chỉ giữ vật chính của phim trên nền trơn |
| `studio.mjs` | Phần chung của ba lệnh trên |
| `tour.mjs` | Ghép phim “Cả 10 dự án trong một phút” từ mười phim trên |
| `ui` | Ảnh chụp ứng dụng thật, chạy với dữ liệu mẫu của từng dự án. `retail.json` là doanh thu theo tháng và dự báo lấy từ dự án bán lẻ. `pdf.json` là kết quả thật của câu hỏi trong phim tra cứu PDF, do `pdf-data.mjs` ghi ra |

three.js bản 0.160 nằm trong `vendor/three-films.min.js`. Cần có Node.js và ffmpeg. Chạy trong thư mục này:

```bash
npm install
npx playwright install chromium
node make.mjs leaf sheet 1,8,13,18,24
node make.mjs leaf film 17.3
```

Lệnh thứ ba vẽ vài khoảnh khắc để xem trước. Lệnh cuối vẽ cả phim cùng ảnh bìa tại giây 17,3 rồi lưu vào `assets/film`, gồm bản rộng 960 điểm ảnh và bản 1.280 điểm ảnh cho màn hình lớn, sắc nét. Khi đổi độ dài một bước, sửa cả `seconds` trong `films.js` rồi chạy `node scripts/check.mjs` ở thư mục gốc.

Phim ở các cảnh lớn dùng lại cảnh của `leaf.js`, `hive.js`, `health.js` và `airway.js`:

```bash
node opening.mjs leaf wide sheet 1,8,13,18,24
node opening.mjs leaf wide film
node opening.mjs leaf square film
node opening.mjs names
```

Hai lệnh `film` lưu phim và ảnh đầu vào `assets/opening`. Lệnh cuối ghi lại vị trí của từng vật có tên vào `opening-marks.js`. Khi đổi độ dài một bước, sửa cả `seconds` trong `opening.js`.

Ảnh trong danh sách dự án lấy từ một khoảnh khắc của phim: `node plates.mjs` vẽ cả mười ảnh vào `assets/works`, `node plates.mjs leaf` chỉ vẽ một ảnh. Vật được giữ lại nằm trong `self.show` của từng kịch bản.

Phim “Cả 10 dự án trong một phút” ghép lại từ các phim đã có: `node tour.mjs ../../assets/film ../../assets/film`.

Số liệu nào lấy từ dự án và cảnh nào chỉ để minh họa được ghi trong [KIEM-CHUNG.md](../../KIEM-CHUNG.md#phim-3d-trong-danh-sách-dự-án).
