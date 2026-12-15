# Đặng Gia Khánh · AI Engineer Intern

[**Mở website**](https://giakhanh22102004abcd-cmyk.github.io/) · [CV một trang](https://giakhanh22102004abcd-cmyk.github.io/assets/Dang-Gia-Khanh-CV.pdf) · [Hồ sơ GitHub](https://github.com/giakhanh22102004abcd-cmyk) · [Notion](https://app.notion.com/p/ng-Gia-Kh-nh-Portfolio-AI-Engineer-c419a2d4506983d0a53b01bd12ce4331) · [Liên hệ](https://giakhanh22102004abcd-cmyk.github.io/#lien-he)

Tôi ứng tuyển vị trí AI Engineer Intern, tập trung vào AI ứng dụng và tự động hóa cho doanh nghiệp. Bốn công cụ đầu tiên hỗ trợ chấm công, sản xuất video, quản lý lịch thực tập và tra cứu tài liệu. Mỗi dự án có câu hỏi, cách tiếp cận, kết quả, giới hạn và liên kết tới nguồn. Có 9 dự án, trong đó 8 dự án có kho mã riêng. Bài thực hành YOLO11 được trình bày trên Notion.

## Đọc hồ sơ

| Bạn quan tâm đến | Điểm bắt đầu |
| --- | --- |
| Vai trò và kinh nghiệm | [Giới thiệu](https://giakhanh22102004abcd-cmyk.github.io/#ve-toi) · [CV có ảnh](assets/Dang-Gia-Khanh-CV.pdf) · [CV một cột](assets/Dang-Gia-Khanh-CV-ATS.pdf) |
| Dữ liệu và phương pháp | [Dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an) · [Đối chiếu số liệu và phiên bản nguồn](KIEM-CHUNG.md) |
| Mô hình minh họa | [Vườn cây, đàn ong và não bộ](https://giakhanh22102004abcd-cmyk.github.io/#mo-hinh) |
| Trao đổi trực tiếp | [Mời phỏng vấn](https://giakhanh22102004abcd-cmyk.github.io/#lien-he) · [khanhdgqe180087@fpt.edu.vn](mailto:khanhdgqe180087@fpt.edu.vn) · 0974 400 568 |

## Chạy và kiểm tra

Mở thư mục gốc, chạy `python3 -m http.server 8080` rồi mở [trang cục bộ](http://localhost:8080). Trang dùng HTML, CSS và JavaScript thuần. Không cần cài thư viện hay khai báo khóa API.

Chạy `node scripts/check.mjs` để kiểm tra cú pháp, tài nguyên, tệp PDF, số dự án, mã định danh và các đường dẫn nguồn trong tài liệu đối chiếu. Kiểm tra này không tải lại dữ liệu và không chạy lại các mô hình học máy.

## Cập nhật nội dung

1. Chỉnh `projects.js` và [bảng kiểm chứng](KIEM-CHUNG.md) khi có kết quả mới. Giữ nguyên mã định danh như `leaf` để các liên kết từ CV và GitHub còn hoạt động. Mỗi đường dẫn bằng chứng trỏ tới một phiên bản cụ thể.
2. Dùng `index.html` cho phần giới thiệu và thay `assets/Dang-Gia-Khanh-CV.pdf` cùng bản một cột `assets/Dang-Gia-Khanh-CV-ATS.pdf` khi có CV mới. Các README và Notion liên kết đến địa chỉ CV này.
3. Kiểm tra `/#du-an-leaf`, thử cả hai chế độ hiển thị, đóng bằng Escape rồi kiểm tra biểu mẫu. Chọn ngày và giờ theo múi giờ Việt Nam (UTC+7), kiểm tra bản xem trước. Thư chỉ được gửi khi người xem xác nhận trong ứng dụng email.
4. GitHub Pages xuất bản từ thư mục gốc của nhánh `main`. Mỗi lần đổi số liệu, cần đối chiếu lại CV, hồ sơ GitHub và Notion.

## Hiệu năng và khả năng tiếp cận

- Trình duyệt chọn kích thước ảnh theo chiều rộng và mật độ điểm ảnh. Tổng dung lượng ba tệp hoa, tổ ong và vườn cây là **224.420 byte** ở bộ ảnh nhỏ và **832.714 byte** ở bộ gốc. Đây là kích thước tệp, không phải tổng lưu lượng của một lượt truy cập.
- Hai tệp dựng mô hình 3D có tổng kích thước **45.003 byte** trước khi nén. Mỗi tệp chỉ được yêu cầu khi chọn xoay mô hình tương ứng. Trình duyệt hỗ trợ OffscreenCanvas có thể dựng ảnh trong Web Worker. Khi thiếu hỗ trợ, trang dùng Canvas trên luồng chính.
- `performance.js` theo dõi vùng đang hiển thị, trạng thái tab, hộp thoại và nhịp khung hình. Người xem có thể tắt hiệu ứng và xoay mô hình thủ công bằng bàn phím hoặc cảm ứng.
- Kiểm tra ngày 15/12/2026 trên các khung 390, 820 và 1.348 px. Khi kéo, độ chi tiết của cảnh giảm theo thời gian dựng hình và được khôi phục khi dừng. Chưa có dữ liệu Core Web Vitals từ người dùng thực.

## Phạm vi minh họa

Vườn cây và hoa sầu riêng là hình minh họa tạo bằng AI. Khi bật hiệu ứng, mỗi bông có cuống riêng và các sợi nhị đàn hồi. Vị trí chân và vòi của ong quyết định những sợi nào tách ra, độ cong và nhịp trở về sau khi ong rời hoa. Sóng âm và đường bay của ong được mô phỏng. Trang không truy cập micro hay camera của người xem. Mô hình não bộ và sơ đồ mạch máu dùng để minh họa, không cung cấp chẩn đoán.

Thiết kế thùng ong tham khảo [ảnh của Kim Sơ trên Báo Nông nghiệp và Môi trường](https://nongnghiepmoitruong.vn/nuoi-gan-3000-to-ong-du-thu-nhap-moi-nam-3-ty-dong-d779931.html). Sơ đồ đột quỵ tham khảo [Bệnh viện Đa khoa tỉnh Lạng Sơn](https://bvdklangson.com.vn/y-hoc-thuong-thuc/dot-quy-nao-nguyen-nhan-dau-hieu-nhan-biet-va-cach-phong-benh.html) và [WHO](https://www.who.int/vietnam/news/fact-sheets/detail/stroke).

## Tài liệu tham khảo

- [Hướng dẫn trình bày hồ sơ GitHub cho ứng viên](https://docs.github.com/en/account-and-profile/tutorials/using-your-github-profile-to-enhance-your-resume)
- [Harvard College · Viết CV có trọng tâm](https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/)
- [web.dev · Đo trải nghiệm trang bằng Web Vitals](https://web.dev/articles/vitals)
- [MDN · Tùy chọn giảm chuyển động](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
