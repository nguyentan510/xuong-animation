#!/usr/bin/env python3
"""Kiểm tra bố cục khung hình (quy chuẩn: codex/13_layout-ux.md).

Ba chế độ:
  source  films/<slug>                    soát mã nguồn và nội dung: cỡ chữ, line-height, font, NFC, glyph thiếu (F1–F5, T5)
  frames  video.mp4 --aspect 9:16         đo trên pixel của video đã render: thẻ sát viền (L2), thẻ dính nhau (L3),
                                          chữ ngoài safe area (L1), chữ sát mép thẻ (L4), tương phản thẻ (C1), chữ quá nhỏ (T5)
  boxes   layout.json --aspect 9:16       rule engine trên hộp (từ DOM hoặc nguồn khác): thêm chồng chữ (T1), đè chủ thể (T2),
                                          tương phản chính xác. Định dạng: xem BOX_FORMAT bên dưới

Thoát mã 1 nếu có issue `blocker` hoặc `major`. `--json out.json` ghi toàn bộ issue (tên trường khớp qa-report: severity, category, owner...).
Chỉ cần numpy + Pillow + ffmpeg; không cần OCR. Giới hạn của `frames`: nhận thẻ theo độ sáng (thẻ sáng trên nền tối, hoặc ngược lại bằng
--card dark), không đọc được nội dung chữ, nên không đo được chồng chữ lên chữ; mục đó dùng `boxes` hoặc QA xem tay (T1–T3).

BOX_FORMAT: {"width":1080,"height":1920,"frames":[{"frame":0,"elements":[
  {"id":"title","kind":"text|card|subject","box":[x,y,w,h],"font_px":84,"fg":"#202020","bg":"#fffdf6","opacity":1,"bleed":false,"parent":"cardId"}]}]}
"""
import argparse, json, re, subprocess, sys, unicodedata
from pathlib import Path

# --- hồ sơ khung: khớp bảng ở codex/13_layout-ux.md mục 1 ---
PROFILES = {
    "9:16": dict(w=1080, h=1920, top=250, bottom=400, side=80, edge=48),
    "16:9": dict(w=1920, h=1080, top=72, bottom=120, side=96, edge=48),
    "1:1": dict(w=1080, h=1080, top=72, bottom=100, side=72, edge=40),
    "4:5": dict(w=1080, h=1350, top=110, bottom=200, side=64, edge=40),
}
CARD_GAP = 24          # L3
PAD_X, PAD_Y = 0.4, 0.25  # L4 (× cỡ chữ)
MIN_FONT = {"key": 84, "title": 48, "body": 36, "label": 30, "floor": 28}  # S = 1080
LINEH = {"body": 1.3, "key1": 1.15, "multi": 1.2}                            # F3
SEV = {"blocker": 3, "major": 2, "minor": 1}


def issue(rule, sev, cat, desc, t=None, owner="scene-motion", box=None, shot=None):
    d = {"rule": rule, "severity": sev, "category": "layout", "owner": owner, "description": f"[{rule}] {desc}"}
    if t is not None:
        d["time_s"] = round(t, 2)
    if box:
        d["box"] = [int(v) for v in box]
    if shot:
        d["shot"] = shot
    return d


# ---------------------------------------------------------------- màu, tương phản
def hex_rgb(s):
    s = s.lstrip("#")
    if len(s) == 3:
        s = "".join(c * 2 for c in s)
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def lin(c):
    c /= 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def rel_lum(rgb):
    r, g, b = (lin(v) for v in rgb[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = rel_lum(a), rel_lum(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def need_contrast(font_px, S=1080):
    return 3.0 if font_px >= 84 * S / 1080 else 4.5


def min_font(S=1080):
    return {k: v * S / 1080 for k, v in MIN_FONT.items()}


# ---------------------------------------------------------------- rule engine trên hộp
def inter(a, b):
    x1, y1 = max(a[0], b[0]), max(a[1], b[1])
    x2, y2 = min(a[0] + a[2], b[0] + b[2]), min(a[1] + a[3], b[1] + b[3])
    return max(0, x2 - x1) * max(0, y2 - y1)


def gap_between(a, b):
    """Khoảng cách giữa hai hộp (âm nếu chồng)."""
    dx = max(b[0] - (a[0] + a[2]), a[0] - (b[0] + b[2]))
    dy = max(b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]))
    if dx < 0 and dy < 0:
        return -min(-dx, -dy)
    return max(dx, dy) if dx > 0 and dy > 0 else (dx if dy < 0 else dy) if (dx > 0 or dy > 0) else 0


def check_boxes(frames, prof, fps=30):
    """frames: [{frame, t, elements}]. Trả danh sách issue; mỗi (rule, id) báo một lần kèm khoảng thời gian."""
    W, H = prof["w"], prof["h"]
    S = min(W, H)
    mf = min_font(S)
    safe = (prof["side"], prof["top"], W - 2 * prof["side"], H - prof["top"] - prof["bottom"])
    found = {}

    def add(key, iss, t):
        if key in found:
            found[key]["_t1"] = t
        else:
            iss["_t0"] = iss["_t1"] = t
            found[key] = iss

    for fr in frames:
        t = fr.get("t", fr.get("frame", 0) / fps)
        els = fr["elements"]
        texts = [e for e in els if e["kind"] == "text" and e.get("opacity", 1) > 0.3]
        cards = [e for e in els if e["kind"] == "card" and e.get("opacity", 1) > 0.3]
        for e in texts:
            x, y, w, h = e["box"]
            nm = e.get("id", "text")
            if x < 0 or y < 0 or x + w > W or y + h > H:
                add(("L1cut", nm), issue("L1", "blocker", "layout", f"chữ '{nm}' bị cắt khỏi khung ({x:.0f},{y:.0f},{w:.0f},{h:.0f})", box=e["box"]), t)
            elif x < safe[0] or y < safe[1] or x + w > safe[0] + safe[2] or y + h > safe[1] + safe[3]:
                add(("L1", nm), issue("L1", "major", "layout", f"chữ '{nm}' ngoài safe area (cho phép x {safe[0]}–{safe[0] + safe[2]}, y {safe[1]}–{safe[1] + safe[3]}; hộp: x {x:.0f}–{x + w:.0f}, y {y:.0f}–{y + h:.0f})", box=e["box"]), t)
            fp = e.get("font_px")
            if fp and fp < mf["floor"]:
                add(("T5f", nm), issue("T5", "major", "layout", f"chữ '{nm}' cỡ {fp:.0f} px < {mf['floor']:.0f} (sàn tuyệt đối)", box=e["box"]), t)
            elif fp and fp < mf["label"]:
                add(("T5", nm), issue("T5", "minor", "layout", f"chữ '{nm}' cỡ {fp:.0f} px < {mf['label']:.0f} (nhãn phụ)", box=e["box"]), t)
            if fp and e.get("fg") and e.get("bg"):
                cr = contrast(hex_rgb(e["fg"]), hex_rgb(e["bg"]))
                need = need_contrast(fp, S)
                if cr < need:
                    add(("C1", nm), issue("C1", "major", "layout", f"chữ '{nm}' tương phản {cr:.1f}:1 < {need}:1", box=e["box"]), t)
            if e.get("opacity", 1) < 0.85 and e.get("rest"):
                add(("C2", nm), issue("C2", "minor", "layout", f"chữ '{nm}' ở trạng thái nghỉ nhưng opacity {e['opacity']:.2f} < 0,85", box=e["box"]), t)
        for i, a in enumerate(texts):
            for b in texts[i + 1:]:
                if a.get("parent") and a.get("parent") == b.get("parent") and a.get("same_block"):
                    continue
                ov = inter(a["box"], b["box"])
                small = min(a["box"][2] * a["box"][3], b["box"][2] * b["box"][3]) or 1
                if ov / small > 0.04:
                    add(("T1", a.get("id"), b.get("id")), issue("T1", "major", "layout", f"chữ '{a.get('id')}' chồng chữ '{b.get('id')}' ({ov / small:.0%} phần nhỏ hơn)", box=a["box"]), t)
        subjects = [e for e in els if e["kind"] == "subject"]
        for a in texts:
            for s in subjects:
                if inter(a["box"], s["box"]) / (a["box"][2] * a["box"][3] or 1) > 0.1 and not a.get("plate"):
                    add(("T2", a.get("id"), s.get("id")), issue("T2", "major", "layout", f"chữ '{a.get('id')}' đè lên chủ thể '{s.get('id')}' mà không có tấm đệm", box=a["box"]), t)
        for c in cards:
            nm = c.get("id", "card")
            x, y, w, h = c["box"]
            d = min(x, y, W - (x + w), H - (y + h))
            if not c.get("bleed") and 0 <= d < prof["edge"]:
                sev = "major" if d < prof["edge"] / 2 else "minor"
                add(("L2", nm), issue("L2", sev, "layout", f"thẻ '{nm}' cách mép khung {d:.0f} px (< {prof['edge']}): sát viền, hoặc đặt cách xa hơn, hoặc tràn hẳn và ghi `bleed`", box=c["box"]), t)
        for i, a in enumerate(cards):
            for b in cards[i + 1:]:
                g = gap_between(a["box"], b["box"])
                ov = inter(a["box"], b["box"])
                small = min(a["box"][2] * a["box"][3], b["box"][2] * b["box"][3]) or 1
                if 0 <= g < CARD_GAP and ov == 0:
                    add(("L3", a.get("id"), b.get("id")), issue("L3", "major" if g < CARD_GAP / 2 else "minor", "layout", f"thẻ '{a.get('id')}' và '{b.get('id')}' cách nhau {g:.0f} px (< {CARD_GAP}): trông như dính nhau", box=a["box"]), t)
                elif 0 < ov / small < 0.15:
                    add(("L3o", a.get("id"), b.get("id")), issue("L3", "minor", "layout", f"thẻ '{a.get('id')}' và '{b.get('id')}' chỉ chồng nhau {ov / small:.0%} (nên < 0 hoặc ≥ 33%)", box=a["box"]), t)
    out = []
    for iss in found.values():
        t0, t1 = iss.pop("_t0"), iss.pop("_t1")
        iss["time_s"] = round(t0, 2)
        if t1 > t0:
            iss["time_to_s"] = round(t1, 2)
        out.append(iss)
    return out


# ---------------------------------------------------------------- chế độ frames (pixel)
def decode(video, prof, every, scale=2):
    import numpy as np
    W, H = prof["w"] // scale, prof["h"] // scale
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(video), "-vf", f"fps=1/{every},scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    n = len(raw) // (W * H * 3)
    return np.frombuffer(raw[: n * W * H * 3], dtype=np.uint8).reshape(n, H, W, 3)


def label_blocks(mask, blk):
    """Thành phần liên thông (4-láng giềng) trên lưới khối; trả list bbox khối và số khối."""
    import numpy as np
    h, w = mask.shape
    hb, wb = h // blk, w // blk
    m = mask[: hb * blk, : wb * blk].reshape(hb, blk, wb, blk).mean(axis=(1, 3)) > 0.5
    seen = np.zeros_like(m)
    comps = []
    for sy in range(hb):
        for sx in range(wb):
            if m[sy, sx] and not seen[sy, sx]:
                stack = [(sy, sx)]
                seen[sy, sx] = True
                y0 = y1 = sy
                x0 = x1 = sx
                n = 0
                while stack:
                    y, x = stack.pop()
                    n += 1
                    y0, y1, x0, x1 = min(y0, y), max(y1, y), min(x0, x), max(x1, x)
                    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= ny < hb and 0 <= nx < wb and m[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True
                            stack.append((ny, nx))
                comps.append((x0, y0, x1, y1, n))
    return comps


def tighten(mask, x0, y0, x1, y1, frac=0.5):
    """Siết bbox theo điểm ảnh: bỏ hàng/cột có ít hơn frac so với hàng/cột đầy nhất."""
    import numpy as np
    sub = mask[y0:y1 + 1, x0:x1 + 1]
    rows, cols = sub.mean(axis=1), sub.mean(axis=0)
    ry = np.where(rows >= frac * rows.max())[0]
    cx = np.where(cols >= frac * cols.max())[0]
    if len(ry) == 0 or len(cx) == 0:
        return x0, y0, x1, y1
    return x0 + cx[0], y0 + ry[0], x0 + cx[-1], y0 + ry[-1]


def find_cards(rgb, mode, scale, W, H):
    import numpy as np
    r, g, b = (rgb[..., i].astype(np.int16) for i in range(3))
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b)
    sat = (mx - mn) / np.maximum(mx, 1)
    if mode == "light":
        mask = (lum >= 205) & (sat < 0.35)
    else:
        mask = (lum <= 60)
    blk = 4
    cards = []
    for x0, y0, x1, y1, n in label_blocks(mask, blk):
        bx0, by0, bx1, by1 = x0 * blk, y0 * blk, (x1 + 1) * blk - 1, (y1 + 1) * blk - 1
        bw, bh = (bx1 - bx0 + 1) * scale, (by1 - by0 + 1) * scale
        if bw < 150 or bh < 80 or bw * bh > 0.85 * W * H:
            continue
        fill = n * blk * blk / ((bx1 - bx0 + 1) * (by1 - by0 + 1))
        if fill < 0.55:
            continue
        tx0, ty0, tx1, ty1 = tighten(mask, bx0, by0, bx1, by1)
        cards.append(dict(box=[tx0 * scale, ty0 * scale, (tx1 - tx0 + 1) * scale, (ty1 - ty0 + 1) * scale], px=(tx0, ty0, tx1, ty1)))
    return cards, lum


def ink_lines(rgb, lum, card, dist=130, inset=8):
    """Dòng chữ (mực) trong thẻ. Chỉ xét phần lõi (thu vào `inset` ảnh để bỏ viền, bóng, sọc màu trang trí).
    Trả (lines, màu thẻ); mỗi dòng (x0,y0,x1,y1, chạm_mép) ở toạ độ ảnh. chạm_mép = mực kéo tới sát biên lõi,
    tức chữ chạm hoặc tràn ra vùng viền của thẻ."""
    import numpy as np
    x0, y0, x1, y1 = card["px"]
    X0, Y0, X1, Y1 = x0 + inset, y0 + inset, x1 - inset, y1 - inset
    full = rgb[y0:y1 + 1, x0:x1 + 1].astype(np.int16)
    base = np.median(full.reshape(-1, 3), axis=0)
    if X1 - X0 < 20 or Y1 - Y0 < 10:
        return [], base
    sub = rgb[Y0:Y1 + 1, X0:X1 + 1].astype(np.int16)
    ink = np.abs(sub - base).sum(axis=2) > dist
    hh, ww = ink.shape
    rows = ink.sum(axis=1) > 0
    lines, start = [], None
    for i, v in enumerate(list(rows) + [False]):
        if v and start is None:
            start = i
        elif not v and start is not None:
            band = ink[start:i]
            cols = np.where(band.sum(axis=0) > 0)[0]
            if i - start >= 4 and len(cols) > 6:
                touch = cols[0] <= 1 or cols[-1] >= ww - 2 or start == 0 or i >= hh
                lines.append((X0 + cols[0], Y0 + start, X0 + cols[-1], Y0 + i - 1, bool(touch)))
            start = None
    return lines, base


def check_frames(video, prof, every, save_dir=None, card_mode="light"):
    import numpy as np
    from PIL import Image
    W, H = prof["w"], prof["h"]
    scale = 2
    frames = decode(video, prof, every, scale)
    out, boxes_frames = [], []
    for i, rgb in enumerate(frames):
        t = i * every
        cards, lum = find_cards(rgb, card_mode, scale, W, H)
        els = []
        for k, c in enumerate(cards):
            cid = f"card@{c['box'][0]},{c['box'][1]}"
            c["id"] = cid
            els.append(dict(id=cid, kind="card", box=c["box"]))
            lines, base = ink_lines(rgb, lum, c)
            # L4: chữ sát mép thẻ
            x, y, w, h = c["box"]
            for (lx0, ly0, lx1, ly1, touch) in lines:
                lh = (ly1 - ly0 + 1) * scale
                est_font = lh / 0.9  # chiều cao mực dòng (cả dấu) ≈ 0,9 × cỡ chữ; ước lượng thô
                fx0, fy0, fx1, fy1 = lx0 * scale, ly0 * scale, (lx1 + 1) * scale, (ly1 + 1) * scale
                padx = min(fx0 - x, x + w - fx1)
                need_pad = max(24, PAD_X * est_font)
                if touch:
                    els.append(dict(id=f"ink:{cid}:{fy0}", kind="text", box=[fx0, fy0, fx1 - fx0, fy1 - fy0], parent=cid))
                    out.append(issue("L4", "major", "layout", f"chữ trong {cid} chạm hoặc tràn mép thẻ (đệm ngang {padx:.0f} px, trên {fy0 - y:.0f}, dưới {y + h - fy1:.0f})", t=t, box=[fx0, fy0, fx1 - fx0, fy1 - fy0]))
                elif padx < need_pad * 0.75:
                    out.append(issue("L4", "minor", "layout", f"đệm ngang chữ trong {cid} {padx:.0f} px < ~{need_pad:.0f}", t=t, box=[fx0, fy0, fx1 - fx0, fy1 - fy0]))
                # T5: cỡ chữ ước lượng (chiều cao mực của cả dòng, thô; chỉ báo khi rất nhỏ)
                if 6 <= (ly1 - ly0 + 1) and est_font < MIN_FONT["floor"] * 0.8 and (lx1 - lx0) * scale > 60:
                    out.append(issue("T5", "minor", "layout", f"dòng chữ trong {cid} ước cỡ ~{est_font:.0f} px (< {MIN_FONT['floor']}); đo thô theo pixel, xác nhận bằng `source`", t=t, box=[fx0, fy0, fx1 - fx0, fy1 - fy0]))
                # C1: tương phản mực / thẻ (điểm tối nhất 3% của vùng dòng)
                reg = rgb[ly0:ly1 + 1, lx0:lx1 + 1].reshape(-1, 3)
                dd = np.abs(reg.astype(np.int16) - base).sum(axis=1)
                if len(reg) > 20 and est_font >= 40:
                    sel = reg[dd >= np.percentile(dd, 99)]
                    ink_c = tuple(int(v) for v in np.median(sel, axis=0))
                    cr = contrast(ink_c, tuple(int(v) for v in base))
                    need = 3.0 if est_font >= 84 else 4.5
                    if cr < need * 0.85:
                        out.append(issue("C1", "major", "layout", f"chữ trong {cid} tương phản ~{cr:.1f}:1 < {need}:1 (nghi chữ mờ hoặc đang vào/ra)", t=t, box=[fx0, fy0, fx1 - fx0, fy1 - fy0]))
        # chữ tự do (không nằm trong thẻ): vật sáng so với nền, trong vùng ngoài safe area
        out += free_text_in_unsafe(rgb, lum, cards, prof, scale, t)
        out += check_boxes([dict(t=t, elements=[e for e in els if e["kind"] == "card"])], prof)
        boxes_frames.append((t, rgb))
    # gộp issue giống nhau ở các khung liền nhau
    return merge(out, every), frames


def free_text_in_unsafe(rgb, lum, cards, prof, scale, t):
    import numpy as np
    W, H = prof["w"], prof["h"]
    hh, ww = rgb.shape[:2]
    mask_card = np.zeros((hh, ww), bool)
    for c in cards:
        x0, y0, x1, y1 = c["px"]
        mask_card[max(0, y0 - 6):y1 + 7, max(0, x0 - 6):x1 + 7] = True
    bg = np.median(lum[~mask_card]) if (~mask_card).any() else np.median(lum)
    fg = (np.abs(lum - bg) > 70) & ~mask_card
    res = []
    zones = {"trên": (0, prof["top"] // scale), "dưới": (hh - prof["bottom"] // scale, hh)}
    for name, (ya, yb) in zones.items():
        z = fg[ya:yb]
        for x0, y0, x1, y1, n in label_blocks(z, 4):
            bx0, by0, bx1, by1 = x0 * 4, y0 * 4, (x1 + 1) * 4, (y1 + 1) * 4
            w, h = (bx1 - bx0) * scale, (by1 - by0) * scale
            if h < 24 or h > 220 or w < 70:
                continue
            sub = z[by0:by1, bx0:bx1]
            flips = np.abs(np.diff(sub.astype(np.int8), axis=1)).sum(axis=1)
            rowsum = sub.sum(axis=1) > 0
            if rowsum.sum() == 0:
                continue
            dens = flips[rowsum].mean() / 2
            if dens < 5:  # nét liền (cá, đường), không phải chữ
                continue
            box = [bx0 * scale, (ya + by0) * scale, w, h]
            res.append(issue("L1", "major", "layout", f"nghi chữ ({w}×{h} px) nằm trong vùng {name} bị nền tảng che (y {box[1]}–{box[1] + h}; safe area y {prof['top']}–{H - prof['bottom']}); xác nhận bằng ảnh khung", t=t, box=box))
    return res


def merge(issues, every):
    """Gộp issue cùng mã, cùng vị trí xấp xỉ ở các mốc liền nhau thành một issue có khoảng thời gian."""
    issues.sort(key=lambda d: (d["rule"], d["time_s"]))
    out = []
    for d in issues:
        for o in reversed(out):
            if o["rule"] != d["rule"]:
                continue
            same = (o.get("box") and d.get("box") and all(abs(a - b) <= 48 for a, b in zip(o["box"], d["box"]))) or (not d.get("box"))
            if same and d["time_s"] - o.get("time_to_s", o["time_s"]) <= every * 1.5:
                o["time_to_s"] = d["time_s"]
                o["count"] = o.get("count", 1) + 1
                break
        else:
            out.append(d)
    return sorted(out, key=lambda d: (d["time_s"], d["rule"]))


# ---------------------------------------------------------------- chế độ source
RANGES_FALLBACK = "U+0000-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+2000-206F,U+20AB,U+20AC,U+2122"


def parse_ranges(text):
    spans = []
    for a, b in re.findall(r"U\+([0-9A-Fa-f]{2,6})(?:-([0-9A-Fa-f]{2,6}))?", text):
        spans.append((int(a, 16), int(b or a, 16)))
    return spans


def in_spans(ch, spans):
    o = ord(ch)
    return any(a <= o <= b for a, b in spans)


def check_source(film):
    rem = film / "remotion" / "src"
    res = []
    if not rem.is_dir():
        return [issue("SRC", "major", "layout", f"không thấy {rem}", owner="scene-motion")]
    fonts = rem / "fonts.ts"
    spans = parse_ranges(fonts.read_text(encoding="utf-8")) if fonts.exists() else []
    spans = parse_ranges(RANGES_FALLBACK) + spans
    # F1/F4: họ font
    fam = set()
    for p in rem.rglob("*.ts*"):
        if "node_modules" in p.parts:
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        for m in re.finditer(r"fontFamily\s*:\s*([^,}\n]+)", txt):
            v = m.group(1).strip().strip(",")
            if v not in ("FONT_FAMILY", "inherit") and not v.startswith("FONT_FAMILY"):
                res.append(issue("F1", "minor", "layout", f"{p.relative_to(rem)}: fontFamily {v[:40]} ngoài họ đã nạp (FONT_FAMILY)", owner="art-director"))
    # T5, F3, F5 trên mỗi khối style (object literal chứa fontSize)
    px_min = MIN_FONT["floor"]
    for p in sorted(rem.rglob("*.tsx")):
        if "node_modules" in p.parts or "/dev/" in str(p) or "/examples/" in str(p):
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        rel = str(p.relative_to(rem))
        for m in re.finditer(r"fontSize\s*:\s*(\d+(?:\.\d+)?)", txt):
            fs = float(m.group(1))
            line = txt.count("\n", 0, m.start()) + 1
            if fs < px_min:
                res.append(issue("T5", "major", "layout", f"{rel}:{line}: fontSize {fs:g} < {px_min} (sàn tuyệt đối)"))
            elif fs < MIN_FONT["label"]:
                res.append(issue("T5", "minor", "layout", f"{rel}:{line}: fontSize {fs:g} < {MIN_FONT['label']} (chỉ chấp nhận cho nhãn phụ, credit)"))
            # tìm lineHeight / letterSpacing trong cùng khối {...}
            lo = txt.rfind("{", 0, m.start())
            hi = txt.find("}", m.end())
            blk = txt[lo:hi if hi > 0 else m.end() + 300]
            lh = re.search(r"lineHeight\s*:\s*([0-9.]+)", blk)
            if lh:
                v = float(lh.group(1))
                lim = LINEH["key1"] if fs >= 84 else LINEH["multi"] if fs >= 48 else LINEH["body"]
                if v < lim - 1e-6 and v < 3:
                    res.append(issue("F3", "major" if v < 1.1 else "minor", "layout", f"{rel}:{line}: lineHeight {v:g} < {lim} cho fontSize {fs:g} (dấu tiếng Việt chạm/cắt dòng trên)"))
            ls = re.search(r"letterSpacing\s*:\s*(-?[0-9.]+)\s*(?:,|\n|\})", blk)
            if ls and float(ls.group(1)) < -0.02 * fs - 1e-6 and abs(float(ls.group(1))) >= 1:
                res.append(issue("F5", "minor", "layout", f"{rel}:{line}: letterSpacing {ls.group(1)} px < −0,02 em ({-0.02 * fs:.1f})"))
    # F3 (fontSize là biến): lineHeight < 1,1 ở bất kỳ khối chữ nào
    flagged = {(i["description"].split(":")[0], i["description"].split(":")[1]) for i in res if i["rule"] == "F3"}
    for p in sorted(rem.rglob("*.tsx")):
        if "node_modules" in p.parts or "/dev/" in str(p) or "/examples/" in str(p):
            continue
        txt = p.read_text(encoding="utf-8", errors="ignore")
        rel = str(p.relative_to(rem))
        for m in re.finditer(r"lineHeight\s*:\s*([0-9.]+)", txt):
            v = float(m.group(1))
            line = txt.count("\n", 0, m.start()) + 1
            if v < 1.1 and not any(f[0].endswith(rel) and f[1].split()[0] == str(line) for f in flagged):
                res.append(issue("F3", "minor", "layout", f"{rel}:{line}: lineHeight {v:g} < 1,1 (cỡ chữ là biến; nếu hiển thị chữ có dấu nhiều tầng thì dấu chạm dòng trên)"))
    # F2, F1: NFC và glyph thiếu trong nội dung hiển thị
    seen = set()
    sources = list((rem / "content").glob("*.json")) if (rem / "content").is_dir() else []
    sources += [p for p in rem.rglob("*.tsx") if "node_modules" not in p.parts and "/dev/" not in str(p) and "/examples/" not in str(p)]
    for p in sources:
        txt = p.read_text(encoding="utf-8", errors="ignore")
        rel = str(p.relative_to(rem))
        if unicodedata.normalize("NFC", txt) != txt:
            res.append(issue("F2", "major", "layout", f"{rel}: có chuỗi chưa NFC (dấu tổ hợp rời); chạy unicodedata.normalize('NFC', ...)", owner="research-script"))
        if p.suffix == ".tsx":
            strings = re.findall(r'"([^"\n]*)"|`([^`\n]*)`|>([^<>{}\n]+)<', txt)
            txt_vis = " ".join("".join(t) for t in strings)
        else:
            txt_vis = txt
        for ch in sorted(set(txt_vis)):
            if ord(ch) > 127 and not in_spans(ch, spans) and (rel, ch) not in seen:
                seen.add((rel, ch))
                sym = not unicodedata.category(ch).startswith("L")  # ký hiệu: font dự phòng, thường chấp nhận được; chữ cái: lỗi thật
                res.append(issue("F1", "minor" if sym else "major", "layout", f"{rel}: ký tự '{ch}' (U+{ord(ch):04X}) không thuộc bảng unicode-range của font: sẽ đổi sang font dự phòng" + (" (ký hiệu: nên vẽ bằng SVG nếu quan trọng)" if sym else ""), owner="art-director"))
    return res


# ---------------------------------------------------------------- main
def report(issues, title):
    issues = sorted(issues, key=lambda d: (-SEV[d["severity"]], d.get("time_s", 0)))
    n = {s: sum(1 for d in issues if d["severity"] == s) for s in SEV}
    print(f"{title}: {n['blocker']} blocker, {n['major']} major, {n['minor']} minor")
    for d in issues:
        t = f" t={d['time_s']:.1f}" + (f"–{d['time_to_s']:.1f}s" if d.get("time_to_s") else "s") if "time_s" in d else ""
        print(f"  {d['severity'].upper():7}{t} {d['description']}")
    return n


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    sub = ap.add_subparsers(dest="mode", required=True)
    s = sub.add_parser("source"); s.add_argument("film_dir"); s.add_argument("--json")
    f = sub.add_parser("frames"); f.add_argument("video"); f.add_argument("--aspect", default="9:16", choices=PROFILES); f.add_argument("--every", type=float, default=0.5)
    f.add_argument("--card", default="light", choices=["light", "dark"]); f.add_argument("--json"); f.add_argument("--save-dir")
    b = sub.add_parser("boxes"); b.add_argument("layout"); b.add_argument("--aspect", default="9:16", choices=PROFILES); b.add_argument("--json")
    a = ap.parse_args()
    if a.mode == "source":
        iss = check_source(Path(a.film_dir).resolve())
        n = report(iss, f"source {a.film_dir}")
    elif a.mode == "frames":
        prof = PROFILES[a.aspect]
        iss, frames = check_frames(a.video, prof, a.every, a.save_dir, a.card)
        n = report(iss, f"frames {a.video} ({len(frames)} khung mẫu, mỗi {a.every:g} s, hồ sơ {a.aspect})")
        if a.save_dir:
            from PIL import Image, ImageDraw
            Path(a.save_dir).mkdir(parents=True, exist_ok=True)
            seen = set()
            for d in iss:
                if d["severity"] == "minor" or not d.get("box"):
                    continue
                k = round(d["time_s"] / a.every)
                if k in seen or k >= len(frames) or len(seen) >= 24:
                    continue
                seen.add(k)
                im = Image.fromarray(frames[k]).convert("RGB")
                dr = ImageDraw.Draw(im)
                sc = 2
                for e in iss:
                    if e.get("box") and e["time_s"] <= k * a.every <= e.get("time_to_s", e["time_s"]):
                        x, y, w, h = e["box"]
                        dr.rectangle([x / sc, y / sc, (x + w) / sc, (y + h) / sc], outline="red", width=2)
                sf = prof["side"] // sc
                dr.rectangle([sf, prof["top"] // sc, im.width - sf, im.height - prof["bottom"] // sc], outline="cyan", width=1)
                im.save(Path(a.save_dir) / f"layout-{k * a.every:06.1f}s.png")
    else:
        data = json.loads(Path(a.layout).read_text(encoding="utf-8"))
        prof = dict(PROFILES[a.aspect])
        if data.get("width"):
            prof.update(w=data["width"], h=data["height"])
        iss = check_boxes(data["frames"], prof, data.get("fps", 30))
        n = report(iss, f"boxes {a.layout}")
    if getattr(a, "json", None):
        Path(a.json).write_text(json.dumps(iss, ensure_ascii=False, indent=1), encoding="utf-8")
    return 1 if (n["blocker"] or n["major"]) else 0


if __name__ == "__main__":
    sys.exit(main())
