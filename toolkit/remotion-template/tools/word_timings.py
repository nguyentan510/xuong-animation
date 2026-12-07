"""Mốc thời gian từng từ cho phụ đề karaoke (codex/09_typography.md → Karaoke captions).

Đọc public/audio/vo/<mã câu>.wav và src/content/script.json, ghi src/content/words.json:
  { "<mã câu>": [ { "text": "Cùng", "startMs": 0, "endMs": 210 }, ... ] }
Mốc tính từ đầu câu (không phải đầu phim); cảnh cộng thêm p.at[mã câu].

Chữ hiển thị luôn lấy từ script.json (đúng chính tả, giữ dấu câu). Whisper chỉ cho mốc thời gian:
từ khớp được lấy mốc của Whisper, từ không khớp nội suy giữa hai từ khớp gần nhất.

Cài:   .venv-tts/bin/pip install faster-whisper soundfile scipy
Chạy:  .venv-tts/bin/python tools/word_timings.py [mã câu…] [--model small]
       python3 tools/word_timings.py --even      (không cần Whisper: chia đều theo độ dài âm tiết,
                                                 dùng khi lời còn là placeholder)
"""
import argparse
import difflib
import json
import re
import unicodedata
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "src/content/script.json"
OUT = ROOT / "src/content/words.json"
VO = ROOT / "public/audio/vo"


def norm(s):
    return "".join(re.findall(r"[0-9a-zà-ỹđ]+", unicodedata.normalize("NFC", s.lower())))


def wav_ms(path):
    with wave.open(str(path)) as w:
        return int(w.getnframes() * 1000 / w.getframerate())


def even(tokens, total_ms, lead=60, trail=120):
    """Chia thời lượng theo số ký tự của từ (xấp xỉ độ dài âm tiết)."""
    span = max(1, total_ms - lead - trail)
    weights = [max(1, len(norm(t))) + 2 for t in tokens]
    tot = sum(weights)
    out, t = [], lead
    for tok, w in zip(tokens, weights):
        d = span * w / tot
        out.append({"text": tok, "startMs": round(t), "endMs": round(t + d)})
        t += d
    return out


def aligned(tokens, ww, total_ms):
    """ww: danh sách (word, start_s, end_s) từ Whisper."""
    a = [norm(t) for t in tokens]
    b = [norm(w) for w, _, _ in ww]
    times = [None] * len(tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            _, s, e = ww[blk.b + k]
            times[blk.a + k] = (s * 1000, e * 1000)
    # nội suy chỗ trống
    i, n = 0, len(tokens)
    while i < n:
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < n and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else (ww[0][1] * 1000 if ww else 60)
        hi = times[j][0] if j < n else (ww[-1][2] * 1000 if ww else total_ms - 120)
        hi = max(hi, lo + 80 * (j - i))
        step = (hi - lo) / (j - i)
        for k in range(i, j):
            times[k] = (lo + step * (k - i), lo + step * (k - i + 1))
        i = j
    return [{"text": t, "startMs": round(s), "endMs": round(e)} for t, (s, e) in zip(tokens, times)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--model", default="small")
    ap.add_argument("--even", action="store_true")
    args = ap.parse_args()

    script = json.loads(SCRIPT.read_text(encoding="utf-8"))
    ids = args.ids or list(script)
    data = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    model = None
    if not args.even:
        from faster_whisper import WhisperModel
        from check_pronunciation import load_16k
        model = WhisperModel(args.model, device="cpu", compute_type="int8")

    for lid in ids:
        wav = VO / f"{lid}.wav"
        if not wav.exists():
            print(f"BỎ QUA {lid}: không có {wav.relative_to(ROOT)}")
            continue
        tokens = script[lid].split()
        total = wav_ms(wav)
        if model is None:
            data[lid] = even(tokens, total)
            print(f"{lid}: chia đều {len(tokens)} từ")
            continue
        segs, _ = model.transcribe(load_16k(wav), language="vi", word_timestamps=True, beam_size=5)
        ww = [(w.word, w.start, w.end) for s in segs for w in (s.words or [])]
        heard = {norm(w) for w, _, _ in ww}
        hit = sum(1 for t in tokens if norm(t) in heard)
        if hit < 0.4 * len(tokens):
            data[lid] = even(tokens, total)
            print(f"{lid}: khớp Whisper {hit}/{len(tokens)} quá thấp (lời tạm hoặc đọc sai?) → chia đều; nghe lại câu này")
        else:
            data[lid] = aligned(tokens, ww, total)
            print(f"{lid}: {len(tokens)} từ, khớp Whisper {hit}")

    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Đã ghi {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
