"""
Thư viện âm thanh tự tổng hợp (numpy): bộ lọc, ~50 hiệu ứng SFX và nhạc cụ (marimba, pizz, bass, pad, piano, trống).
Không dùng mẫu âm thanh bên ngoài nên không vướng bản quyền. Dùng: import audio_lib as A
"""
import os, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)
ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "audio")

def write(path, x):
    x = np.asarray(x, dtype=np.float64)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89  # ~ -1 dBFS
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def t_(dur): return np.arange(int(dur * SR)) / SR

def onepole_lp(x, fc):
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y

def hp(x, fc): return x - onepole_lp(x, fc)
def bp(x, lo, hi): return onepole_lp(hp(x, lo), hi)
def noise(dur): return rng.standard_normal(int(dur * SR))
def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)

# ---------------- SFX ----------------
def sfx_wood_slide():
    d = 0.38; x = bp(noise(d), 250, 1800)
    t = t_(d); e = np.sin(np.pi * np.minimum(1, t / d)) ** 0.8
    rough = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 37 * t + 3 * np.sin(2 * np.pi * 5 * t)))
    return x * e * rough

def sfx_soft_thud():
    d = 0.3; t = t_(d)
    f = 55 + 70 * np.exp(-t / 0.03)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
    click = onepole_lp(noise(d), 1200) * np.exp(-t / 0.006) * 0.6
    return body + click

def sfx_pop(f0=320, f1=880, d=0.12):
    t = t_(d); f = f0 + (f1 - f0) * (1 - np.exp(-t / 0.02))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.002, 0.04)

def sfx_knife():
    d = 0.7; t = t_(d); n = noise(d)
    sweep = onepole_lp(hp(n, 1500), 2000 + 9000 * np.minimum(1, t / 0.22))
    swish = sweep * np.sin(np.pi * np.minimum(1, t / 0.28)) ** 1.5 * (t < 0.28)
    ring = sum(a * np.sin(2 * np.pi * f * t) for f, a in [(2840, 0.5), (4130, 0.35), (5370, 0.2)])
    ring = ring * np.exp(-np.maximum(0, t - 0.2) / 0.18) * (t > 0.2) * 0.25
    return swish + ring

def sfx_tape_tear():
    d = 0.42; n = int(d * SR); x = np.zeros(n)
    pos = 0
    while pos < n - 400:
        gap = int(SR * rng.uniform(0.004, 0.018) * (1.2 - pos / n))
        ln = int(SR * rng.uniform(0.002, 0.006))
        x[pos:pos + ln] += rng.standard_normal(ln) * rng.uniform(0.4, 1)
        pos += gap + ln
    x = hp(x, 1800) * np.sin(np.pi * np.arange(n) / n) ** 0.5
    return x

def sfx_tick():
    d = 0.06; return bp(noise(d), 1500, 6000) * env_ad(int(d * SR), 0.001, 0.008)

def sfx_whoosh(up=True, d=0.6):
    t = t_(d); fc = (600 + 5000 * (t / d) ** 2) if up else (5600 - 5000 * (t / d) ** 0.5)
    return onepole_lp(hp(noise(d), 300), fc) * np.sin(np.pi * t / d) ** 2

def sfx_ding(f=1568):
    d = 1.2; t = t_(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.5 / k)) for k, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)])

SFX = {
    "slide-wood": sfx_wood_slide, "squish-soft": sfx_soft_thud, "pop-text": lambda: sfx_pop(),
    "pop": lambda: sfx_pop(260, 700), "knife-slice": sfx_knife, "tape-rip": sfx_tape_tear,
    "text-tick": sfx_tick, "whoosh-in": lambda: sfx_whoosh(True), "whoosh-out": lambda: sfx_whoosh(False),
    "ding": sfx_ding,
}


# ---- SFX bổ sung (Hồi 2–6) ----
def sfx_bird():
    d = 0.9; out = np.zeros(int(d * SR))
    for k, st in enumerate([0.0, 0.18, 0.5]):
        dd = 0.12 if k < 2 else 0.22; t = t_(dd)
        f = 2600 + 900 * np.sin(2 * np.pi * (14 + 4 * k) * t) + 1200 * (t / dd) * (1 if k != 1 else -1)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dd) ** 2
        i = int(st * SR); out[i:i + len(s)] += s
    return out

def sfx_motor_hum(d=1.6, f0=95):
    t = t_(d); f = f0 + 6 * np.sin(2 * np.pi * 0.7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.15 * onepole_lp(noise(d), 600)
    e = np.minimum(1, t / 0.25) * np.minimum(1, (d - t) / 0.35)
    return s * e

def sfx_drip(f0=900, f1=1900, d=0.18):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** 0.5
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.003, 0.045)

def sfx_bloop():
    return sfx_drip(220, 520, 0.28)

def sfx_whisk():
    d = 1.4; t = t_(d)
    x = bp(noise(d), 1200, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 6 * t)) ** 3)
    return x * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.3)

def sfx_crackle(d=1.2, rate=60):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(rate * d)):
        i = rng.integers(0, n - 300); ln = rng.integers(40, 250)
        x[i:i + ln] += rng.standard_normal(ln) * np.exp(-np.arange(ln) / 40) * rng.uniform(0.3, 1)
    return hp(x, 1500) * np.minimum(1, np.arange(n) / (0.05 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.2 * SR))

def sfx_pour(d=1.3):
    t = t_(d); x = bp(noise(d), 300, 2500)
    gl = sum(np.sin(2 * np.pi * (500 + 300 * rng.random()) * t + rng.random() * 6) for _ in range(4)) * 0.1
    return (x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) + gl) * np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.4)

def sfx_squish():
    d = 0.35; t = t_(d); f = 160 - 90 * t / d
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(len(t), 0.01, 0.1)
    return body + 0.5 * onepole_lp(noise(d), 900) * env_ad(len(t), 0.02, 0.08)

def sfx_salt():
    d = 0.7; out = np.zeros(int(d * SR))
    for st in (0.0, 0.25):
        for _ in range(40):
            i = int((st + rng.uniform(0, 0.18)) * SR); ln = 120
            out[i:i + ln] += rng.standard_normal(ln) * np.exp(-np.arange(ln) / 25) * rng.uniform(0.2, 1)
    return hp(out, 3000)

def sfx_scribble(d=0.6, strokes=3):
    t = t_(d); x = bp(noise(d), 1500, 5000)
    e = np.abs(np.sin(np.pi * strokes * t / d)) ** 0.7
    return x * e

def sfx_leaves():
    d = 1.4; t = t_(d); x = bp(noise(d), 2000, 8000)
    mod = 0.3 + 0.7 * onepole_lp(np.abs(noise(d)), 8) * 6
    return x * np.clip(mod, 0, 1.5) * np.sin(np.pi * t / d)

def sfx_seeds(d=0.9):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(26):
        i = rng.integers(0, n - 2000); f = rng.uniform(2500, 4500); tt = np.arange(1500) / SR
        x[i:i + 1500] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.012) * rng.uniform(0.3, 1)
    return x

def sfx_press():
    d = 1.0; t = t_(d)
    clunk = sfx_soft_thud(); body = sfx_motor_hum(d, 60) * 0.5
    body[:len(clunk)] += clunk
    return body

def sfx_swirl():
    d = 1.1; t = t_(d); fc = 400 + 1800 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t))
    return onepole_lp(hp(noise(d), 200), fc) * np.sin(np.pi * t / d)

def sfx_glass_ting(f=2093): 
    d = 1.0; t = t_(d)
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.35 / k)) for k, a in [(1, 1), (2.32, 0.5), (4.25, 0.25)])

def sfx_butter_cut():
    d = 0.5; t = t_(d)
    x = onepole_lp(noise(d), 1400) * np.sin(np.pi * np.minimum(1, t / 0.35)) * (t < 0.35)
    return x + np.pad(sfx_soft_thud(), (int(0.3 * SR), 0))[:len(t)] * 0.6

def sfx_tick_tock():
    d = 1.2; out = np.zeros(int(d * SR))
    for k in range(4):
        c = sfx_tick() * (1 if k % 2 == 0 else 0.7)
        i = int(k * 0.3 * SR); out[i:i + len(c)] += c
    return bp(out, 800, 4000)

def sfx_card_flip():
    d = 0.3; t = t_(d)
    return onepole_lp(hp(noise(d), 800), 4000) * env_ad(len(t), 0.03, 0.05)

def sfx_stamp():
    t = t_(0.4); s = sfx_soft_thud(); s = np.pad(s, (0, max(0, len(t) - len(s))))[:len(t)]
    return s + 0.5 * bp(noise(0.4), 600, 3000) * np.exp(-t / 0.02)

def sfx_rise(d=1.2):
    t = t_(d); f = 300 + 900 * (t / d) ** 1.5
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return s * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.2)

def sfx_sizzle_soft():
    return sfx_crackle(0.9, 35) * 0.8 + 0.2 * bp(noise(0.9), 3000, 9000)

def sfx_sigh_slide():
    d = 0.5; t = t_(d)
    return onepole_lp(hp(noise(d), 200), 1200 - 800 * t / d) * np.sin(np.pi * t / d) ** 2

def sfx_lid_open():
    d = 0.45; t = t_(d); pop = sfx_pop(500, 200, 0.15)
    s = 0.5 * bp(noise(d), 1000, 5000) * env_ad(len(t), 0.01, 0.12)
    s[:len(pop)] += pop
    return s

def sfx_knife_snap():
    d = 0.25; t = t_(d)
    return hp(noise(d), 2500) * env_ad(len(t), 0.002, 0.03) + 0.4 * np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.06)

def sfx_flour_pour():
    d = 0.9; t = t_(d)
    return onepole_lp(hp(noise(d), 400), 2500) * np.minimum(1, t / 0.05) * np.exp(-t / 0.35)

def sfx_fold():
    d = 0.5; t = t_(d)
    th = np.pad(sfx_soft_thud(), (int(0.25 * SR), 0))[:len(t)]
    return onepole_lp(noise(d), 700) * np.sin(np.pi * t / d) ** 1.5 + 0.4 * th

def sfx_wood_knock():
    d = 0.4; out = np.zeros(int(d * SR))
    for st in (0, 0.16):
        tt = t_(0.15); s = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(420, 1), (980, 0.4), (1700, 0.2)]) * np.exp(-tt / 0.03)
        i = int(st * SR); out[i:i + len(s)] += s
    return out

def sfx_chalk():
    d = 0.8; t = t_(d); x = bp(noise(d), 2500, 9000)
    stut = (np.sin(2 * np.pi * 45 * t) > -0.2).astype(float)
    return x * stut * np.abs(np.sin(np.pi * 2 * t / d)) ** 0.5

def sfx_shine():
    d = 1.0; out = np.zeros(int(d * SR))
    for k, m in enumerate([84, 88, 91, 96]):
        s = sfx_glass_ting(midi(m)) * 0.6; i = int(k * 0.06 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out

def sfx_chime():
    d = 1.8; out = np.zeros(int(d * SR))
    for k, m in enumerate([72, 76, 79, 84]):
        s = sfx_ding(midi(m)) * 0.7; i = int(k * 0.11 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out

SFX.update({
    "bird-chirp": sfx_bird, "engine-hum": sfx_motor_hum, "drop-plop": sfx_drip, "liquid-slosh": sfx_squish,
    "mixer-whip": sfx_whisk, "crackle": sfx_crackle, "water-flow": sfx_pour, "press-thud": sfx_squish,
    "salt-shake": sfx_salt, "pen-strike": lambda: sfx_scribble(0.5, 1), "whoosh-in-high": lambda: sfx_whoosh(True, 0.45),
    "leaves-rustle": sfx_leaves, "seeds-fall": sfx_seeds, "press-machine": sfx_press, "drop-bloop": sfx_bloop,
    "water-swirl": sfx_swirl, "ice-ting": lambda: sfx_glass_ting(2637), "knife-cut-butter": sfx_butter_cut,
    "slide-soft": lambda: sfx_wood_slide() * 0.7, "clock-tick": sfx_tick_tock, "color-fill": lambda: sfx_scribble(0.9, 4),
    "card-flip": sfx_card_flip, "stamp": sfx_stamp, "marker-strike": lambda: sfx_scribble(0.45, 1),
    "ting": lambda: sfx_glass_ting(1760), "mercury-rise": sfx_rise, "slice-soft": sfx_sizzle_soft,
    "drop-tick": lambda: sfx_drip(1200, 600, 0.14), "slide-note": sfx_sigh_slide, "lid-open": sfx_lid_open,
    "knife-spread": sfx_knife_snap, "rolling-pin": sfx_flour_pour, "dough-fold": sfx_fold, "wood-knock": sfx_wood_knock,
    "chalk-write": sfx_chalk, "pop-1": lambda: sfx_pop(300, 700), "pop-2": lambda: sfx_pop(340, 800),
    "pop-3": lambda: sfx_pop(380, 900), "pop-4": lambda: sfx_pop(430, 1050), "shine": sfx_shine, "chime": sfx_chime,
})

def midi(m): return 440 * 2 ** ((m - 69) / 12)

def marimba(m, d=0.9, vel=1.0):
    f = midi(m); t = t_(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.32) + 0.3 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / 0.05)
    return s * np.minimum(1, t / 0.002) * vel

def pizz(m, vel=1.0):
    f = midi(m); t = t_(0.5)
    s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 for k in range(1, 6)) * np.exp(-t / 0.13)
    return s * np.minimum(1, t / 0.003) * vel

def bass(m, d=0.55, vel=1.0):
    f = midi(m); t = t_(d)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3 * f * t)
    return s * np.minimum(1, t / 0.008) * np.exp(-t / 0.35) * vel

def pad(ms, d):
    t = t_(d); s = np.zeros(len(t))
    for m in ms:
        for det in (-0.12, 0.12):
            f = midi(m + det)
            s += sum(np.sin(2 * np.pi * f * k * t + k) / k for k in range(1, 5))
    e = np.minimum(1, t / 0.7) * np.minimum(1, (d - t) / 0.8)
    return s * np.clip(e, 0, 1) / len(ms)

def piano(m, d=1.6, vel=1.0):
    f = midi(m); t = t_(d)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / (0.9 / k)) / k ** 1.5 for k in range(1, 6))
    return s * np.minimum(1, t / 0.004) * vel

def kick():
    t = t_(0.35); f = 45 + 80 * np.exp(-t / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14)

def shaker(vel=1):
    d = 0.08; return hp(noise(d), 5000) * env_ad(int(d * SR), 0.004, 0.02) * vel

def snare():
    d = 0.25; t = t_(d)
    return (bp(noise(d), 800, 5000) * np.exp(-t / 0.06) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05))

# Hợp âm C – Am – F – G (mỗi ô nhịp một hợp âm)
CHORDS = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [53, 57, 60]), (43, [55, 59, 62])]
ARP = [0, 1, 2, 1, 0, 2, 1, 2]
MELODY = [76, 74, 72, 74, 76, 76, 76, None, 74, 74, 76, 79, 77, 76, 74, 72]
