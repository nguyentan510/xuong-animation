#!/usr/bin/env python3
"""Tính điểm hệ thống từ core/scorecard/levels.json (công thức: core/07 + Doc hệ thống module).

Điểm module = trung bình mức các tiêu chí ÷ 3 × 10; điểm tầng = trung bình module; điểm hệ thống = Σ tầng × trọng số.

Cách dùng:
  python3 tools/score.py                      # in bảng điểm
  python3 tools/score.py --set M01.C3=2 --evidence "viewer_score ghi sau G6 phim 2"   # đổi mức một tiêu chí
  python3 tools/score.py --snapshot "Sau G6 phim 2"   # lưu điểm hiện tại vào history
Mức 3 chỉ nhận khi --evidence nêu log/metric và có ít nhất 2 phim trong `films`.
"""
import argparse, json, sys
from datetime import date
from pathlib import Path

SC = Path(__file__).resolve().parent.parent / "core" / "scorecard"


def compute(crit, lv):
    levels = lv["levels"]
    mods, tiers = {}, {}
    for m in crit["modules"]:
        vals = []
        for c in m["criteria"]:
            if c["id"] not in levels:
                raise SystemExit(f"thiếu mức cho {c['id']} trong levels.json")
            vals.append(levels[c["id"]]["level"])
        mods[m["id"]] = sum(vals) / len(vals) / 3 * 10
        tiers.setdefault(m["tier"], []).append(mods[m["id"]])
    tscore = {t: sum(v) / len(v) for t, v in tiers.items()}
    system = sum(tscore[t] * crit["tiers"][t]["weight"] for t in tscore)
    return mods, tscore, system


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--set", help="CRITERION=LEVEL, vd. M01.C3=2")
    ap.add_argument("--evidence", help="bằng chứng cho --set")
    ap.add_argument("--film", help="thêm phim vào danh sách films của scorecard")
    ap.add_argument("--snapshot", help="nhãn snapshot lưu vào history")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    crit = json.loads((SC / "criteria.json").read_text(encoding="utf-8"))
    lv = json.loads((SC / "levels.json").read_text(encoding="utf-8"))
    changed = False
    if a.film and a.film not in lv["films"]:
        lv["films"].append(a.film)
        changed = True
    if a.set:
        cid, _, v = a.set.partition("=")
        if cid not in lv["levels"] or not v.isdigit() or not 0 <= int(v) <= 3:
            raise SystemExit("--set cần dạng M01.C3=0..3 với tiêu chí có thật")
        if int(v) == 3 and (len(lv["films"]) < 2 or not a.evidence):
            raise SystemExit("mức 3 cần ≥ 2 phim trong films và --evidence nêu log/metric")
        if not a.evidence:
            raise SystemExit("--set cần --evidence")
        lv["levels"][cid] = {"level": int(v), "evidence": a.evidence}
        changed = True
    mods, tscore, system = compute(crit, lv)
    if a.snapshot:
        lv["history"].append({"date": date.today().isoformat(), "label": a.snapshot, "films": list(lv["films"]), "system": round(system, 2), "tiers": {t: round(s, 2) for t, s in tscore.items()}})
        changed = True
    if changed:
        lv["updated"] = date.today().isoformat()
        (SC / "levels.json").write_text(json.dumps(lv, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if a.json:
        print(json.dumps({"system": round(system, 2), "tiers": tscore, "modules": mods}, ensure_ascii=False))
        return 0
    f = lambda x: f"{x:.1f}".replace(".", ",")
    for t, td in crit["tiers"].items():
        print(f"Tầng {t} · {td['name']}: {f(tscore[t])}  (trọng số {int(td['weight']*100)}%)")
        for m in crit["modules"]:
            if m["tier"] == t:
                print(f"   {m['id']} {m['name']}: {f(mods[m['id']])}")
    print(f"\nĐiểm hệ thống: {f(system)} / 10   (phim: {', '.join(lv['films'])})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
