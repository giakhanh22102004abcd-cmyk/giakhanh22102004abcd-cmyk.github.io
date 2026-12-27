"""Three short pieces of real sound from hive S4 for "To try" in the film of the beehive, with the numbers for the
columns and for the ring of 24 hours.

    python3 scripts/films/hive-sound.py        (needs ffmpeg, numpy and scipy)

Reads   demo/hive/samples/s4-*.ogg   recordings of one minute each, public domain (CC0), Smart Bee Colony Monitor
        demo/hive/data/hives.json    the average score of every hour, computed on hives the model had never heard
Writes  assets/sound/hive-*.mp3      8.7 seconds, equally loud
        scripts/films/ui/hive-try.json   29 steps of time by 18 bands of frequency, and 24 levels
"""
import json, subprocess, tempfile, wave
from pathlib import Path
import numpy as np
from scipy.signal import stft

ROOT = Path(__file__).resolve().parents[2]
SAMPLES, SOUND, UI = ROOT / 'demo/hive/samples', ROOT / 'assets/sound', ROOT / 'scripts/films/ui'
STEPS, BANDS, STEP = 29, 18, .3                        # the grid of the scene: 29 x 18 = 522 columns
LONG, EDGES = STEPS * STEP, np.geomspace(60, 3800, BANDS + 1)
# name of the piece: the recording, and the first hour of its day in the book of the hive
PIECES = {'queen': ('s4-queenright0-1', 5), 'queenless': ('s4-queenless1-1', 29), 'newqueen': ('s4-rejecting2-1', 82)}
BASE = ['s4-queenright0-1', 's4-queenright0-2']        # this very hive while its queen was there


def read(name):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SAMPLES / f'{name}.ogg', '-ac', '1', '-ar', '16000', f.name], check=True)
        w = wave.open(f.name)
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768, w.getframerate()


def levels(x, rate):
    """Decibels in every band and every step, without the loudness of the whole recording."""
    f, t, z = stft(x, rate, nperseg=2048, noverlap=1536)
    p = np.abs(z) ** 2
    bands = np.array([p[(f >= a) & (f < b)].mean(0) for a, b in zip(EDGES, EDGES[1:])])
    n = int(t[-1] / STEP)
    db = np.array([[10 * np.log10(bands[b][(t >= k * STEP) & (t < (k + 1) * STEP)].mean() + 1e-12) for k in range(n)] for b in range(BANDS)])
    return db - np.median(db.mean(0))


def calmest(db):
    """The piece whose spectrum is nearest to that of the whole minute: no knocks, no passing cars."""
    middle = np.median(db, 1, keepdims=True)
    off = np.abs(db - middle).mean(0)
    return min(range(db.shape[1] - STEPS), key=lambda k: off[k:k + STEPS].mean() + .5 * off[k:k + STEPS].max())


base = np.mean([np.median(levels(*read(n)), 1) for n in BASE], 0)
spread = np.mean([levels(*read(n)).std(1) for n in BASE], 0)
book = next(h for h in json.loads((ROOT / 'demo/hive/data/hives.json').read_text())['hives'] if h['id'] == 'S4')
height = lambda db: np.clip((db + 24) / 48, .02, 1)     # from -24 to +24 dB
out = {'hive': 'S4', 'edges': [round(float(e)) for e in EDGES], 'base': [round(float(v), 3) for v in height(base)], 'thresholds': book['thresholds']}
SOUND.mkdir(parents=True, exist_ok=True)
for key, (name, hour) in PIECES.items():
    x, rate = read(name)
    db = levels(x, rate)
    k = calmest(db)
    piece = db[:, k:k + STEPS]
    louder = piece - base[:, None] > np.maximum(5, 1.6 * spread)[:, None]
    cut = x[int(k * STEP * rate):int((k * STEP + LONG) * rate)]
    gain = 10 ** (-21 / 20) / np.sqrt((cut ** 2).mean())
    cut = np.clip(cut * gain, -.98, .98)
    edge = int(.12 * rate)
    cut[:edge] *= np.linspace(0, 1, edge); cut[-edge:] *= np.linspace(1, 0, edge)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', SOUND / f'hive-{key}.mp3'], input=cut.astype('<f4').tobytes(), check=True)
    out[key] = {'from': name, 'second': round(k * STEP, 1), 'columns': [round(float(v), 3) for v in height(piece).ravel()], 'louder': [int(v) for v in louder.ravel()],
                'day': book['level'][hour:hour + 24], 'score': book['score'][hour:hour + 24], 'first': book['t'][hour]}
    print(key, name, f'from second {k * STEP:.1f}', 'louder than this hive with its queen:', int(louder.sum()), 'of', louder.size, 'day', ''.join(map(str, out[key]['day'])), f'gain {gain:.1f}')
(UI / 'hive-try.json').write_text(json.dumps(out, separators=(',', ':')))
