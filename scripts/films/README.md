# Xưởng phim 3D của trang

Thư mục này chứa mã nguồn của mười phim trong [danh sách dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an). Phim được vẽ từng khung hình bằng three.js, từ chính các mô hình cây sầu riêng, thùng ong, thân người và nhân vật của trang.

| Tệp | Nội dung |
| --- | --- |
| `engine.js` | Máy quay, ánh sáng, biểu tượng và cách vẽ một khung hình tại giây `t` |
| `places.js`, `kit.js` | Vườn, trại ong, văn phòng, thư viện, phim trường, cửa hàng, đường phố và đồ vật dùng chung |
| `man.js`, `wear.js`, `face.js` | Nhân vật của trang: tư thế, tóc, quần áo, khuôn mặt. Vải được tính lại theo từng tư thế để không rách ở khớp. Mắt chớp, lông mày và miệng đổi theo cảnh |
| `leaf.js` … `yolo.js` | Kịch bản của từng phim. `airway.js` là phim của đề tài hóc dị vật |
| `tour.mjs` | Ghép phim “Cả 10 dự án trong một phút” từ mười phim trên |
| `ui` | Ảnh chụp ứng dụng thật, chạy với dữ liệu mẫu của từng dự án. `retail.json` là doanh thu theo tháng và dự báo lấy từ dự án bán lẻ |

Cần có Node.js và ffmpeg. Chạy trong thư mục này:

```bash
npm install
npx playwright install chromium
node make.mjs leaf sheet 1,8,13,18,24
node make.mjs leaf film 17.3
```

Lệnh thứ ba vẽ vài khoảnh khắc để xem trước. Lệnh cuối vẽ cả phim cùng ảnh bìa tại giây 17,3 rồi lưu vào `assets/film`, gồm bản rộng 960 điểm ảnh và bản 1.280 điểm ảnh cho màn hình lớn, sắc nét. Khi đổi độ dài một bước, sửa cả `seconds` trong `films.js` rồi chạy `node scripts/check.mjs` ở thư mục gốc.

Phim “Cả 10 dự án trong một phút” ghép lại từ các phim đã có: `node tour.mjs ../../assets/film ../../assets/film`.

Số liệu nào lấy từ dự án và cảnh nào chỉ để minh họa được ghi trong [KIEM-CHUNG.md](../../KIEM-CHUNG.md#phim-3d-trong-danh-sách-dự-án).
