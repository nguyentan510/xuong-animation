"""
Lời dẫn TẠM khi chưa lồng tiếng: tạo file im lặng có độ dài ước theo số chữ (~2,6 từ/giây),
để dựng hình và canh nhịp trước. Chạy: python3 tools/placeholder_vo.py   (sau đó thay bằng gen_voice.py)
"""
import json, os, wave
ROOT = os.path.join(os.path.dirname(__file__), "..")
lines = json.load(open(os.path.join(ROOT, "src", "content", "script.json"), encoding="utf-8"))
out = os.path.join(ROOT, "public", "audio", "vo"); os.makedirs(out, exist_ok=True)
frames = {}
for k, text in lines.items():
    sec = max(1.2, len(text.split()) / 2.6)
    frames[k] = int(round(sec * 30))
    with wave.open(os.path.join(out, f"{k}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
        w.writeframes(b"\x00\x00" * int(sec * 24000))
json.dump(frames, open(os.path.join(ROOT, "src", "content", "vo.json"), "w"), indent=1)
print(frames)
