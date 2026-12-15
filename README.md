# Đặng Gia Khánh · AI Engineer Intern

Portfolio tiếng Việt gồm CV, kinh nghiệm, chín dự án AI và hai mô hình tương tác về nông nghiệp và sức khỏe.

## Chạy trên máy

Mở thư mục gốc của kho và chạy `python3 -m http.server 8080`, sau đó truy cập [trang xem thử](http://localhost:8080). Trang sử dụng HTML, CSS và JavaScript thuần, không cần cài thư viện hay biên dịch.

## Cấu trúc

- `index.html`, `style.css`, `portfolio.css` và `app.js` chứa bố cục, nội dung dự án và điều hướng.
- `bee3d.js`, `flight.js`, `weather.js` và `weather.css` điều khiển đàn ong, mây và giọt nước.
- `models.js`, `brain3d.js` và `vessels.js` dựng mô hình và sơ đồ minh họa.
- `gallery.js` và `gallery.css` điều khiển bộ ảnh cá nhân.
- `contact.js` và `contact.css` tạo thư nháp. Người dùng kiểm tra nội dung và gửi bằng ứng dụng email của mình.
- `assets/` chứa ảnh, biểu tượng, CV và phông chữ kèm giấy phép.

## Cập nhật trang

Để thay CV, cập nhật `assets/Dang-Gia-Khanh-CV.pdf`. Để chỉnh danh mục dự án, sửa `projects` và `highlights` trong `app.js`. Nếu dùng GitHub Pages, thư mục xuất bản là thư mục gốc của nhánh `main`.

## Phạm vi minh họa

Sóng âm và đường bay của ong được mô phỏng. Trang không truy cập micro hay camera của người xem. Mô hình não bộ và sơ đồ mạch máu dùng để minh họa, không cung cấp chẩn đoán.

Thiết kế thùng ong tham khảo [ảnh của Kim Sơ trên Báo Nông nghiệp và Môi trường](https://nongnghiepmoitruong.vn/nuoi-gan-3000-to-ong-du-thu-nhap-moi-nam-3-ty-dong-d779931.html). Sơ đồ đột quỵ tham khảo [Bệnh viện Đa khoa tỉnh Lạng Sơn](https://bvdklangson.com.vn/y-hoc-thuong-thuc/dot-quy-nao-nguyen-nhan-dau-hieu-nhan-biet-va-cach-phong-benh.html) và [WHO](https://www.who.int/vietnam/news/fact-sheets/detail/stroke).
