"""Kiểm phát âm lời dẫn bằng faster-whisper (dùng cho vai QA và Voice).

Nghe lại từng file public/audio/vo/<mã câu>.wav, chép ra chữ, so với câu gốc trong
src/content/script.json (có giữ dấu thanh). In các câu lệch để người soát nghe lại.

Cài:   .venv-tts/bin/pip install faster-whisper soundfile scipy
Chạy:  .venv-tts/bin/python tools/check_pronunciation.py [mã câu…] [--model small]
Không dùng initial_prompt để máy không "đoán theo" kịch bản và che lỗi đọc sai.
Kết quả chỉ là gợi ý: Whisper cũng nghe nhầm, nên luôn nghe lại câu bị đánh dấu.
"""
import argparse
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def words(s):
    s = unicodedata.normalize("NFC", s.lower())
    return re.findall(r"[0-9a-zà-ỹđ]+", s)


def load_16k(path):
    """Đọc wav bằng soundfile, về mono 16 kHz (tránh phụ thuộc bộ giải mã av)."""
    import numpy as np
    import soundfile as sf
    from math import gcd
    from scipy.signal import resample_poly

    audio, sr = sf.read(str(path), dtype="float32", always_2d=True)
    audio = audio.mean(axis=1)
    if sr != 16000:
        g = gcd(sr, 16000)
        audio = resample_poly(audio, 16000 // g, sr // g).astype(np.float32)
    return audio


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--model", default="small")
    ap.add_argument("--threshold", type=float, default=0.9, help="tỉ lệ khớp tối thiểu")
    a = ap.parse_args()
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        print("Thiếu faster-whisper: .venv-tts/bin/pip install faster-whisper soundfile scipy")
        return 2
    lines = json.loads((ROOT / "src/content/script.json").read_text(encoding="utf-8"))
    ids = a.ids or [k for k in lines if not k.startswith("_")]
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    flagged = 0
    for k in ids:
        wav = ROOT / "public/audio/vo" / f"{k}.wav"
        if not wav.exists():
            print(f"{k}: thiếu {wav.relative_to(ROOT)}")
            flagged += 1
            continue
        segs, _ = model.transcribe(load_16k(wav), language="vi", beam_size=5)
        heard = " ".join(s.text for s in segs).strip()
        ref, hyp = words(lines[k]), words(heard)
        sm = difflib.SequenceMatcher(a=ref, b=hyp)
        ratio = sm.ratio()
        if ratio < a.threshold:
            flagged += 1
            diffs = []
            for op, i1, i2, j1, j2 in sm.get_opcodes():
                if op != "equal":
                    diffs.append(f"'{' '.join(ref[i1:i2])}' → '{' '.join(hyp[j1:j2])}'")
            print(f"{k}: khớp {ratio:.0%}  {'; '.join(diffs)}")
            print(f"    gốc: {lines[k]}\n    nghe: {heard}")
        else:
            print(f"{k}: ok ({ratio:.0%})")
    print(f"\n{flagged}/{len(ids)} câu cần nghe lại")
    return 1 if flagged else 0


if __name__ == "__main__":
    sys.exit(main())
