"""Ghi toàn bộ SFX ra public/audio/sfx/<tên>.wav. Chạy: python3 tools/gen_sfx.py
Thêm tiếng mới: viết hàm sfx_xxx() trong audio_lib.py rồi thêm vào từ điển SFX."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import audio_lib as A  # noqa: E402
for name, fn in A.SFX.items():
    A.write(os.path.join(A.ROOT, "sfx", f"{name}.wav"), fn())
print(len(A.SFX), "SFX")
