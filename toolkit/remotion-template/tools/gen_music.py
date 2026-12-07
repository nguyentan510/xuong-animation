"""
Nhạc nền tự tổng hợp, bám mốc cảnh (scenes.json: trường "music" đánh dấu đoạn bắt đầu tại cảnh đó).
Đoạn: intro (nhẹ), build (thêm bass + shaker), drop (cao trào: kick, snare, giai điệu), calm (pad + piano), outro (hợp âm ngân).
Chạy: python3 tools/gen_music.py  ->  public/audio/music/background.wav   (chạy lại mỗi khi đổi lời dẫn hay cảnh)
Nhịp 100 BPM (1 phách = 18 frame ở 30 fps).
"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import audio_lib as A  # noqa: E402
from timeline import timeline, FPS  # noqa: E402

SR = A.SR
scenes, total = timeline()
DUR = total / FPS
marks = sorted([(s["start"] / FPS, s["music"]) for s in scenes if s["music"]])
if not marks or marks[0][0] > 0:
    marks.insert(0, (0.0, "intro"))
T_OUTRO = next((t for t, m in marks if m == "outro"), DUR)

def sec(t):
    cur = "intro"
    for t0, m in marks:
        if t >= t0: cur = m
    return cur

BEAT = 60 / 100; BAR = 4 * BEAT
N = int(DUR * SR) + SR * 4
tr = {k: np.zeros(N) for k in ["mar", "pizz", "bass", "pad", "drum", "piano"]}
def add(k, t, sig, g=1.0):
    i = int(t * SR); tr[k][i:i + len(sig)] += sig[: max(0, N - i)] * g

t = 0.0; b = 0
while t < DUR - 2.5:
    root, ch = A.CHORDS[b % 4]; s = sec(t)
    if s != "outro":
        for e in range(8):
            te = t + e * BEAT / 2; s2 = sec(te)
            if te >= DUR - 2.5 or s2 in ("outro", "calm"): continue
            up = 12 if s2 in ("build", "drop") and e % 2 else 0
            add("mar", te, A.marimba(ch[A.ARP[e]] + up, vel=0.5 if s2 == "intro" else 0.7))
            if s2 in ("build", "drop"): add("drum", te, A.shaker(0.5 if e % 2 else 0.85))
            if s2 == "drop" and e % 2: add("pizz", te, A.pizz(ch[(e // 2) % 3] + 12, 0.55))
        for q in range(4):
            tq = t + q * BEAT; s2 = sec(tq)
            if tq >= DUR - 2.5 or s2 == "outro": continue
            if s2 == "intro" and q in (0, 2): add("pizz", tq, A.pizz(root + 12, 0.7))
            if s2 in ("build", "drop"):
                add("bass", tq, A.bass(root if q in (0, 2) else root + 7, vel=0.9 if q in (0, 2) else 0.6))
                if q in (0, 2) or s2 == "drop": add("drum", tq, A.kick() * (1.0 if s2 == "drop" else 0.8))
                if s2 == "drop" and q in (1, 3): add("drum", tq, A.snare() * 0.4)
                m = A.MELODY[(b * 4 + q) % len(A.MELODY)]
                if m and s2 == "drop": add("mar", tq, A.marimba(m + 12, 1.0, 0.45))
    if s == "build": add("pad", t, A.pad(ch, BAR + 0.5), 0.35)
    if s == "calm":
        add("pad", t, A.pad(ch, BAR + 0.6), 0.5); add("piano", t, A.piano(root + 12, 2.2, 0.7))
    t += BAR; b += 1

for t0, m in marks:
    if m == "drop" and t0 > 1.5:  # tiếng "rise" dẫn vào cao trào + crash
        add("pad", t0 - 1.4, A.sfx_rise(1.4) * 0.25)
        crash = A.hp(A.noise(1.6), 3000) * np.exp(-np.arange(int(1.6 * SR)) / SR / 0.5)
        add("drum", t0, crash * 0.6); add("bass", t0, A.bass(36, 1.2, 1.2))
if T_OUTRO < DUR:
    add("pad", T_OUTRO, A.pad([60, 64, 67, 72], DUR - T_OUTRO), 0.6)
    add("piano", T_OUTRO, A.piano(48, DUR - T_OUTRO, 0.9)); add("piano", T_OUTRO + 0.3, A.piano(64, DUR - T_OUTRO - 0.3, 0.5))

gains = {"mar": 0.32, "pizz": 0.25, "bass": 0.42, "pad": 0.2, "drum": 0.36, "piano": 0.3}
mix = sum(tr[k] * g for k, g in gains.items())[: int(DUR * SR)]
fl = int(1.5 * SR); mix[-fl:] *= np.linspace(1, 0, fl)
A.write(os.path.join(A.ROOT, "music", "background.wav"), A.onepole_lp(mix, 9000))
print("nhạc", round(DUR, 1), "giây, đoạn:", marks)
