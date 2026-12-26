# Ứng dụng chạy thử

Bốn ứng dụng trong thư mục này chạy trọn trong trình duyệt nên người xem trang có thể dùng thử ngay. Ba ứng dụng `hive`, `retail` và `intern` được chép từ kho của từng dự án bằng `node scripts/demos.mjs <thư mục chứa các kho>`. Muốn sửa ứng dụng, hãy sửa ở kho gốc rồi chạy lại lệnh này.

| Thư mục | Kho gốc | Bản chép |
| --- | --- | --- |
| `hive` | [beehive-audio-classification](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification) | [`3849607`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/3849607f688c827f0dcadd96cabc2b099700a086/web/static) |
| `retail` | [Retail-Analytics-Forecasting-main](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main) | [`1889db4`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/1889db482ac47049f104fc2562ff744a89335149/web) |
| `intern` | [D-n-HR-Hoanh-](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-) | [`4b5aed4`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/4b5aed441a7263a39d112c397a1c8a89001f67a0/web) |

Trang `leaf` được viết riêng cho website này:

- Mô hình `leaf/model/durian-v3-web.bin` làm từ `models/durian_v3.onnx` của [durian-leaf-disease-classification](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/6f50f06a9988da795a489f1dd73c9228bc6b965c) bằng `scripts/leaf-model.py`. Trọng số giữ ở 8 bit thay vì 16 bit, phép tính vẫn ở 32 bit. Trên 68 ảnh (17 ảnh mẫu của kho, mỗi ảnh thêm bản cắt, xoay và làm tối), hai bản cho cùng kết luận ở cả 68 ảnh, xác suất lệch nhiều nhất 0,026.
- Lời giải thích tiếng Việt trong `leaf/conditions.js` lấy nguyên từ `serve/plain.py`, bản tiếng Anh dịch theo.
- Mười ảnh mẫu thuộc tập kiểm thử, nguồn CC BY 4.0: [Durian Leaf Disease Dataset](https://doi.org/10.17632/pxzvksbwnj.5), [Vĩnh Long](https://doi.org/10.17632/mhjwyb5p48.1), [DurianLDD](https://www.kaggle.com/datasets/cthng123/durian-leaf-disease-dataset). Mô hình trả lời sai một ảnh trong mười (nấm hồng), trang nói rõ điều này.
- ONNX Runtime Web 1.31.1 chạy mô hình, giấy phép [MIT](leaf/ort/LICENSE).

Phần thêm vào ba ứng dụng còn lại: thanh dẫn về trang chính, phông chữ đặt sẵn trên trang và chế độ dữ liệu mẫu của TTS Manager. Giấy phép và ghi công của Nghe Tổ nằm trong [hive/NOTICE.md](hive/NOTICE.md). Phông Be Vietnam Pro dùng giấy phép [OFL](fonts/OFL.txt).
