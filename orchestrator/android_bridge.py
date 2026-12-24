import io
import json
import os
import re
import shutil
import struct
import subprocess
import time
import zipfile
from pathlib import Path
from typing import Any, Optional

_WIN_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if os.name == "nt" else 0

STANDARD_ANDROID_ATTRS = {
    0x01010000: "theme",
    0x01010001: "label",
    0x01010002: "icon",
    0x01010003: "name",
    0x01010006: "permission",
    0x0101000F: "exported",
    0x0101001E: "screenOrientation",
    0x01010025: "launchMode",
    0x010100D0: "id",
    0x010100D4: "background",
    0x010100D5: "padding",
    0x010100D6: "paddingLeft",
    0x010100D7: "paddingTop",
    0x010100D8: "paddingRight",
    0x010100D9: "paddingBottom",
    0x010100DC: "visibility",
    0x010100E5: "enabled",
    0x010100F4: "layout_width",
    0x010100F5: "layout_height",
    0x010100AF: "gravity",
    0x010100C4: "orientation",
    0x01010095: "textSize",
    0x01010098: "textColor",
    0x01010106: "checked",
    0x01010119: "src",
    0x0101014F: "text",
    0x01010150: "hint",
    0x0101020C: "minSdkVersion",
    0x0101021B: "versionCode",
    0x0101021C: "versionName",
    0x01010220: "inputType",
    0x0101026F: "onClick",
    0x01010270: "targetSdkVersion",
    0x010102F2: "layout",
}


def _decode_string_pool(data: bytes, off: int, csz: int, hsz: int) -> list[str]:
    strings: list[str] = []
    if csz < 28 or off + csz > len(data):
        return strings
    scount, _, flags, sstart, _ = struct.unpack_from("<IIIII", data, off + 8)
    is_utf8 = bool(flags & 0x100)
    table_off = off + hsz
    pool_base = off + sstart
    chunk_end = off + csz
    for i in range(min(scount, 65536)):
        if table_off + i * 4 + 4 > chunk_end:
            break
        rel = struct.unpack_from("<I", data, table_off + i * 4)[0]
        p = pool_base + rel
        if p >= chunk_end:
            strings.append("")
            continue
        try:
            if is_utf8:
                u16len = data[p]
                p += 1
                if u16len & 0x80:
                    u16len = ((u16len & 0x7F) << 8) | data[p]
                    p += 1
                blen = data[p]
                p += 1
                if blen & 0x80:
                    blen = ((blen & 0x7F) << 8) | data[p]
                    p += 1
                strings.append(data[p:min(p + blen, chunk_end)].decode("utf-8", errors="replace"))
            else:
                clen = struct.unpack_from("<H", data, p)[0]
                p += 2
                if clen & 0x8000:
                    clen = ((clen & 0x7FFF) << 16) | struct.unpack_from("<H", data, p)[0]
                    p += 2
                strings.append(data[p:min(p + clen * 2, chunk_end)].decode("utf-16le", errors="replace"))
        except Exception:
            strings.append("")
    return strings


def _parse_axml_strings(data: bytes) -> list[str]:
    if len(data) < 36 or struct.unpack_from("<H", data, 0)[0] != 0x0003:
        return []
    off = 8
    while off + 8 <= len(data):
        ctype, hsz = struct.unpack_from("<HH", data, off)
        csz = struct.unpack_from("<I", data, off + 4)[0]
        if csz < 8 or off + csz > len(data):
            break
        if ctype == 0x0001:
            return _decode_string_pool(data, off, csz, hsz)[:4096]
        off += csz
    return []


def decode_axml_to_tree(data: bytes) -> Optional[dict[str, Any]]:
    if len(data) < 8 or struct.unpack_from("<H", data, 0)[0] != 0x0003:
        return None
    strings: list[str] = []
    res_map: list[int] = []
    stack: list[dict[str, Any]] = []
    root: Optional[dict[str, Any]] = None
    off = 8
    while off + 8 <= len(data):
        ctype, hsz = struct.unpack_from("<HH", data, off)
        csz = struct.unpack_from("<I", data, off + 4)[0]
        if csz < 8 or off + csz > len(data):
            break
        if ctype == 0x0001:
            strings = _decode_string_pool(data, off, csz, hsz)
        elif ctype == 0x0180:
            cnt = max(0, (csz - hsz) // 4)
            if off + hsz + cnt * 4 <= len(data):
                res_map = list(struct.unpack_from(f"<{cnt}I", data, off + hsz))
        elif ctype == 0x0102 and off + hsz + 20 <= len(data):
            _, name_i, attr_start, attr_sz, attr_cnt, _, _, _ = struct.unpack_from("<IIHHHHHH", data, off + hsz)
            tag = strings[name_i] if 0 <= name_i < len(strings) else f"tag_{name_i}"
            attrs: dict[str, str] = {}
            abase = off + hsz + attr_start
            for i in range(min(attr_cnt, 128)):
                ao = abase + i * max(attr_sz, 20)
                if ao + 20 > off + csz:
                    break
                _, aname_i, araw_i, _, _, atype, adata = struct.unpack_from("<IIIHBBI", data, ao)
                aname = ""
                if 0 <= aname_i < len(res_map):
                    rid = res_map[aname_i]
                    if rid in STANDARD_ANDROID_ATTRS:
                        aname = STANDARD_ANDROID_ATTRS[rid]
                if not aname and 0 <= aname_i < len(strings):
                    aname = strings[aname_i]
                if not aname and 0 <= aname_i < len(res_map):
                    aname = f"attr_{res_map[aname_i]:08x}"
                if not aname:
                    aname = f"attr_{i}"
                if atype == 0x03 and 0 <= adata < len(strings):
                    val = strings[adata]
                elif atype == 0x01:
                    val = f"@0x{adata:08x}"
                elif atype == 0x10:
                    val = str(struct.unpack("<i", struct.pack("<I", adata))[0])
                elif atype == 0x11:
                    val = f"0x{adata:x}"
                elif atype == 0x12:
                    val = "true" if adata else "false"
                elif atype in (0x1C, 0x1D, 0x1E, 0x1F):
                    val = f"#{adata:08x}"
                elif 0 <= araw_i < len(strings):
                    val = strings[araw_i]
                else:
                    val = str(adata)
                attrs[aname] = val
            node = {"tag": tag, "attrs": attrs, "children": []}
            if stack:
                stack[-1]["children"].append(node)
            else:
                root = node
            stack.append(node)
        elif ctype == 0x0103:
            if stack:
                stack.pop()
        off += csz
    return root


def axml_tree_to_xml(node: Optional[dict[str, Any]], indent: int = 0) -> str:
    if not node:
        return ""
    pad = "  " * indent
    tag = node.get("tag", "node")
    attrs = node.get("attrs") or {}
    attr_str = "".join(f' {k}="{str(v).replace(chr(34), "&quot;")}"' for k, v in attrs.items())
    children = node.get("children") or []
    if not children:
        return f"{pad}<{tag}{attr_str} />"
    inner = "\n".join(axml_tree_to_xml(c, indent + 1) for c in children)
    return f"{pad}<{tag}{attr_str}>\n{inner}\n{pad}</{tag}>"


def parse_arsc_resources(data: bytes) -> dict[int, dict[str, str]]:
    """Saf Python resources.arsc cozucusu."""
    res_map: dict[int, dict[str, str]] = {}
    if len(data) < 12 or struct.unpack_from("<H", data, 0)[0] != 0x0002:
        return res_map

    global_strings: list[str] = []
    off = struct.unpack_from("<H", data, 2)[0]
    while off + 8 <= len(data):
        ctype, hsz = struct.unpack_from("<HH", data, off)
        csz = struct.unpack_from("<I", data, off + 4)[0]
        if csz < 8 or off + csz > len(data):
            break
        if ctype == 0x0001 and not global_strings:
            global_strings = _decode_string_pool(data, off, csz, hsz)
        elif ctype == 0x0200 and csz >= 288:
            pkg_id = struct.unpack_from("<I", data, off + 8)[0]
            type_strings_off, _, key_strings_off = struct.unpack_from("<III", data, off + 268)
            type_strings: list[str] = []
            key_strings: list[str] = []

            if type_strings_off and off + type_strings_off + 8 <= off + csz:
                t_ctype, t_hsz = struct.unpack_from("<HH", data, off + type_strings_off)
                t_csz = struct.unpack_from("<I", data, off + type_strings_off + 4)[0]
                if t_ctype == 0x0001:
                    type_strings = _decode_string_pool(data, off + type_strings_off, t_csz, t_hsz)

            if key_strings_off and off + key_strings_off + 8 <= off + csz:
                k_ctype, k_hsz = struct.unpack_from("<HH", data, off + key_strings_off)
                k_csz = struct.unpack_from("<I", data, off + key_strings_off + 4)[0]
                if k_ctype == 0x0001:
                    key_strings = _decode_string_pool(data, off + key_strings_off, k_csz, k_hsz)

            sub_off = off + hsz
            pkg_end = off + csz
            while sub_off + 8 <= pkg_end:
                st_type, st_hsz = struct.unpack_from("<HH", data, sub_off)
                st_csz = struct.unpack_from("<I", data, sub_off + 4)[0]
                if st_csz < 8 or sub_off + st_csz > pkg_end:
                    break
                if st_type == 0x0201 and st_csz >= 20:
                    type_id = data[sub_off + 8]
                    flags = data[sub_off + 9]
                    entry_count = struct.unpack_from("<I", data, sub_off + 12)[0]
                    entries_start = struct.unpack_from("<I", data, sub_off + 16)[0]
                    type_name = type_strings[type_id - 1] if 1 <= type_id <= len(type_strings) else f"type_{type_id}"
                    is_sparse = bool(flags & 0x01)
                    is_off16 = bool(flags & 0x02)
                    idx_base = sub_off + st_hsz
                    val_base = sub_off + entries_start
                    type_end = sub_off + st_csz

                    for i in range(min(entry_count, 16384)):
                        try:
                            entry_idx = i
                            if is_sparse:
                                if idx_base + i * 4 + 4 > type_end:
                                    break
                                entry_idx, rel16 = struct.unpack_from("<HH", data, idx_base + i * 4)
                                if rel16 == 0xFFFF:
                                    continue
                                e_off = val_base + rel16 * 4
                            elif is_off16:
                                if idx_base + i * 2 + 2 > type_end:
                                    break
                                rel16 = struct.unpack_from("<H", data, idx_base + i * 2)[0]
                                if rel16 == 0xFFFF:
                                    continue
                                e_off = val_base + rel16 * 4
                            else:
                                if idx_base + i * 4 + 4 > type_end:
                                    break
                                rel32 = struct.unpack_from("<I", data, idx_base + i * 4)[0]
                                if rel32 == 0xFFFFFFFF:
                                    continue
                                e_off = val_base + rel32

                            if e_off + 8 > type_end:
                                continue
                            first_u16, e_flags = struct.unpack_from("<HH", data, e_off)
                            if e_flags & 0x0008:
                                key_idx = first_u16
                                v_type = (e_flags >> 8) & 0xFF
                                v_data = struct.unpack_from("<I", data, e_off + 4)[0]
                            else:
                                if e_flags & 0x0001 or e_off + 16 > type_end:
                                    continue
                                key_idx = struct.unpack_from("<I", data, e_off + 4)[0]
                                _, _, v_type, v_data = struct.unpack_from("<HBBI", data, e_off + 8)

                            res_id = (pkg_id << 24) | (type_id << 16) | entry_idx
                            key_name = key_strings[key_idx] if 0 <= key_idx < len(key_strings) else f"res_{entry_idx}"
                            val_str = ""
                            if v_type == 0x03 and 0 <= v_data < len(global_strings):
                                val_str = global_strings[v_data]
                            elif v_type == 0x01:
                                val_str = f"@0x{v_data:08x}"
                            elif v_type in (0x1C, 0x1D, 0x1E, 0x1F):
                                val_str = f"#{v_data:08x}"
                            elif v_type == 0x10:
                                val_str = str(struct.unpack("<i", struct.pack("<I", v_data))[0])
                            elif v_type == 0x12:
                                val_str = "true" if v_data else "false"
                            if val_str and (
                                res_id not in res_map
                                or (type_name in ("mipmap", "drawable") and ("xxxhdpi" in val_str or "xxhdpi" in val_str or "xhdpi" in val_str))
                            ):
                                res_map[res_id] = {"type": type_name, "name": key_name, "value": val_str}
                        except Exception:
                            continue
                sub_off += st_csz
        off += csz
    return res_map


def resolve_res_ref(raw_val: str, arsc_map: dict[int, dict[str, str]]) -> str:
    if not raw_val or not raw_val.startswith("@0x"):
        return raw_val
    cur = raw_val
    for _ in range(3):
        if not cur.startswith("@0x"):
            break
        try:
            rid = int(cur[3:], 16)
        except ValueError:
            break
        hit = arsc_map.get(rid)
        if not hit or not hit.get("value"):
            break
        cur = hit["value"]
    return cur


def _res_name_for_ref(raw_val: str, arsc_map: dict[int, dict[str, str]]) -> str:
    if not raw_val or not raw_val.startswith("@0x"):
        return raw_val
    try:
        rid = int(raw_val[3:], 16)
        hit = arsc_map.get(rid)
        return hit["name"] if hit else raw_val
    except ValueError:
        return raw_val


def parse_axml_layout(data: bytes, arsc_map: dict[int, dict[str, str]]) -> Optional[dict[str, Any]]:
    tree = decode_axml_to_tree(data)
    if not tree:
        return None

    def _conv(n: dict[str, Any]) -> dict[str, Any]:
        raw_attrs = n.get("attrs") or {}
        resolved: dict[str, str] = {}
        for k, v in raw_attrs.items():
            if k == "id" and v.startswith("@0x"):
                resolved[k] = _res_name_for_ref(v, arsc_map)
            else:
                resolved[k] = resolve_res_ref(v, arsc_map)
        tag = n.get("tag", "View")
        short_tag = tag.split(".")[-1]
        return {
            "tag": tag,
            "short_tag": short_tag,
            "attrs": resolved,
            "children": [_conv(c) for c in (n.get("children") or [])[:64]],
        }

    return _conv(tree)


def _read_uleb128(data: bytes, pos: int) -> tuple[int, int]:
    res = 0
    shift = 0
    while pos < len(data):
        b = data[pos]
        pos += 1
        res |= (b & 0x7F) << shift
        if not (b & 0x80):
            break
        shift += 7
    return res, pos


_DALVIK_1_UNIT = (
    {0x00, 0x01, 0x04, 0x07, 0x1D, 0x1E, 0x21, 0x27, 0x28}
    | set(range(0x0A, 0x13))
    | set(range(0x7B, 0x90))
    | set(range(0xB0, 0xD0))
)
_DALVIK_3_UNIT = {
    0x03, 0x06, 0x09, 0x14, 0x17, 0x1B,
    0x24, 0x25, 0x26, 0x2A, 0x2B, 0x2C,
    0x6E, 0x6F, 0x70, 0x71, 0x72,
    0x74, 0x75, 0x76, 0x77, 0x78,
    0xFA, 0xFB, 0xFC, 0xFD, 0xFE, 0xFF,
}


def analyze_dex_blobs(dex_blobs: list[bytes], main_activity: str, arsc_map: dict[int, dict[str, str]]) -> dict[str, Any]:
    total_classes = 0
    total_methods = 0
    app_classes: list[str] = []
    detected_urls: list[str] = []
    native_libs: list[str] = []
    trace_events: list[dict[str, str]] = []
    main_layouts: list[str] = []
    seen_urls: set[str] = set()

    skip_prefixes = (
        "Landroid/", "Landroidx/", "Ljava/", "Ljavax/", "Lkotlin/", "Lkotlinx/",
        "Lcom/google/", "Ldalvik/", "Lsun/", "Lorg/json/", "Lorg/apache/",
    )

    main_desc = ""
    if main_activity:
        main_desc = "L" + main_activity.lstrip(".").replace(".", "/") + ";"

    for blob in dex_blobs[:6]:
        if len(blob) < 112 or blob[:4] != b"dex\n":
            continue
        str_cnt, str_off = struct.unpack_from("<II", blob, 0x38)
        type_cnt, type_off = struct.unpack_from("<II", blob, 0x40)
        meth_cnt, meth_off = struct.unpack_from("<II", blob, 0x58)
        cdef_cnt, cdef_off = struct.unpack_from("<II", blob, 0x60)

        total_classes += cdef_cnt
        total_methods += meth_cnt

        def _get_str(idx: int) -> str:
            if idx < 0 or idx >= str_cnt or str_off + idx * 4 + 4 > len(blob):
                return ""
            doff = struct.unpack_from("<I", blob, str_off + idx * 4)[0]
            if doff >= len(blob):
                return ""
            _, p = _read_uleb128(blob, doff)
            end = blob.find(0, p, min(len(blob), p + 4096))
            if end < 0:
                end = min(len(blob), p + 256)
            return blob[p:end].decode("utf-8", errors="replace")

        def _get_type(tidx: int) -> str:
            if tidx < 0 or tidx >= type_cnt or type_off + tidx * 4 + 4 > len(blob):
                return ""
            sidx = struct.unpack_from("<I", blob, type_off + tidx * 4)[0]
            return _get_str(sidx)

        def _get_method_name(midx: int) -> tuple[str, str]:
            if midx < 0 or midx >= meth_cnt or meth_off + midx * 8 + 8 > len(blob):
                return "", ""
            cidx, _, nidx = struct.unpack_from("<HHI", blob, meth_off + midx * 8)
            return _get_type(cidx), _get_str(nidx)

        for si in range(min(str_cnt, 30000)):
            s = _get_str(si)
            if s.startswith(("http://", "https://", "file:///android_asset/")):
                if not any(ig in s for ig in ("schemas.android.com", "w3.org", "xmlpull.org", "apache.org/licenses")):
                    if s not in seen_urls and len(detected_urls) < 25:
                        seen_urls.add(s)
                        detected_urls.append(s)

        for ci in range(min(cdef_cnt, 8000)):
            co = cdef_off + ci * 32
            if co + 32 > len(blob):
                break
            c_type_idx, _, _, _, _, _, class_data_off, _ = struct.unpack_from("<IIIIIIII", blob, co)
            cname = _get_type(c_type_idx)
            if not cname:
                continue
            if not cname.startswith(skip_prefixes) and len(app_classes) < 160:
                app_classes.append(cname[1:-1].replace("/", ".") if cname.startswith("L") and cname.endswith(";") else cname)

            is_target = bool(main_desc and (cname == main_desc or cname.endswith(main_desc[1:])))
            if is_target and class_data_off and class_data_off < len(blob):
                pos = class_data_off
                sf_sz, pos = _read_uleb128(blob, pos)
                if_sz, pos = _read_uleb128(blob, pos)
                dm_sz, pos = _read_uleb128(blob, pos)
                vm_sz, pos = _read_uleb128(blob, pos)
                for _ in range(sf_sz + if_sz):
                    _, pos = _read_uleb128(blob, pos)
                    _, pos = _read_uleb128(blob, pos)

                for mcnt in (dm_sz, vm_sz):
                    cur_midx = 0
                    for _ in range(mcnt):
                        diff, pos = _read_uleb128(blob, pos)
                        _, pos = _read_uleb128(blob, pos)
                        code_off, pos = _read_uleb128(blob, pos)
                        cur_midx += diff
                        _, mname = _get_method_name(cur_midx)
                        if not code_off or code_off + 16 > len(blob):
                            continue
                        if mname not in ("onCreate", "onStart", "onResume", "<init>"):
                            continue
                        insns_sz = struct.unpack_from("<I", blob, code_off + 12)[0]
                        ins_start = code_off + 16
                        count_u = min(insns_sz, 2048)
                        if ins_start + count_u * 2 > len(blob):
                            continue
                        units = struct.unpack_from(f"<{count_u}H", blob, ins_start)
                        regs: dict[int, Any] = {}
                        pc = 0
                        while pc < len(units):
                            u = units[pc]
                            if u in (0x0100, 0x0200, 0x0300):
                                break
                            op = u & 0xFF
                            if op in (0x01, 0x07):
                                va = (u >> 8) & 0xF
                                vb = (u >> 12) & 0xF
                                regs[va] = regs.get(vb)
                                pc += 1
                            elif op in (0x0A, 0x0B, 0x0C, 0x0D):
                                va = (u >> 8) & 0xF
                                regs.pop(va, None)
                                pc += 1
                            elif op == 0x12:
                                va = (u >> 8) & 0xF
                                lit = (u >> 12) & 0xF
                                if lit >= 8:
                                    lit -= 16
                                regs[va] = lit
                                pc += 1
                            elif op == 0x13 and pc + 1 < len(units):
                                va = (u >> 8) & 0xFF
                                regs[va] = struct.unpack("<h", struct.pack("<H", units[pc + 1]))[0]
                                pc += 2
                            elif op == 0x14 and pc + 2 < len(units):
                                va = (u >> 8) & 0xFF
                                regs[va] = units[pc + 1] | (units[pc + 2] << 16)
                                pc += 3
                            elif op == 0x15 and pc + 1 < len(units):
                                va = (u >> 8) & 0xFF
                                regs[va] = units[pc + 1] << 16
                                pc += 2
                            elif op == 0x1A and pc + 1 < len(units):
                                va = (u >> 8) & 0xFF
                                regs[va] = _get_str(units[pc + 1])
                                pc += 2
                            elif op == 0x1B and pc + 2 < len(units):
                                va = (u >> 8) & 0xFF
                                sidx = units[pc + 1] | (units[pc + 2] << 16)
                                regs[va] = _get_str(sidx)
                                pc += 3
                            elif op in (0x6E, 0x6F, 0x70, 0x71, 0x72, 0x74, 0x75, 0x76, 0x77, 0x78) and pc + 2 < len(units):
                                mid = units[pc + 1]
                                if op >= 0x74:
                                    argc = (u >> 8) & 0xFF
                                    c_reg = units[pc + 2]
                                    arg_regs = [c_reg + k for k in range(min(argc, 8))]
                                else:
                                    argc = (u >> 12) & 0xF
                                    arg_word = units[pc + 2]
                                    arg_regs = [
                                        arg_word & 0xF,
                                        (arg_word >> 4) & 0xF,
                                        (arg_word >> 8) & 0xF,
                                        (arg_word >> 12) & 0xF,
                                        (u >> 8) & 0xF,
                                    ][:argc]
                                arg_vals = [regs.get(r) for r in arg_regs]
                                mcls, mn = _get_method_name(mid)
                                if mn == "setContentView" and len(arg_vals) >= 2 and isinstance(arg_vals[1], int):
                                    rid = arg_vals[1]
                                    hit = arsc_map.get(rid)
                                    val = hit["value"] if hit else f"0x{rid:08x}"
                                    if val not in main_layouts:
                                        main_layouts.append(val)
                                    trace_events.append({"method": mname, "op": "setContentView", "detail": val})
                                elif mn == "loadUrl" and len(arg_vals) >= 2 and isinstance(arg_vals[1], str):
                                    trace_events.append({"method": mname, "op": "WebView.loadUrl", "detail": arg_vals[1]})
                                elif mn == "loadLibrary" and arg_vals and isinstance(arg_vals[0], str):
                                    if arg_vals[0] not in native_libs:
                                        native_libs.append(arg_vals[0])
                                    trace_events.append({"method": mname, "op": "System.loadLibrary", "detail": arg_vals[0]})
                                elif mn in ("makeText", "setText") and any(isinstance(v, str) for v in arg_vals):
                                    txt_v = next(v for v in arg_vals if isinstance(v, str))
                                    trace_events.append({"method": mname, "op": f"{mcls}.{mn}", "detail": txt_v[:120]})
                                elif mcls == "Landroid/util/Log;" and mn in ("d", "i", "w", "e") and len(arg_vals) >= 2:
                                    trace_events.append({"method": mname, "op": f"Log.{mn}", "detail": f"{arg_vals[0]}: {arg_vals[1]}"})
                                pc += 3
                            elif op in _DALVIK_1_UNIT:
                                pc += 1
                            elif op in _DALVIK_3_UNIT:
                                pc += 3
                            elif op == 0x18:
                                pc += 5
                            else:
                                pc += 2

    return {
        "dex_count": len(dex_blobs),
        "class_count": total_classes,
        "method_count": total_methods,
        "app_classes": app_classes,
        "detected_urls": detected_urls,
        "native_libs": native_libs,
        "main_layouts": main_layouts,
        "trace_events": trace_events[:60],
    }


def _find_best_icon_entry(names: list[str], icon_hint: str) -> str:
    if icon_hint and icon_hint in names and icon_hint.lower().endswith((".png", ".webp", ".jpg", ".jpeg")):
        return icon_hint
    img_cands = [
        n for n in names
        if n.lower().endswith((".png", ".webp", ".jpg"))
        and ("ic_launcher" in n.lower() or "app_icon" in n.lower() or "icon" in n.lower())
        and "background" not in n.lower()
    ]

    def _rank(p: str) -> int:
        low = p.lower()
        s = 0
        if "foreground" not in low:
            s += 100
        if "ic_launcher.png" in low or "ic_launcher.webp" in low:
            s += 50
        if "xxxhdpi" in low:
            s += 40
        elif "xxhdpi" in low:
            s += 30
        elif "xhdpi" in low:
            s += 20
        elif "hdpi" in low:
            s += 10
        return s

    img_cands.sort(key=_rank, reverse=True)
    return img_cands[0] if img_cands else ""


def _detect_engine_from_names(names: list[str]) -> str:
    for name in names:
        low = name.lower()
        if "libunity.so" in low or "libil2cpp.so" in low:
            return "Unity (Android)"
        if "libgodot_android.so" in low:
            return "Godot (Android)"
        if "libue4.so" in low or "libunreal.so" in low:
            return "Unreal Engine (Android)"
        if "libflutter.so" in low:
            return "Flutter (Android)"
        if "index.android.bundle" in low:
            return "React Native (Android)"
        if "libgdx.so" in low:
            return "LibGDX (Android)"
        if "libcocos" in low:
            return "Cocos2d-x (Android)"
    return "Native Android (ART / Dalvik)"


def _inspect_single_apk_zip(zf: zipfile.ZipFile) -> dict[str, Any]:
    names = zf.namelist()
    abis: set[str] = set()
    engine = _detect_engine_from_names(names)
    has_dex = False
    dex_blobs: list[bytes] = []
    web_entry_rel = ""
    fallback_web_rel = ""
    love_entry_rel = ""
    swf_entry_rel = ""

    for name in names:
        low = name.lower()
        if low.endswith(".dex") and "/" not in low:
            has_dex = True
            if len(dex_blobs) < 4:
                try:
                    dex_blobs.append(zf.read(name))
                except Exception:
                    pass
        if low.startswith("lib/") and low.count("/") >= 2:
            abis.add(name.split("/")[1])
        if not web_entry_rel and low in ("assets/www/index.html", "assets/public/index.html", "assets/html/index.html", "assets/index.html"):
            web_entry_rel = name
        elif not fallback_web_rel and low.startswith("assets/") and low.endswith("/index.html"):
            fallback_web_rel = name
        if not love_entry_rel and low in ("assets/game.love", "assets/main.lua"):
            love_entry_rel = name
        if not swf_entry_rel and low.endswith(".swf"):
            swf_entry_rel = name

    if not web_entry_rel and fallback_web_rel:
        web_entry_rel = fallback_web_rel

    if web_entry_rel and engine == "Native Android (ART / Dalvik)":
        engine = "WebView / Cordova / HTML5 (Android)"
    elif love_entry_rel and engine == "Native Android (ART / Dalvik)":
        engine = "LÖVE 2D (Android)"
    elif swf_entry_rel and engine == "Native Android (ART / Dalvik)":
        engine = "Adobe Flash / AIR (Android)"

    arsc_map: dict[int, dict[str, str]] = {}
    if "resources.arsc" in names:
        try:
            arsc_bytes = zf.read("resources.arsc")
            if len(arsc_bytes) <= 24 * 1024 * 1024:
                arsc_map = parse_arsc_resources(arsc_bytes)
        except Exception:
            pass

    package_name = ""
    version_name = ""
    version_code = ""
    min_sdk = ""
    target_sdk = ""
    app_label = ""
    icon_hint = ""
    main_activity = ""
    screen_orientation = "unspecified"
    activities: list[str] = []
    permissions: list[str] = []
    manifest_xml = ""

    if "AndroidManifest.xml" in names:
        manifest_bytes = zf.read("AndroidManifest.xml")
        tree = decode_axml_to_tree(manifest_bytes)
        if tree:
            manifest_xml = axml_tree_to_xml(tree)
            ma = tree.get("attrs") or {}
            package_name = ma.get("package", "")
            version_name = ma.get("versionName", "")
            version_code = ma.get("versionCode", "")
            for ch in tree.get("children") or []:
                t = ch.get("tag")
                ca = ch.get("attrs") or {}
                if t == "uses-sdk":
                    min_sdk = ca.get("minSdkVersion", min_sdk)
                    target_sdk = ca.get("targetSdkVersion", target_sdk)
                elif t == "uses-permission":
                    pn = ca.get("name", "")
                    if pn:
                        permissions.append(pn.replace("android.permission.", ""))
                elif t == "application":
                    app_label = resolve_res_ref(ca.get("label", ""), arsc_map)
                    icon_hint = resolve_res_ref(ca.get("icon", ""), arsc_map)
                    for app_ch in ch.get("children") or []:
                        if app_ch.get("tag") in ("activity", "activity-alias"):
                            aa = app_ch.get("attrs") or {}
                            aname = aa.get("name", "") or aa.get("targetActivity", "")
                            if aname:
                                if aname.startswith(".") and package_name:
                                    aname = package_name + aname
                                activities.append(aname)
                            is_launcher = False
                            for inf in app_ch.get("children") or []:
                                if inf.get("tag") == "intent-filter":
                                    has_main = any(
                                        c.get("tag") == "action" and (c.get("attrs") or {}).get("name") == "android.intent.action.MAIN"
                                        for c in (inf.get("children") or [])
                                    )
                                    has_cat = any(
                                        c.get("tag") == "category" and (c.get("attrs") or {}).get("name") == "android.intent.category.LAUNCHER"
                                        for c in (inf.get("children") or [])
                                    )
                                    if has_main and has_cat:
                                        is_launcher = True
                            if is_launcher and not main_activity and aname:
                                main_activity = aname
                                screen_orientation = aa.get("screenOrientation", "unspecified")
        else:
            strs = _parse_axml_strings(manifest_bytes)
            for s in strs:
                if s.startswith("android.permission."):
                    permissions.append(s.replace("android.permission.", ""))
                elif not package_name and re.match(r"^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+){1,6}$", s):
                    if not s.startswith(("android.", "schemas.android", "http")):
                        package_name = s

    dex_info = analyze_dex_blobs(dex_blobs, main_activity, arsc_map) if dex_blobs else {
        "dex_count": 0, "class_count": 0, "method_count": 0, "app_classes": [],
        "detected_urls": [], "native_libs": [], "main_layouts": [], "trace_events": [],
    }

    layouts: dict[str, Any] = {}
    layout_files = [n for n in names if n.startswith("res/layout") and n.endswith(".xml")]
    priority_set = set(dex_info.get("main_layouts") or [])
    layout_files.sort(key=lambda p: (0 if p in priority_set else (1 if "main" in p.lower() else 2), len(p)))
    for lf in layout_files[:20]:
        try:
            lb = zf.read(lf)
            if len(lb) <= 256 * 1024:
                parsed_l = parse_axml_layout(lb, arsc_map)
                if parsed_l:
                    layouts[lf] = parsed_l
        except Exception:
            pass

    icon_entry = _find_best_icon_entry(names, icon_hint)

    return {
        "package_name": package_name or "Bilinmiyor",
        "app_label": app_label if (app_label and not app_label.startswith("@0x")) else "",
        "version_name": version_name,
        "version_code": version_code,
        "min_sdk": min_sdk,
        "target_sdk": target_sdk,
        "main_activity": main_activity or (activities[0] if activities else ""),
        "activities": activities[:40],
        "screen_orientation": screen_orientation,
        "engine": engine,
        "abis": sorted(abis) or ["Java / Dalvik (Bağımsız)"],
        "has_dex": has_dex,
        "permissions": sorted(set(permissions))[:30],
        "manifest_xml": manifest_xml[:32000],
        "layouts": layouts,
        "dex_info": dex_info,
        "web_entry_rel": web_entry_rel,
        "love_entry_rel": love_entry_rel,
        "swf_entry_rel": swf_entry_rel,
        "has_swf": bool(swf_entry_rel),
        "icon_entry": icon_entry,
    }


def _find_xapk_structure(zf: zipfile.ZipFile) -> dict[str, Any]:
    names = zf.namelist()
    manifest: dict[str, Any] = {}
    fmt = "XAPK"
    if "manifest.json" in names:
        try:
            manifest = json.loads(zf.read("manifest.json").decode("utf-8", errors="replace"))
        except Exception:
            pass
    elif "info.json" in names:
        fmt = "APKM"
        try:
            manifest = json.loads(zf.read("info.json").decode("utf-8", errors="replace"))
        except Exception:
            pass
    elif "meta.sai_v2.json" in names or "toc.pb" in names:
        fmt = "APKS"
        if "meta.sai_v2.json" in names:
            try:
                manifest = json.loads(zf.read("meta.sai_v2.json").decode("utf-8", errors="replace"))
            except Exception:
                pass

    apks = [n for n in names if n.lower().endswith(".apk")]
    obbs = [n for n in names if n.lower().endswith(".obb")]

    base_apk = ""
    if manifest.get("split_apks"):
        for sa in manifest["split_apks"]:
            if sa.get("id") == "base" and sa.get("file") in apks:
                base_apk = sa["file"]
                break
    if not base_apk:
        for cand in apks:
            low = Path(cand).name.lower()
            if low in ("base.apk", "base-master.apk") or (
                manifest.get("package_name") and low == f"{manifest['package_name'].lower()}.apk"
            ):
                base_apk = cand
                break
    if not base_apk and apks:
        non_cfg = [a for a in apks if not Path(a).name.lower().startswith(("config.", "split_config."))]
        pool = non_cfg or apks
        base_apk = max(pool, key=lambda n: zf.getinfo(n).file_size)

    return {
        "bundle_format": fmt,
        "manifest": manifest,
        "base_apk": base_apk,
        "split_apks": [a for a in apks if a != base_apk],
        "all_apks": apks,
        "obb_files": obbs,
        "has_outer_icon": "icon.png" in names,
    }


def inspect_apk_metadata(pkg_path: Path) -> dict[str, Any]:
    ext = pkg_path.suffix.lower()
    base_meta: dict[str, Any] = {
        "package_name": "Bilinmiyor",
        "app_label": pkg_path.stem,
        "version_name": "",
        "version_code": "",
        "min_sdk": "",
        "target_sdk": "",
        "main_activity": "",
        "activities": [],
        "screen_orientation": "unspecified",
        "engine": "Native Android (ART / Dalvik)",
        "abis": ["Java / Dalvik (Bağımsız)"],
        "has_dex": False,
        "permissions": [],
        "bundle_format": ext.lstrip(".").upper() or "APK",
        "split_apks": [],
        "obb_files": [],
        "web_entry_rel": "",
        "love_entry_rel": "",
        "swf_entry_rel": "",
        "has_swf": False,
        "dex_info": {},
    }

    try:
        with zipfile.ZipFile(pkg_path, "r") as zf:
            names = zf.namelist()
            is_bundle = (
                ext in (".xapk", ".apkm", ".apks")
                or ("manifest.json" in names and any(n.lower().endswith(".apk") for n in names))
                or ("info.json" in names and any(n.lower().endswith(".apk") for n in names))
                or (any(n.lower().endswith(".apk") for n in names) and "AndroidManifest.xml" not in names)
            )

            if is_bundle:
                st = _find_xapk_structure(zf)
                m = st["manifest"]
                inner_meta: dict[str, Any] = {}
                if st["base_apk"]:
                    with zipfile.ZipFile(io.BytesIO(zf.read(st["base_apk"])), "r") as bzf:
                        inner_meta = _inspect_single_apk_zip(bzf)

                extra_abis: set[str] = set(inner_meta.get("abis") or [])
                if "Java / Dalvik (Bağımsız)" in extra_abis and len(extra_abis) > 1:
                    extra_abis.discard("Java / Dalvik (Bağımsız)")

                split_engine = inner_meta.get("engine") or "Native Android (ART / Dalvik)"
                for sa in st["split_apks"]:
                    low = Path(sa).name.lower()
                    for abi_tok, abi_name in (
                        ("arm64_v8a", "arm64-v8a"), ("arm64-v8a", "arm64-v8a"),
                        ("armeabi_v7a", "armeabi-v7a"), ("armeabi-v7a", "armeabi-v7a"),
                        ("x86_64", "x86_64"), ("armeabi", "armeabi"), ("x86", "x86"),
                    ):
                        if abi_tok in low:
                            extra_abis.add(abi_name)
                            extra_abis.discard("Java / Dalvik (Bağımsız)")
                            break
                    try:
                        with zipfile.ZipFile(io.BytesIO(zf.read(sa)), "r") as szf:
                            snames = szf.namelist()
                            for n in snames:
                                if n.lower().startswith("lib/") and n.count("/") >= 2:
                                    extra_abis.add(n.split("/")[1])
                                    extra_abis.discard("Java / Dalvik (Bağımsız)")
                            if split_engine == "Native Android (ART / Dalvik)":
                                cand_eng = _detect_engine_from_names(snames)
                                if cand_eng != "Native Android (ART / Dalvik)":
                                    split_engine = cand_eng
                    except Exception:
                        pass

                merged = {**base_meta, **inner_meta}
                merged["engine"] = split_engine
                merged["bundle_format"] = st["bundle_format"]
                merged["base_apk"] = st["base_apk"]
                merged["split_apks"] = st["split_apks"]
                merged["obb_files"] = st["obb_files"]
                merged["abis"] = sorted(extra_abis) or merged["abis"]
                merged["package_name"] = m.get("package_name") or m.get("pname") or merged["package_name"]
                merged["app_label"] = m.get("name") or merged.get("app_label") or pkg_path.stem
                merged["version_name"] = str(m.get("version_name") or m.get("release_version") or merged.get("version_name") or "")
                merged["version_code"] = str(m.get("version_code") or m.get("versioncode") or merged.get("version_code") or "")
                merged["min_sdk"] = str(m.get("min_sdk_version") or m.get("min_api") or merged.get("min_sdk") or "")
                merged["target_sdk"] = str(m.get("target_sdk_version") or merged.get("target_sdk") or "")
                if m.get("permissions") and not merged.get("permissions"):
                    merged["permissions"] = [p.replace("android.permission.", "") for p in m["permissions"][:30]]
                return merged

            inner_meta = _inspect_single_apk_zip(zf)
            merged = {**base_meta, **inner_meta}
            if not merged.get("app_label"):
                merged["app_label"] = pkg_path.stem
            return merged
    except Exception:
        return base_meta


def prepare_android_bundle(pkg_path: Path, bundle_dir: Path) -> dict[str, Any]:
    bundle_dir.mkdir(parents=True, exist_ok=True)
    meta_file = bundle_dir / "_bundle_meta.json"
    try:
        st_stat = pkg_path.stat()
        sig = f"{st_stat.st_size}:{int(st_stat.st_mtime)}"
    except OSError:
        sig = ""

    if meta_file.is_file() and sig:
        try:
            old = json.loads(meta_file.read_text(encoding="utf-8"))
            if old.get("_sig") == sig:
                return old
        except Exception:
            pass

    meta = inspect_apk_metadata(pkg_path)
    meta["_sig"] = sig
    meta["has_icon"] = False

    try:
        with zipfile.ZipFile(pkg_path, "r") as outer_zf:
            outer_names = outer_zf.namelist()
            is_bundle = bool(meta.get("base_apk"))

            if "icon.png" in outer_names:
                (bundle_dir / "__app_icon.png").write_bytes(outer_zf.read("icon.png"))
                meta["has_icon"] = True

            if is_bundle:
                splits_dir = bundle_dir / "splits"
                splits_dir.mkdir(parents=True, exist_ok=True)
                for apk_rel in [meta["base_apk"], *(meta.get("split_apks") or [])]:
                    if not apk_rel or apk_rel not in outer_names:
                        continue
                    out_apk = splits_dir / Path(apk_rel).name
                    with outer_zf.open(apk_rel, "r") as src, out_apk.open("wb") as dst:
                        shutil.copyfileobj(src, dst)

                obb_dir = bundle_dir / "obb"
                for obb_rel in meta.get("obb_files") or []:
                    if obb_rel not in outer_names:
                        continue
                    clean_obb = obb_rel.lstrip("/").replace("..", "_")
                    out_obb = obb_dir / clean_obb
                    out_obb.parent.mkdir(parents=True, exist_ok=True)
                    with outer_zf.open(obb_rel, "r") as src, out_obb.open("wb") as dst:
                        shutil.copyfileobj(src, dst)

                base_apk_file = splits_dir / Path(meta["base_apk"]).name
                bzf_cm = zipfile.ZipFile(base_apk_file, "r")
            else:
                bzf_cm = zipfile.ZipFile(pkg_path, "r")

            with bzf_cm as bzf:
                bnames = bzf.namelist()
                if not meta["has_icon"] and meta.get("icon_entry") and meta["icon_entry"] in bnames:
                    (bundle_dir / "__app_icon.png").write_bytes(bzf.read(meta["icon_entry"]))
                    meta["has_icon"] = True

                if meta.get("web_entry_rel"):
                    web_rel = meta["web_entry_rel"]
                    prefix = str(Path(web_rel).parent.as_posix()).rstrip("/") + "/"
                    web_root = bundle_dir / "web"
                    web_root.mkdir(parents=True, exist_ok=True)
                    for n in bnames:
                        if n.startswith(prefix) and not n.endswith("/"):
                            rel_out = n[len(prefix):]
                            dest = (web_root / rel_out).resolve()
                            if web_root.resolve() in dest.parents:
                                dest.parent.mkdir(parents=True, exist_ok=True)
                                with bzf.open(n, "r") as s, dest.open("wb") as d:
                                    shutil.copyfileobj(s, d)
                    meta["web_entry_served"] = Path(web_rel).name

                if meta.get("love_entry_rel"):
                    love_root = bundle_dir / "love"
                    love_root.mkdir(parents=True, exist_ok=True)
                    for n in bnames:
                        if n.startswith("assets/") and not n.endswith("/"):
                            rel_out = n[len("assets/"):]
                            dest = (love_root / rel_out).resolve()
                            if love_root.resolve() in dest.parents:
                                dest.parent.mkdir(parents=True, exist_ok=True)
                                with bzf.open(n, "r") as s, dest.open("wb") as d:
                                    shutil.copyfileobj(s, d)
                    if meta["love_entry_rel"].lower().endswith(".love"):
                        meta["love_entry_served"] = Path(meta["love_entry_rel"]).name
                    else:
                        packed_love = love_root / "game_bundle.love"
                        with zipfile.ZipFile(packed_love, "w", compression=zipfile.ZIP_DEFLATED) as lzf:
                            for lf in love_root.rglob("*"):
                                if lf.is_file() and lf != packed_love:
                                    lzf.write(lf, arcname=lf.relative_to(love_root).as_posix())
                        meta["love_entry_served"] = "game_bundle.love"

                if meta.get("swf_entry_rel") and meta["swf_entry_rel"] in bnames:
                    swf_dir = bundle_dir / "swf"
                    swf_dir.mkdir(parents=True, exist_ok=True)
                    swf_name = Path(meta["swf_entry_rel"]).name
                    (swf_dir / swf_name).write_bytes(bzf.read(meta["swf_entry_rel"]))
                    meta["swf_entry_served"] = swf_name

                img_count = 0
                img_bytes = 0
                for n in bnames:
                    if img_count >= 150 or img_bytes >= 20 * 1024 * 1024:
                        break
                    low = n.lower()
                    if low.startswith(("res/drawable", "res/mipmap")) and low.endswith((".png", ".webp", ".jpg", ".jpeg")):
                        info = bzf.getinfo(n)
                        if info.file_size > 2 * 1024 * 1024:
                            continue
                        dest = (bundle_dir / n).resolve()
                        if bundle_dir.resolve() in dest.parents:
                            dest.parent.mkdir(parents=True, exist_ok=True)
                            data = bzf.read(n)
                            dest.write_bytes(data)
                            img_count += 1
                            img_bytes += len(data)

            if is_bundle and not meta["has_icon"] and (bundle_dir / "splits").is_dir():
                for sp in sorted((bundle_dir / "splits").glob("*.apk")):
                    if "config." not in sp.name.lower() and "dpi" not in sp.name.lower():
                        continue
                    try:
                        with zipfile.ZipFile(sp, "r") as szf:
                            cand_ic = _find_best_icon_entry(szf.namelist(), "")
                            if cand_ic:
                                (bundle_dir / "__app_icon.png").write_bytes(szf.read(cand_ic))
                                meta["has_icon"] = True
                                break
                    except Exception:
                        continue
    except Exception:
        pass

    layouts = meta.pop("layouts", {}) or {}
    manifest_xml = meta.pop("manifest_xml", "") or ""
    meta["layouts_count"] = len(layouts)

    try:
        (bundle_dir / "_layouts.json").write_text(json.dumps(layouts, ensure_ascii=False), encoding="utf-8")
        (bundle_dir / "_manifest.xml").write_text(manifest_xml, encoding="utf-8")
        meta_file.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    except Exception:
        pass

    return meta


def _find_atl_executable() -> Optional[str]:
    for cmd in ("android-translation-layer", "acl"):
        found = shutil.which(cmd)
        if found:
            return found
    if shutil.which("flatpak"):
        try:
            r = subprocess.run(
                ["flatpak", "info", "io.gitlab.android_translation_layer.BaseApp"],
                capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS,
            )
            if r.returncode == 0:
                return "flatpak:io.gitlab.android_translation_layer.BaseApp"
        except Exception:
            pass
    return None


def _scrcpy_supports_start_app(scrcpy_bin: str) -> bool:
    try:
        r = subprocess.run([scrcpy_bin, "--help"], capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS)
        return "--start-app" in ((r.stdout or "") + (r.stderr or ""))
    except Exception:
        return False


def detect_android_tools() -> dict[str, Any]:
    adb = shutil.which("adb") or shutil.which("adb.exe")
    scrcpy = shutil.which("scrcpy") or shutil.which("scrcpy.exe")
    atl = _find_atl_executable()
    dex2jar = shutil.which("d2j-dex2jar") or shutil.which("d2j-dex2jar.bat") or shutil.which("dex2jvm")
    java_bin = shutil.which("javaw") or shutil.which("java")
    wsa_path = ""
    emulators: list[dict[str, str]] = []

    if os.name == "nt":
        adb_cands = [
            Path(os.environ.get("LocalAppData", "")) / "Android/Sdk/platform-tools/adb.exe",
            Path(r"C:\platform-tools\adb.exe"),
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "BlueStacks_nxt/HD-Adb.exe",
            Path(r"C:\LDPlayer\LDPlayer9\adb.exe"),
            Path(r"C:\Program Files\Microvirt\MEmu\adb.exe"),
        ]
        if not adb:
            for c in adb_cands:
                if c.is_file():
                    adb = str(c)
                    break

        if not scrcpy:
            for sc in (
                Path(r"C:\scrcpy\scrcpy.exe"),
                Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "scrcpy/scrcpy.exe",
                Path(os.environ.get("LocalAppData", "")) / "Microsoft/WinGet/Links/scrcpy.exe",
                Path(os.environ.get("USERPROFILE", "")) / "scoop/shims/scrcpy.exe",
            ):
                if sc.is_file():
                    scrcpy = str(sc)
                    break

        wsa = Path(os.environ.get("LocalAppData", "")) / "Microsoft/WindowsApps/WsaClient.exe"
        if wsa.is_file():
            wsa_path = str(wsa)
            emulators.append({"name": "Windows Subsystem for Android (WSA)", "path": wsa_path})
        bs = Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "BlueStacks_nxt/HD-Player.exe"
        if bs.is_file():
            emulators.append({"name": "BlueStacks", "path": str(bs)})
        ld = Path(r"C:\LDPlayer\LDPlayer9\dnplayer.exe")
        if ld.is_file():
            emulators.append({"name": "LDPlayer", "path": str(ld)})
        avd = Path(os.environ.get("LocalAppData", "")) / "Android/Sdk/emulator/emulator.exe"
        if avd.is_file():
            emulators.append({"name": "Android Studio Emulator", "path": str(avd)})

    devices: list[str] = []
    if adb:
        try:
            r = subprocess.run([adb, "devices"], capture_output=True, text=True, timeout=2, creationflags=_WIN_FLAGS)
            for line in r.stdout.splitlines()[1:]:
                if "\tdevice" in line:
                    devices.append(line.split("\t")[0].strip())
        except Exception:
            pass

    return {
        "app_local_sandbox": True,
        "atl": atl or "",
        "wsa": wsa_path,
        "dex2jar": dex2jar or "",
        "has_java": bool(java_bin),
        "adb": adb or "",
        "scrcpy": scrcpy or "",
        "scrcpy_app_mode": bool(scrcpy and _scrcpy_supports_start_app(scrcpy)),
        "emulators": emulators,
        "devices": devices,
    }


def _select_apks_for_device(apk_path: Path, bundle_dir: Optional[Path], adb: Optional[str], device: Optional[str]) -> tuple[list[Path], list[Path]]:
    if bundle_dir and (bundle_dir / "splits").is_dir():
        all_apks = sorted((bundle_dir / "splits").glob("*.apk"))
        obbs = list((bundle_dir / "obb").rglob("*.obb")) if (bundle_dir / "obb").is_dir() else []
        if not all_apks:
            return [apk_path], obbs

        dev_abis: list[str] = []
        if adb and device:
            for prop in ("ro.product.cpu.abilist", "ro.product.cpu.abilist64", "ro.product.cpu.abilist32"):
                try:
                    r = subprocess.run(
                        [adb, "-s", device, "shell", "getprop", prop],
                        capture_output=True, text=True, timeout=10, creationflags=_WIN_FLAGS,
                    )
                    for a in r.stdout.split(","):
                        al = a.strip().lower()
                        if al and al not in dev_abis:
                            dev_abis.append(al)
                except Exception:
                    pass
        if not dev_abis and device and device.startswith("emulator-"):
            dev_abis = ["x86_64", "x86"]

        known_abi_tokens = (
            ("arm64_v8a", "arm64-v8a"),
            ("arm64-v8a", "arm64-v8a"),
            ("armeabi_v7a", "armeabi-v7a"),
            ("armeabi-v7a", "armeabi-v7a"),
            ("x86_64", "x86_64"),
            ("armeabi", "armeabi"),
            ("x86", "x86"),
        )
        base_or_other: list[Path] = []
        abi_splits: list[tuple[list[str], Path]] = []
        for a in all_apks:
            found_abis: list[str] = []
            try:
                with zipfile.ZipFile(a, "r") as zf:
                    for nm in zf.namelist():
                        low_n = nm.lower()
                        if low_n.startswith("lib/") and low_n.count("/") >= 2:
                            abi_dir = low_n.split("/")[1]
                            if abi_dir and abi_dir not in found_abis:
                                found_abis.append(abi_dir)
            except Exception:
                pass
            if not found_abis:
                low = a.name.lower()
                for tok, canon in known_abi_tokens:
                    if tok in low:
                        found_abis.append(canon)
                        break

            is_base = a.name.lower() in ("base.apk", "base-master.apk") or (not a.name.lower().startswith(("config.", "split_config.")))
            if found_abis and not is_base:
                abi_splits.append((found_abis, a))
            else:
                base_or_other.append(a)

        base_or_other.sort(key=lambda p: (0 if not p.name.lower().startswith(("config.", "split_config.")) else 1, p.name.lower()))
        chosen = list(base_or_other)
        if abi_splits:
            picked = None
            for pref in dev_abis:
                for abis_in_apk, ap in abi_splits:
                    if pref in abis_in_apk:
                        picked = ap
                        break
                if picked:
                    break
            chosen.append(picked or abi_splits[0][1])
        return chosen, obbs
    return [apk_path], []



def launch_android_backend(
    apk_path: Path,
    package_name: str = "",
    bundle_dir: Optional[Path] = None,
    backend: str = "auto",
) -> dict[str, Any]:
    tools = detect_android_tools()
    if bundle_dir is None:
        bundle_dir = apk_path.parent / "_android_bundle"
    meta = prepare_android_bundle(apk_path, bundle_dir)
    pkg = package_name if (package_name and package_name != "Bilinmiyor") else meta.get("package_name", "")

    if backend == "auto":
        if tools["atl"]:
            backend = "atl"
        elif tools["wsa"]:
            backend = "wsa"
        else:
            backend = "adb"

    if backend == "atl":
        atl = tools["atl"]
        if not atl:
            raise RuntimeError("Sistemde Android Translation Layer (android-translation-layer / acl) bulunamadı.")
        target_apk = apk_path
        if (bundle_dir / "splits").is_dir() and meta.get("base_apk"):
            cand = bundle_dir / "splits" / Path(meta["base_apk"]).name
            if cand.is_file():
                target_apk = cand
        if atl.startswith("flatpak:"):
            app_id = atl.split(":", 1)[1]
            subprocess.Popen(["flatpak", "run", app_id, str(target_apk.resolve())])
        else:
            subprocess.Popen([atl, str(target_apk.resolve())])
        return {"launched": True, "backend": "atl", "package_name": pkg, "message": "Android Translation Layer ile uygulama penceresi açıldı."}

    if backend == "jvm":
        d2j = tools["dex2jar"]
        if not d2j or not tools["has_java"]:
            raise RuntimeError("Yerel JVM köprüsü için sistemde d2j-dex2jar ve Java (JDK/JRE) bulunmalıdır.")
        target_apk = apk_path
        if (bundle_dir / "splits").is_dir() and meta.get("base_apk"):
            cand = bundle_dir / "splits" / Path(meta["base_apk"]).name
            if cand.is_file():
                target_apk = cand
        out_jar = bundle_dir / "converted_dex.jar"
        subprocess.run([d2j, "-f", "-o", str(out_jar), str(target_apk)], capture_output=True, text=True, timeout=60, creationflags=_WIN_FLAGS)
        if not out_jar.is_file():
            raise RuntimeError("DEX -> JAR dönüşümü başarısız oldu.")
        main_act = meta.get("main_activity", "")
        if not main_act:
            raise RuntimeError("Ana Activity sınıfı bulunamadığı için JVM köprüsü başlatılamadı.")
        java_bin = shutil.which("javaw") or shutil.which("java") or "java"
        proc = subprocess.Popen([java_bin, "-cp", str(out_jar), main_act], stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=_WIN_FLAGS)
        time.sleep(0.45)
        if proc.poll() is not None and proc.returncode != 0:
            err_msg = (proc.stderr.read() if proc.stderr else b"").decode("utf-8", errors="replace").strip()
            raise RuntimeError(f"JVM doğrudan çalıştırma başarısız (Android framework bağımlılığı gerekiyor): {err_msg[:260]}")
        return {"launched": True, "backend": "jvm", "package_name": pkg, "jar_path": str(out_jar)}

    adb = tools["adb"]
    if not adb:
        raise RuntimeError(
            "ADB (Android Debug Bridge) bulunamadı. Yerel uygulama penceresi için Android SDK Platform-Tools (adb), "
            "Windows 11 WSA veya USB Hata Ayıklamalı bir Android cihaz kullanabilirsiniz."
        )

    if backend == "wsa":
        if not tools["wsa"]:
            raise RuntimeError("Windows Subsystem for Android (WsaClient.exe) kurulu değil.")
        if not any("58526" in d for d in tools["devices"]):
            subprocess.run([adb, "connect", "127.0.0.1:58526"], capture_output=True, timeout=2, creationflags=_WIN_FLAGS)
            tools = detect_android_tools()
            if not any("58526" in d for d in tools["devices"]):
                try:
                    subprocess.Popen([tools["wsa"]])
                except Exception:
                    pass
                for _ in range(8):
                    subprocess.run([adb, "connect", "127.0.0.1:58526"], capture_output=True, timeout=2, creationflags=_WIN_FLAGS)
                    tools = detect_android_tools()
                    if any("58526" in d for d in tools["devices"]):
                        break
                    time.sleep(1.0)
        if not any("58526" in d for d in tools["devices"]):
            raise RuntimeError("WSA (127.0.0.1:58526) ADB bağlantısı kurulamadı. WSA Geliştirici Modunu açın.")
        dev = next(d for d in tools["devices"] if "58526" in d)
    else:
        if not tools["devices"]:
            if tools["wsa"]:
                subprocess.run([adb, "connect", "127.0.0.1:58526"], capture_output=True, timeout=2, creationflags=_WIN_FLAGS)
                tools = detect_android_tools()
        if not tools["devices"]:
            raise RuntimeError(
                "Açık Android arka ucu/cihazı bulunamadı. WSA, Android Emulator (AVD) veya USB Hata Ayıklama açık cihaz bağlayıp tekrar deneyin."
            )
        dev = tools["devices"][0]

    install_apks, obb_files = _select_apks_for_device(apk_path, bundle_dir, adb, dev)

    if len(install_apks) > 1:
        cmd = [adb, "-s", dev, "install-multiple", "-r", *(str(p.resolve()) for p in install_apks)]
    else:
        cmd = [adb, "-s", dev, "install", "-r", str(install_apks[0].resolve())]

    ins = subprocess.run(cmd, capture_output=True, text=True, timeout=240, creationflags=_WIN_FLAGS)
    if ins.returncode != 0:
        raise RuntimeError(f"Kurulum başarısız:\n{ins.stdout}\n{ins.stderr}")

    if obb_files and pkg and pkg != "Bilinmiyor":
        remote_obb_dir = f"/sdcard/Android/obb/{pkg}"
        subprocess.run([adb, "-s", dev, "shell", "mkdir", "-p", remote_obb_dir], capture_output=True, timeout=10, creationflags=_WIN_FLAGS)
        for obb in obb_files:
            subprocess.run([adb, "-s", dev, "push", str(obb.resolve()), f"{remote_obb_dir}/{obb.name}"], capture_output=True, timeout=240, creationflags=_WIN_FLAGS)

    if backend == "wsa" and tools["wsa"] and pkg and pkg != "Bilinmiyor":
        subprocess.Popen([tools["wsa"], "/launch", f"wsa://{pkg}"])
        return {"installed": True, "backend": "wsa", "device": dev, "package_name": pkg, "splits": len(install_apks), "obbs": len(obb_files), "scrcpy": False}

    if tools["scrcpy"] and tools["scrcpy_app_mode"] and pkg and pkg != "Bilinmiyor":
        subprocess.Popen([
            tools["scrcpy"], "-s", dev,
            f"--start-app={pkg}",
            "--new-display",
            "--window-title", f"OmniBox Android — {meta.get('app_label') or pkg}",
        ])
    else:
        if pkg and pkg != "Bilinmiyor":
            subprocess.Popen([adb, "-s", dev, "shell", "monkey", "-p", pkg, "-c", "android.intent.category.LAUNCHER", "1"], creationflags=_WIN_FLAGS)
        if tools["scrcpy"]:
            subprocess.Popen([tools["scrcpy"], "-s", dev, "--window-title", f"OmniBox Android — {pkg or apk_path.name}"])

    return {
        "installed": True,
        "backend": "adb",
        "device": dev,
        "package_name": pkg,
        "splits": len(install_apks),
        "obbs": len(obb_files),
        "scrcpy": bool(tools["scrcpy"]),
    }


def install_and_launch_apk(
    apk_path: Path,
    package_name: str = "",
    bundle_dir: Optional[Path] = None,
    backend: str = "auto",
) -> dict[str, Any]:
    return launch_android_backend(apk_path, package_name=package_name, bundle_dir=bundle_dir, backend=backend)
