#!/usr/bin/env python3
"""Tìm, tải và đăng ký asset 3D có giấy phép rõ (Poly Haven, CC0) vào toolkit/library-assets/3d/.

Cách dùng:
  python3 tools/asset3d.py sources                      # liệt kê nguồn được phép (toolkit/asset-sources.json)
  python3 tools/asset3d.py search croissant [--cat food] # tìm model Poly Haven theo từ khoá/danh mục
  python3 tools/asset3d.py info croissant               # kích thước, tác giả, giấy phép
  python3 tools/asset3d.py fetch croissant [--res 1k] [--film SLUG]
  python3 tools/asset3d.py list                         # asset 3D đã có trong thư viện
  python3 tools/asset3d.py check                        # kiểm mọi asset 3D có thẻ nguồn + giấy phép + file

`fetch` tải .gltf + .bin + texture, kiểm md5, ghi `asset.json` (nguồn, giấy phép, tác giả, kích thước thật)
và thêm dòng vào toolkit/library-assets/rights.json. Chỉ tải nguồn có `auto_fetch: true` và license nằm
trong `allowed_licenses` (xem core/11_3d-asset-pipeline.md). Nguồn khác (Kenney, Quaternius, ...) tải tay
rồi chạy `register`.
  python3 tools/asset3d.py register DIR --id ID --source URL --license CC0-1.0 [--author TÊN]
"""
import argparse, hashlib, json, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TK = ROOT / "toolkit"
LIB = TK / "library-assets" / "3d"
RIGHTS = TK / "library-assets" / "rights.json"
SOURCES = TK / "asset-sources.json"
API = "https://api.polyhaven.com"
UA = {"User-Agent": "xuong-animation-asset3d/1.0"}


def get_json(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def download(url, dest: Path, md5=None):
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r:
        data = r.read()
    if md5 and hashlib.md5(data).hexdigest() != md5:
        raise RuntimeError(f"md5 sai: {dest.name}")
    dest.write_bytes(data)
    return len(data)


def sources():
    return json.loads(SOURCES.read_text(encoding="utf-8"))


def cmd_sources(_):
    s = sources()
    print("Giấy phép được phép:", ", ".join(s["allowed_licenses"]))
    for x in s["sources"]:
        print(f"- {x['id']:<12} {x['license']:<10} tải tự động={'có' if x['auto_fetch'] else 'không'}  {x['url']}")
        print(f"    {x['best_for']}")


def cmd_search(a):
    q = urllib.parse.urlencode({"t": "models", **({"c": a.cat} if a.cat else {})})
    d = get_json(f"{API}/assets?{q}")
    kw = (a.query or "").lower()
    hits = [(k, v) for k, v in d.items() if not kw or kw in k.lower() or kw in v["name"].lower() or any(kw in t.lower() for t in v.get("tags", []))]
    hits.sort(key=lambda kv: -kv[1].get("download_count", 0))
    for k, v in hits[: a.limit]:
        dims = v.get("dimensions") or [0, 0, 0]
        print(f"{k:<28} {v['name']:<28} {v['polycount'] if 'polycount' in v else '?':>7} tri  {dims[0]/1000:.2f}x{dims[1]/1000:.2f}x{dims[2]/1000:.2f} m  {','.join(v['categories'][:3])}")
    print(f"({len(hits)} kết quả, nguồn polyhaven, CC0)")


def cmd_info(a):
    v = get_json(f"{API}/info/{a.id}")
    print(json.dumps({k: v.get(k) for k in ("name", "categories", "tags", "authors", "dimensions", "polycount", "max_resolution", "date_published")}, ensure_ascii=False, indent=1))
    print("Giấy phép: CC0-1.0 (https://polyhaven.com/license)")


def load_rights():
    return json.loads(RIGHTS.read_text(encoding="utf-8"))


def save_rights(r):
    RIGHTS.write_text(json.dumps(r, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def upsert_rights(entry, film=None):
    r = load_rights()
    for e in r["entries"]:
        if e["asset"] == entry["asset"]:
            if film and film not in e["films"]:
                e["films"].append(film)
            break
    else:
        entry["films"] = [film] if film else []
        r["entries"].append(entry)
    save_rights(r)


def cmd_fetch(a):
    src = next(x for x in sources()["sources"] if x["id"] == "polyhaven")
    assert src["auto_fetch"] and src["license"] in sources()["allowed_licenses"]
    info = get_json(f"{API}/info/{a.id}")
    files = get_json(f"{API}/files/{a.id}")
    g = files.get("gltf", {}).get(a.res, {}).get("gltf")
    if not g:
        sys.exit(f"Không có gltf {a.res}; có: {', '.join(files.get('gltf', {}))}")
    out = LIB / a.id
    total = download(g["url"], out / Path(g["url"]).name, g["md5"])
    names = [Path(g["url"]).name]
    for rel, f in g.get("include", {}).items():
        total += download(f["url"], out / rel, f["md5"])
        names.append(rel)
        time.sleep(0.2)
    dims = [round(x / 1000, 4) for x in info.get("dimensions", [0, 0, 0])]
    card = {
        "id": a.id,
        "name": info["name"],
        "entry": names[0],
        "kind": "gltf",
        "resolution": a.res,
        "source": "polyhaven",
        "source_url": f"https://polyhaven.com/a/{a.id}",
        "license": "CC0-1.0",
        "license_url": "https://polyhaven.com/license",
        "authors": list(info.get("authors", {}).keys()),
        "attribution_required": False,
        "credit_line": "Poly Haven (CC0)",
        "tags": info.get("tags", []),
        "dimensions_m": dims,
        "polycount": info.get("polycount"),
        "bytes": total,
        "fetched": time.strftime("%Y-%m-%d"),
        "files": names,
    }
    (out / "asset.json").write_text(json.dumps(card, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    upsert_rights({"asset": a.id, "source": "polyhaven", "license": "CC0-1.0", "credit": card["credit_line"], "kind": "3d-model", "source_url": card["source_url"]}, a.film)
    print(f"Đã tải {a.id} ({total/1024:.0f} KB, {len(names)} file) vào {out.relative_to(ROOT)}")
    print("Bước kế: copy vào public/ của phim (xem core/11_3d-asset-pipeline.md §Quy trình) rồi dùng <GltfAsset/>.")


def cmd_register(a):
    s = sources()
    if a.license not in s["allowed_licenses"]:
        sys.exit(f"Giấy phép {a.license} không nằm trong allowed_licenses: {s['allowed_licenses']}")
    d = Path(a.dir).resolve()
    entry = next((p for p in d.iterdir() if p.suffix in (".glb", ".gltf")), None)
    if not entry:
        sys.exit("Không thấy .glb/.gltf trong thư mục")
    out = LIB / a.id
    out.mkdir(parents=True, exist_ok=True)
    names = []
    for p in d.rglob("*"):
        if p.is_file():
            rel = p.relative_to(d)
            (out / rel).parent.mkdir(parents=True, exist_ok=True)
            (out / rel).write_bytes(p.read_bytes())
            names.append(str(rel))
    cc_by = a.license.startswith("CC-BY")
    card = {"id": a.id, "name": a.id, "entry": entry.name, "kind": entry.suffix[1:], "source": a.source, "source_url": a.source, "license": a.license,
            "authors": [a.author] if a.author else [], "attribution_required": cc_by, "credit_line": f"{a.author or a.id} ({a.license})" if cc_by else "",
            "fetched": time.strftime("%Y-%m-%d"), "files": names}
    (out / "asset.json").write_text(json.dumps(card, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    upsert_rights({"asset": a.id, "source": a.source, "license": a.license, "credit": card["credit_line"] or None, "kind": "3d-model", "source_url": a.source}, a.film)
    print(f"Đã đăng ký {a.id} ({a.license}){' — BẮT BUỘC ghi nguồn trên màn hình' if cc_by else ''}")


def cmd_list(_):
    for c in sorted(LIB.glob("*/asset.json")):
        j = json.loads(c.read_text(encoding="utf-8"))
        print(f"{j['id']:<26} {j['license']:<9} {j['source']:<10} attr={'có' if j['attribution_required'] else 'không'}  {j.get('dimensions_m')}")


def cmd_check(_):
    s = sources()
    bad = 0
    rights = {e["asset"]: e for e in load_rights()["entries"]}
    for c in sorted(LIB.glob("*/asset.json")):
        j = json.loads(c.read_text(encoding="utf-8"))
        errs = []
        if j["license"] not in s["allowed_licenses"]:
            errs.append(f"giấy phép {j['license']} không được phép")
        for f in j["files"]:
            if not (c.parent / f).exists():
                errs.append(f"thiếu file {f}")
        if j["id"] not in rights:
            errs.append("chưa có trong rights.json")
        if j["attribution_required"] and not j.get("credit_line"):
            errs.append("cần credit_line")
        for e in errs:
            print(f"LỖI {j['id']}: {e}")
        bad += len(errs)
    print("asset 3D: OK" if not bad else f"asset 3D: {bad} lỗi")
    return 1 if bad else 0


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = p.add_subparsers(dest="cmd", required=True)
    sp.add_parser("sources").set_defaults(f=cmd_sources)
    s = sp.add_parser("search"); s.add_argument("query", nargs="?"); s.add_argument("--cat"); s.add_argument("--limit", type=int, default=20); s.set_defaults(f=cmd_search)
    s = sp.add_parser("info"); s.add_argument("id"); s.set_defaults(f=cmd_info)
    s = sp.add_parser("fetch"); s.add_argument("id"); s.add_argument("--res", default="1k"); s.add_argument("--film"); s.set_defaults(f=cmd_fetch)
    s = sp.add_parser("register"); s.add_argument("dir"); s.add_argument("--id", required=True); s.add_argument("--source", required=True); s.add_argument("--license", required=True); s.add_argument("--author"); s.add_argument("--film"); s.set_defaults(f=cmd_register)
    sp.add_parser("list").set_defaults(f=cmd_list)
    sp.add_parser("check").set_defaults(f=cmd_check)
    a = p.parse_args()
    sys.exit(a.f(a) or 0)


if __name__ == "__main__":
    main()
