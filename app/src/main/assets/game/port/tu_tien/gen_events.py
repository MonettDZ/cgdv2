#!/usr/bin/env python3
"""Generate game event/result entries (Vietnamese text) for the cultivation and imperial content.

Inputs : game-design/tu-tien/events.json, game-design/hoang-de/su-kien-hoang-de.md
Output : tools/port/tu_tien/inserts_event.js, inserts_result.js  (JS object members, spliced into
         the eventData / resultData modules by tools/build_game.py)

Game schema (decompiled eventData/resultData):
  event : id, leiXing, biaoTi, neiRong, chuFaTiaoJian, yiCiXingShiJian, xuanXiang_0..3
          option: neiRong, ad, money (cost), resultId ([[id]]), gaiLv, attr, quJianZhi, ...
  result: id, leiXing, biaoTi, neiRong, people_0 {biaoQing, zs, qs, wl, jk, xq, zysld, money,
          lizhi, siwang, jiehun, zjsj}, people_1

Field meanings used here (from the decompiled UI labels): jk = health, xq = mood,
zs = intelligence, qs = social/EQ, wl = martial power, money = family funds.

Gating: chuFaTiaoJian is a non-empty tag ("__tuTien", "__hoangDe"). The game's selector hides
events with id > 1000 and a tag that matches no career, so these events stay hidden until a
cultivation/imperial hook accepts the tag. Nothing here changes existing events.

Effect values are DEFAULTS chosen from Vietnamese keywords. They are placeholders to be balanced in
play-testing, not final design numbers.
"""
import json, re, pathlib, sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
TU_TIEN = ROOT / "game-design" / "tu-tien" / "events.json"
HOANG_DE = ROOT / "game-design" / "hoang-de" / "su-kien-hoang-de.md"

EVENT_BASE, RESULT_BASE = 6000, 9000
STARTER_DOC_ID = 7          # doc event 007 "Linh căn thức tỉnh" starts cultivation
# Realm names, in order. Index 0 is Luyện Khí. Breakthrough events use ids 6301..6315 (index 1..15).
REALM_NAMES = ["Luyện Khí","Trúc Cơ","Kim Đan","Nguyên Anh","Hóa Thần","Luyện Hư","Hợp Thể",
               "Đại Thừa","Độ Kiếp","Chân Tiên","Thiên Tiên","Kim Tiên","Thái Ất Kim Tiên",
               "Đại La Kim Tiên","Tiên Vương","Tiên Đế"]
BREAK_BASE = 6300           # breakthrough event = BREAK_BASE + realm index
LIFESPAN_EVENT = 6399       # "Thọ nguyên cạn": its results carry siwang=1 (game's own death path)
HD_EVENT_BASE = 6200  # imperial events: 6201..6206 (ids are 1-based in the doc)

def js_str(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'

def parse_hoang_de():
    text = HOANG_DE.read_text(encoding="utf-8")
    events = []
    for block in re.split(r'\n(?=### \d{2}\. )', text):
        m = re.match(r'### (\d{2})\. (.+?)(?: \((.+?)\))?\n', block)
        if not m:
            continue
        body = block[m.end():].strip().split('\n')
        desc = body[0].strip()
        options = [re.sub(r'^- [A-D]\.\s*', '', l).strip() for l in body if re.match(r'^- [A-D]\.\s', l)]
        if len(options) != 4:
            sys.exit(f"imperial event {m.group(1)} has {len(options)} options")
        events.append({"id": int(m.group(1)), "title": m.group(2).strip(),
                       "category": (m.group(3) or "Hoàng Đế").strip(),
                       "text": desc, "choices": options})
    if len(events) != 6:
        sys.exit(f"expected 6 imperial events, found {len(events)}")
    return events

def has(text, *words):
    t = text.lower()
    return any(w in t for w in words)

def effects_for(choice):
    """Heuristic default effects for one option. Returns (cost, result_dict, gai_lv)."""
    cost = 0
    if has(choice, "tốn", "toàn bộ tài sản", "mua", "đầu tư", "tiêu hao", "cứu trợ", "dâng", "hối lộ", "hối"):
        cost = 300
    r = {"biaoQing": [], "zs": 0, "qs": 0, "wl": 0, "jk": 0, "xq": 0, "zysld": 0,
         "money": 0, "lizhi": 0, "siwang": 0, "jiehun": 0, "zjsj": 0}
    # family funds
    if has(choice, "nhận", "thu", "bán", "đấu giá", "thưởng", "được") and has(choice, "tài nguyên", "linh thạch", "tiền", "bảo", "kho", "vàng"):
        r["money"] = 200
    if has(choice, "mất", "tổn", "suy yếu", "tiêu tốn", "tốn") and has(choice, "tài sản", "tiền", "kinh tế", "linh thạch"):
        r["money"] = -150
    # health / survival
    if has(choice, "tử vong", "hồn phi", "mất mạng", "chết", "trọng thương", "phản phệ", "tổn thương", "tử chiến", "hy sinh", "diệt"):
        r["jk"] = -20
    if has(choice, "chữa", "hồi phục", "bảo toàn", "giữ được mạng", "giữ mạng", "bảo toàn tính mạng"):
        r["jk"] = 10
    # mood / heart
    if has(choice, "tâm cảnh", "đạo tâm", "tâm trạng", "bất mãn", "tan vỡ", "u uất", "thất vọng"):
        r["xq"] = -10 if has(choice, "giảm", "tan", "bất mãn", "tổn", "phật ý") else 10
    # intelligence / insight
    if has(choice, "lĩnh ngộ", "ngộ", "truyền thừa", "công pháp", "pháp tắc", "bí pháp", "bí mật", "chỉ điểm", "thần thức"):
        r["zs"] = 5
    # social standing
    if has(choice, "danh vọng", "uy tín", "tộc vận", "dân tâm", "ân tình", "liên minh", "liên hệ", "quan hệ", "kết giao", "nhận làm"):
        r["qs"] = 5
    if has(choice, "mất lòng", "gây thù", "thù hận", "phật ý", "truy sát", "kích động"):
        r["qs"] = -5
    # martial / cultivation power
    if has(choice, "tăng tu vi", "đột phá", "tu vi", "cảnh giới", "thần thông", "chiến thắng", "thắng", "đạt được"):
        r["wl"] = 5
    if has(choice, "mất tu vi", "phế", "suy giảm", "tiêu tan"):
        r["wl"] = -10
    # chance text
    if has(choice, "có thể", "có nguy cơ", "có khả năng"):
        gai = 60
    elif has(choice, "có cơ hội", "có tỷ lệ"):
        gai = 70
    else:
        gai = 100
    return cost, r, gai

def result_entry(rid, event_title, category, neinh, eff):
    lines = [f"{rid}: {{", f"id: {rid},", f"leiXing: {js_str(category)},",
             f"biaoTi: {js_str(event_title)},", f"neiRong: {js_str(neinh)},", "people_0: {",
             f"biaoQing: [],"]
    for k in ["zs", "qs", "wl", "jk", "xq", "zysld", "money", "lizhi", "siwang", "jiehun", "zjsj"]:
        lines.append(f"{k}: {eff[k]},")
    lines += ["},", "people_1: void 0", "},"]
    return "\n".join(lines)

def event_entry(eid, title, category, text, tag, choices_meta):
    lines = [f"{eid}: {{", f"id: {eid},", f"leiXing: {js_str(category)},",
             f"biaoTi: {js_str(title)},", f"neiRong: {js_str(text)},",
             f"chuFaTiaoJian: {js_str(tag)},", "yiCiXingShiJian: 0,"]
    for i, (opt_text, cost, rid, gai) in enumerate(choices_meta):
        lines += [f"xuanXiang_{i}: {{", f"neiRong: {js_str(opt_text)},", "ad: 0,",
                  f"money: {cost},", f"resultId: [ [ {rid} ] ],", f"gaiLv: {gai},",
                  "attr: \"\",", "quJianZhi: [],", "quJianGaiLv: [],", "jiChuZhi: 0,",
                  "jiChuGaiLv: 0,", "zengJiaJiShu: 0,", "zengJiaGaiLv: 0,", "showGaiLv: 0,", "},"]
    lines.append("},")
    return "\n".join(lines)

# Lowest major realm (index into MAJORS) that may see an event of each stage. Events of the
# Chân Tiên stage (9) and later are the "tiên giới" events; a cultivator at 9 or above has ascended.
STAGE_MIN_MAJOR = {
    "phàm nhân": 0, "luyện khí": 0, "trúc cơ": 1, "kim đan": 2, "nguyên anh": 3, "hóa thần": 4,
    "luyện hư": 5, "hợp thể": 6, "đại thừa - độ kiếp": 7, "chân tiên - thiên tiên": 9,
    "kim tiên - thái ất kim tiên": 11, "đại la kim tiên - tiên vương": 13, "tiên hoàng - tiên đế": 14,
    "sự kiện đặc biệt": 0, "hủy diệt cấp gia tộc": 0, "cơ duyên cực hiếm": 0,
}

def write_event_major():
    tu = json.loads(TU_TIEN.read_text(encoding="utf-8"))
    pairs = []
    for e in tu:
        pairs.append(f"{e['id'] + EVENT_BASE}: {STAGE_MIN_MAJOR[e['stage']]}")
    out = HERE / "event_major.js"
    out.write_text("window.TuTienEventMajor = {" + ", ".join(pairs) + "};\n", encoding="utf-8")

def main():
    tu = json.loads(TU_TIEN.read_text(encoding="utf-8"))
    hd = parse_hoang_de()
    ev_out, rs_out = [], []
    rid = RESULT_BASE
    for e in tu:
        if e["id"] == 3:   # the beggar: do not reveal the hidden fact in the text
            e["text"] = "Có một ông lão ăn mày trước cửa gia tộc."
        if e["id"] == STARTER_DOC_ID:   # not everyone has a spiritual root, so the text must not promise one
            e["text"] = "Một thành viên trong tộc được đưa đi thử linh căn. Kết quả cho biết thiên phú tu luyện."
    jobs = [(e["id"] + EVENT_BASE, e["title"], e["stage"], e["text"],
             ("" if e["id"] == STARTER_DOC_ID else "__tuTien"), e["choices"]) for e in tu]
    jobs += [(HD_EVENT_BASE + e["id"], e["title"], e["category"], e["text"], "__hoangDe", e["choices"]) for e in hd]
    for idx in range(1, len(REALM_NAMES)):
        name = REALM_NAMES[idx]
        choices = [f"Củng cố căn cơ sau khi đạt {name}: Tăng tâm cảnh.",
                   f"Tìm kiếm đan dược hỗ trợ: Tốn tài sản, tăng cơ hội ổn định.",
                   f"Bế quan tiếp tục: Có thể tiến bộ nhanh hơn.",
                   f"Khám phá cảnh giới {name}: Có thể nhận cơ duyên hoặc gặp nguy hiểm."]
        jobs.append((BREAK_BASE + idx, f"Đột phá: {name}", "tu tiên",
                     f"Tu vi đã đạt tới cảnh giới {name}. Tuổi thọ được kéo dài theo cảnh giới mới.",
                     "__breakthrough", choices))
    jobs.append((LIFESPAN_EVENT, "Thọ nguyên cạn", "tu tiên",
                 "Thọ nguyên đã cạn. Tu sĩ không thể đi tiếp, chỉ còn lại tàn hồn trong cõi tu tiên.",
                 "__lifespan", ["Chấp nhận số mệnh.", "Chấp nhận số mệnh.", "Chấp nhận số mệnh.", "Chấp nhận số mệnh."]))
    for eid, title, category, text, tag, choices in jobs:
        meta = []
        for choice in choices:
            cost, eff, gai = effects_for(choice)
            if tag == "__lifespan":
                eff = dict(eff, siwang=1, jk=-100, money=0, wl=0, zs=0, qs=0, xq=0)
            rs_out.append(result_entry(rid, title, category, choice, eff))
            meta.append((choice, cost, rid, gai))
            rid += 1
        ev_out.append(event_entry(eid, title, category, text, tag, meta))
    # Opportunity question: "cơ duyên được tu tiên". Accept starts cultivation, decline does not.
    OPP_EVENT, OPP_ACCEPT, OPP_DECLINE = 6400, 9600, 9601
    opp_choices = ["Tu tiên, từ bỏ nghề hiện tại.", "Tiếp tục làm nghề."]
    ev_out.append(event_entry(OPP_EVENT, "Cơ duyên được tu tiên", "tu tiên",
                  "Một cơ duyên hiếm hoi mở ra trước mặt gia tộc. Bạn có muốn bước vào con đường tu tiên không?",
                  "__opportunity",
                  [(opp_choices[0], 0, OPP_ACCEPT, 100), (opp_choices[1], 0, OPP_DECLINE, 100)]))
    for rid_fixed, text in ((OPP_ACCEPT, opp_choices[0]), (OPP_DECLINE, opp_choices[1])):
        rs_out.append(result_entry(rid_fixed, "Cơ duyên được tu tiên", "tu tiên", text,
                      {"biaoQing": [], "zs": 0, "qs": 0, "wl": 0, "jk": 0, "xq": 0, "zysld": 0,
                       "money": 0, "lizhi": 0, "siwang": 0, "jiehun": 0, "zjsj": 0}))
    # Heavenly tribulation (thiên kiếp) before a major realm: pass or postpone.
    TRIB_EVENT, TRIB_PASS, TRIB_POSTPONE = 6401, 9610, 9611
    trib_choices = ["Vượt thiên kiếp, đặt cược tất cả.", "Hoãn độ kiếp, tăng thêm thực lực."]
    ev_out.append(event_entry(TRIB_EVENT, "Thiên kiếp giáng xuống", "tu tiên",
                  "Trời đất đổi sắc. Thiên kiếp đến để đưa tu sĩ lên cảnh giới mới. Vượt qua thì tiến lên, thất bại thì tu vi bị phế.",
                  "__tribulation",
                  [(trib_choices[0], 0, TRIB_PASS, 100), (trib_choices[1], 0, TRIB_POSTPONE, 100)]))
    zero = {"biaoQing": [], "zs": 0, "qs": 0, "wl": 0, "jk": 0, "xq": 0, "zysld": 0,
            "money": 0, "lizhi": 0, "siwang": 0, "jiehun": 0, "zjsj": 0}
    for rid_fixed, text in ((TRIB_PASS, trib_choices[0]), (TRIB_POSTPONE, trib_choices[1])):
        rs_out.append(result_entry(rid_fixed, "Thiên kiếp giáng xuống", "tu tiên", text, dict(zero)))
    if rid - 1 >= 9999:
        sys.exit("result id range overflow")
    (HERE / "inserts_event.js").write_text("\n".join(ev_out) + "\n", encoding="utf-8")
    (HERE / "inserts_result.js").write_text("\n".join(rs_out) + "\n", encoding="utf-8")
    write_event_major()
    print(f"events {len(ev_out)} (ids {EVENT_BASE+1}-{EVENT_BASE+len(tu)} and {HD_EVENT_BASE+1}-{HD_EVENT_BASE+len(hd)})")
    print(f"results {len(rs_out)} (ids {RESULT_BASE}-{rid-1})")

if __name__ == "__main__":
    main()
