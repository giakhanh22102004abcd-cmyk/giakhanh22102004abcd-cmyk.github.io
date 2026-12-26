/* "Dán tin tuyển dụng": reads a job post and shows which requirement has proof in the projects, which
   one is only partly covered, which one was only studied and which one is missing.
   It looks for known words, in Vietnamese and in English, inside the visitor's browser. Nothing is sent.
   There is no score on purpose: a percentage would hide what is missing.
   scripts/match.mjs checks that every quoted file exists in the project repositories. */
(()=>{
'use strict';
const owner='https://github.com/giakhanh22102004abcd-cmyk/';
// The version of each repository that the links below were checked against.
const code={
 leaf:['durian-leaf-disease-classification','6f50f06a9988da795a489f1dd73c9228bc6b965c'],
 hive:['beehive-audio-classification','3849607f688c827f0dcadd96cabc2b099700a086'],
 health:['stroke-risk-explainer','c3f0ce1b2e17768643411ddceaaf661c67fb1250'],
 retail:['Retail-Analytics-Forecasting-main','1889db482ac47049f104fc2562ff744a89335149'],
 pdf:['aio-main-','8d0940f5f4f9fa25b022e47c9ee124969e58ad83'],
 attend:['AttendSift-AI','f5b8a5485300e65a048f5652fe2110e373f57377'],
 intern:['D-n-HR-Hoanh-','4b5aed441a7263a39d112c397a1c8a89001f67a0'],
 video:['AI-bproduction','4c1ca89ab066fd58da860c2cbcf33f0852aa7012']
};
const file=(id,path)=>{if(/^https:/.test(path))return path; // proof in a later version than the one above
 const [repo,commit]=code[id];return owner+repo+'/'+(/\.\w+(?:#L\d+)?$|Dockerfile/.test(path)?'blob':'tree')+'/'+commit+'/'+path};
const nlpCourse='https://www.coursera.org/verify/specialization/51HYKDNOJTGF',dataCourse='https://www.coursera.org/verify/specialization/SEMHHLSW9TDM',mathCourse='https://www.coursera.org/verify/specialization/BKLV4059JH0D';

/* Every entry: name, words to look for (written without accents, lower case), state, and what to show.
   yes: done in a project. part: done with a limit that the text states. learned: a certificate only.
   no: not in the profile, sometimes with the nearest thing that is. */
const yes='yes',part='part',learned='learned',no='no',talk='talk';
const list=[
 // Languages
 ['Python',/\bpython\b/,yes,[['','Có trong cả 8 dự án công khai mã nguồn.','Used in all 8 projects with public code.',owner]]],
 ['SQL',/\bsql\b/,yes,[['retail','8 truy vấn phân tích doanh thu, khách hàng và giao hàng, dùng để đối chiếu với phần tính bằng pandas.','8 queries on revenue, customers and delivery, used to cross-check the pandas results.','sql']]],
 ['JavaScript',/\b(?:java\s?script|vanilla js|es6)\b/,yes,[['intern','Toàn bộ phần tính lịch và giao diện viết bằng JavaScript thuần.','The schedule engine and the interface are plain JavaScript.','web/engine.js']]],
 [['HTML, CSS','HTML, CSS'],/\b(?:html5?|css3?|front-?end)\b/,yes,[['intern','Giao diện dùng được trên máy tính và điện thoại.','The interface works on computers and phones.','web/styles.css']]],
 ['Go',/\bgolang\b/,part,[['intern','Máy chủ của bản cài trên máy tính viết bằng Go. Mã phần này chưa công khai.','The server of the desktop version is written in Go. That code is not public.','docs/HUONG-DAN.md#L140']],{cased:/(?:^|[,/(:•·+-]\s*|\b(?:or|and|with|in|using|hoặc|và|hay|với|bằng|biết|dùng)\s+)Go(?=\s*(?:$|[,/).;:•·+])|\s+(?:or|and|hoặc|và|hay)\s)/gm}],
 ['TypeScript',/\btype\s?script\b/,no,['Khánh viết JavaScript thuần.','Khánh writes plain JavaScript.']],
 ['Java',/\bjava\b(?!\s?script)/,no],['C/C++',/\bc\s?\/\s?c\+\+|\bc\+\+|\bcpp\b/,no],['C#, .NET',/\bc#|(?:^|\s)\.net\b|\basp\.net\b/,no],
 ['Scala',/\bscala\b/,no],['PHP',/\bphp\b|\blaravel\b/,no],['MATLAB',/\bmatlab\b/,no],
 [['Ngôn ngữ R','R language'],/\br studio\b|\brstudio\b|\br programming\b|\bngon ngu r\b/,no,null,{cased:/(?:[,/(]\s*|\b(?:or|and|with|in|using|hoặc|và|hay|với|bằng|biết|dùng)\s+)R(?=\s*(?:$|[,/).;])|\s+(?:or|and|hoặc|và|hay)\s)/gm}],
 ['Rust',/\brust\b/,no],
 // Machine learning
 ['Machine Learning',/\bmachine[ -]learning\b|\bhoc may\b(?! tinh)|\bml (?:models?|engineer|algorithms?)\b/,yes,[['hive','So sánh 6 loại mô hình, từ hồi quy logistic tới Random Forest và LightGBM.','Compared 6 kinds of models, from logistic regression to Random Forest and LightGBM.','src/beehive/ml.py#L24']],{cased:/\bML\b/g}],
 ['Deep Learning',/\bdeep[ -]learning\b|\bhoc sau\b(?! dai hoc)|\bneural networks?\b|\bmang (?:no ?-?ron|than kinh)\b/,yes,[['leaf','Huấn luyện mạng ConvNeXt-Tiny nhận 16 lớp trên cây sầu riêng.','Trained a ConvNeXt-Tiny network on 16 durian classes.','src/durian_leaf/deep/finetune.py']]],
 ['PyTorch',/\bpytorch\b|\btorch\b/,yes,[['leaf','Vòng huấn luyện viết bằng PyTorch.','The training loop is written in PyTorch.','src/durian_leaf/deep/finetune.py#L27']]],
 ['TensorFlow, Keras',/\btensor\s?flow\b|\bkeras\b|\btflite\b/,no,['Khánh dùng PyTorch.','Khánh uses PyTorch.']],
 ['scikit-learn',/\bscikit[ -]?learn\b|\bsklearn\b/,yes,[['hive','Mô hình nghe tổ ong chạy trên scikit-learn.','The hive audio model runs on scikit-learn.','src/beehive/ml.py#L116']]],
 ['XGBoost',/\bxgboost\b/,yes,[['health','Một trong các mô hình được so sánh khi chấm hồ sơ.','One of the models compared for scoring profiles.','src/stroke_advisor/modeling.py#L38']]],
 ['LightGBM',/\blightgbm\b|\blgbm\b|\bgradient boosting\b/,yes,[['retail','Một phần của mô hình dự báo doanh thu từng ngày.','Part of the daily sales forecast.','src/retail_forecasting/models/factory.py#L39']]],
 ['CatBoost',/\bcatboost\b/,yes,[['health','Một trong các mô hình được so sánh khi chấm hồ sơ.','One of the models compared for scoring profiles.','src/stroke_advisor/modeling.py#L210']]],
 [['Chọn siêu tham số','Hyperparameter tuning'],/\bhyper-?\s?parameters?(?: (?:tuning|optimi[sz]ation|search))?\b|\bsieu tham so\b|\boptuna\b/,yes,[['health','Tìm siêu tham số bằng Optuna.','Hyperparameters are searched with Optuna.','src/stroke_advisor/modeling.py#L37']]],
 [['Tạo đặc trưng, tiền xử lý','Feature engineering'],/\bfeature engineering\b|\b(?:data )?pre-?processing\b|\btien xu ly(?: du lieu)?\b|\bdac trung\b|\bdata cleaning\b|\blam sach du lieu\b/,yes,[['retail','Đặc trưng theo lịch, Tết và đợt khuyến mãi cho mô hình dự báo.','Calendar, Lunar New Year and promotion features for the forecast.','src/retail_forecasting/features']]],
 [['Tinh chỉnh mô hình có sẵn','Fine-tuning, transfer learning'],/\bfine-?\s?tun(?:e|ed|ing)\b|\btransfer learning\b|\bhoc chuyen giao\b|\btinh chinh mo hinh\b|\bpre-?trained models?\b/,yes,[['leaf','Tinh chỉnh ConvNeXt-Tiny đã học trước trên ảnh lá sầu riêng.','Fine-tuned a pretrained ConvNeXt-Tiny on durian photos.','src/durian_leaf/deep/finetune.py#L181']]],
 [['Giải thích mô hình','Explainable AI'],/\bexplainab(?:le|ility)(?: ai)?\b|\bxai\b|\bshap\b|\binterpretab(?:le|ility)\b|\bgiai thich (?:duoc )?(?:mo hinh|ket qua)\b/,yes,[['health','Mỗi điểm số đi kèm lý do tính bằng SHAP, đối chiếu với LIME và Anchor.','Every score comes with SHAP reasons, checked against LIME and Anchor.','src/stroke_advisor/explanation_engine.py#L1']]],
 [['Học tăng cường','Reinforcement learning'],/\breinforcement learning\b|\bhoc tang cuong\b|\brlhf\b/,no],
 [['Hệ thống gợi ý','Recommendation systems'],/\brecommend(?:er|ation)s?(?: (?:systems?|engines?))?\b|\bhe thong (?:goi y|khuyen nghi|de xuat)\b/,no],
 [['Học trên đồ thị','Graph learning'],/\bgraph neural networks?\b|\bgnns?\b|\bknowledge graphs?\b|\bdo thi tri thuc\b/,no],
 // Images, sound, text
 [['Thị giác máy tính','Computer vision'],/\bcomputer vision\b|\bthi giac may tinh\b|\bxu ly (?:hinh )?anh\b|\b(?:phan loai|nhan dien|nhan dang) (?:hinh )?anh\b|\bimage (?:processing|classification|recognition)\b|\bcnns?\b|\bconvnext\b|\bresnet\b/,yes,[['leaf','Nhận bệnh sầu riêng qua ảnh, đúng 97,4% trên 2.637 ảnh kiểm thử.','Recognises durian diseases from photos, 97.4% correct on 2,637 test images.','src/durian_leaf/serve/predictor.py#L84']],{cased:/\bCV(?=\s*[\/,&]\s*NLP)/g}],
 [['Phát hiện đối tượng','Object detection'],/\bobject detection\b|\b(?:phat hien|nhan dien|nhan dang) (?:doi tuong|vat the)\b|\byolo(?:v?\d+)?\b|\bfaster r-?cnn\b/,part,[['yolo','Bài thực hành phát hiện người và vùng đầu bằng YOLO11, môn Thị giác máy tính.','A computer vision class exercise that finds people and heads with YOLO11.']]],
 [['Phân đoạn ảnh','Image segmentation'],/\b(?:image |semantic |instance )?segmentation\b|\bphan doan (?:hinh )?anh\b|\bunet\b|\bu-net\b/,no,['Khánh đã làm phân loại ảnh.','Khánh has done image classification.']],
 ['OpenCV',/\bopen\s?cv\b/,yes,[['leaf','Đọc ảnh, đổi cỡ và tô màu vùng mô hình dựa vào.','Reads and resizes photos, then colours the area the model relied on.','src/durian_leaf/serve/predictor.py#L14']]],
 [['Đọc chữ trong ảnh','OCR'],/\bocr\b|\bnhan (?:dang|dien) (?:ky tu|chu)\b/,no],
 [['Phân tích âm thanh','Audio analysis'],/\baudio(?: (?:processing|analysis|classification))?\b|\b(?:xu ly|phan tich|phan loai) am thanh\b|\bsignal processing\b|\bxu ly tin hieu\b|\bacoustic\w*\b/,yes,[['hive','Nghe tiếng tổ ong 24 giờ gần nhất để báo sớm khi nghi có vấn đề về ong chúa.','Listens to the last 24 hours of a hive and warns early when the queen may be in trouble.','src/beehive/audio.py']]],
 [['Nhận dạng, tổng hợp giọng nói','Speech recognition and synthesis'],/\bspeech(?:[ -](?:recognition|to[ -]text|synthesis|processing))?\b|\btext[ -]to[ -]speech\b|\basr\b|\bnhan (?:dang|dien) (?:giong|tieng) noi\b|\btong hop (?:giong|tieng) noi\b|\bwhisper\b/,no,['Khánh đã làm phân tích âm thanh tổ ong.','Khánh has analysed beehive sound.']],
 [['Xử lý ngôn ngữ tự nhiên','Natural language processing'],/\bnlp\b|\bnatural language processing\b|\bxu ly ngon ngu tu nhien\b|\btext classification\b|\bphan loai van ban\b/,part,[['pdf','Tìm đoạn văn trong PDF tiếng Việt và dẫn về trang gốc. Chưa huấn luyện mô hình ngôn ngữ.','Finds passages in Vietnamese PDFs and points to the page. No language model was trained.','ai_notebook/pdf/search.py#L1'],['','Chứng chỉ Natural Language Processing của DeepLearning.AI.','Natural Language Processing certificate by DeepLearning.AI.',nlpCourse]]],
 // Language models
 [['Ứng dụng LLM','LLM applications'],/\bllms?\b|\blarge language models?\b|\bmo hinh ngon ngu lon\b|\bchat\s?gpt\b|\bgpt-?\d?\w?\b|\bopenai\b|\bclaude\b|\bgemini\b|\bchat\s?bots?\b|\bllama(?:[ -]?\d(?:\.\d)?)?\b|\btro ly ao\b/,yes,[['health','Trợ lý giải thích kết quả bằng Claude API. Mọi con số do mô hình chấm điểm tính, LLM chỉ diễn giải.','An assistant explains results through the Claude API. The scoring model computes every number, the LLM only explains.','src/stroke_advisor/agent.py#L1']]],
 [['AI Agent, gọi công cụ','AI agents, tool calling'],/\b(?:ai|llm|multi)[ -]?agents?\b|\bagentic(?: ai)?\b|\btac (?:tu|nhan) ai\b|\bfunction calling\b|\btool (?:use|calling)\b|\bmcp\b/,yes,[['health','Trợ lý tự gọi hàm mô phỏng khi người dùng hỏi “nếu bỏ thuốc lá thì sao”.','The assistant calls a simulation function when someone asks “what if I stop smoking”.','src/stroke_advisor/agent.py#L222']]],
 ['RAG',/\brag\b|\bretrieval[ -]augmented(?: generation)?\b/,part,[['pdf','Đã có bước tìm đoạn và dẫn nguồn bằng BM25. Chưa có bước sinh câu trả lời.','Retrieval and citation work, with BM25. Answer generation is not built.','ai_notebook/pdf/search.py#L1']]],
 [['Cơ sở dữ liệu vector','Vector database'],/\bvector (?:databases?|dbs?|stores?|search)\b|\bco so du lieu vector\b|\bchroma(?:db)?\b|\bembeddings?\b|\bsemantic search\b/,part,[['pdf','Có mô-đun ChromaDB kèm kiểm thử, chưa nối vào giao diện.','A tested ChromaDB module exists, not yet connected to the interface.','ai_notebook/vectorstore/chroma_store.py#L1']]],
 ['FAISS, Milvus, Qdrant, Pinecone',/\bfaiss\b|\bmilvus\b|\bqdrant\b|\bpinecone\b|\bweaviate\b|\bpgvector\b/,no,['Khánh đã viết mô-đun ChromaDB.','Khánh has written a ChromaDB module.']],
 ['LangChain, LlamaIndex',/\blang\s?chain\b|\blang\s?graph\b|\bllama\s?index\b|\bcrew\s?ai\b|\bautogen\b/,no,['Khánh gọi thẳng API của mô hình.','Khánh calls the model APIs directly.']],
 [['Viết chỉ dẫn cho LLM','Prompt engineering'],/\bprompt(?:ing| engineering| design)?s?\b/,yes,[['health','Lời dặn hệ thống giữ trợ lý không chẩn đoán và không tự tính nguy cơ.','The system prompt keeps the assistant from diagnosing or computing risk itself.','src/stroke_advisor/agent.py#L73']]],
 [['Hugging Face, tinh chỉnh LLM','Hugging Face, LLM fine-tuning'],/\bq?lora\b|\bpeft\b|\bfine-?\s?tun(?:e|ed|ing) (?:of |cac |mot |the )?(?:open-source |ma nguon mo )?(?:llms?|large language models?|language models?|mo hinh ngon ngu)(?: lon)?\b|\bllms? fine-?\s?tuning\b|\bvllm\b|\btransformers\b|\bhugging\s?face\b/,no,['Khánh đã tinh chỉnh mô hình ảnh ConvNeXt.','Khánh has fine-tuned an image model, ConvNeXt.']],
 [['AI tạo sinh','Generative AI'],/\bgenerative ai\b|\bgen\s?ai\b|\bai tao sinh\b|\b(?:image|video) generation\b|\btao (?:hinh anh|video) bang ai\b|\bveo\b/,yes,[['video','Tạo cảnh quảng cáo bằng Veo, có bước người duyệt từng cảnh.','Generates ad scenes with Veo, and a person approves each one.','OpenMontage/workshop/vertex.py#L1']]],
 [['Huấn luyện mô hình tạo ảnh','Training image generators'],/\bdiffusion(?: models?)?\b|\bgans?\b|\bcomfyui\b|\bmidjourney\b/,no,['Khánh dùng Veo qua API.','Khánh uses Veo through its API.']],
 // Data
 [['Chuỗi thời gian, dự báo','Time series, forecasting'],/\btime[ -]series\b|\bchuoi thoi gian\b|\bforecast(?:ing|s)?\b|\bdu bao\b/,yes,[['retail','Dự báo doanh thu từng ngày và đo sai số trên 3 kỳ kiểm định.','Forecasts daily sales and measures the error over 3 test periods.','src/retail_forecasting/ensemble.py']]],
 [['Thống kê','Statistics'],/\bstatistics?\b|\bstatistical\b|\bthong ke\b|\bxac suat\b|\bprobability\b/,yes,[['health','Khoảng tin cậy 95% tính bằng bootstrap.','95% confidence intervals computed with the bootstrap.','src/stroke_advisor/evaluation.py#L167']]],
 [['Thử nghiệm A/B','A/B testing'],/\ba\/b[ -]?test(?:ing|s)?\b|\bthu nghiem a\/b\b/,no],
 [['Toán cho học máy','Maths for machine learning'],/\blinear algebra\b|\bdai so tuyen tinh\b|\bcalculus\b|\bgiai tich\b|\bmath(?:s|ematics)?\b|\btoan hoc\b/,learned,[['','Chứng chỉ Mathematics for Machine Learning của Imperial College London.','Mathematics for Machine Learning certificate by Imperial College London.',mathCourse]]],
 [['Phân tích dữ liệu, pandas','Data analysis, pandas'],/\bdata (?:analysis|analytics|analyst|science|scientist)\b|\bphan tich du lieu\b|\bkhoa hoc du lieu\b|\bpandas\b|\bnumpy\b|\beda\b/,yes,[['retail','Phân tích hơn 10 năm bán hàng: doanh thu, khách, sản phẩm, vận hành.','Analyses more than 10 years of sales: revenue, customers, products, operations.','src/retail_forecasting/analytics']]],
 [['Trực quan hóa, bảng điều khiển','Data visualisation, dashboards'],/\bdata visuali[sz]ation\b|\bvisuali[sz]ation\b|\btruc quan hoa(?: du lieu)?\b|\bdashboards?\b|\bmatplotlib\b|\bseaborn\b|\bplotly\b/,yes,[['retail','Bảng điều khiển web, mở được ngay trên trang này.','A web dashboard you can open right here.','web/index.html']]],
 ['Power BI, Tableau',/\bpower\s?bi\b|\btableau\b|\blooker(?: studio)?\b|\bmetabase\b/,no,['Khánh tự viết bảng điều khiển bằng JavaScript.','Khánh builds dashboards in JavaScript.']],
 ['Excel, Google Sheets',/\b(?:ms |microsoft )?excel\b(?! (?:at|in)\b)|\bgoogle sheets?\b|\bspreadsheets?\b/,yes,[['attend','Xuất bảng công ra Excel sau khi người dùng đối chiếu.','Exports the checked timesheet to Excel.','src/utils/excel_export.py#L7']]],
 [['Gán nhãn dữ liệu','Data labelling'],/\bdata (?:label(?:l)?ing|annotation)\b|\bgan nhan\b|\bannotations?\b/,no],
 [['Luồng xử lý dữ liệu','Data pipelines'],/\b(?:data|etl|elt) pipelines?\b|\betl\b|\bdata engineer(?:ing)?\b|\bdata warehouses?\b|\bkho du lieu\b/,part,[['retail','Bốn giai đoạn nối nhau, từ dữ liệu thô tới bảng điều khiển. Chưa dùng công cụ lập lịch.','Four linked stages, from raw data to the dashboard. No scheduler is used.','src/retail_forecasting/pipeline.py']]],
 ['Airflow, dbt',/\bairflow\b|\bdbt\b|\bprefect\b|\bdagster\b/,no],
 ['Spark, Hadoop',/\b(?:apache |py)?spark\b|\bhadoop\b|\bmap\s?reduce\b|\bbig data\b|\bdu lieu lon\b|\bdatabricks\b/,learned,[['','Chứng chỉ Big Data của UC San Diego.','Big Data certificate by UC San Diego.',dataCourse]]],
 ['Kafka',/\bkafka\b|\brabbit\s?mq\b|\bpub\/sub\b/,no],
 // Shipping
 [['Đưa mô hình vào sử dụng','Model deployment'],/\b(?:model |ml )?(?:deploy(?:ment|ing|ed)?|serving)(?: (?:ml |ai )?models?)?\b|\b(?:trien khai|dua) (?:cac )?(?:mo hinh|san pham|he thong|ung dung)(?: (?:vao|len) (?:su dung|thuc te|production|van hanh))?\b|\binference\b|\bproduction[ -](?:ready|grade)\b/,yes,[['leaf','API trả kết quả từ ảnh, chạy trên CPU, không cần PyTorch.','An API answers from a photo, on a CPU, without PyTorch.','src/durian_leaf/serve/api.py#L42'],['hive','Mô hình chạy ngay trong trình duyệt của người xem.','The model runs inside the visitor’s own browser.','web/static/engine.js#L10']]],
 ['ONNX',/\bonnx(?:\s?runtime)?\b|\b(?:model )?quanti[sz]ation\b|\btoi uu (?:hoa )?mo hinh\b/,yes,[['leaf','Xuất mô hình sang ONNX để chạy bằng ONNX Runtime.','Exports the model to ONNX and runs it with ONNX Runtime.','src/durian_leaf/deep/export.py#L1']]],
 [['Thiết bị nhúng, TensorRT','Edge devices, TensorRT'],/\btensorrt\b|\bjetson\b|\braspberry\b|\bembedded\b|\bnhung\b(?= (?:thiet bi|he thong))|\bhe thong nhung\b|\biot\b|\bedge (?:ai|devices?|computing)\b|\bopenvino\b/,part,[['hive','Trạm ở trại ong chạy trên một máy tính nhỏ, nghe từng tổ rồi tự nhắn tin. Chưa thử trên Raspberry Pi hay thiết bị nhúng.','The apiary station runs on a small computer, listens to every hive and sends messages by itself. Not yet tried on a Raspberry Pi or an embedded device.','https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/cf0ac786432d7c07e6f41527b915284b744b11a5/docs/tram_o_trai.md']]],
 [['API, FastAPI','APIs, FastAPI'],/\bfast\s?api\b|\b(?:restful|rest)(?: apis?)?\b|\bapis?\b|\bback-?end\b/,yes,[['health','API và giao diện web cho công cụ chấm hồ sơ.','The API and web interface of the scoring tool.','src/stroke_advisor/web/app.py#L189']]],
 ['Flask',/\bflask\b/,yes,[['attend','Máy chủ của công cụ chấm công.','The server of the timesheet tool.','cloud/app.py#L150']]],
 ['Django',/\bdjango\b/,no,['Khánh dùng FastAPI và Flask.','Khánh uses FastAPI and Flask.']],
 ['Streamlit',/\bstreamlit\b/,yes,[['pdf','Giao diện của Khánh AI Notebook.','The interface of Khánh AI Notebook.','app.py']]],
 ['Gradio',/\bgradio\b/,no,['Khánh dùng Streamlit.','Khánh uses Streamlit.']],
 ['Spring, Express, NestJS',/\bspring\s?boot\b|\bnest\s?js\b|\bexpress(?:\.js|js)\b|\bmicro-?services?\b|\bgrpc\b|\bgraphql\b/,no],
 [['Cơ sở dữ liệu, PostgreSQL','Databases, PostgreSQL'],/\bpostgre(?:s|sql)\b|\brelational databases?\b|\bco so du lieu(?: quan he)?\b|\bdatabases?\b/,yes,[['attend','Bản trực tuyến lưu dữ liệu trong PostgreSQL.','The online version stores its data in PostgreSQL.','cloud/repository.py#L21']]],
 ['SQLite',/\bsqlite\b/,yes,[['attend','Bản chạy trên máy lưu dữ liệu trong SQLite.','The local version stores its data in SQLite.','src/models/database.py#L5']]],
 ['MySQL, SQL Server, Oracle',/\bmy\s?sql\b|\bmaria\s?db\b|\b(?:ms |microsoft )?sql server\b|\bmssql\b|\boracle\b/,no,['Khánh dùng PostgreSQL và SQLite.','Khánh uses PostgreSQL and SQLite.']],
 ['MongoDB, Redis',/\bmongo\s?(?:db)?\b|\bredis\b|\bno\s?sql\b|\belastic\s?search\b|\bdynamo\s?db\b/,no],
 ['Docker',/\bdocker(?:file|[ -]compose)?\b|\bcontainers?\b|\bcontaineri[sz]ation\b/,yes,[['health','Đóng gói bằng Docker, chạy bằng một lệnh compose.','Packaged with Docker, started with one compose command.','docker-compose.yml']]],
 ['Kubernetes',/\bkubernetes\b|\bk8s\b|\bhelm\b|\bterraform\b/,no,['Khánh dùng Docker và Docker Compose.','Khánh uses Docker and Docker Compose.']],
 ['CI/CD, GitHub Actions',/\bci\s?\/\s?cd(?: pipelines?)?\b|\bgithub actions\b|\bcontinuous integration\b|\bjenkins\b|\bgitlab[ -]ci\b/,yes,[['retail','GitHub Actions chạy kiểm thử mỗi lần đẩy mã lên nhánh chính.','GitHub Actions runs the tests on every push to the main branch.','.github/workflows/ci.yml'],['health','Mỗi lần mã thay đổi, GitHub Actions chạy bộ kiểm thử rồi tính lại các con số đã công bố.','On every change, GitHub Actions runs the tests and recomputes the published figures.','https://github.com/giakhanh22102004abcd-cmyk/stroke-risk-explainer/blob/af91a063f6951b6a4db0e70b2f26ac7be3ccc573/.github/workflows/ci.yml']]],
 ['MLOps',/\bml\s?ops\b|\bllm\s?ops\b|\bmodel monitoring\b|\bgiam sat mo hinh\b/,part,[['health','Có đóng gói Docker và kiểm thử tự động. Chưa dùng công cụ theo dõi thí nghiệm hay giám sát mô hình.','Docker packaging and automated tests are in place. No experiment tracking or model monitoring yet.','Dockerfile']]],
 ['MLflow, W&B, DVC',/\bml\s?flow\b|\bwandb\b|\bw&b\b|\bweights (?:&|and) biases\b|\bdvc\b|\bkubeflow\b|\btensorboard\b/,no],
 ['Google Cloud, Vertex AI',/\bgcp\b|\bgoogle cloud(?: platform)?\b|\bvertex(?: ai)?\b/,yes,[['video','Gọi Veo và Gemini qua Vertex AI.','Calls Veo and Gemini through Vertex AI.','OpenMontage/workshop/vertex.py#L1']]],
 ['AWS',/\baws\b|\bamazon web services\b|\bsagemaker\b|\bec2\b/,no,['Khánh đã dùng Vertex AI của Google Cloud.','Khánh has used Vertex AI on Google Cloud.']],
 ['Azure',/\bazure\b/,no,['Khánh đã dùng Vertex AI của Google Cloud.','Khánh has used Vertex AI on Google Cloud.']],
 ['Linux, Bash',/\blinux\b|\bubuntu\b|\bbash\b|\bshell scripts?\b|\bunix\b/,no,['Bộ kiểm thử tự động của Khánh AI Notebook chạy trên Linux và Windows.','The automated tests of Khánh AI Notebook run on Linux and Windows.']],
 ['Git, GitHub',/\bgit\b(?! ?lab)|\bgit\s?hub\b(?! actions)|\bgit\s?lab\b(?![ -]ci)|\bversion control\b|\bquan ly phien ban\b/,yes,[['','8 dự án công khai mã nguồn trên GitHub.','8 projects with public code on GitHub.',owner]]],
 [['Kiểm thử phần mềm','Software testing'],/\bunit[ -]?tests?(?:ing)?\b|\bpytest\b|\bautomated test(?:s|ing)\b|\bkiem thu\b|\btest cases?\b|\bviet test\b/,yes,[['attend','Ngày 21/10/2026, 542 ca kiểm thử đạt và 1 ca được bỏ qua.','On 21 October 2026, 542 tests passed and 1 was skipped.','tests']]],
 ['Playwright, Selenium',/\bplaywright\b|\bselenium\b|\be2e\b|\bend-to-end test(?:s|ing)\b/,yes,[['attend','Kiểm tra giao diện trên nhiều cỡ màn hình bằng Playwright.','Playwright checks the interface at several screen sizes.','tools/verify_responsive_workflows.py#L12']]],
 [['Lập trình hướng đối tượng','Object-oriented programming'],/\boop\b|\bobject[ -]oriented(?: programming)?\b|\bhuong doi tuong\b/,yes,[['attend','Một lớp nền chung cho ba nhà cung cấp AI: OpenAI, Anthropic và Gemini.','One base class serves three AI providers: OpenAI, Anthropic and Gemini.','src/adapters/ai_adapters.py#L136']]],
 [['Cấu trúc dữ liệu, giải thuật','Data structures and algorithms'],/\bdata structures?(?: (?:and|&) algorithms?)?\b|\bcau truc du lieu(?:,? (?:va |& )?(?:giai thuat|thuat toan))?\b|\bdsa\b|\bleetcode\b/,no],
 [['Đăng nhập, bảo mật tài khoản','Sign-in and account security'],/\bauthenticat\w+\b|\bauthori[sz]ation\b|\boauth2?\b|\bjwt\b|\bmfa\b|\b2fa\b|\bphan quyen\b|\bbao mat (?:ung dung|he thong)\b/,yes,[['attend','Mật khẩu băm bằng Argon2, có mã xác thực hai bước.','Passwords are hashed with Argon2, with two-step codes.','cloud/security.py#L6']]],
 [['Tự động hóa việc văn phòng','Office automation'],/\bautomations?\b|\btu dong hoa\b|\brpa\b|\bapps script\b/,yes,[['intern','Đồng bộ hai chiều với Google Sheets bằng Apps Script.','Syncs both ways with Google Sheets through Apps Script.','apps-script/Code.gs#L835']]],
 ['n8n, Zapier, Make',/\bn8n\b|\bzapier\b|\bmake\.com\b|\buipath\b|\bpower automate\b/,no,['Khánh viết tự động hóa bằng Apps Script và Python.','Khánh writes automation in Apps Script and Python.']],
 [['Thu thập dữ liệu web','Web scraping'],/\b(?:web )?(?:scraping|scraper|crawling|crawler|crawl)\b|\bcao du lieu\b/,no],
 ['Three.js, WebGL',/\bthree\.?\s?js\b|\bwebgl\b/,yes,[['','Các mô hình 3D trên trang này dựng bằng three.js.','The 3D models on this site are built with three.js.',owner+'giakhanh22102004abcd-cmyk.github.io'],['hive','Trại ong 3D: bấm vào một tổ để xem từng động tác mở tổ.','A 3D apiary: choose a hive to see every move of opening it.','https://github.com/giakhanh22102004abcd-cmyk/beehive-audio-classification/blob/cf0ac786432d7c07e6f41527b915284b744b11a5/web/scene/src/hive.js']]],
 ['React, Vue, Angular',/\breact(?:\.?js)\b|\bvue(?:\.?js)?\b|\bangular\b|\bnext\.?\s?js\b|\bsvelte\b/,no,['Khánh viết giao diện bằng JavaScript thuần.','Khánh builds interfaces in plain JavaScript.'],{cased:/\bReact\b(?! Native)/g}],
 ['Node.js',/\bnode\.?\s?js\b/,no],
 [['Ứng dụng di động','Mobile apps'],/\bandroid\b|\bios\b|\bflutter\b|\breact native\b|\bkotlin\b|\bmobile (?:apps?|development)\b|\bung dung di dong\b/,no,['Bản web TTS Manager cài được lên điện thoại như một ứng dụng.','The TTS Manager web app can be installed on a phone.']],
 ['FFmpeg',/\bffmpeg\b|\bvideo (?:processing|editing)\b|\bxu ly video\b/,yes,[['video','Ghép và xuất phim bằng FFmpeg.','Joins and exports films with FFmpeg.','OpenMontage/workshop/media.py#L47']]],
 ['Robot, ROS',/\brobot(?:s|ics)?\b|\bros2?\b|\bslam\b|\bautonomous (?:driving|vehicles?)\b|\bxe tu lai\b|\blidar\b/,no],
 [['Bài báo khoa học','Research papers'],/\bbai bao (?:khoa hoc|quoc te)\b|\bcong bo khoa hoc\b|\bpublications?\b|\bpublished papers?\b|\b(?:neurips|icml|iclr|cvpr|emnlp)\b/,no],
 ['Agile, Scrum',/\bagile\b|\bscrum\b|\bjira\b|\bkanban\b/,no],
 // Fields
 [['Ngành nông nghiệp','Agriculture'],/\bnong nghiep\b|\bagri(?:culture|cultural|tech|-tech)\b|\bcrops?\b|\bcay trong\b|\bsmart farming\b|\bnong trai\b/,yes,[['leaf','Nhận bệnh qua ảnh chụp lá.','Recognises diseases from photos of leaves.'],['hive','Nghe tiếng tổ để báo sớm cho người nuôi.','Listens to hives and warns the beekeeper early.']]],
 [['Ngành y sinh, y tế','Healthcare, biomedicine'],/\by te\b|\by sinh\b|\bbenh vien\b|\bhealth\s?care\b|\bhealth-?tech\b|\bmedical\b|\bbio-?medical\b|\bbenh nhan\b|\bpatients?\b/,yes,[['health','Nghiên cứu trên khảo sát sức khỏe: hồ sơ nào nên được hỏi thêm về đột quỵ. Đây không phải công cụ chẩn đoán.','Research on a health survey: which profiles should be asked more about stroke. It is not a diagnostic tool.']],{notAfter:/bao hiem $/}],
 [['Ảnh y khoa','Medical imaging'],/\bmedical imag(?:e|es|ing)\b|\banh y (?:khoa|te)\b|\bx-?rays?\b|\bx-?quang\b|\bdicom\b|\bmri\b|\bct scans?\b/,no,['Khánh đã làm phân loại ảnh lá và mô hình trên khảo sát sức khỏe.','Khánh has classified leaf photos and modelled a health survey.']],
 [['Ngành bán lẻ','Retail'],/\bban le\b|\bretail\b|\be-?commerce\b|\bthuong mai dien tu\b/,yes,[['retail','Doanh thu của một nhà bán lẻ thời trang.','The sales of a fashion retailer.']]],
 [['Quảng cáo, sản xuất video','Advertising, video production'],/\bquang cao\b|\badvertis(?:ing|ement|ements)\b|\bsan xuat video\b|\bvideo production\b/,yes,[['video','Công cụ dựng video quảng cáo tại B Productions.','A tool for making video ads at B Productions.']]],
 [['Ngân hàng, tài chính','Banking, finance'],/\bngan hang\b|\bbanking\b|\bfin\s?tech\b|\btrading\b/,no],
 // People
 [['Làm việc nhóm','Teamwork'],/\blam viec nhom\b|\bteam\s?work\b|\bteam player\b|\bcollaborat\w+\b|\bphoi hop\b/,yes,[['','Trưởng nhóm của 5 dự án và điều phối 2 thành viên AI tại B Productions.','Led 5 project teams and coordinates 2 AI members at B Productions.','#ve-toi']]],
 [['Dẫn dắt, hướng dẫn người khác','Leading and mentoring'],/\bdan dat\b|\bquan ly (?:nhom|doi)\b|\bmentor(?:ing)?\b|\bleadership\b|\blead (?:a |the )?teams?\b|\bteam lead(?:er)?\b/,yes,[['','Trưởng ban Mentor của FPT U AI & Robotics Challenge 2025.','Head of mentors at the FPT U AI & Robotics Challenge 2025.','#ve-toi']]]
];
// Things a list of skills cannot settle. The page only states the fact.
const facts=[
 {find:/\b(\d{1,2}(?:\s*(?:-|–|to|den)\s*\d{1,2})?\s?\+?)\s*(?:nam|years?|yrs?)(?: (?:of |tro len |working |professional |lam viec |hands-on |relevant )*(?:kinh nghiem|experience|exp)\b)?/g,
  near:/kinh nghiem|experience|\bexp\b/,name:m=>tr(m.trim()+' năm kinh nghiệm',m.trim()+(m.trim()==='1'?' year':' years')+' of experience'),
  say:tr('Khánh phụ trách nhóm AI tại B Productions từ 11/2026. Trước đó là các dự án khi còn học.','Khánh has led the AI team at B Productions since November 2026. Before that, the work was projects during his studies.')},
 {find:/\b(?:tot nghiep|bang (?:dai hoc|cu nhan|ky su)|cu nhan|dai hoc|bachelor(?:'?s)?|degree|bsc|graduated?|university)\b/g,name:()=>tr('Bằng đại học','Degree'),
  say:tr('Khánh là sinh viên năm cuối ngành Trí tuệ nhân tạo, Đại học FPT Đà Nẵng, dự kiến tốt nghiệp 09/2027.','Khánh is a final-year AI student at FPT University in Da Nang, expected to graduate in September 2027.')},
 {find:/\b(?:thac si|tien si|master(?:'?s)?(?: degree)?|m\.?sc|ph\.?d\.?)\b/g,name:()=>tr('Bằng sau đại học','Postgraduate degree'),say:tr('Chưa có. Khánh đang học đại học.','Not yet. Khánh is an undergraduate.')},
 {find:/\b(?:da nang|danang)\b/g,name:()=>tr('Làm tại Đà Nẵng','Based in Da Nang'),say:tr('Cùng thành phố, Khánh đang ở Đà Nẵng.','Same city, Khánh lives in Da Nang.')},
 {find:/\b(?:ha noi|hanoi|(?:tp\.?\s?)?(?:hcm|ho chi minh)(?: city)?|hcmc|sai gon|can tho|hue|hai phong|binh duong|dong nai|singapore|japan|nhat ban)\b/g,name:()=>tr('Làm ở thành phố khác','Based in another city'),say:tr('Khánh đang ở Đà Nẵng. Bạn nên hỏi trực tiếp về việc chuyển nơi ở.','Khánh lives in Da Nang. Please ask him about moving.')},
 {find:/\b(?:remote|hybrid|lam (?:viec )?(?:tu xa|ket hop)|wfh|work from home)\b/g,name:()=>tr('Làm từ xa hoặc kết hợp','Remote or hybrid'),say:tr('Khánh đang ở Đà Nẵng. Hồ sơ chưa ghi mong muốn về hình thức làm việc.','Khánh lives in Da Nang. The profile does not state a preference.')},
 {find:/\b(?:tieng anh|english|ielts|toeic|toefl)\b/g,name:()=>tr('Tiếng Anh','English'),say:tr('Hồ sơ chưa ghi chứng chỉ tiếng Anh. Bạn nên kiểm tra khi phỏng vấn.','The profile lists no English certificate. Please check in the interview.')},
 {find:/\b(?:tieng (?:nhat|trung|han|phap|duc)|japanese|chinese|korean|jlpt)\b/g,name:()=>tr('Ngoại ngữ khác','Other languages'),say:tr('Hồ sơ không ghi ngoại ngữ này.','The profile does not mention this language.')},
 {find:/\b(?:senior|principal|staff engineer|middle|mid-level)\b/g,name:()=>tr('Mức Senior hoặc Middle','Senior or mid level'),say:tr('Khánh là sinh viên năm cuối, đang điều phối 2 thành viên. Hãy cân nhắc mức phù hợp.','Khánh is a final-year student who coordinates 2 people. Please weigh the level.')},
 {find:/\b(?:intern(?:ship)?|fresher|junior|entry[ -]level|new grad|thuc tap sinh)\b/g,name:()=>tr('Mức Intern, Fresher hoặc Junior','Intern, fresher or junior level'),say:tr('Khánh là sinh viên năm cuối, đang phụ trách nhóm AI tại B Productions.','Khánh is a final-year student who leads the AI team at B Productions.')},
 {find:/\b(?:giao tiep|thuyet trinh|communication|presentation|lang nghe)\b/g,name:()=>tr('Giao tiếp, thuyết trình','Communication, presentation'),say:tr('Trang không chấm được phần này. Bạn nên xem khi gặp.','This page cannot judge it. Please see for yourself when you meet.')}
];
const skills=list.map(([name,find,state,proof,extra])=>({name:Array.isArray(name)?tr(name[0],name[1]):name,find:new RegExp(find.source,'g'+(find.flags.includes('m')?'m':'')),state,near:state===no&&proof?tr(proof[0],proof[1]):'',proof:state===no?[]:proof.map(([id,vi,en,at])=>({id,say:tr(vi,en),at})),...extra}));

/* The text without accents keeps the length of the original, so a match can be marked in the original. */
const bare=text=>Array.from(text,c=>c.length>1?c:(c.normalize('NFD')[0]||c).replace('đ','d').replace('Đ','D')).join('').toLowerCase();
function read(post){
 const text=post.normalize('NFC').replace(/[\u2018\u2019]/g,"'").replace(/\u00a0/g,' '),plain=bare(text),spans=[];
 const add=(entry,at,end,extra)=>spans.push({entry,at,end,...extra});
 for(const s of skills){
  for(const m of plain.matchAll(s.find))if(m[0]&&!s.notAfter?.test(plain.slice(Math.max(0,m.index-16),m.index)))add(s,m.index,m.index+m[0].length);
  if(s.cased)for(const m of text.matchAll(s.cased)){const lead=m[0].match(/^[^\p{L}]*(?:(?:or|and|with|in|using|hoặc|và|hay|với|bằng|biết|dùng)\s+)?/u)[0].length;add(s,m.index+lead,m.index+m[0].length)}
 }
 for(const f of facts)for(const m of plain.matchAll(f.find)){
  if(f.near&&!f.near.test(plain.slice(Math.max(0,m.index-44),m.index+m[0].length+44)))continue;
  if(f.near&&/khong (?:yeu cau|can)|no experience|not required/.test(plain.slice(Math.max(0,m.index-44),m.index+m[0].length+30)))continue;
  add(f,m.index,m.index+m[0].length,{value:m[1]});
 }
 // The longest match keeps its place: "fine-tune LLM" is one requirement, not two.
 const kept=[];
 for(const s of spans.sort((a,b)=>(b.end-b.at)-(a.end-a.at)||a.at-b.at))if(!kept.some(k=>s.at<k.end&&k.at<s.end))kept.push(s);
 kept.sort((a,b)=>a.at-b.at);
 const found=new Map();
 for(const s of kept)if(!found.has(s.entry))found.set(s.entry,s.value);
 return {text,spans:kept,skills:[...found.keys()].filter(e=>e.state),facts:[...found].filter(([e])=>!e.state).map(([e,v])=>({entry:e,name:e.name(v),say:e.say}))};
}
window.jobMatch={read,skills,code,file};

const box=document.querySelector('#tuyen-dung');
if(!box)return;
const area=box.querySelector('textarea'),view=box.querySelector('.match-text'),out=box.querySelector('.match-out'),form=box.querySelector('form');
const safe=text=>text.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const sign={
 yes:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12.5 5.2 5.2L20 6.8"/></svg>',
 part:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" stroke="none"/></svg>',
 learned:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1zm0 0v15"/></svg>',
 no:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
 talk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.6c0 4.8-4 8.4-9.1 8.4a10 10 0 0 1-4-.8L3 21l1.3-4.9A8 8 0 0 1 3 11.6C3 6.9 7 3.2 12 3.2S21 7 21 11.6Z"/></svg>'
};
const titles={yes:tr('Đã làm trong dự án','Done in a project'),part:tr('Mới làm một phần','Partly done'),learned:tr('Đã học, chưa có dự án','Studied, no project yet'),no:tr('Chưa có trong hồ sơ','Not in the profile'),talk:tr('Nên hỏi trực tiếp','Best asked in person')};
const short={leaf:tr('Bệnh lá sầu riêng','Durian leaf disease'),hive:tr('Nghe tổ ong','Hive audio'),health:tr('Tiền sử đột quỵ','Stroke history'),retail:tr('Dự báo doanh thu','Sales forecast'),pdf:'Khánh AI Notebook',attend:'AttendSift AI',intern:'TTS Manager',video:'AI-bproduction',yolo:'YOLO11'};
function link(p){
 if(!p.id)return p.at.startsWith('#')?`<a href="${p.at}">${tr('Xem kinh nghiệm','See the experience')}</a>`:`<a href="${p.at}" target="_blank" rel="noopener noreferrer">${/coursera/.test(p.at)?tr('Xem chứng chỉ','See the certificate'):'GitHub'}</a>`;
 // Proof that lives in the web part of a project can be tried right here.
 const demo=/^web\/|\/serve\//.test(p.at||'')&&window.projectDemos?.[p.id];
 return `<button type="button" data-detail="${p.id}" aria-haspopup="dialog">${short[p.id]}</button>`+(p.at?`<a href="${file(p.id,p.at)}" target="_blank" rel="noopener noreferrer">${/(?:^|\/)docs\//.test(p.at)?tr('Tài liệu','Document'):tr('Đoạn mã','The code')}</a>`:'')+(demo?`<a href="${demo}" target="_blank" rel="noopener">${tr('Dùng thử','Try it')}</a>`:'');
}
const count=n=>`<b>${n}</b>`;
function summary(r){
 const by=state=>r.skills.filter(s=>s.state===state).length,bits=[];
 if(by(yes))bits.push(tr(`${count(by(yes))} đã làm`,`${count(by(yes))} done`));
 if(by(part))bits.push(tr(`${count(by(part))} mới làm một phần`,`${count(by(part))} partly done`));
 if(by(learned))bits.push(tr(`${count(by(learned))} đã học`,`${count(by(learned))} studied`));
 if(by(no))bits.push(tr(`${count(by(no))} chưa có`,`${count(by(no))} missing`));
 return tr(`Trang nhận ra ${r.skills.length} yêu cầu: `,`Found ${r.skills.length} requirement${r.skills.length>1?'s':''}: `)+bits.join(', ')+'.';
}
let last=null;
function show(r){
 last=r;
 // The post itself, with every recognised word in the colour of its group.
 let html='',at=0;
 for(const s of r.spans){html+=safe(r.text.slice(at,s.at))+`<mark class="${s.entry.state||talk}" title="${titles[s.entry.state||talk]}">${safe(r.text.slice(s.at,s.end))}</mark>`;at=s.end}
 view.innerHTML=html+safe(r.text.slice(at));
 box.classList.add('read');
 if(!r.skills.length&&!r.facts.length){
  out.innerHTML=`<h3 tabindex="-1">${tr('Trang chưa nhận ra yêu cầu nào','No requirement recognised yet')}</h3><p class="match-sum">${tr('Bạn thử dán phần mô tả công việc và yêu cầu kỹ năng.','Try pasting the part that lists the duties and the skills.')}</p>`;
  return;
 }
 const group=state=>{
  const items=r.skills.filter(s=>s.state===state);
  if(!items.length)return '';
  const body=state===no
   ?`<ul class="missing">${items.map(s=>`<li><b>${safe(s.name)}</b>${s.near?` <span>${s.near}</span>`:''}</li>`).join('')}</ul>`
   :`<ul>${items.map(s=>`<li><b>${safe(s.name)}</b><div>${s.proof.map(p=>`<p>${p.say} <span class="ways">${link(p)}</span></p>`).join('')}</div></li>`).join('')}</ul>`;
  return `<section class="match-${state}"><h4>${sign[state]}${titles[state]} <small>${items.length}</small></h4>${body}</section>`;
 };
 out.innerHTML=`<h3 tabindex="-1">${tr('Kết quả đối chiếu','What matches')}</h3>`
  +(r.skills.length?`<p class="match-sum">${summary(r)}</p>`:'')
  +[yes,part,learned,no].map(group).join('')
  +(r.facts.length?`<section class="match-talk"><h4>${sign.talk}${titles.talk} <small>${r.facts.length}</small></h4><ul>${r.facts.map(f=>`<li><b>${f.name}</b><div><p>${f.say}</p></div></li>`).join('')}</ul></section>`:'')
  +`<p class="match-note">${tr('Trang so theo từ khóa nên có thể bỏ sót. Phần không tô màu trong tin là chỗ trang chưa nhận ra.','The page compares keywords, so it can miss things. Text without colour was not recognised.')}</p>`
  +`<div class="match-next"><button type="button" class="btn primary" data-contact="interview" aria-haspopup="dialog">${tr('Mời phỏng vấn','Invite to interview')}</button><button type="button" class="match-copy">${icon('copy')}${tr('Sao chép kết quả','Copy the result')}</button><span role="status"></span></div>`;
 out.querySelector('.match-copy').addEventListener('click',copy);
 out.querySelector('[data-contact]').addEventListener('click',()=>setTimeout(()=>{const role=document.querySelector('#iq-role'),name=position(r.text);if(role&&!role.value&&name)role.value=name}));
}
// The job title, when the post names it on a line of its own.
function position(text){
 const m=text.match(/^[\s*•-]*(?:vị trí(?: tuyển dụng)?|tuyển dụng|tuyển|job title|position|we are hiring|hiring)\s*[:–-]?\s*(.{3,80})$/im);
 return m?m[1].replace(/[\s.:;,–-]+$/,'').trim():'';
}
async function copy(){
 const r=last,lines=[tr('Đối chiếu tin tuyển dụng với hồ sơ của Đặng Gia Khánh','Job post compared with the profile of Đặng Gia Khánh'),summary(r).replace(/<\/?b>/g,'')];
 for(const state of [yes,part,learned,no]){
  const items=r.skills.filter(s=>s.state===state);
  if(items.length)lines.push('',titles[state]+':',...items.map(s=>'- '+s.name+(s.proof.length?': '+s.proof.map(p=>p.say+(p.id?' ('+short[p.id]+(p.at?', '+file(p.id,p.at):'')+')':'')).join(' '):s.near?': '+tr('chưa có. ','not yet. ')+s.near:'')));
 }
 if(r.facts.length)lines.push('',titles.talk+':',...r.facts.map(f=>'- '+f.name+': '+f.say));
 lines.push('',tr('Trang so theo từ khóa, kết quả chỉ để tham khảo.','Compared by keywords, for reference only.'),location.origin+location.pathname+(isEnglish?'?lang=en':'')+'#tuyen-dung');
 const status=out.querySelector('[role=status]');
 try{await navigator.clipboard.writeText(lines.join('\n'));status.textContent=tr('Đã sao chép','Copied')}
 catch{status.textContent=tr('Trình duyệt không cho sao chép','The browser blocked copying')}
 setTimeout(()=>{status.textContent=''},4000);
}
const sample=tr(`TIN MẪU, không phải tin thật
Vị trí: AI Engineer (Junior), mảng nông nghiệp thông minh
Địa điểm: Đà Nẵng, làm kết hợp

Công việc
- Xây dựng mô hình Computer Vision nhận diện bệnh cây trồng từ ảnh.
- Đưa mô hình vào sử dụng qua API, viết kiểm thử.
- Xây trợ lý trả lời câu hỏi bằng LLM và RAG.

Yêu cầu
- Thành thạo Python, PyTorch hoặc TensorFlow.
- Có kinh nghiệm với FastAPI, Docker, Git.
- Biết SQL, PostgreSQL. Ưu tiên biết Kubernetes, AWS.
- Từng làm với dữ liệu lớn là lợi thế.
- 1 năm kinh nghiệm, đọc hiểu tài liệu tiếng Anh.`,`SAMPLE POST, not a real one
Position: AI Engineer (Junior), smart farming
Location: Da Nang, hybrid

What you will do
- Build computer vision models that recognise crop diseases in photos.
- Deploy models behind an API and write unit tests.
- Build an assistant with LLMs and RAG.

What we need
- Strong Python, PyTorch or TensorFlow.
- Experience with FastAPI, Docker and Git.
- SQL and PostgreSQL. Kubernetes or AWS is a plus.
- Big data experience is a plus.
- 1 year of experience, good written English.`);
function run(){
 const text=area.value.trim();
 if(text.length<12){area.focus();out.innerHTML=`<p class="match-empty">${tr('Bạn dán tin tuyển dụng vào ô bên cạnh, hoặc bấm “Dùng tin mẫu”.','Paste a job post into the box, or press “Use a sample post”.')}</p>`;return}
 show(read(text.slice(0,12000)));
 const title=out.querySelector('h3');
 title.focus({preventScroll:true});
 if(title.getBoundingClientRect().top>innerHeight*.7||title.getBoundingClientRect().top<70)title.scrollIntoView({block:'start'});
}
form.addEventListener('submit',event=>{event.preventDefault();run()});
box.querySelector('[data-sample]').addEventListener('click',()=>{area.value=sample;run()});
box.querySelector('[data-edit]').addEventListener('click',()=>{box.classList.remove('read');area.focus()});
box.querySelector('[data-clear]').addEventListener('click',()=>{area.value='';box.classList.remove('read');out.replaceChildren(empty);last=null;area.focus()});
const empty=out.firstElementChild;
box.querySelector('fieldset').disabled=false;
})();
