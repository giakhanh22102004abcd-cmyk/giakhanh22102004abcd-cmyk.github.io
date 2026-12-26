# Ứng dụng chạy thử

Năm ứng dụng trong thư mục này chạy trọn trong trình duyệt nên người xem trang có thể dùng thử ngay. Bốn ứng dụng `hive`, `health`, `retail` và `intern` được chép từ kho của từng dự án bằng `node scripts/demos.mjs <thư mục chứa các kho>`. Muốn sửa ứng dụng, hãy sửa ở kho gốc rồi chạy lại lệnh này.

| Thư mục | Kho gốc | Bản chép |
| --- | --- | --- |
| `hive` | [beehive-audio-classification](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification) | [`cf0ac78`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/cf0ac786432d7c07e6f41527b915284b744b11a5/web/static) |
| `health` | [stroke-risk-explainer](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer) | [`af91a06`](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/docs) |
| `retail` | [Retail-Analytics-Forecasting-main](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main) | [`1889db4`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/1889db482ac47049f104fc2562ff744a89335149/web) |
| `intern` | [D-n-HR-Hoanh-](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-) | [`4b5aed4`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/4b5aed441a7263a39d112c397a1c8a89001f67a0/web) |

Trang `leaf` được viết riêng cho website này:

- Mô hình `leaf/model/durian-v3-web.bin` làm từ `models/durian_v3.onnx` của [durian-leaf-disease-classification](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/6f50f06a9988da795a489f1dd73c9228bc6b965c) bằng `scripts/leaf-model.py`. Trọng số giữ ở 8 bit thay vì 16 bit, phép tính vẫn ở 32 bit. Trên 68 ảnh (17 ảnh mẫu của kho, mỗi ảnh thêm bản cắt, xoay và làm tối), hai bản cho cùng kết luận ở cả 68 ảnh, xác suất lệch nhiều nhất 0,026.
- Lời giải thích tiếng Việt trong `leaf/conditions.js` lấy nguyên từ `serve/plain.py`, bản tiếng Anh dịch theo.
- Mười ảnh mẫu thuộc tập kiểm thử, nguồn CC BY 4.0: [Durian Leaf Disease Dataset](https://doi.org/10.17632/pxzvksbwnj.5), [Vĩnh Long](https://doi.org/10.17632/mhjwyb5p48.1), [DurianLDD](https://www.kaggle.com/datasets/cthng123/durian-leaf-disease-dataset). Mô hình trả lời sai một ảnh trong mười (nấm hồng), trang nói rõ điều này.
- ONNX Runtime Web 1.31.1 chạy mô hình, giấy phép [MIT](leaf/ort/LICENSE).

Phần thêm vào bốn ứng dụng còn lại: thanh dẫn về trang chính, phông chữ đặt sẵn trên trang và chế độ dữ liệu mẫu của TTS Manager. Bản Nghe Tổ ở đây không giữ bản dùng khi mất mạng. Giấy phép và ghi công của Nghe Tổ nằm trong [hive/NOTICE.md](hive/NOTICE.md). Hình cơ thể 3D trong `health` lấy từ Z-Anatomy, giấy phép CC BY-SA 4.0, ghi trong [health/3d/GIAY-PHEP.md](health/3d/GIAY-PHEP.md). Phông Be Vietnam Pro và Geist dùng giấy phép OFL ([Be Vietnam Pro](fonts/OFL.txt), [Geist](fonts/OFL-Geist.txt)).
