# Ứng dụng chạy thử

Chín ứng dụng trong thư mục này chạy trọn trong trình duyệt nên người xem trang có thể dùng thử ngay. Bốn ứng dụng `hive`, `health`, `retail` và `intern` được chép từ kho của từng dự án bằng `node scripts/demos.mjs <thư mục chứa các kho>`. Muốn sửa ứng dụng, hãy sửa ở kho gốc rồi chạy lại lệnh này. Năm trang còn lại được viết riêng cho website, phần tính toán lấy từ mã của dự án.

| Thư mục | Kho gốc | Bản chép |
| --- | --- | --- |
| `hive` | [beehive-audio-classification](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification) | [`993e7c6`](https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/tree/993e7c64c1ca4b79203fb94a26205cf184344b8f/web/static) |
| `health` | [stroke-risk-explainer](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer) | [`24fe080`](https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/tree/24fe080ddb8a44ff72358abe45e8911b5e351918/docs) |
| `retail` | [Retail-Analytics-Forecasting-main](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main) | [`1889db4`](https://github.com/giakhanh22102004abcd-cmyk/Retail-Analytics-Forecasting-main/tree/1889db482ac47049f104fc2562ff744a89335149/web) |
| `intern` | [D-n-HR-Hoanh-](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-) | [`16c4aa0`](https://github.com/giakhanh22102004abcd-cmyk/D-n-HR-Hoanh-/tree/16c4aa026e0318c7c5d0118d839e96e1fd05849a/web) |

Trang `leaf` được viết riêng cho website này:

- Mô hình `leaf/model/durian-v3-web.bin` làm từ `models/durian_v3.onnx` của [durian-leaf-disease-classification](https://github.com/giakhanh22102004abcd-cmyk/durian-leaf-disease-classification/tree/7307cf60ddf733933a7f1fce3c446bfb19c769a4) bằng `scripts/leaf-model.py`. Trọng số giữ ở 8 bit thay vì 16 bit, phép tính vẫn ở 32 bit. Trên 68 ảnh (17 ảnh mẫu của kho, mỗi ảnh thêm bản cắt, xoay và làm tối), hai bản cho cùng kết luận ở cả 68 ảnh, xác suất lệch nhiều nhất 0,026, điểm “trong ảnh có cây” lệch nhiều nhất 0,07. Chạy lại phép so sánh: `python scripts/leaf-model.py <kho> --check`.
- `leaf/model/durian-v3-scope.bin` là nguyên tệp `models/durian_v3.scope.onnx` của bản 3.1. `worker.js` nối nó vào sau mô hình, nhờ vậy ảnh không có cây thì trang nói rõ và không gọi tên bệnh. Ảnh ly cà phê để thử: Rachel Michetti, [CC0](https://creativecommons.org/publicdomain/zero/1.0/), lấy từ scikit-image.
- Lời giải thích tiếng Việt trong `leaf/conditions.js` lấy nguyên từ `serve/plain.py`, bản tiếng Anh dịch theo. Ảnh thu nhỏ để chọn nằm trong `leaf/samples/small`.
- Mười ảnh mẫu thuộc tập kiểm thử, nguồn CC BY 4.0: [Durian Leaf Disease Dataset](https://doi.org/10.17632/pxzvksbwnj.5), [Vĩnh Long](https://doi.org/10.17632/mhjwyb5p48.1), [DurianLDD](https://www.kaggle.com/datasets/cthng123/durian-leaf-disease-dataset). Mô hình trả lời sai một ảnh trong mười (nấm hồng), trang nói rõ điều này.
- ONNX Runtime Web 1.31.1 chạy mô hình, giấy phép [MIT](leaf/ort/LICENSE).

Trang `pdf` là phần tìm theo chữ của [aio-main-](https://github.com/giakhanh22102004abcd-cmyk/aio-main-/tree/401adef7ff9995b2e4f856fb7f98c19b08f1dc00/ai_notebook/pdf) bản 2.1, viết lại bằng JavaScript trong `search.js` và `read.js`:

- `python scripts/pdf-data.py <kho aio-main->` xuất ba tài liệu mẫu, 140 câu hỏi có nhãn, danh sách từ thường gặp dùng để trả dấu và câu trả lời của bản Python. `node scripts/pdf.mjs` so hai bản với nhau.
- Tệp PDF của người xem được đọc ngay trong trình duyệt bằng pdf.js 6.5.438, giấy phép [Apache 2.0](pdf/lib/LICENSE).

Trang `attend` và `video` chạy nguyên mã Python của dự án trong trình duyệt:

- `attend/app.zip` chứa các tệp luật và xuất Excel của [AttendSift-AI](https://github.com/giakhanh22102004abcd-cmyk/AttendSift-AI/tree/27587b8fc4242ad25b40fc161a5eb0d85dd20639/src) cùng openpyxl 3.1.5, giấy phép [MIT](attend/LICENSES.txt). `video/app.zip` chứa `control.py` và các tệp nó dùng của [AI-bproduction](https://github.com/giakhanh22102004abcd-cmyk/AI-bproduction/tree/4c1ca89ab066fd58da860c2cbcf33f0852aa7012/OpenMontage/workshop), giấy phép [AGPL 3.0](video/LICENSE). Tệp `run.py` trong mỗi gói là phần nối viết cho trang này, bản gốc nằm ở `scripts/attend` và `scripts/video`. Phần “Nếu AI đọc sai một tin” của trang chấm công không gọi AI: `run.py` lấy kết quả đúng, làm sai một chỗ như `tools/measure_ai_errors.py` của dự án, rồi đưa qua cùng các luật.
- Python trong trình duyệt là Pyodide 314.0.8 ở thư mục [python](python), giấy phép [MPL 2.0](python/LICENSE), kèm [CPython](python/LICENSE-cpython). Tệp lớn nhất được nén lại, `boot.js` mở nén khi tải.
- `node scripts/attend/check.mjs` và `node scripts/video/check.mjs` so kết quả với bản chạy bằng Python thường.

Trang `yolo` minh họa bài thực hành phát hiện người và xếp gần xa:

- Mô hình `yolo/model/yolo11n-pose-web.bin` làm từ YOLO11n-pose của [Ultralytics](https://github.com/ultralytics/ultralytics) bằng `scripts/yolo/pack.py`, giấy phép [AGPL 3.0](yolo/LICENSE). Trọng số giữ ở 8 bit, phép tính vẫn ở 32 bit. Trên 40 ảnh, cả 158 người mà bản Python tìm thấy đều có ở bản này.
- Ba ảnh mẫu là cảnh 3D, dựng bằng `scripts/yolo/make.mjs` cùng bộ công cụ làm phim. `scripts/yolo/measure.py` đo lại các con số trên trang và ghi vào `yolo/mau`.
- Trang dùng chung ONNX Runtime Web với trang `leaf`.

Phần thêm vào bốn ứng dụng còn lại: thanh dẫn về trang chính, phông chữ đặt sẵn trên trang và chế độ dữ liệu mẫu của TTS Manager. Bản Nghe Tổ ở đây không giữ bản dùng khi mất mạng. Giấy phép và ghi công của Nghe Tổ nằm trong [hive/NOTICE.md](hive/NOTICE.md). Hình cơ thể 3D trong `health` lấy từ Z-Anatomy, giấy phép CC BY-SA 4.0, ghi trong [health/3d/GIAY-PHEP.md](health/3d/GIAY-PHEP.md). Phông Be Vietnam Pro và Geist dùng giấy phép OFL ([Be Vietnam Pro](fonts/OFL.txt), [Geist](fonts/OFL-Geist.txt)).
