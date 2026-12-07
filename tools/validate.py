#!/usr/bin/env python3
"""Kiểm tra data contract của một thư mục phim (XUONG ANIMATION).

Cách dùng:  python3 tools/validate.py films/<film-slug> [--fps 30] [--gap 14]

- Kiểm schema mọi file JSON (cần `pip install jsonschema`; thiếu thì chỉ kiểm trường bắt buộc).
- Kiểm tham chiếu chéo: line ID, shot ID, asset ID, scene, gate, issue QA.
- Ước tính độ dài phim từ vo.json + scenes.json, so với brief.
Thoát mã 1 nếu có ERROR.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCHEMAS = ROOT / "core" / "schemas"
CODEX = ROOT / "codex"
DOMAINS = ROOT / "domains"
# workflow 1: 6 gate (phim cũ). workflow 2: thêm G0 Concept và G2.5 Animatic (core/02_workflow.md)
GATE_DEPS_V1 = {"G1": [], "G2": ["G1"], "G3": ["G2"], "G4": ["G2"], "G5": ["G3", "G4"], "G6": ["G5"]}
GATE_DEPS_V2 = {"G0": [], "G1": ["G0"], "G2": ["G1"], "G2.5": ["G2"], "G3": ["G2.5"], "G4": ["G2"], "G5": ["G3", "G4"], "G6": ["G5"]}
CAPABILITIES = ROOT / "toolkit" / "capabilities.json"
# File bắt buộc khi gate tương ứng đã trình (in_review) hoặc đã duyệt
REQUIRED_BY_GATE = {
    "G0": ["concept.json"],
    "G1": ["brief.json"],
    "G2": ["beat-sheet.md", "remotion/src/content/script.json", "remotion/src/content/shots.json"],
    "G3": ["style-guide.md", "remotion/src/content/assets.json"],
    "G2.5": ["remotion/src/content/scenes.json"],
    "G4": ["remotion/src/content/vo.json"],
    "G5": ["remotion/src/content/scenes.json"],
}
FILES = {
    "concept": ("concept.json", "concept.schema.json"),
    "brief": ("brief.json", "brief.schema.json"),
    "status": ("status.json", "status.schema.json"),
    "lines": ("remotion/src/content/script.json", "script.schema.json"),
    "shots": ("remotion/src/content/shots.json", "shots.schema.json"),
    "assets": ("remotion/src/content/assets.json", "assets.schema.json"),
    "vo": ("remotion/src/content/vo.json", "vo.schema.json"),
    "canh": ("remotion/src/content/scenes.json", "scenes.schema.json"),
}


class Report:
    def __init__(self):
        self.errors, self.warns = [], []

    def err(self, where, msg):
        self.errors.append(f"ERROR {where}: {msg}")

    def warn(self, where, msg):
        self.warns.append(f"WARN  {where}: {msg}")


def load_json(path, rep):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        rep.err(path.name, f"JSON không hợp lệ: {e}")
    return None


def check_schema(data, schema_name, where, rep):
    schema = json.loads((SCHEMAS / schema_name).read_text(encoding="utf-8"))
    try:
        import jsonschema
    except ImportError:
        for k in schema.get("required", []):
            if k not in data:
                rep.err(where, f"thiếu trường bắt buộc '{k}'")
        return
    v = jsonschema.Draft202012Validator(schema)
    for e in sorted(v.iter_errors(data), key=lambda e: list(e.path)):
        loc = "/".join(str(p) for p in e.path) or "(gốc)"
        rep.err(where, f"{loc}: {e.message}")


def line_keys(d):
    return [k for k in d if not k.startswith("_")]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("film_dir")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--gap", type=int, default=14, help="GAP mặc định trong src/theme.ts")
    a = ap.parse_args()
    film = Path(a.film_dir)
    rep = Report()
    if not film.is_dir():
        print(f"Không thấy thư mục {film}")
        return 2

    data = {}
    for key, (rel, schema) in FILES.items():
        p = film / rel
        if p.exists():
            d = load_json(p, rep)
            if d is not None:
                check_schema(d, schema, rel, rep)
                data[key] = d

    # status + gate
    gates = {}
    st = data.get("status")
    if st is None:
        rep.err("status.json", "thiếu file trạng thái")
    else:
        gates = {g["id"]: g for g in st.get("gates", []) if isinstance(g, dict) and "id" in g}
        wf = st.get("workflow", 1)
        gate_deps = GATE_DEPS_V2 if wf >= 2 else GATE_DEPS_V1
        for gid, deps in gate_deps.items():
            g = gates.get(gid)
            if not g:
                rep.err("status.json", f"thiếu gate {gid}")
                continue
            if g.get("state") != "pending":
                for dep in deps:
                    if gates.get(dep, {}).get("state") != "approved":
                        rep.err("status.json", f"{gid} đang '{g.get('state')}' nhưng {dep} chưa approved")
            if g.get("attempts", 0) > g.get("max_attempts", 2):
                rep.warn("status.json", f"{gid} đã {g['attempts']} lần > max_attempts: chuyển user quyết định")
            if g.get("state") == "approved" and not g.get("approved_at"):
                rep.warn("status.json", f"{gid} approved nhưng thiếu approved_at")

    def submitted(gid):
        return gates.get(gid, {}).get("state") in ("in_review", "approved")

    for gid, rels in REQUIRED_BY_GATE.items():
        if gates and gid not in gates:
            continue  # gate không thuộc workflow của phim này
        for rel in rels:
            if not (film / rel).exists():
                (rep.err if submitted(gid) else rep.warn)(rel, f"chưa có file (cần cho {gid})")

    # brief
    b = data.get("brief")
    if b:
        ds = b.get("duration_s", [0, 0])
        if len(ds) == 2 and ds[0] > ds[1]:
            rep.err("brief.json", "duration_s: min > max")
        ser = b.get("series")
        if ser and not (ROOT / "series" / ser["slug"] / "bible.md").exists():
            rep.err("brief.json", f"không có series bible series/{ser['slug']}/bible.md")
        if b.get("domain") and not (DOMAINS / b["domain"]).is_dir():
            rep.err("brief.json", f"không có gói lĩnh vực domains/{b['domain']}/")
        if st and b.get("film") != st.get("film"):
            rep.err("brief.json", "film khác với status.json")
        if st and st.get("workflow") == 2:
            dp = b.get("depth")
            if not dp:
                rep.warn("brief.json", "workflow 2 cần khối depth (core/02_workflow.md → Brief đủ sâu)")
            elif len(ds) == 2:
                n = len(dp.get("beats", []))
                lo_b = max(1, round(ds[0] / 30))
                hi_b = max(lo_b, round(ds[1] / 20))
                if not (lo_b <= n <= hi_b):
                    rep.warn("brief.json", f"depth.beats = {n} nhịp lệch thời lượng {ds[0]}–{ds[1]} s (khoảng {lo_b}–{hi_b} nhịp)")

    # concept (G0)
    cn = data.get("concept")
    if cn:
        if cn.get("chosen_hook") not in {h.get("id") for h in cn.get("hooks", [])}:
            rep.err("concept.json", "chosen_hook không nằm trong hooks")
        if b and cn.get("film") != b.get("film"):
            rep.err("concept.json", "film khác brief.json")
        if b and cn.get("question") != b.get("question"):
            rep.warn("concept.json", "question khác brief.json: brief phải kế thừa concept")

    # lines
    L = line_keys(data["lines"]) if "lines" in data else []

    # shots
    shot_ids = []
    if "shots" in data:
        shots = data["shots"].get("shots", [])
        shot_ids = [s.get("id") for s in shots]
        dup = {x for x in shot_ids if shot_ids.count(x) > 1}
        if dup:
            rep.err("shots.json", f"shot ID trùng: {sorted(dup)}")
        flat = [ln for s in shots for ln in s.get("lines", [])]
        if L and flat != L:
            missing = [x for x in L if x not in flat]
            extra = [x for x in flat if x not in L]
            dup_l = sorted({x for x in flat if flat.count(x) > 1})
            msg = "line trong shots phải phủ đúng một lần, đúng thứ tự script.json"
            rep.err("shots.json", f"{msg}; thiếu {missing}, thừa {extra}, trùng {dup_l}")
        for s in shots:
            kw = s.get("keyword")
            if kw and len(kw.split()) > 4:
                rep.err("shots.json", f"{s.get('id')}: keyword '{kw}' quá 4 từ")
            if s.get("flags"):
                (rep.err if submitted("G2") and gates["G2"]["state"] == "approved" else rep.warn)(
                    "shots.json", f"{s.get('id')}: còn flag ⚠ {s['flags']}")
        # intent + lớp (codex/): chỉ kiểm đã ghi lý do, không kiểm thẩm mỹ
        known = {f.stem.split("_", 1)[1] for f in CODEX.glob("[0-9][0-9]_*.md")} if CODEX.is_dir() else set()
        char_ids = {x.get("id") for x in data.get("assets", {}).get("assets", []) if x.get("type") == "character"}
        new_layers = set()
        for s in shots:
            layers = s.get("layers") or {}
            if not layers:
                rep.warn("shots.json", f"{s.get('id')}: chưa ghi lớp nào (layers) và lý do")
            for name, ly in layers.items():
                if known and name not in known:
                    new_layers.add(name)
            if s.get("cast"):
                if b and not b.get("characters"):
                    rep.warn("shots.json", f"{s.get('id')}: có cast nhưng brief.characters = false")
                if "assets" in data:
                    for cid in s["cast"]:
                        if cid not in char_ids:
                            rep.err("shots.json", f"{s.get('id')}: nhân vật '{cid}' không có trong assets.json (type character)")
            if "information" in layers and not s.get("sources"):
                rep.warn("shots.json", f"{s.get('id')}: có lớp information nhưng chưa gắn nguồn (sources)")
            if s.get("source_line") and not s.get("sources"):
                rep.warn("shots.json", f"{s.get('id')}: có source_line nhưng không có nguồn [N…] trong sources")
        # kho năng lực + cue sheet (core/10_capability-and-cues.md)
        caps = {}
        if CAPABILITIES.exists():
            for t in json.loads(CAPABILITIES.read_text(encoding="utf-8")).get("tools", []):
                caps[t["name"]] = t["group"]
        groups = set(caps.values())
        words = {}
        wp0 = film / "remotion" / "src" / "content" / "words.json"
        if wp0.exists():
            words = load_json(wp0, rep) or {}
        asset_map = {x.get("id"): x for x in data.get("assets", {}).get("assets", [])}
        wf2 = bool(st and st.get("workflow", 1) >= 2)
        norm = lambda w: "".join(ch for ch in w.lower() if ch.isalnum())
        for s in shots:
            sid = s.get("id")
            if wf2 and not s.get("tools") and submitted("G2.5"):
                # scene-motion điền tools từ G2.5; bắt buộc khi cảnh mở đầu (G5) đã trình
                (rep.err if submitted("G5") else rep.warn)("shots.json", f"{sid}: workflow 2 cần tools (công cụ + why)")
            for t in s.get("tools", []):
                if caps and t.get("name") not in caps:
                    rep.err("shots.json", f"{sid}: tool '{t.get('name')}' không có trong toolkit/capabilities.json")
                elif caps and t.get("group") and caps[t["name"]] != t["group"]:
                    rep.err("shots.json", f"{sid}: tool '{t['name']}' thuộc {caps[t['name']]}, không phải {t['group']}")
            for c in s.get("cues", []):
                ln, _, w = c["at"].partition(":")
                w, _, nth = w.partition("#")
                if ln not in s.get("lines", []):
                    rep.err("shots.json", f"{sid}: cue '{c['at']}' trỏ câu {ln} ngoài các line của shot")
                elif words:
                    hits = [x for x in words.get(ln, []) if norm(x["text"]) == norm(w)]
                    idx = int(nth) - 1 if nth.isdigit() else 0
                    if idx >= len(hits):
                        rep.err("shots.json", f"{sid}: cue '{c['at']}' không có từ '{w}' trong words.json")
                elif wf2:
                    rep.warn("shots.json", f"{sid}: chưa có words.json để kiểm cue '{c['at']}'")
                for tn in c.get("tools", []):
                    if caps and tn not in caps and tn not in groups:
                        rep.err("shots.json", f"{sid}: cue tool '{tn}' không có trong kho")
                actor = asset_map.get(c.get("actor"))
                if "assets" in data and actor is None and c.get("actor") not in (s.get("cast") or []):
                    rep.err("shots.json", f"{sid}: cue actor '{c.get('actor')}' không có trong assets.json")
                elif actor and actor.get("states") and c["action"] not in actor["states"]:
                    rep.err("shots.json", f"{sid}: actor '{c['actor']}' không hỗ trợ action '{c['action']}' (states: {actor['states']})")
        if new_layers:
            print(f"INFO  Lớp ngoài Codex (được phép, cân nhắc bổ sung codex/): {sorted(new_layers)}")
        if "assets" in data:
            ids = {x.get("id") for x in data["assets"].get("assets", [])}
            for s in shots:
                for aid in s.get("assets", []):
                    if aid not in ids:
                        rep.err("shots.json", f"{s.get('id')}: asset '{aid}' không có trong assets.json")
        if st:
            sk = set(st.get("shots", {}))
            if sk and sk != set(shot_ids):
                rep.warn("status.json", f"shots lệch shots.json: thiếu {sorted(set(shot_ids) - sk)}, thừa {sorted(sk - set(shot_ids))}")

    # assets
    if "assets" in data:
        al = data["assets"].get("assets", [])
        ids = [x.get("id") for x in al]
        dup = {x for x in ids if ids.count(x) > 1}
        if dup:
            rep.err("assets.json", f"asset ID trùng: {sorted(dup)}")
        g3_ok = gates.get("G3", {}).get("state") == "approved"
        for x in al:
            if not (film / "remotion" / x.get("path", "")).exists():
                (rep.err if g3_ok else rep.warn)("assets.json", f"{x.get('id')}: không thấy file remotion/{x.get('path')}")
            if g3_ok and not x.get("approved"):
                rep.err("assets.json", f"{x.get('id')}: G3 đã duyệt nhưng asset chưa approved")
            src = x.get("source", "")
            if src not in ("code", "recorded-in-house") and not x.get("license"):
                rep.err("assets.json", f"{x.get('id')}: source '{src}' cần ghi license")
            if src in ("photo", "licensed") and x.get("type") in ("image", "photo") and not x.get("credit"):
                rep.warn("assets.json", f"{x.get('id')}: ảnh thật nên có credit hiện trên màn hình")
            if x.get("source") == "ai-generated" and not x.get("notes"):
                rep.warn("assets.json", f"{x.get('id')}: asset ai-generated cần ghi công cụ và prompt trong notes")

    # vo
    if "vo" in data and L:
        vk = line_keys(data["vo"])
        miss = [x for x in L if x not in vk]
        if miss:
            rep.err("vo.json", f"thiếu số frame cho {miss}: chạy tools/gen_voice.py")
        extra = [x for x in vk if x not in L]
        if extra:
            rep.warn("vo.json", f"thừa line không còn trong script.json: {extra}")
        # tốc độ đọc thực tế (âm tiết/giây; tiếng Việt: mỗi tiếng cách nhau bằng khoảng trắng)
        sc = data.get("lines", {})
        syl = sum(len(str(sc[x]).split()) for x in L if x in data["vo"] and x in sc)
        fr = sum(data["vo"][x] for x in L if x in data["vo"] and x in sc)
        if syl and fr:
            rate = syl / (fr / a.fps)
            print(f"INFO  Tốc độ đọc: {rate:.2f} âm tiết/giây")
            if b and b.get("pace") and abs(rate - b["pace"]) > 0.5:
                rep.warn("vo.json", f"tốc độ đọc {rate:.2f} lệch brief.pace {b['pace']} quá 0,5")
        # phụ đề karaoke cần words.json
        if b and b.get("subtitles"):
            wp = film / "remotion" / "src" / "content" / "words.json"
            if not wp.exists():
                rep.warn("words.json", "brief.subtitles = true nhưng chưa có words.json: chạy tools/word_timings.py")
            else:
                wd = load_json(wp, rep) or {}
                miss_w = [x for x in L if x not in wd]
                if miss_w:
                    rep.warn("words.json", f"thiếu mốc từ cho {miss_w}")

    # canh + ước tính độ dài (cùng công thức src/kit/timing.ts)
    if "canh" in data:
        scenes = data["canh"].get("scenes", [])
        flat = [ln for s in scenes for ln in s.get("lines", [])]
        if L and flat != L:
            rep.err("scenes.json", "line trong các scene phải đúng thứ tự và phủ đủ script.json")
        sids = [s.get("id") for s in scenes]
        if len(set(sids)) != len(sids):
            rep.err("scenes.json", "scene ID trùng")
        for i, s in enumerate(scenes):
            if len(s.get("gaps", [])) > len(s.get("lines", [])):
                rep.warn("scenes.json", f"{s.get('id')}: gaps nhiều hơn số câu")
            if i + 1 < len(scenes):
                nxt = scenes[i + 1].get("transition")
                if nxt and s.get("tail", 0) < nxt.get("dur", 0):
                    rep.err("scenes.json", f"{s.get('id')}: tail {s.get('tail')} < transition {nxt['dur']} của cảnh sau (cắt lời)")
        vo = data.get("vo")
        if vo and not any(x not in vo for x in flat):
            total = 0
            for i, s in enumerate(scenes):
                if i > 0:
                    total -= (s.get("transition") or {}).get("dur", 0)
                t = s.get("start", 0)
                gaps = s.get("gaps", [])
                lines = s.get("lines", [])
                for j, ln in enumerate(lines):
                    t += vo[ln] + (gaps[j] if j < len(gaps) else a.gap)
                t -= gaps[len(lines) - 1] if len(lines) - 1 < len(gaps) else a.gap
                total += t + s.get("tail", 0)
            secs = total / a.fps
            print(f"INFO  Độ dài ước tính: {secs:.1f} s ({total} frame @ {a.fps} fps)")
            if b and len(b.get("duration_s", [])) == 2:
                lo, hi = b["duration_s"]
                if not (lo * 0.9 <= secs <= hi * 1.1):
                    rep.warn("scenes.json", f"độ dài {secs:.1f} s ngoài khoảng brief {lo}–{hi} s (±10%)")

    # QA reports
    qa_dir = film / "qa"
    for p in sorted(qa_dir.glob("qa-report-*.json")) if qa_dir.is_dir() else []:
        rel = f"qa/{p.name}"
        q = load_json(p, rep)
        if q is None:
            continue
        check_schema(q, "qa-report.schema.json", rel, rep)
        iids = [i.get("id") for i in q.get("issues", [])]
        if len(set(iids)) != len(iids):
            rep.err(rel, "issue ID trùng")
        for i in q.get("issues", []):
            if shot_ids and i.get("shot") and i["shot"] not in shot_ids:
                rep.err(rel, f"{i.get('id')}: shot {i['shot']} không có trong shots.json")
        open_bad = [i.get("id") for i in q.get("issues", []) if i.get("status") == "open" and i.get("severity") in ("blocker", "major")]
        if q.get("verdict") == "pass" and open_bad:
            rep.err(rel, f"verdict pass nhưng còn blocker/major mở: {open_bad}")

    for m in rep.warns + rep.errors:
        print(m)
    print(f"\n{film}: {len(rep.errors)} lỗi, {len(rep.warns)} cảnh báo")
    return 1 if rep.errors else 0


if __name__ == "__main__":
    sys.exit(main())
