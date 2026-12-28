# Xưởng phim 3D của trang

Thư mục này chứa mã nguồn của mười phim trong [danh sách dự án](https://giakhanh22102004abcd-cmyk.github.io/#du-an) và bốn phim ở các cảnh lớn của trang chủ. Phim được vẽ từng khung hình bằng three.js, từ chính các mô hình cây sầu riêng, thùng ong, thân người và nhân vật của trang.

| Tệp | Nội dung |
| --- | --- |
| `engine.js` | Máy quay, ánh sáng, biểu tượng và cách vẽ một khung hình tại giây `t`. `film.cut` là một hoặc nhiều chỗ chuyển cảnh. Cảnh cận khai `soft` trong `camera(t)`: vật trong `self.subject` giữ nét, phần còn lại mờ như qua ống kính |
| `places.js`, `kit.js` | Vườn, trại ong, văn phòng, thư viện, phim trường, cửa hàng và đồ vật dùng chung. Mỗi căn phòng được dựng đúng kích thước thật, tính ánh sáng một lần bằng `paint.mjs` rồi làm mờ nhẹ như ống kính máy ảnh. Bãi cỏ gồm những bụi bảy lá, thưa dần và to dần khi ra xa. `veil()` là màn mờ phía sau một vật; `part` lấy một phần căn phòng, như ống kính đang lấy nét vào vật ở gần. Với cờ `thin`, màn chỉ có trong góc nhìn của phim: người xem xoay đi là thấy trọn căn phòng |
| `clinic.js` | Phòng khám trong phim đột quỵ: cửa sổ nhìn ra vườn, rèm, giường khám, bảng đo thị lực, hộp đèn xem ảnh chụp sọ não, tủ thuốc |
| `evening.js` | Hai căn phòng buổi tối. Văn phòng trong phim chấm công: cửa sổ nhìn ra thành phố lên đèn, bảng phân cảnh, máy quay. Phòng ăn trong phim hóc dị vật: tủ chén, nồi cơm điện, lịch bloc |
| `town.js` | Con phố một giờ trước lúc mặt trời lặn trong phim phát hiện người: nhà ống có cửa hiệu, ban công, dây điện, cây vỉa hè, ô tô. Mặt trời đứng yên (`light.from`), nên bóng không xoay theo máy quay |
| `mopeds.js` | Xe tay ga, xe số và người ngồi trên xe, có mũ bảo hiểm và khẩu trang. Biển số chỉ có vệt xám, không mang số thật |
| `crossing.js` | Mặt đường, vạch kẻ, lề, đèn cho người đi bộ, dùng chung cho `town.js` và `street.js`. Dãy nhà cũ trong tệp này chỉ còn cho `street.js` |
| `street.js` | Cảnh phố dùng để đo ở `scripts/yolo`, giữ nguyên để số đo dựng lại được. Không nằm trong phim nào |
| `man.js` | Tư thế của nhân vật và đồ cầm tay: cách đứng, đi, ngồi, đọc điện thoại, chạm màn hình, cùng điện thoại và máy tính bảng đúng kích thước thật. `onto()` đặt máy quay vào mắt người đang cầm máy, `statusBar()` vẽ giờ, sóng và pin trên màn hình điện thoại |
| `people.js` | Nhân vật giống người thật, lấy từ thư viện Microsoft Rocketbox (giấy phép MIT) và thu nhỏ bằng [`scripts/people`](../people/README.md). Tệp này chia mịn da và vải, đặt xương theo tư thế của `man.js`, cho mắt chớp và miệng cười, nối cẳng tay trần liền với bàn tay |
| `wear.js`, `face.js` | Quần áo và khuôn mặt của nhân vật đời trước. Chỉ còn `street.js` dùng, các cảnh khác không tải hai tệp này |
| `hands.js` | Bàn tay: một lớp da liền phủ lên xương, đo theo tay người lớn, có móng và nếp gấp. Mỗi tư thế cầm có tên, chẳng hạn cầm điện thoại, giữ máy tính bảng, chạm màn hình, bắt tay. Góc của từng ngón được tính để đầu ngón chạm đúng mép máy. Da có vân, nếp ở khớp, gân và tĩnh mạch trên mu bàn tay và móng khi nhìn gần, và nối liền với cẳng tay |
| `leaf.js` … `yolo.js` | Kịch bản của từng phim. `airway.js` là phim của đề tài hóc dị vật |
| `live-engine.js` | Vẽ cảnh của một phim ngay trên máy người xem để họ tự xoay, `live.js` ở thư mục gốc gọi tệp này. Phim giữ góc quay của mình, người xem chỉ cộng thêm góc xoay. Mọi cảnh xoay được trọn 360 độ. `self.clearing` cho người xem đi xuyên tán cây, `self.pivot` là điểm mà cảnh xoay quanh. Khi người xem bấm vào một vật, tệp này tìm vật nằm dưới chỗ bấm (bỏ qua ánh sáng, kính, phông nền và những thứ lớn bằng căn phòng) rồi đưa góc nhìn tới đó. Kịch bản có `self.act(key)` thì cảnh có việc để thử: hàm này trả về đoạn phim cần chạy, chạy trong bao lâu và câu trả lời bằng hai thứ tiếng, còn `self.clock` đếm số giây từ lúc bấm. `self.touch` cho người xem bấm thẳng vào vật |
| `opening-plan.js` | Bốn phim ở các cảnh lớn: chỗ đứng của cảnh trong khổ ngang và khổ vuông, độ dài từng bước, lúc hiện từng tên |
| `make.mjs`, `opening.mjs` | Vẽ phim của dự án, vẽ phim ở các cảnh lớn |
| `rooms.js`, `paint.mjs`, `paint.c` | Tính ánh sáng thật cho phòng khám, hai văn phòng, thư viện, phim trường, cửa hàng, kho hàng, phòng ăn và con phố. Xem [Ánh sáng thật](#ánh-sáng-thật). Sửa nơi nào thì chạy lại nơi đó |
| `names.mjs` | Ghi vào `film-names.js` ở thư mục gốc đường đi của từng vật có tên trong phim. Tên, thời điểm và chỗ đặt nhãn sửa tay trong tệp đó, vật khai trong `self.anchors` của kịch bản |
| `plates.mjs` | Vẽ ảnh của từng dự án trong danh sách: chỉ giữ vật chính của phim trên nền trơn |
| `studio.mjs` | Phần chung của ba lệnh trên |
| `reach.mjs` | Tìm những lúc bàn tay hoặc bàn chân bị kéo xa hơn chiều dài tay chân |
| `health-data.mjs`, `hive-sound.py` | Tính số liệu cho việc tự thử: tám hồ sơ đột quỵ, và phổ cùng ba đoạn tiếng của tổ ong S4 |
| `tour.mjs` | Ghép phim “Cả 10 dự án trong một phút” từ mười phim trên |
| `ui` | Ảnh chụp ứng dụng thật, chạy với dữ liệu mẫu của từng dự án. `retail.json` là doanh thu theo tháng và dự báo lấy từ dự án bán lẻ. `pdf.json` là kết quả thật của câu hỏi trong phim tra cứu PDF, do `pdf-data.mjs` ghi ra. `leaf-*.webp` là trang trả lời của ứng dụng sầu riêng cho bốn ảnh mẫu |

three.js bản 0.160 nằm trong `vendor/three-films.min.js`. Cần có Node.js và ffmpeg. Chạy trong thư mục này:

```bash
npm install
npx playwright install chromium
node make.mjs leaf sheet 1,8,13,18,24
node make.mjs leaf film 17.3
```

Lệnh thứ ba vẽ vài khoảnh khắc để xem trước. Lệnh cuối vẽ cả phim cùng ảnh bìa tại giây 17,3 rồi lưu vào `assets/film`, gồm bản rộng 960 điểm ảnh và bản 1.280 điểm ảnh cho màn hình lớn, sắc nét. Khi đổi độ dài một bước, sửa cả `seconds` trong `films.js`. Bước nào nên dừng ở một giây nhất định khi xoay thì ghi thêm `rest`. Rồi chạy `node scripts/check.mjs` ở thư mục gốc.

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

## Ánh sáng thật

Đèn của bộ vẽ 3D chiếu thẳng vào vật rồi thôi, nên căn phòng trông phẳng. Trong phòng thật, ánh sáng từ cửa sổ dội qua tường, sàn và đồ vật nhiều lần rồi mới tới mắt.

```bash
node paint.mjs clinic          # một phòng, khoảng 2 phút trên máy hai nhân
node paint.mjs clinic draft    # bản nháp
node paint.mjs town            # con phố nhìn đủ một vòng, khoảng 10 phút
node paint.mjs                 # tám phòng và con phố
```

- `rooms.js` dựng phòng như trong phim rồi giao hình khối, màu, ảnh và đèn. Đèn của mỗi nơi khai ở `light` trong `kit.js`, `clinic.js`, `retail.js`, `evening.js`, `town.js`.
- `paint.c` lần theo từng tia sáng (path tracing), 49 tia mỗi điểm ảnh, mỗi tia dội tối đa chín lần. Hạt nhiễu còn lại được lọc theo từng bề mặt, sau đó ảnh được làm mờ như ngoài tầm nét.
- Ảnh ghi vào `assets/live/<tên>.avif`. Phim và cảnh xoay 360° dùng chung ảnh này, nên đổi phòng xong thì dựng lại phim.

- Con phố (`town.js`) khác căn phòng ở ba điểm: trời và mặt trời chiếu từ ngoài vào, nhà ở xa nhạt dần trong không khí, và ảnh là một vòng tròn kín rộng 6144 điểm.

Cần một trình biên dịch C (`cc`). Bóng của người và đồ vật phía trước do `softShadows` trong `engine.js` vẽ: sắc nét ở chỗ chạm sàn, mềm dần khi vật ở xa sàn. `film.soft` là độ mềm: 0,05 trong phòng, 0,022 ngoài nắng.

## Nắng thấp ngoài trời

Vườn sầu riêng, trại ong, con phố và khu vườn 360° cùng một kiểu nắng xiên. Phần dùng chung nằm ở đầu `places.js`:

- `evening()` là bộ đèn. `light.from` ghi hướng mặt trời: có dòng này thì mặt trời đứng yên, bóng không xoay theo máy quay. Phim trong nhà không ghi, đèn đi theo người xem như trước.
- `skyRound()` là bầu trời mà vật nào cũng phản chiếu: xanh ở trên, vàng về phía mặt trời, màu cây hoặc màu phố ở đường chân trời.
- `thin()` cho lá sáng lên khi nắng chiếu từ phía sau. Hai mặt lá là một, nên chỗ tra bóng luôn dời về phía mặt trời, nếu không lá sẽ lấm chấm.

## Góc nhìn khi người xem xoay

- Cảnh nhìn qua mắt nhân vật (`soft`): xoay nhẹ thì vẫn thấy điện thoại trong tay; xoay thêm thì máy quay lùi ra, thấy cả người từ mũ tới hông, ngang tầm ngực (`turnTo` trong `engine.js`). Tên và thẻ chữ khi đó ẩn đi để không che mặt.
- `giveWay()` trong `kit.js`: vật nào đứng chắn giữa người xem và vật chính thì tạm ẩn, như hai tổ ong bên cạnh ở `hive.js`.

## Cảnh xoay 360° mở nhanh

Khi người xem bấm xoay, phần lâu nhất là lúc card đồ họa dựng vật liệu. Ba điều giữ cho lúc này ngắn, khoảng 1,5 đến 2,5 giây trên máy tính xách tay có đồ họa tích hợp (trước đó 4 đến 8 giây):

- Lớp bóng ở chỗ các vật chạm nhau (`corners` trong `engine.js`) chỉ cần độ sâu. Mỗi vật liệu có một bản gọn cho việc này (`twinOf`), thay vì dựng lần hai cả vật liệu đầy đủ. Vật liệu tự cắt bớt một phần của nó thì giữ nguyên.
- Mọi vật liệu được giao cho card cùng lúc, ngay khi vật xuất hiện trong lúc dựng cảnh, nên card làm song song. `warmUp` vẽ thử một ảnh nhỏ trước khi đưa cảnh ra, để lúc xoay không khựng.
- Phim nào vẽ thêm một ảnh bên trong ảnh, như ống ngắm điện thoại ở `video.js`, thì khai trong `self.inner`.

Số liệu nào lấy từ dự án và cảnh nào chỉ để minh họa được ghi trong [KIEM-CHUNG.md](../../KIEM-CHUNG.md#phim-3d-trong-danh-sách-dự-án).
