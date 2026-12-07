"""
Lồng tiếng từng câu bằng VieNeu-TTS v3 Turbo (tiếng Việt, chạy CPU, giấy phép Apache-2.0).
Câu chữ: src/content/script.json  ->  public/audio/vo/<mã>.wav + src/content/vo.json (số frame mỗi câu).
Cài:  python3 -m venv .venv-tts && .venv-tts/bin/pip install vieneu
Chạy: .venv-tts/bin/python tools/gen_voice.py               (mọi câu)
      .venv-tts/bin/python tools/gen_voice.py 03b 04        (chỉ các câu chỉ định)
      GIONG="Hải Đăng" .venv-tts/bin/python tools/gen_voice.py
Mẹo đọc: viết số bằng chữ ("tám mươi phần trăm"), dùng dấu phẩy để tạo chỗ ngắt, mỗi câu ≤ 25 từ.
Seed cố định = 0 nên đọc lại cho ra giống hệt.
"""
import json, os, random, sys
import numpy as np
import soundfile as sf

ROOT = os.path.join(os.path.dirname(__file__), "..")
LINES = os.path.join(ROOT, "src", "content", "script.json")
FRAMES = os.path.join(ROOT, "src", "content", "vo.json")
OUT = os.path.join(ROOT, "public", "audio", "vo")
VOICE = os.environ.get("GIONG", "Hải Đăng")

def main():
    from vieneu import Vieneu
    lines = json.load(open(LINES, encoding="utf-8"))
    frames = json.load(open(FRAMES)) if os.path.exists(FRAMES) else {}
    only = set(sys.argv[1:])
    tts = Vieneu()
    os.makedirs(OUT, exist_ok=True)
    for k, text in lines.items():
        if only and k not in only:
            continue
        random.seed(0); np.random.seed(0)
        fn = os.path.join(OUT, f"{k}.wav")
        tts.save(tts.infer(text, voice=VOICE), fn)
        frames[k] = int(np.ceil(sf.info(fn).duration * 30))
        print(f"{k}: {frames[k]} frame ({frames[k]/30:.1f}s)  {text}")
    json.dump(frames, open(FRAMES, "w"), indent=1)

if __name__ == "__main__":
    main()
