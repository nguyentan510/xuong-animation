#!/usr/bin/env python3
"""Một lệnh kiểm phim trước mỗi gate: gom validate, thẻ năng lực, tsc, eslint, loudness,
toàn vẹn khung hình, độ lệch karaoke, rubric phủ đủ shot, thống kê dùng kho.

Cách dùng:  python3 tools/studio_check.py films/<slug> [--write] [--into-report N] [--skip-node]
- --write          ghi qa/auto-check.json và status.json.metrics (qa_auto, tool_usage)
- --into-report N  ghi phần `checks` vào qa/qa-report-N.json (qa vẫn tự chấm rubric và issues)
- --skip-node      bỏ tsc/eslint (môi trường chưa có node_modules)
Mỗi bước trả pass / fail / skip (kèm lý do). Thoát mã 1 nếu có fail.
Bố cục: check_layout.py (source + frames). Chồng chữ lên chữ / đè chủ thể chưa đo từ pixel: qa kiểm tay (T1–T3).
"""
import argparse, json, re, subprocess, sys, wave
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"


def run(cmd, cwd=None, timeout=900):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)
        return r.returncode, (r.stdout + r.stderr)
    except FileNotFoundError as e:
        return 127, str(e)
    except subprocess.TimeoutExpired:
        return 124, "timeout"


def jload(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def speech_span(wav_path, thr=0.03):
    """(bắt đầu, kết thúc) của tiếng nói trong wav, giây: mẫu đầu/cuối vượt thr × đỉnh. Bỏ phần lặng đầu/cuối."""
    import array
    with wave.open(str(wav_path)) as w:
        n, r, ch, sw = w.getnframes(), w.getframerate(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    if sw != 2:
        return 0.0, n / r
    a = array.array("h", raw)[::ch]
    peak = max((abs(x) for x in a), default=0)
    if not peak:
        return 0.0, n / r
    lim = peak * thr
    idx = [i for i, x in enumerate(a) if abs(x) > lim]
    return idx[0] / r, idx[-1] / r


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film_dir")
    ap.add_argument("--write", action="store_true")
    ap.add_argument("--into-report", type=int)
    ap.add_argument("--skip-node", action="store_true")
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    film = Path(a.film_dir).resolve()
    content = film / "remotion" / "src" / "content"
    res, notes = {}, {}

    def step(name, status, note=""):
        res[name] = status
        if note:
            notes[name] = note
        print(f"{status.upper():5} {name}" + (f": {note}" if note else ""))

    code, out = run([sys.executable, str(TOOLS / "validate.py"), str(film), "--fps", str(a.fps)])
    step("validate", "pass" if code == 0 else "fail", "" if code == 0 else out.strip().splitlines()[-1] if out.strip() else "")
    if code != 0:
        print("\n".join(l for l in out.splitlines() if l.startswith("ERROR")))
    code, out = run([sys.executable, str(TOOLS / "build_capabilities.py"), "--check"])
    step("capabilities", "pass" if code == 0 else "fail", out.strip().splitlines()[-1] if out.strip() else "")

    rem = film / "remotion"
    if a.skip_node or not (rem / "node_modules").is_dir():
        for n in ("tsc", "eslint"):
            step(n, "skip", "bỏ qua (--skip-node)" if a.skip_node else "chưa có node_modules, chạy npm ci trong remotion/")
    else:
        code, out = run(["npx", "tsc", "--noEmit"], cwd=rem)
        step("tsc", "pass" if code == 0 else "fail", "" if code == 0 else out.strip().splitlines()[-1])
        code, out = run(["npx", "eslint", "src", "--quiet"], cwd=rem)
        step("eslint", "pass" if code == 0 else "fail", "" if code == 0 else out.strip().splitlines()[-1])

    cs = film / "out" / "contact-sheet.png"
    step("contact_sheet", "pass" if cs.exists() else "skip", "" if cs.exists() else "chưa có out/contact-sheet.png (bash tools/contact_sheet.sh)")

    # loudness
    lufs = peak = None
    finals = sorted((film / "out").glob("*-final.mp4")) if (film / "out").is_dir() else []
    if finals:
        f = finals[0]
        _, o1 = run(["ffmpeg", "-nostats", "-i", str(f), "-af", "ebur128", "-f", "null", "-"])
        m = re.findall(r"^\s*I:\s*(-?[0-9.]+)\s*LUFS", o1, re.M)
        _, o2 = run(["ffmpeg", "-i", str(f), "-af", "volumedetect", "-f", "null", "-"])
        mp = re.findall(r"max_volume:\s*(-?[0-9.]+) dB", o2)
        if m and mp:
            lufs, peak = float(m[-1]), float(mp[-1])
            ok = abs(lufs + 14) <= 2 and peak <= -1
            step("loudness", "pass" if ok else "fail", f"{lufs:.1f} LUFS (đích −14 ± 2), đỉnh {peak:.1f} dB (< −1)")
        else:
            step("loudness", "skip", "ffmpeg không đo được")
    else:
        step("loudness", "skip", "chưa có out/*final*.mp4")

    # toàn vẹn khung hình: khung lỗi/nhấp nháy (tools/check_frames.py)
    bad_frames = None
    if finals:
        code, out = run([sys.executable, str(TOOLS / "check_frames.py"), str(finals[0])], timeout=600)
        m = re.search(r"(\d+) khung nghi lỗi", out)
        bad_frames = int(m.group(1)) if m else None
        step("frame_integrity", "pass" if code == 0 else "fail", out.strip().splitlines()[0] if out.strip() else "")
    else:
        step("frame_integrity", "skip", "chưa có out/*-final.mp4")

    # bố cục (codex/13_layout-ux.md): soát nguồn + đo pixel trên bản final
    code, out = run([sys.executable, str(TOOLS / "check_layout.py"), "source", str(film)], timeout=300)
    step("layout_source", "pass" if code == 0 else "fail", out.strip().splitlines()[0] if out.strip() else "")
    if finals:
        aspect = "9:16"
        try:
            aspect = jload(film / "brief.json").get("aspect", "9:16")
        except Exception:
            pass
        code, out = run([sys.executable, str(TOOLS / "check_layout.py"), "frames", str(finals[0]), "--aspect", aspect], timeout=900)
        step("layout_frames", "pass" if code == 0 else "fail", out.strip().splitlines()[0] if out.strip() else "")
    else:
        step("layout_frames", "skip", "chưa có out/*-final.mp4")

    # karaoke drift
    drift = None
    wp, vp = content / "words.json", rem / "public" / "audio" / "vo"
    if wp.exists() and vp.is_dir():
        words = jload(wp)
        worst = 0.0
        for ln, ws in words.items():
            wav = vp / f"{ln}.wav"
            if not wav.exists() or not ws:
                continue
            onset, end = speech_span(wav)
            worst = max(worst, abs(ws[-1]["endMs"] / 1000 - end), abs(ws[0]["startMs"] / 1000 - onset))
        drift = round(worst, 3)
        step("karaoke_drift", "pass" if drift < 0.2 else "fail", f"lệch lớn nhất {drift:.2f} s (ngưỡng 0,2 s)")
    else:
        step("karaoke_drift", "skip", "chưa có words.json hoặc wav")

    # rubric coverage
    missing = None
    qa_dir = film / "qa"
    reports = sorted(qa_dir.glob("qa-report-*.json"), key=lambda p: int(re.search(r"(\d+)", p.stem).group(1))) if qa_dir.is_dir() else []
    sp = content / "shots.json"
    with_rubric = [p for p in reports if jload(p).get("rubric")]
    if sp.exists() and with_rubric:
        shot_ids = [s["id"] for s in jload(sp)["shots"]]
        covered = {r["shot"] for r in jload(with_rubric[-1])["rubric"]}
        missing = [s for s in shot_ids if s not in covered]
        step("rubric_coverage", "pass" if not missing else "fail", "đủ shot" if not missing else f"thiếu {missing}")
    else:
        step("rubric_coverage", "skip", "chưa có qa-report có rubric")

    # tool usage
    usage = {}
    if sp.exists():
        for s in jload(sp)["shots"]:
            for g in {t.get("group") for t in s.get("tools", []) if t.get("group")}:
                usage[g] = usage.get(g, 0) + 1
    print("INFO  tool_usage:", usage or "(chưa shot nào ghi tools)")

    fails = [k for k, v in res.items() if v == "fail"]
    print(f"\n{film.name}: {len(fails)} fail, {sum(v == 'skip' for v in res.values())} skip")

    auto = {"film": film.name, "at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "results": res, "notes": notes,
            "loudness_lufs": lufs, "peak_db": peak, "karaoke_drift_max_s": drift, "bad_frames": bad_frames, "rubric_missing_shots": missing, "tool_usage": usage}
    if a.write:
        qa_dir.mkdir(exist_ok=True)
        (qa_dir / "auto-check.json").write_text(json.dumps(auto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        stp = film / "status.json"
        if stp.exists():
            st = jload(stp)
            m = st.setdefault("metrics", {})
            m["qa_auto"] = {"at": auto["at"], "results": res}
            m["tool_usage"] = usage
            stp.write_text(json.dumps(st, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("đã ghi qa/auto-check.json và status.json.metrics")
    if a.into_report:
        rp = qa_dir / f"qa-report-{a.into_report}.json"
        q = jload(rp)
        c = q.setdefault("checks", {})
        for k in ("validate", "tsc", "eslint", "contact_sheet"):
            c[k] = res[k]
        c["capabilities"] = res["capabilities"]
        c["loudness_lufs"], c["peak_db"], c["karaoke_drift_max_s"] = lufs, peak, drift
        c["bad_frames"] = bad_frames
        c["frame_integrity"] = res["frame_integrity"]
        c["rubric_missing_shots"] = missing or []
        c["tool_usage"] = usage
        rp.write_text(json.dumps(q, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"đã ghi checks vào {rp.name}")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
