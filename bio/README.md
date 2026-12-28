<a href="https://giakhanh22102004abcd-cmyk.github.io/bio/"><img width="100%" src="og.jpg" alt="Đặng Gia Khánh, AI Engineer tại Đà Nẵng, mặc vest ngồi trên bậc gỗ cạnh một robot đang vẫy tay; bên dưới là số điện thoại 0941 761 768"></a>

# Trang bio

[Mở trang](https://giakhanh22102004abcd-cmyk.github.io/bio/). Một trang để người ta thấy ngay tôi là ai, số điện thoại bao nhiêu, và liên hệ được liền.

Trang viết bằng HTML, CSS và JavaScript, không dùng thư viện. Căn phòng, robot, con số và năm khối kênh đều vẽ bằng WebGL 2 dưới cùng một điểm nhìn. Máy yếu hoặc không có WebGL 2 thì thấy ảnh tĩnh của đúng căn phòng ấy. Tắt JavaScript thì mọi liên kết vẫn bấm được.

## Tệp nào làm gì

| Tệp | Việc |
| :--- | :--- |
| `index.html` | Chữ, số điện thoại, các liên kết |
| `style.css`, `paper.css` | Bố cục trên màn hình và khi in ra giấy |
| `contact.js` | Các nút, thẻ mã QR, chép số, bản tiếng Anh, dòng "Hôm nay" lấy từ GitHub, và gọi các phần 3D vào |
| `the.js` | Căn phòng: tường, nắng cửa sổ, bậc gỗ, người ngồi, tên trên tường. Nắng theo giờ thật ở Đà Nẵng, tối thì đèn bật (`daylight`) |
| `robot.js`, `voice.js` | Con robot. Những việc nó tự làm lúc rảnh (đi dọc mép bậc, ngồi đung đưa chân, nhảy, gõ máy tính, chụp ảnh chung với Khánh, thổi bong bóng, thả máy bay giấy tới nút Messenger, bước ra khỏi phòng xuống bấm từng con số, trượt ván trên dãy số…) nằm trong `acts`, thứ tự ở `ORDER`; nét mặt ở `MOODS`; cách nó đáp lại khi được xoa đầu, chọc, vuốt, lắc, đập tay ở `poke`, `stroked`, `drop`; quả bóng để khách cầm ném cho nó ở `ball`. Đầu năm dương lịch và Tết nó đội mũ, từ 22 giờ tới 5 giờ sáng (giờ Đà Nẵng) nó đội mũ ngủ (`feast` và `day` trong `contact.js`). Lời nó nói chỉ tải về khi có người bấm "Nghe" |
| `number.js`, `keys.js` | Con số và các nút bằng men |
| `blocks.js` | Năm khối Facebook, Instagram, TikTok, GitHub, Notion |
| `bac-*.webp`, `vest*.webp` | Ảnh tĩnh của căn phòng và ảnh người ngồi |
| `xem/` | Ảnh nhỏ đứng trong danh sách |
| `robot.glb`, `robot.usdz` | Robot để đặt vào phòng bằng AR trên Android và iPhone |
| `sw.js`, `the.webmanifest` | Danh thiếp mở từ màn hình chính, cả khi mất mạng |
| `nguon/` | Chỗ làm ra giọng robot và hai ảnh để chia sẻ |

## Đổi số điện thoại

Số có mặt ở nhiều nơi, đổi thì đổi cho đủ:

1. `index.html`, `contact.js`, `Dang-Gia-Khanh.vcf` và `the.webmanifest`: tìm `0941 761 768` và `941761768`.
2. Ảnh `og.jpg` và `danh-thiep.jpg`: cài Playwright (`npm i playwright`), chạy `node nguon/chia-se.mjs .. <thư mục ra>`, rồi nén ảnh PNG nhận được thành JPG.
3. Giọng đọc: sửa phần `LOI` trong `nguon/noi.py`, chạy lại, chép bốn tệp `robot-vi` và `robot-en` vào đây. Nó tự nghe lại bằng máy và chỉ nhận khi đọc đúng từng chữ số.

Đổi tệp `.js`, `.css` hay ảnh nào thì tăng số `?v=` của tệp ấy ở chỗ gọi nó, để máy của khách lấy bản mới.

## Nguồn

Phông chữ [Be Vietnam Pro](be-vietnam-pro-LICENSE.txt), giấy phép SIL OFL. Giọng của robot là giọng máy, nguồn ghi trong [voice.txt](voice.txt).
