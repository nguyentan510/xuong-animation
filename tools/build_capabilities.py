#!/usr/bin/env python3
"""Gom thẻ năng lực R1–R11 thành toolkit/capabilities.json và kiểm với code.

Cách dùng:  python3 tools/build_capabilities.py [--check]

Kiểm:
- mỗi công cụ có đủ trường thẻ (core/schemas/capability.schema.json);
- tên công cụ có thật trong src/ (export, hoặc file trong tools/ cho tool .py);
- `demo` là một Composition id có thật trong src/Root.tsx;
- `layers` nằm trong Codex hoặc danh sách lớp được phép.
In tỉ lệ công cụ có demo thật (tên công cụ xuất hiện trong file nguồn của composition demo).
--check: không ghi file, thoát mã 1 nếu có lỗi.
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TK = ROOT / "toolkit"
SRC = TK / "remotion-template" / "src"
CARDS = TK / "capabilities"
OUT = TK / "capabilities.json"
REQUIRED = ["name", "group", "path", "does", "fits", "layers", "cost", "demo", "combos"]
EXTRA_LAYERS = {"composition", "diagram", "motion", "prop", "source", "subject", "text"}


def exported_names():
    names = set()
    pat = re.compile(r"export\s+(?:default\s+)?(?:const|function|class|type|interface)\s+([A-Za-z0-9_]+)")
    for p in SRC.rglob("*.ts*"):
        names |= set(pat.findall(p.read_text(encoding="utf-8")))
    return names


def compositions():
    txt = (SRC / "Root.tsx").read_text(encoding="utf-8")
    comp = dict(re.findall(r'<Composition id="([^"]+)" component=\{(\w+)\}', txt))
    imports = dict(re.findall(r'import \{ (\w+) \} from "([^"]+)"', txt))
    return comp, imports


def source_of(component, imports):
    rel = imports.get(component)
    if not rel:
        return ""
    base = (SRC / rel).resolve()
    for cand in (base.with_suffix(".tsx"), base.with_suffix(".ts")):
        if cand.exists():
            return cand.read_text(encoding="utf-8")
    return ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args()
    errs, warns = [], []
    exports = exported_names()
    comps, imports = compositions()
    codex = {f.stem.split("_", 1)[1] for f in (ROOT / "codex").glob("[0-9][0-9]_*.md")}
    allowed = codex | EXTRA_LAYERS
    tools, groups = [], {}
    for f in sorted(CARDS.glob("r[0-9]*.json"), key=lambda p: int(re.match(r"r(\d+)", p.name).group(1))):
        g = json.loads(f.read_text(encoding="utf-8"))
        groups[g["group"]] = g["title"]
        for t in g["tools"]:
            n = t.get("name", "?")
            for k in REQUIRED:
                if k not in t:
                    errs.append(f"{n}: thiếu trường '{k}'")
            if n not in exports and not ((ROOT / "toolkit" / "remotion-template" / "tools" / n).exists() or (ROOT / "tools" / n).exists()):
                errs.append(f"{n}: không thấy export trong src/")
            if t.get("demo") and t["demo"] not in comps:
                errs.append(f"{n}: demo '{t['demo']}' không phải Composition trong Root.tsx")
            for ly in t.get("layers", []):
                if ly not in allowed:
                    errs.append(f"{n}: layer '{ly}' không có trong Codex")
            demo_src = source_of(comps.get(t.get("demo"), ""), imports)
            t["demo_verified"] = bool(demo_src) and n in demo_src
            tools.append(t)
    names = [t["name"] for t in tools]
    for d in {x for x in names if names.count(x) > 1}:
        errs.append(f"{d}: trùng thẻ")
    # công cụ trong src chưa có thẻ (chỉ các thư mục kho)
    carded = set(names)
    for sub in ("library", "stage", "stage3d", "character"):
        for p in (SRC / sub).glob("*.ts*"):
            for nm in re.findall(r"export\s+const\s+([A-Z][A-Za-z0-9]+)\s*[:=]", p.read_text(encoding="utf-8")):
                if nm not in carded and nm.isupper() is False:
                    warns.append(f"{nm} ({sub}) chưa có thẻ năng lực")
    verified = sum(t["demo_verified"] for t in tools)
    out = {"version": 1, "groups": groups, "tools": tools,
           "stats": {"tools": len(tools), "demo_verified": verified, "groups": len(groups)}}
    for w in sorted(set(warns)):
        print("WARN ", w)
    for e in errs:
        print("ERROR", e)
    print(f"capabilities: {len(tools)} công cụ, {len(groups)} nhóm, demo thật {verified}/{len(tools)}, {len(errs)} lỗi, {len(set(warns))} cảnh báo")
    if errs:
        return 1
    if not a.check:
        OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"đã ghi {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
