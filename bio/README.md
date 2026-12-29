<a href="https://giakhanh22102004abcd-cmyk.github.io/bio/"><img width="100%" src="og.jpg" alt="Đặng Gia Khánh, AI Engineer tại Đà Nẵng, mặc vest ngồi trên bậc gỗ cạnh một robot đang viết chương trình AI giữa hai màn hình ánh sáng; bên dưới là số điện thoại 0941 761 768"></a>

# Trang bio

[Mở trang](https://giakhanh22102004abcd-cmyk.github.io/bio/). Một trang để người ta thấy ngay tôi là ai, số điện thoại bao nhiêu, và liên hệ được liền.

Trang viết bằng HTML, CSS và JavaScript, không dùng thư viện. Căn phòng, robot, con số và năm khối kênh đều vẽ bằng WebGL 2 dưới cùng một điểm nhìn. Máy yếu hoặc không có WebGL 2 thì thấy ảnh tĩnh của đúng căn phòng ấy. Tắt JavaScript thì mọi liên kết vẫn bấm được.

## Tệp nào làm gì

| Tệp | Việc |
| :--- | :--- |
| `index.html` | Chữ, số điện thoại, các liên kết |
| `style.css`, `paper.css` | Bố cục trên màn hình và khi in ra giấy |
| `contact.js` | Các nút, thẻ mã QR, chép số, bản tiếng Anh, dòng "Hôm nay" lấy từ GitHub, và gọi các phần 3D vào. Lời chào ở `welcome`; khách trên máy tính sắp rời trang mà chưa bấm gì thì robot xin khách chép số, một lần |
| `contact.js`, phần `isAbout` | Chấm "Online" / "Off": theo giờ Đà Nẵng, online từ 6 tới 23 giờ (`HOURS`). Muốn tự bật tắt thì đóng hay mở lại [issue #57](https://github.com/giakhanh22102004abcd-cmyk/giakhanh22102004abcd-cmyk.github.io/issues/57) (`SWITCH`): đóng là off tới 6 giờ sáng hôm sau, mở lại là online ngay. Lúc off thì robot đội mũ ngủ, ngồi ngủ và nhắc khách nhắn tin. Dòng nhỏ trên nút "Gọi ngay" cũng đổi theo |
| `the.js` | Căn phòng: tường, nắng cửa sổ, bậc gỗ, người ngồi, tên trên tường. Nắng theo giờ thật ở Đà Nẵng, tối thì đèn bật (`daylight`) |
| `robot.js`, `lab.js`, `voice.js` | Con robot. Những việc nó tự làm lúc rảnh (đi dọc mép bậc, ngồi đung đưa chân, nhảy, gõ máy tính, chụp ảnh chung với Khánh, thổi bong bóng, thả máy bay giấy tới nút Messenger, bước ra khỏi phòng xuống bấm từng con số, trượt ván trên dãy số…) nằm trong `acts`, thứ tự ở `ORDER`; nét mặt ở `MOODS`; cách nó đáp lại khi được xoa đầu, chọc, vuốt, lắc, đập tay ở `poke`, `stroked`, `drop`; quả bóng để khách cầm ném cho nó ở `ball`. Đầu năm dương lịch và Tết nó đội mũ (`feast` trong `contact.js`) và tung hoa giấy (`tosses`); sinh nhật khách hay khách thắng trò chơi thì nó cũng tung. Kính râm (`SHADES`) và ly cà phê sữa đá (`MUG`) hiện ra khi nó cần, ở hai việc `cool` và `sips`. Bộ vest nó mặc nằm ở `SUIT`, `skin`, lông mày ở `brows`; cách nó dùng tay khi đang nói ở `GESTURES`; năm ngón của mỗi tay cử động riêng, các dấu tay (chỉ, hai ngón, giơ ngón cái, nắm tay, bắn tim…) ở `FINGERS`, ghi tên dấu ở cuối `stretch(...)`; cử chỉ đi theo nghĩa câu nói (chỉ vào mình, nhún vai, chắp tay, suỵt, "gọi nhé"…) ở `MIME`; nó được vẽ to hơn căn phòng (1,17 lần trên điện thoại, 1,15 trên máy tính: `grow`) cho rõ tay; lúc nói, miệng tròn hay bẹt theo âm nó đang phát ra (`vowel`, đo ở `ends` trong `voice.js`). Lúc mở trang nó gõ `khanh.py`, chiếu số điện thoại lên rồi ném từng con số xuống đúng chỗ (`throws`), sau đó một bàn tay bằng ánh sáng gõ vào nút "Gọi ngay" (`invites` trong `contact.js`). `lab.js` là đồ nghề của nó: các màn hình ánh sáng máy tính nó chiếu lên (`codes`), ba màn hình kể ba dự án: lá sầu riêng, tiếng ong, khám đột quỵ (`LEAF`, `BEES`, `HEART`; mở bằng `projects` trong `robot.js`), và robot con nó lắp, viết chương trình rồi cho chạy (`builds`). Được bảo "mở Facebook", "chép số"… thì nó nhảy từng chỗ tới đúng nút ấy và bấm (`presses`, đường đi ở `ways`) |
| `ask.js`, `says/` | Nói chuyện với robot: bấm "Hỏi", rồi chọn câu gợi ý, gõ hoặc nói. `KNOWS` là những cách khách hay hỏi, `ANSWERS` là nút đi kèm mỗi câu trả lời, `TRICKS` là những việc nó làm khi được bảo. Nhờ "viết lời nhắn giúp mình" thì nó ngồi viết một lời nhắn cho Khánh theo việc khách chọn hay vài chữ khách gõ (`LETTERS`, `letterOf`); hỏi "đặt lịch hẹn" thì chọn ngày, chọn buổi là có lời nhắn hẹn giờ (`meets`), gõ thẳng "hẹn Khánh 3h chiều mai" cũng được (`timed`), rồi khách chọn gửi bằng Messenger, tin nhắn, email hay chép (`post` trong `contact.js`). Nó hỏi lại thì khách đáp gọn một hai chữ nó cũng hiểu (`REPLIES`). Khách nói tên thì nó nhớ (`nameIn`), lần sau chào bằng tên; khách đặt tên cho nó cũng được. Hai cái tên chỉ nằm trên máy của khách. Bảo "viết chữ …" hay "viết tên mình" thì nó giơ bảng ánh sáng có chữ ấy (`lit`, `beams` trong `robot.js`). Bảo "nhảy đi" thì nó nhảy theo nhạc; nhạc do trang tự chơi, không có tệp nào (`beat` trong `voice.js`, `pops` trong `robot.js`). Bảo "đoán số mình vẽ" thì có một ô để khách vẽ một chữ số, robot nhìn rồi nói đó là số mấy, chắc bao nhiêu phần trăm (`pads`, `guess.js`). Oẳn tù tì ở `THROWS`, `plays`. Bảo nó nhắn lại với Khánh ("nói với Khánh là mình có gọi") hay để lại số điện thoại thì nó viết thành lời nhắn (`relays`). Robot chỉ trả lời bằng những câu đã soạn sẵn, lấy từ nội dung trang này; câu nào không biết thì nó nói là không biết, khách bấm "Gửi cho Khánh" là câu ấy thành lời nhắn. Tiếng nói nằm trong `says/`, chỉ tải câu nào khách nghe câu ấy |
| `guess.js` | Mạng nơ-ron nhỏ đọc chữ số khách vẽ: 11.659 tham số, 20 KB, chỉ tải khi khách chơi, chạy ngay trên máy của khách, không gửi nét vẽ đi đâu. Đọc đúng 98,4% trong 10.000 ảnh thử của MNIST, 97,0% khi các chữ số ấy được vẽ lại bằng nét đều như trong ô của trang. Không giống số nào thì nó nói là không giống. Cách dạy nó nằm trong `nguon/doan/` |
| `number.js`, `keys.js` | Con số và các nút bằng men |
| `blocks.js` | Năm khối Facebook, Instagram, TikTok, GitHub, Notion |
| `bac-*.webp`, `vest*.webp` | Ảnh tĩnh của căn phòng và ảnh người ngồi |
| `robot-doc.webp`, `robot-ngang.webp` | Ảnh chụp robot đang ngồi làm việc, cho máy không vẽ được 3D (`plain` trong `contact.js`) |
| `robot-som.webp`, `robot-som-ngang.webp` | Ảnh robot đang gõ máy, có mặt ngay khi trang vừa mở; robot thật vẽ xong thì vào đúng dáng ấy (`settles` trong `robot.js`) rồi thay chỗ ảnh |
| `xem/` | Ảnh nhỏ đứng trong danh sách |
| `robot.glb`, `robot.usdz` | Robot để đặt vào phòng bằng AR trên Android và iPhone |
| `sw.js`, `the.webmanifest` | Danh thiếp mở từ màn hình chính, cả khi mất mạng |
| `nguon/` | Chỗ làm ra giọng robot (`noi.py` lời giới thiệu, `dap.py` những câu trả lời), hai ảnh để chia sẻ (`chia-se.mjs`), ảnh robot đứng yên (`robot-tinh.mjs`), biểu tượng (`bieu-tuong.mjs`) và robot AR (`ar-anh.mjs` vẽ mặt, áo, biển; `ar.py` dựng hai tệp 3D), và chỗ dạy mạng đoán số (`doan/`: chạy `xuong.py`, `mau.py`, `khac.py` để có ảnh dạy, `day.py` để dạy, `goi.py ../../guess.js` để đóng lại) |

## Đổi số điện thoại

Số có mặt ở nhiều nơi, đổi thì đổi cho đủ:

1. `index.html`, `contact.js`, `Dang-Gia-Khanh.vcf` và `the.webmanifest`: tìm `0941 761 768` và `941761768`.
2. Ảnh `og.jpg` và `danh-thiep.jpg`: cài Playwright (`npm i playwright`), chạy `node nguon/chia-se.mjs .. <thư mục ra>`, rồi nén ảnh PNG nhận được thành JPG. Ảnh `robot-ngang.webp` cũng có số: sửa số trong `nguon/robot-tinh.mjs` rồi chạy `node nguon/robot-tinh.mjs .. .`
3. Giọng đọc: sửa phần `LOI` trong `nguon/noi.py`, chạy lại, chép bốn tệp `robot-vi` và `robot-en` vào đây. Nó tự nghe lại bằng máy và chỉ nhận khi đọc đúng từng chữ số. Câu `number` trong `nguon/dap.py` cũng đọc số, làm lại cùng cách rồi chép vào `says/`.
4. Tấm biển robot ôm trong AR: sửa số trong `nguon/ar-anh.mjs`, chạy nó rồi chạy `nguon/ar.py`, chép `robot.glb` và `robot.usdz` vào đây.

Đổi tệp `.js`, `.css` hay ảnh nào thì tăng số `?v=` của tệp ấy ở chỗ gọi nó, để máy của khách lấy bản mới.

## Thêm hay sửa một câu robot trả lời

1. Viết câu ấy bằng cả hai thứ tiếng vào `DAP` trong `nguon/dap.py`, chạy `python3 dap.py <thư mục giọng> <thư mục ra> vi,en <tên câu>`, chép kết quả vào `says/`. Muốn nó ra dấu hay làm một cử chỉ giữa câu thì ghi giây và tên dấu, tên cử chỉ (`MIME` trong `robot.js`) vào `TAY` trong tệp đó.
2. Trong `ask.js`, thêm những cách khách có thể hỏi vào `KNOWS` và nút đi kèm vào `ANSWERS`.

## Link chào riêng một người

Thêm `?chao=` và tên người nhận vào cuối link, ví dụ `…/bio/?chao=Anh Minh`: mở ra thì robot viết "Chào Anh Minh!" bằng ánh sáng rồi gọi đúng tên ấy (`meant`, `hailed` trong `contact.js`). Không muốn tự gõ thì bảo robot "tạo link chào Anh Minh" rồi bấm Chép link. Tên chỉ nằm trong link, không gửi đi đâu và không lưu lại.

## Nguồn

Phông chữ [Be Vietnam Pro](be-vietnam-pro-LICENSE.txt), giấy phép SIL OFL. Giọng của robot là giọng máy, nguồn ghi trong [voice.txt](voice.txt). Mạng đoán số học từ bộ chữ số viết tay MNIST của Yann LeCun, Corinna Cortes và Christopher Burges, cùng những kiểu viết hay gặp ở Việt Nam do `nguon/doan/mau.py` vẽ ra.
