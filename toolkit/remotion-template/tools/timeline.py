"""Tính mốc cảnh giống hệt src/kit/timing.ts (đọc scenes.json + vo.json). Dùng cho nhạc và soát lỗi.
Chạy riêng: python3 tools/timeline.py  -> in độ dài từng cảnh, mốc bắt đầu, tổng thời lượng."""
import json, os
ROOT = os.path.join(os.path.dirname(__file__), "..")
GAP = 14
FPS = 30

def load():
    canh = json.load(open(os.path.join(ROOT, "src", "content", "scenes.json"), encoding="utf-8"))["scenes"]
    vo = json.load(open(os.path.join(ROOT, "src", "content", "vo.json")))
    return canh, vo

def plan_last(lines, start, gaps, vo):
    t = start
    for i, k in enumerate(lines):
        t += vo[k] + (gaps[i] if i < len(gaps) else GAP)
    n = len(lines) - 1
    return t - (gaps[n] if n < len(gaps) else GAP)

def timeline():
    canh, vo = load()
    out, t = [], 0
    for i, s in enumerate(canh):
        if i > 0:
            t -= (s.get("transition") or {}).get("dur", 0)
        dur = plan_last(s["lines"], s["start"], s.get("gaps", []), vo) + s["tail"]
        out.append({"id": s["id"], "start": t, "dur": dur, "music": s.get("music")})
        t += dur
    return out, t

if __name__ == "__main__":
    sc, total = timeline()
    for s in sc:
        print(f'{s["id"]:<16} bắt đầu {s["start"]/FPS:6.1f}s  dài {s["dur"]/FPS:5.1f}s  nhạc: {s["music"] or "-"}')
    print(f"Tổng: {total} frame = {total/FPS:.1f} giây")
