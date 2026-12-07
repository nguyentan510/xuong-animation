#!/usr/bin/env python3
"""Test hồi quy bằng golden frame: render lại các khung mẫu từ Gallery/ví dụ và so với ảnh gốc.

Cách dùng:
  python3 tools/golden_frames.py --project <thư mục remotion có node_modules>            # so sánh
  python3 tools/golden_frames.py --project <...> --update                                # đặt lại ảnh gốc (sau khi đổi có chủ đích, ghi CHANGELOG)
Mặc định --project = toolkit/remotion-template. Cần Chrome (đặt --browser, mặc định tự dò) và Pillow.
Ngưỡng: sai khác trung bình mỗi kênh màu ≤ 1,0 (thang 0–255) và không quá 0,5% điểm ảnh lệch > 24.
"""
import argparse, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GOLD = ROOT / "toolkit" / "golden"
FRAMES = json.loads((GOLD / "frames.json").read_text(encoding="utf-8"))["frames"] if (GOLD / "frames.json").exists() else []


def render(project, comp, frame, out, browser):
    cmd = ["npx", "remotion", "still", comp, f"--frame={frame}"]
    if browser:
        cmd.append(f"--browser-executable={browser}")
    cmd.append(str(out))
    r = subprocess.run(cmd, cwd=project, capture_output=True, text=True, timeout=600)
    return r.returncode == 0, (r.stdout + r.stderr)[-400:]


def diff(a, b):
    from PIL import Image, ImageChops
    A, B = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if A.size != B.size:
        return 255.0, 1.0
    d = ImageChops.difference(A, B)
    px = list(d.get_flattened_data()) if hasattr(d, "get_flattened_data") else list(d.getdata())
    n = len(px)
    mean = sum(sum(p) for p in px) / (n * 3)
    bad = sum(1 for p in px if max(p) > 24) / n
    return mean, bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", default=str(ROOT / "toolkit" / "remotion-template"))
    ap.add_argument("--update", action="store_true")
    ap.add_argument("--browser", default=shutil.which("google-chrome") or shutil.which("chromium") or "")
    a = ap.parse_args()
    if not (Path(a.project) / "node_modules").is_dir():
        print("Thiếu node_modules trong --project (chạy npm ci)")
        return 2
    fails = 0
    with tempfile.TemporaryDirectory() as td:
        for f in FRAMES:
            name = f"{re.sub(r'(?<!^)(?=[A-Z])', '-', f['composition']).lower()}-f{f['frame']}.png"
            out = Path(td) / name
            ok, log = render(a.project, f["composition"], f["frame"], out, a.browser)
            if not ok:
                print(f"FAIL  {name}: render lỗi\n{log}")
                fails += 1
                continue
            gold = GOLD / name
            if a.update or not gold.exists():
                shutil.copy(out, gold)
                print(f"SET   {name}")
                continue
            mean, bad = diff(gold, out)
            ok = mean <= 1.0 and bad <= 0.005
            print(f"{'PASS' if ok else 'FAIL'}  {name}: lệch TB {mean:.3f}, điểm ảnh lệch {bad*100:.3f}%")
            fails += 0 if ok else 1
    print(f"golden: {len(FRAMES)} khung, {fails} lỗi")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
