# Nhân vật trong phim 3D

Người trong mười phim và trong cảnh xoay 360° là nhân vật của thư viện [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox), giấy phép MIT, giữ nguyên trong [`assets/people/LICENSE.txt`](../../assets/people/LICENSE.txt). Thư mục này thu nhỏ mỗi người từ hàng chục MB còn khoảng 0,3 MB để chạy trên web.

| Tệp | Việc |
| --- | --- |
| `cast.json` | Danh sách vai: thân, đầu, màu áo, tông da, tay áo dài hay ngắn |
| `geo.mjs` | Đọc tệp FBX, ghép đầu với thân, ghi điểm, xương và nét mặt ra tệp tạm |
| `pack.py` | Bỏ bàn tay vẽ sẵn, gọt tay áo và cẳng tay cho vừa bàn tay của trang, đồng bộ màu da, nén thành `assets/people/` |
| `sleeves.py` | May lại ống tay áo dài của sáu người có cảnh cận tay: đo trên áo gốc, thêm nếp gấp, gấu áo có đường chỉ và độ dày |
| `lab.mjs` | Mở trình duyệt có three.js để đọc FBX |

```sh
git clone --depth 1 https://github.com/microsoft/Microsoft-Rocketbox   # khoảng 4 GB
export ROCKETBOX=$PWD/Microsoft-Rocketbox TOOLS=/đường/dẫn/node_modules  # có playwright và three
node scripts/people/geo.mjs scripts/people/cast.json
python3 scripts/people/pack.py scripts/people/cast.json                  # cần numpy và Pillow
python3 scripts/people/sleeves.py                                         # chạy sau pack.py
```

Trang dựng nhân vật bằng [`scripts/films/people.js`](../films/people.js). Bàn tay là mô hình của nhóm W3C Immersive Web (`assets/hand.json`, giấy phép MIT), xem [`scripts/films/hands.js`](../films/hands.js).
