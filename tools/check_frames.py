#!/usr/bin/env python3
"""Phát hiện khung hình lỗi (nhấp nháy, khung lặp thành lưới) trong video đã render.

Cách dùng:  python3 tools/check_frames.py out/film-final.mp4 [--save-dir /tmp/bad]
Nguyên lý: một khung lỗi (hoặc cụm 1–3 khung lỗi) khác hẳn cả khung trước lẫn khung sau,
trong khi khung trước và khung sau gần giống nhau. Cắt cảnh thật thì khung sau khác khung trước,
nên không bị báo. Giải mã ở độ phân giải nhỏ, thang xám, giữ nguyên fps của file.
Thoát mã 1 nếu có khung nghi lỗi. Cần ffmpeg và numpy.
"""
import argparse, subprocess, sys
from pathlib import Path
import numpy as np

W, H = 108, 192


def probe_fps(path):
    o = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout.strip()
    a, _, b = o.partition("/")
    return float(a) / float(b or 1)


def frames(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.int16)


def find_bad(a, spike=6.0, ratio=0.35, maxrun=3):
    n = len(a)
    d = lambda i, j: float(np.abs(a[i] - a[j]).mean())
    bad = set()
    for i in range(1, n - 1):
        for run in range(1, maxrun + 1):
            j = i + run - 1  # cụm khung i..j nghi lỗi
            if j + 1 >= n:
                break
            before, after = d(i - 1, i), d(j, j + 1)
            around = d(i - 1, j + 1)
            if min(before, after) > spike and around < ratio * min(before, after):
                bad.update(range(i, j + 1))
                break
    return sorted(bad)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--save-dir")
    a = ap.parse_args()
    fps = probe_fps(a.video)
    fr = frames(a.video)
    bad = find_bad(fr)
    print(f"{a.video}: {len(fr)} khung @ {fps:g} fps, {len(bad)} khung nghi lỗi")
    for i in bad[:40]:
        print(f"  khung {i} (t = {i / fps:.2f} s)")
    if a.save_dir and bad:
        Path(a.save_dir).mkdir(parents=True, exist_ok=True)
        for i in bad[:12]:
            out = Path(a.save_dir) / f"bad-{i:05d}.png"
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a.video, "-vf", f"select=eq(n\\,{i}),scale=360:-1", "-frames:v", "1", str(out)])
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
