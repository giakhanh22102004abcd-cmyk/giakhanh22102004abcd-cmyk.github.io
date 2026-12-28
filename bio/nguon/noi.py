# noi.py <thư mục giọng> <thư mục ra> [vi|en|vi,en]   Lời robot nói trên trang bio: đọc từng câu, nghe lại bằng máy cho tới khi đúng từng chữ, ghép, thêm chất giọng robot, nén mp3, ghi mốc giờ ra robot-<vi|en>.json
from difflib import SequenceMatcher
import json, os, re, subprocess, sys, unicodedata, numpy as np, sherpa_onnx, soundfile as sf
from scipy.signal import resample_poly, sosfilt, butter, tf2sos
NHA, RA, TIENG = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else 'vi,en').split(','); os.makedirs(RA, exist_ok=True); HZ = 22050
# (đọc, hiện trên trang, chậm mấy lần, nghỉ sau, robot làm gì, chữ nào thì làm gì, có phải số không, nghe lại phải ra)
LOI = {'vi': [
  ('Chào bạn, mình là rô bốt của Khánh.', 'Chào bạn, mình là robot của Khánh.', 1.08, .38, 'hello', {}, 0, 'CHÀO BẠN MÌNH LÀ ROBOT CỦA KHÁNH'),
  ('Khánh là kỹ sư ây ai ở Đà Nẵng.', 'Khánh là kỹ sư AI ở Đà Nẵng.', 1.08, .28, 'him', {}, 0, 'KHÁNH LÀ KỸ SƯ A I Ở ĐÀ NẴNG'),
  ('Khánh đang tìm việc ây ai trong nông nghiệp, và y sinh.', 'Khánh đang tìm việc AI trong nông nghiệp và y sinh.', 1.10, .42, '', {'NÔNG': 'farm', 'Y': 'health'}, 0, 'KHÁNH ĐANG TÌM VIỆC A I TRONG NÔNG NGHIỆP VÀ Y SINH'),
  ('Số điện thoại của Khánh là,', 'Số của Khánh: 0941 761 768', 1.10, .14, 'number', {}, 0, 'SỐ ĐIỆN THOẠI CỦA KHÁNH LÀ'),
  ('không chín bốn một, bảy sáu một, bảy sáu tám.', '', 1.95, .46, '', {}, 10, 'KHÔNG CHÍN BỐN MỘT BẢY SÁU MỘT BẢY SÁU TÁM'),
  ('Bấm nút xanh để gọi cho Khánh nhé!', 'Bấm nút xanh để gọi cho Khánh nhé!', 1.08, .10, 'call', {}, 0, 'BẤM NÚT XANH ĐỂ GỌI CHO KHÁNH NHÉ')],
 'en': [
  ("Hi there! I'm Kahn's robot.", 'Hi there! I’m Khánh’s robot.', 1.0, .34, 'hello', {}, 0, r"HI THERE I'M K\w+'?S? ROBOT"),
  ("He is an AI engineer in Da Nang.", 'He is an AI engineer in Da Nang.', 1.0, .26, 'him', {}, 0, r"HE IS AN A ?I ENGINEER IN D.*"),
  ("He is looking for AI work in agriculture and biomedicine.", 'He is looking for AI work in agriculture and biomedicine.', 1.0, .38, '', {'AGRICULTURE': 'farm', 'BIO': 'health', 'BIOMEDICINE': 'health'}, 0, r"HE IS LOOKING FOR A ?I WORK IN AGRICULTURE AND BIO ?MEDICINE"),
  ("His number is,", 'His number: +84 941 761 768', 1.0, .16, 'number', {}, 0, r"HIS NUMBER IS"),
  ("plus eight four, nine four one, seven six one, seven six eight.", '', 1.08, .44, '', {}, 12, r"PLUS EIGHT FOUR NINE FOU?R ONE SEVEN SIX ONE SEVEN SIX EIGHT"),
  ("Press the blue button to call him!", 'Press the blue button to call him!', 1.0, .10, 'call', {}, 0, r"PRESS THE BLUE BUTTON TO CALL HIM")]}
GIONG = {'vi': ('vits-piper-vi_VN-vais1000-medium', 'vi_VN-vais1000-medium.onnx'), 'en': ('vits-piper-en_US-ljspeech-medium', 'en_US-ljspeech-medium.onnx')}
def noi(t):
    d, f = GIONG[t]; d = f'{NHA}/{d}'; return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=f'{d}/{f}', tokens=f'{d}/tokens.txt', data_dir=f'{d}/espeak-ng-data', noise_scale=.55, noise_scale_w=.6, length_scale=1.0), num_threads=2)))
def tai(t):
    if t == 'vi': d = f'{NHA}/sherpa-onnx-zipformer-vi-int8-2025-04-20'; e = 'epoch-12-avg-8'; k = (f'encoder-{e}.int8.onnx', f'decoder-{e}.onnx', f'joiner-{e}.int8.onnx')
    else:
        d = f'{NHA}/sherpa-onnx-zipformer-small-en-2023-06-26'
        if not os.path.isdir(d): return None
        e = 'epoch-99-avg-1'; k = (f'encoder-{e}.int8.onnx', f'decoder-{e}.onnx', f'joiner-{e}.int8.onnx')
    return sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{d}/{k[0]}', decoder=f'{d}/{k[1]}', joiner=f'{d}/{k[2]}', tokens=f'{d}/tokens.txt', num_threads=2, decoding_method='modified_beam_search')
def nghe(may, a):                # chữ nghe được, và lúc mỗi chữ bắt đầu
    if not may: return '', []
    s = may.create_stream(); s.accept_waveform(HZ, np.concatenate([np.zeros(HZ // 5, np.float32), a, np.zeros(HZ // 3, np.float32)])); may.decode_stream(s); r = s.result; chu = []
    for tok, at in zip(r.tokens, r.timestamps):
        if tok.startswith('▁') or tok.startswith(' ') or not chu: chu.append([tok.strip('▁ '), at - .2])
        else: chu[-1][0] += tok
    return r.text.strip().upper(), [(unicodedata.normalize('NFC', c.upper()), t) for c, t in chu]
def got(a):                      # bỏ phần lặng ở hai đầu
    e = np.convolve(np.abs(a), np.ones(220) / 220, 'same'); i = np.where(e > .012)[0]; return a[max(0, i[0] - 330): i[-1] + 900]
def chia(a, n):                  # n tiếng: chọn n-1 chỗ giọng trũng xuống, sao cho các tiếng dài gần bằng nhau
    from numpy.fft import rfft, irfft, rfftfreq
    X, f = rfft(a), rfftfreq(len(a), 1 / HZ); X[(f < 180) | (f > 2600)] = 0; e = np.convolve(np.abs(irfft(X, len(a))), np.hanning(900) / 450, 'same')[::220]; e = np.log(e / e.max() + .02); e = (e - e.min()) / (e.max() - e.min() + 1e-9); T = len(e); mu = T / n
    C = np.full((n, T), 1e9); B = np.zeros((n, T), int); C[0, 0] = 0
    for k in range(1, n):
        for t in range(1, T):
            lo, hi = max(0, int(t - 1.75 * mu)), int(t - .5 * mu)
            if hi <= lo: continue
            c = C[k - 1, lo:hi] + 1.1 * ((t - np.arange(lo, hi)) / mu - 1) ** 2; j = int(np.argmin(c)); C[k, t] = c[j] + e[t]; B[k, t] = lo + j
    cuoi = C[n - 1] + 1.1 * ((T - np.arange(T)) / mu - 1.15) ** 2; t = int(np.argmin(cuoi)); moc = [t]
    for k in range(n - 1, 0, -1): t = B[k, t]; moc.append(t)
    return [m * 220 / HZ for m in moc[::-1]]
def bac(f, g, q=1.1):           # nâng hay hạ một dải âm
    A, w = 10 ** (g / 40), 2 * np.pi * f / 48000; al = np.sin(w) / (2 * q); return tf2sos([1 + al * A, -2 * np.cos(w), 1 - al * A], [1 + al / A, -2 * np.cos(w), 1 - al / A])
CAO = 1.06                       # giọng cao hơn mấy lần: đọc chậm lại đúng chừng ấy rồi cho chạy nhanh lên, nên lời vẫn dài như cũ
def robot(a):                    # một con robot nhỏ nói như người: giọng cao hơn một chút, chỉ thoáng tiếng vang, rõ từng chữ; vào 22050 Hz, ra 24000 Hz
    x = resample_poly(a.astype(np.float64), 48000, int(HZ * CAO)); x = sosfilt(butter(2, 150, 'highpass', fs=48000, output='sos'), x); y = x.copy()
    for tre, to in ((288, .09), (528, .05)): y[tre:] += to * x[:-tre]
    y = sosfilt(bac(350, -1.5, 1.0), sosfilt(bac(3000, 2.5), y)); e = np.sqrt(np.maximum(1e-9, np.convolve(y ** 2, np.hanning(4801) / 2400, 'same'))); y = y * np.minimum(1, (.11 / np.maximum(e, .11)) ** .6)      # chỗ to thì nén bớt
    y *= .125 / np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)); y = np.tanh(y / .86) * .86; return resample_poly(y, 1, 2).astype(np.float32)
def lam(t, tts, may):
    ghep, gio, lines, does, figures, doan = [np.zeros(int(.10 * HZ * CAO), np.float32)], .10, [], [], [], []
    for doc, hien, cham, nghi, lam, theo, so, phai in LOI[t]:
        lan = []
        for k in range(24):
            a = got(np.array(tts.generate(doc, sid=0, speed=1 / (cham * CAO)).samples, dtype=np.float32)); chu, luc = nghe(may, a); lan.append((a, chu, luc))
            if len([1 for x in lan if not phai or re.fullmatch(phai, x[1])]) >= (3 if phai else 5): break
        dung = [x for x in lan if not phai or re.fullmatch(phai, x[1])]
        if not dung: print('KHÔNG ĐÚNG', t, doc, '→', [x[1] for x in lan]); sys.exit(1)
        dung.sort(key=lambda x: len(x[0])); a, chu, luc = dung[len(dung) // 2]; a = a / max(.05, np.sqrt(np.mean(a ** 2))) * .09; dai = len(a) / HZ / CAO
        if hien: lines.append([round(gio, 2), hien])
        if lam: does.append([round(gio, 2), lam])
        for tu, viec in theo.items():
            if any(d[1] == viec for d in does): continue
            at = next((at / CAO for c, at in luc if c == tu), None)
            if at is None: at = dai * .62 if viec == 'farm' else dai * .84
            does.append([round(gio + max(0, at - .06), 2), viec])
        if so: figures += [round(gio + x / CAO, 2) for x in chia(a, so)]
        doan.append((gio, dai, phai, chu, so)); print(t, f'{gio:5.2f} {dai:4.2f}s', len(lan), 'lần |', chu or doc); ghep += [a.astype(np.float32), np.zeros(int(nghi * HZ * CAO), np.float32)]; gio += dai + nghi
    sf.write(f'{RA}/tho-{t}.wav', robot(np.concatenate(ghep)), 24000)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-i', f'{RA}/tho-{t}.wav', '-c:a', 'libmp3lame', '-b:a', '48k', f'{RA}/robot-{t}.mp3'], check=True, timeout=60, stdin=subprocess.DEVNULL)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-v', 'error', '-threads', '1', '-i', f'{RA}/robot-{t}.mp3', '-ar', str(HZ), f'{RA}/xong-{t}.wav'], check=True, timeout=60, stdin=subprocess.DEVNULL); x, _ = sf.read(f'{RA}/xong-{t}.wav', dtype='float32'); nghe_ra = [(nghe(may, x[int(max(0, g - .04) * HZ): int((g + l + .12) * HZ)])[0], p, chu, so) for g, l, p, chu, so in doan]; sai = [c for c, p, chu, so in nghe_ra if not re.fullmatch(p, c) and (so or SequenceMatcher(None, c, chu).ratio() < .87 or ('Y SINH' in chu and 'Y SINH' not in c))]; print('   nghe lại bản cuối, từng câu:', 'đủ cả' if not sai else sai); print('   dài', round(len(x) / HZ, 2), 's; tệp', os.path.getsize(f'{RA}/robot-{t}.mp3'), 'byte')
    return not sai, {'end': round(gio, 2), 'lines': lines, 'does': sorted(does), 'figures': figures}
if __name__ == '__main__':
    for t in TIENG:
        tts, may = noi(t), tai(t)
        for lan in range(20):
            dung, k = lam(t, tts, may)
            if dung: break
            print('   bản cuối chưa đủ chữ, làm lại')
        else: sys.exit('không làm được ' + t)
        json.dump(k, open(f'{RA}/robot-{t}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(json.dumps(k, ensure_ascii=False))
