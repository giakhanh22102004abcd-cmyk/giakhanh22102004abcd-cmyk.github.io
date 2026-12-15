# Đặng Gia Khánh · AI Engineer Intern

**Nếu một thực tập sinh nghỉ giữa chừng, bảng theo dõi có còn tính đủ buổi cho người đó?** Khi đối chiếu lịch thực tập với một bộ tính Python độc lập, tôi phát hiện 379 tình huống giả lập bị tính thừa. Tôi sửa quy tắc để dừng đếm vào ngày nghỉ thực tế. Ba phiên bản của [TTS Manager](https://giakhanh22102004abcd-cmyk.github.io/#du-an-intern) sau đó đều khớp với bộ tính trên [20.000 tình huống giả lập](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/blob/5ffd35931f748595f1c2be519a29f9c43e0cb39d/kiem-chung/KET-QUA.md).

Tôi phụ trách bộ phận AI tại **B Productions** và ứng tuyển vị trí **AI Engineer Intern**. Đây là mã nguồn website giới thiệu công việc của tôi, từ chấm công theo tin nhắn đến sản xuất video.

[**Mở website**](https://giakhanh22102004abcd-cmyk.github.io/) · [Trao đổi dự án](https://giakhanh22102004abcd-cmyk.github.io/#lien-he) · [Kinh nghiệm](https://giakhanh22102004abcd-cmyk.github.io/#ve-toi) · [CV có ảnh](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV.pdf?v=8) · [CV một cột](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV-ATS.pdf?v=8) · [Hồ sơ GitHub](https://github.com/giakhanh22102004abcd-cmyk) · [Nhật ký trên Notion](https://app.notion.com/p/ng-Gia-Kh-nh-Portfolio-AI-Engineer-c419a2d4506983d0a53b01bd12ce4331)

## Bạn muốn xem gì trước?

| Bạn muốn | Điểm bắt đầu |
| --- | --- |
| Tìm cách giảm việc nhập liệu và rà soát thủ công | [Đối chiếu bảng công với tin nhắn](https://giakhanh22102004abcd-cmyk.github.io/#du-an-attend) · [Tra cứu đúng trang PDF](https://giakhanh22102004abcd-cmyk.github.io/#du-an-pdf) · [Duyệt từng cảnh video](https://giakhanh22102004abcd-cmyk.github.io/#du-an-video) |
| Kiểm tra mã nguồn, cách đo và giới hạn | [9 dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an) · [Số liệu và phiên bản mã nguồn](KIEM-CHUNG.md) |
| Xem camera và micro được đặt ở đâu trong vườn | [Xoay mô hình vườn sầu riêng](https://giakhanh22102004abcd-cmyk.github.io/#mo-hinh) · [Phân loại ảnh cây](https://giakhanh22102004abcd-cmyk.github.io/#du-an-leaf) · [Phân tích tiếng ong](https://giakhanh22102004abcd-cmyk.github.io/#du-an-hive) |

Tám dự án có kho mã riêng. [Bài thực hành YOLO11](https://app.notion.com/p/YOLO11-ph-t-hi-n-ng-i-v-u-9229a2d45069824bb3a48124e712a372) có mô tả trên Notion và chưa công bố tập kiểm thử.

## Cách website hoạt động

Website dùng HTML, CSS và JavaScript thuần. Bạn có thể chạy tại máy bằng Python 3, không cần khóa API. Từ thư mục gốc, chạy lệnh sau rồi mở [localhost](http://localhost:8080).

```sh
python3 -m http.server 8080
```

| Thành phần | Cách triển khai |
| --- | --- |
| Trang chủ | `portfolio.css` dùng đường viền trong `assets/desk-edge.svg` để ghép bàn làm việc vào thung lũng trên màn hình lớn. Đường viền bám theo cốc và máy tính để giữ nét ở chỗ nối. |
| Ong và nhị hoa | `bee3d.js` vẽ thân, cánh và chân ong. `flight.js` cho ba con ong lần lượt bò trên nhị, rung cánh, bay thăm hoa và đậu lại. Chạm một con khi nó đang đậu hoặc đang bay để nó lượn một vòng xa hơn. Một con khác bay về cửa tổ. `blossoms.js` thả nhị và phấn khi ong đậu hoặc khi người xem chạm hoa. |
| Thung lũng | `weather.js` tạo giọt sương. `valley.js` đặt lớp sương trôi, đàn chim, đom đóm và ánh phản chiếu dọc theo con suối phía sau bàn. `leaves.js` xử lý lá rơi khi chạm. |
| Danh sách dự án | `projects.js` lưu nội dung từng dự án. `app.js` mở đúng hồ sơ theo địa chỉ, chẳng hạn `/#du-an-leaf`. `garden.css` lấy từng ảnh thu nhỏ từ lưới 3 × 3 trong `assets/projects-hd.webp`. |
| Cận cảnh | `app.js` hiển thị `assets/field-dusk.webp` ở góc nhìn cố định. Ảnh vườn lúc chạng vạng có độ phân giải 1.536 × 1.024 px. |
| Xoay 3D | Khi người xem chọn xoay vườn cây, `models.js` tải bảng ảnh vật liệu `assets/orchard-surfaces.webp`. Nếu ảnh lỗi, mã tự tạo bề mặt thay thế. Khi kéo xoay, cùng một tập cành, lá, trái, hoa và cỏ được vẽ ở mọi góc nhìn. `brain3d.js` dựng mô hình não bộ riêng. |
| Hiệu năng | `performance.js` chỉ giảm độ phân giải khung hình vườn khi kéo. Lúc dừng, trình duyệt lưu cảnh tĩnh để chỉ vẽ lại ong và màn hình thu âm. Trình duyệt có thể dựng cảnh bằng OffscreenCanvas trong Web Worker hoặc dùng Canvas trên luồng chính. |
| Liên hệ | `contact.js` cho xem trước nội dung và giờ hẹn theo giờ Việt Nam (UTC+7). Bạn xác nhận gửi thư trong ứng dụng email. |

## Kiểm tra khi thay đổi

1. Chạy `node scripts/check.mjs` để kiểm tra cú pháp, tài nguyên, hai tệp CV, mã dự án và đường dẫn trong bảng kiểm chứng. Lệnh này chỉ kiểm tra website. Các phép đo của từng mô hình nằm trong kho mã tương ứng.
2. Mở [hồ sơ phân loại ảnh sầu riêng](http://localhost:8080/#du-an-leaf), đóng bằng Escape rồi thử **Cận cảnh** và **Xoay 3D**. Kéo bằng chuột hoặc chạm, thử phím ← và → khi khung mô hình có tiêu điểm. Dùng phím + và − để phóng to hoặc thu nhỏ, nhấn Home để đặt lại góc nhìn và tỉ lệ.
3. Trên trang chủ, lần lượt bấm vào từng con ong, nhị hoa và lá ở hai mép. Kiểm tra đường bay khi ba con ong cùng rời hoa. Dùng phím Tab và Enter để thử lại.
4. Thử **Tắt hiệu ứng** và tùy chọn giảm chuyển động của hệ điều hành (`prefers-reduced-motion`). Người xem vẫn có thể xoay mô hình thủ công. Kiểm tra phần ghép cảnh, ảnh dự án và bản xem trước thư trên cả điện thoại và máy tính.

## Cập nhật nội dung

- Ghi kết quả, phạm vi dữ liệu và giới hạn vào **TÓM TẮT** của dự án trên Notion trước. Chép đúng số liệu sang `projects.js`, [bảng kiểm chứng](KIEM-CHUNG.md), hồ sơ GitHub và CV. Dẫn đến phiên bản mã đã dùng để đo.
- Cập nhật phần giới thiệu và ba lối vào trong `index.html`. Nội dung này hiển thị ngay cả khi JavaScript chưa tải xong. Giữ nguyên mã dự án như `leaf` và tên hai tệp PDF, gồm [CV một trang](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV.pdf?v=8) và bản một cột, để các đường dẫn từ CV, GitHub và Notion tiếp tục hoạt động.
- GitHub Pages xuất bản từ thư mục gốc của nhánh `main`.

## Phạm vi minh họa và nguồn

Ong lấy mật hoa sầu riêng và góp phần thụ phấn cho cây. Mô hình vườn minh họa cách đặt camera quan sát cây và micro theo dõi tổ ong. Hai dự án ảnh và âm thanh được đánh giá riêng. Hình ảnh vườn và hoa được tạo bằng AI. Đường bay và sóng âm là mô phỏng. Trang không truy cập camera hay micro của người xem.

Mô hình não và sơ đồ mạch máu chỉ dùng để minh họa nghiên cứu. Việc chẩn đoán cần do nhân viên y tế có chuyên môn thực hiện.

Thiết kế thùng ong tham khảo [ảnh của Kim Sơ trên Báo Nông nghiệp và Môi trường](https://nongnghiepmoitruong.vn/nuoi-gan-3000-to-ong-du-thu-nhap-moi-nam-3-ty-dong-d779931.html). Sơ đồ đột quỵ tham khảo [Bệnh viện Đa khoa tỉnh Lạng Sơn](https://bvdklangson.com.vn/y-hoc-thuong-thuc/dot-quy-nao-nguyen-nhan-dau-hieu-nhan-biet-va-cach-phong-benh.html) và [WHO](https://www.who.int/vietnam/news/fact-sheets/detail/stroke).

## Tài liệu tham khảo

- [Hướng dẫn trình bày hồ sơ GitHub cho ứng viên](https://docs.github.com/en/account-and-profile/tutorials/using-your-github-profile-to-enhance-your-resume)
- [Harvard College · Viết CV có trọng tâm](https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/)
- [web.dev · Đo trải nghiệm trang bằng Web Vitals](https://web.dev/articles/vitals)
- [MDN · Tùy chọn giảm chuyển động](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)

**Bạn đang gặp lỗi nào khi làm việc với dữ liệu?** [Gửi một ví dụ hoặc hẹn trao đổi](https://giakhanh22102004abcd-cmyk.github.io/#lien-he).
