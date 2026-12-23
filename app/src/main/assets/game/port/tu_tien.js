// Shared number rounding for stat labels: at most two decimals (3.14159 -> 3.14).
window.__r2 = function (v) {
  return (typeof v === "number" && isFinite(v)) ? Math.round(v * 100) / 100 : v;
};
// Cultivation system for the port. Loaded before main.js. The game calls these hooks:
//   TuTien.onResult(person, result)    an event result was applied to a family member
//   TuTien.allowEvent(person, event)   the event selector checks a candidate event
//   TuTien.onYear(people, year, queue) once per game year
// State lives on the family member's record (peopleData.tuTien), so it is saved with the game.
//
// Model (from the owner's notes):
//  - "Cơ duyên được tu tiên" (opportunity): the holder is asked. Accept = Tu tiên (the career is
//    dropped, the person becomes a Tu sĩ). Decline = keep the career.
//  - "Cơ duyên tu tiên" (cultivation events): shown to cultivators only.
//  - Stages: Luyện Khí tầng 1..9, then each major realm has Tiền kì, Trung kì, Hậu kì, Viên mãn.
//  - Leaving Viên mãn for the next major realm needs a heavenly tribulation (thiên kiếp). Pass = advance,
//    fail = crippled (phế, cultivation ends). The cultivator may postpone it to grow stronger.
//  - Stats grow passively at each stage, more for higher realms.
//  - Spiritual root grade sets the speed of progress. No root = body cultivation (Thể tu), slower.
window.TuTien = (function () {
  // ---- Realms ----------------------------------------------------------------------------
  var MAJORS = ["Luyện Khí","Trúc Cơ","Kim Đan","Nguyên Anh","Hóa Thần","Luyện Hư","Hợp Thể",
                "Đại Thừa","Độ Kiếp","Chân Tiên","Thiên Tiên","Kim Tiên","Thái Ất Kim Tiên",
                "Đại La Kim Tiên","Tiên Vương","Tiên Đế"];
  // Lifespan range per major realm, in years (from the design). null = no fixed limit.
  var LIFESPAN = [
    [100,150],[200,300],[500,800],[1000,2000],[3000,5000],[5000,10000],
    [10000,20000],[20000,50000],[50000,100000],[1000000,2000000],
    null,null,null,null,null,null
  ];
  var SUBS = ["Sơ kỳ", "Trung kỳ", "Hậu kỳ", "Đỉnh phong", "Viên mãn"];
  var LUYEN_KHI_LAYERS = 5;

  // Flat list of stages. Stage 0..8 = Luyện Khí tầng 1..9; then 4 sub-stages per major realm.
  var STAGES = [];
  var i, m, k;
  for (i = 0; i < LUYEN_KHI_LAYERS; i++) STAGES.push({ major: 0, sub: i, name: "Luyện Khí tầng " + (i + 1) });
  for (m = 1; m < MAJORS.length; m++)
    for (k = 0; k < SUBS.length; k++)
      STAGES.push({ major: m, sub: k, name: MAJORS[m] + " " + SUBS[k] });

  function stagesIn(major) { return major === 0 ? LUYEN_KHI_LAYERS : SUBS.length; }
  function firstStageOf(major) {
    for (var i2 = 0; i2 < STAGES.length; i2++) if (STAGES[i2].major === major) return i2;
    return 0;
  }

  // Years of progress needed to leave a stage, at speed 1.0.
  function needOf(stage) {
    var st = STAGES[stage];
    var base = LIFESPAN[st.major] ? LIFESPAN[st.major][0] : 100000;
    // Each step needs more linh khí than the one before: a higher sub-stage and a later stage.
    return (base / stagesIn(st.major)) * (1 + 0.2 * st.sub) * (1 + 0.03 * stage);
  }

  // Passive stat gain per stage, by major realm (capped at 100 in applyStats).
  function statGain(major) {
    return { wl: 1 + major * 0.5, zs: 0.5 + major * 0.25, jk: 0.5 + major * 0.2 };
  }

  // ---- Tuning (defaults; tune by play-testing) --------------------------------------------
  var BODY_SPEED = 0.5;                 // body cultivation (no root)
  var YEARLY_FRACTION = 0.25;           // share of the stage gain added each year
  var CULT_EVENT_CHANCE = 0.5;          // chance per year that a cultivator gets a cultivation event
  var TRIBULATION_PASS = 0.65;          // chance to survive a tribulation
  var POSTPONE_YEARS = 2;               // years a tribulation can be postponed
  var NO_ROOT_WEIGHT = 15, VARIANT_WEIGHT = 3;

  // ---- Event and result ids ---------------------------------------------------------------
  var TAG_TU = "__tuTien";
  var STARTER_RESULTS = { 9024: 1, 9025: 1, 9026: 1, 9027: 1 };  // event 007 "Linh căn thức tỉnh"
  var OPP_EVENT = 6400, OPP_TU_TIEN = 9900, OPP_LAM_NGHE = 9901;  // cơ duyên được tu tiên
  var TRIB_EVENT = 6401, TRIB_POSTPONE = 9911;  // thiên kiếp (6401 is the older single-event version)
  var TRIB_VARIANT = { normal: 6410, phi: 6411, fail: 6412 };    // event decided when the tribulation is raised
  var TRIB_RESULT = { pass: 9950, phi: 9951, fail: 9952 };      // what the chosen option shows
  var TRIB_FAIL_SHORT = 0.9;   // fail chance for the slowest root (Phàm) when the linh khí is short
  var TRIB_ROOT_EXP = 0.7;     // how fast the fail chance falls as root speed rises: fail = SHORT * (0.4 / speed)^EXP
  // Linh căn phế phẩm (root grade 1): intro event, then its four choices
  var TWIN_RESULT = 9632;                       // event 137: twins with talent are born
  var EXPEL_RESULTS = { 9346: true, 9395: true }; // base-game results that expel the target member
  var PHE_GRADE = 1, PHE_INTRO = 6133, PHE_BODY = 9616, PHE_WANDER = 9617, PHE_REVOLT = 9619;
  var LIFESPAN_EVENT = 6399;

  // ---- Roots (kind, grade 1..11, speed) ---------------------------------------------------
  var GRADES = [
    null,
    { name: "Phàm phẩm",  speed: 0.4, weight: 31 },
    { name: "Hạ phẩm",    speed: 0.6, weight: 20 },
    { name: "Trung phẩm", speed: 0.8, weight: 14 },
    { name: "Thượng phẩm", speed: 1.0, weight: 12 },
    { name: "Cực phẩm",   speed: 1.3, weight: 9 },
    { name: "Địa phẩm",   speed: 1.6, weight: 6 },
    { name: "Thiên phẩm", speed: 2.0, weight: 4.5 },
    { name: "Thánh phẩm", speed: 2.5, weight: 2 },
    { name: "Tiên phẩm",  speed: 3.0, weight: 1 },
    { name: "Thần phẩm",  speed: 4.0, weight: 0.3 },
    { name: "Hỗn Độn phẩm", speed: 5.0, weight: 0.2 }
  ];
  var ELEMENTS = ["Hỏa","Thủy","Mộc","Kim","Thổ"];
  var SPECIAL = ["Phong","Lôi","Băng","Quang","Ám","Độc","Huyết","Âm","Dương","Không gian","Thời gian"];
  var HIGH = [
    { name: "Bản Nguyên Linh Căn", grade: 6 }, { name: "Chân Long Linh Căn", grade: 10 },
    { name: "Phượng Hoàng Linh Căn", grade: 10 }, { name: "Tinh Thần Linh Căn", grade: 10 },
    { name: "Thiên Đạo Linh Căn", grade: 11 }, { name: "Hỗn Độn Linh Căn", grade: 11 }
  ];
  var VARIANTS = ["Phệ Linh Căn","Nghịch Linh Căn","Song Sinh Linh Căn","Tam Sinh Linh Căn","Cấm Kỵ Linh Căn"];

  // ---- Realm gating for cultivation events -------------------------------------------------
  // Gating per event (window.TuTienEventCond, generated from game-design/tu-tien/events.json):
  //   min           lowest realm index that may see it
  //   minMembers    living family members needed (choices that name others need this)
  //   maxMembers    most living members allowed (e.g. "người cuối cùng của gia tộc")
  //   exclude       never picked as a cultivation event (mortal-life and duplicate events)
  //   noTribPending not while a tribulation is pending
  // Ascension: from Chân Tiên (major 9) on, only tiên giới events (min >= 9) at or below own realm.
  // Below that, events of the cultivator's own realm and below, never tiên giới events.
  var ASCEND_MAJOR = 9;
  function majorOf(t) { return STAGES[t.stage].major; }
  function isPhe(t) { return !!t && t.active && t.path === "linh_can" && !!t.root && t.root.grade === PHE_GRADE; }
  function livingCount() { return lastLiving; }
  var lastLiving = 0, lastCult = 0;
  function eventAllowed(id, t, living) {
    var c = (window.TuTienEventCond || {})[id];
    if (!c || c.exclude) return false;
    var major = majorOf(t);
    if (major >= ASCEND_MAJOR) { if (c.min < ASCEND_MAJOR || c.min > major) return false; }
    else if (c.min > major || c.min >= ASCEND_MAJOR) return false;
    if (c.minMembers !== undefined && living < c.minMembers) return false;
    if (c.maxMembers !== undefined && living > c.maxMembers) return false;
    if (c.noTribPending && t.tribPending) return false;
    if (c.needCult && lastCult < 1) return false;
    if (c.needTwins && !flags().twins) return false;
    if (c.needGenius && !flags().genius) return false;
    if (!!c.phe !== isPhe(t)) return false;
    return true;
  }
  // A random cultivation event (6001..6112) that suits this cultivator, or null.
  function pickEvent(t, living) {
    var ids = [];
    for (var key in (window.TuTienEventCond || {})) {
      var id = +key;
      if (id >= 6001 && id <= 6999 && eventAllowed(id, t, living)) ids.push(id);
    }
    return ids.length ? ids[Math.floor(Math.random() * ids.length)] : null;
  }

  // ---- Helpers ----------------------------------------------------------------------------
  function rng(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function lifeFor(major) { var r = LIFESPAN[major]; return r ? rng(r[0], r[1]) : -1; }   // -1 = no limit
  function alive(p) { return !!p && p.zt !== "死亡"; }
  function birthKey(p) { return (p.sry || 0) * 10000 + (p.srm || 0) * 100 + (p.srd || 0); }

  function rollGrade() {
    var total = 0, i2, x;
    for (i2 = 1; i2 < GRADES.length; i2++) total += GRADES[i2].weight;
    x = Math.random() * total;
    for (i2 = 1; i2 < GRADES.length; i2++) { x -= GRADES[i2].weight; if (x < 0) return i2; }
    return 1;
  }
  function rollRoot() {
    if (Math.random() * 100 < NO_ROOT_WEIGHT) return null;
    if (Math.random() * 100 < VARIANT_WEIGHT) return { kind: "dị biến", name: pick(VARIANTS), grade: rollGrade() };
    var grade = rollGrade();
    if (grade >= 10 && Math.random() < 0.5) {
      var h = pick(HIGH.filter(function (x) { return x.grade <= grade; }));
      return { kind: "cao cấp", name: h ? h.name : "Hỗn Độn Linh Căn", grade: h ? h.grade : grade };
    }
    if (Math.random() < 0.5) return { kind: "ngũ hành", name: pick(ELEMENTS) + " linh căn", grade: grade };
    return { kind: "đặc biệt", name: pick(SPECIAL) + " linh căn", grade: grade };
  }
  function rootText(root) {
    if (!root) return "";
    var g = GRADES[root.grade];
    return root.name + ", " + g.name + " (tốc độ x" + g.speed + ")";
  }
  // Years needed to clear one stage, by root grade (Phàm .. Hỗn Độn). Thượng phẩm ~1-2 years,
  // Trung phẩm several years, Thánh phẩm 2-3 months, Thần phẩm half a year to a year.
  var GRADE_YEARS = [0, 6, 5, 4, 1.5, 1.2, 1, 0.7, 0.25, 0.4, 0.75, 0.5];
  // The root sets the starting speed (GRADE_YEARS = years per stage at the start). Each tiểu cảnh (stage) takes
  // longer than the one before (SUB_DECAY per stage, counted over the whole ladder), and each đại cảnh (major realm)
  // adds a further slowdown (REALM_DECAY). Years per stage = base / (SUB_DECAY^stage * REALM_DECAY^major).
  var SUB_DECAY = 0.97;     // each tiểu cảnh is 3% slower than the one before
  var REALM_DECAY = 0.75;   // each đại cảnh is 25% slower than the one before
  var BODY_YEARS = 12;      // thể tu (no root): years per stage at the start, before the decay
  function yearsPerStage(t) {
    var st = STAGES[t.stage];
    var base = t.path === "luyen_the" ? BODY_YEARS : (t.root && GRADE_YEARS[t.root.grade]) || 0;
    if (!base) return 0;
    return base / (Math.pow(SUB_DECAY, t.stage) * Math.pow(REALM_DECAY, st.major));
  }
  function speedOf(t) {
    var years = yearsPerStage(t);
    return years ? needOf(t.stage) / years : 0;   // progress per year
  }
  function label(t) {
    var s = STAGES[t.stage].name;
    return t.path === "luyen_the" ? "Thể tu " + s : "Tu sĩ " + s;
  }

  // Adds a line to the family member's lý lịch (peopleData.xl), in the game's own format.
  function logLi(p, text) {
    var d = window.__playerData && window.__playerData._data;
    if (!p || !d) return;
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    if (!p.xl) p.xl = [];
    p.xl.push(d.year + "." + pad(d.month) + "." + pad(d.day) + "\n" + text);
  }
  function enqueue(queue, comp, eventId) {
    queue.push({ peopleCon: comp, treeNodeData: comp._treeNodeData, event_id: eventId,
                 spouseData: void 0, childData: void 0 });
  }
  // No caps: a stat only grows (a value above 100 from treasures stays as it is).
  function applyStats(p, major) {
    var g = statGain(major);
    ["wl", "zs", "jk"].forEach(function (key) { p[key] = (p[key] || 0) + g[key]; });
  }

  // ---- Cultivation state ------------------------------------------------------------------
  function newState(path, root) {
    return { path: path, active: true, root: root, stage: 0, progress: 0, cult: 0,
             life: lifeFor(0), tribPending: false, postponeUntil: 0 };
  }
  // Announcement after choosing cultivation: the root and its grade, in the author's wording.
  function rootAnnounce(root) {
    if (!root) return ["Không có linh căn", "Thiên địa vô duyên, linh căn chưa hiện. Có lẽ tiên đạo không phải con đường dành cho đạo hữu. Thế gian rộng lớn, hà tất chỉ cầu trường sinh? Một đời tự tại, cũng là một kiếp nhân sinh."];
    var g = GRADES[root.grade] && GRADES[root.grade].name;
    var nm = root.name;
    var table = {
      "Tiên phẩm": ["Tiên phẩm linh căn", "Thiên địa chấn động, tiên quang giáng thế! Chúc mừng đạo hữu sở hữu Tiên Phẩm Linh Căn, thiên tư tuyệt thế, ngày sau ắt thành đại đạo!"],
      "Thiên phẩm": ["Thiên phẩm linh căn", "Linh quang rực rỡ, thiên tư xuất chúng! Chúc mừng đạo hữu sở hữu Thiên Phẩm Linh Căn, tiền đồ vô lượng, tương lai ắt thành đại khí!"],
      "Cực phẩm": ["Cực phẩm linh căn", "Linh khí hội tụ, tiên duyên sâu dày! Đạo hữu sở hữu Cực Phẩm Linh Căn, nếu chuyên tâm tu luyện, ắt có ngày danh chấn tiên giới!"],
      "Thượng phẩm": ["Thượng phẩm linh căn: " + nm, "Thiên địa chứng giám, tiên duyên đã định. Người mang Thượng Phẩm " + nm + ", tư chất hơn người, tiên đồ rộng mở!"],
      "Trung phẩm": ["Trung phẩm linh căn: " + nm, "Linh căn đã hiện, tiên duyên đã thành. Người mang Trung Phẩm " + nm + ", chỉ cần bền chí tu hành, ngày sau ắt có thành tựu!"],
      "Hạ phẩm": ["Hạ phẩm linh căn: " + nm, "Tư chất tuy không quá xuất chúng, nhưng tiên đạo vốn chẳng chỉ luận thiên phú. Mong đạo hữu giữ vững đạo tâm, cần cù tu luyện, tự tìm cơ duyên của mình."],
      "Địa phẩm": ["Địa phẩm linh căn: " + nm, "Địa linh hội tụ, căn cốt bất phàm. Kẻ mang linh căn này, tiền đồ rộng mở."],
      "Thánh phẩm": ["Thánh phẩm linh căn: " + nm, "Thánh quang giáng thế, vạn linh cúi mình. Tư chất này, ngàn năm khó gặp."],
      "Thần phẩm": ["Thần phẩm linh căn: " + nm, "Thần vận giáng lâm, thiên địa biến sắc. Kẻ sở hữu thần căn, ắt đứng trên vạn người."],
      "Hỗn Độn phẩm": ["Hỗn Độn linh căn: " + nm, "Hỗn Độn khai thiên, vạn đạo quy nhất. Linh căn vượt ngoài thiên mệnh, chẳng thuộc lục giới luân hồi."],
      "Phàm phẩm": ["Phàm phẩm linh căn: " + nm, "Thiên tư bình dị, tiên duyên mong manh. Song đại đạo muôn đường, người có chí ắt tìm được lối đi riêng. Chớ vì khởi điểm mà tự giới hạn tiền đồ."]
    };
    return table[g] || [g + " linh căn: " + nm, "Đạo hữu sở hữu " + g + " " + nm + "."];
  }

  // Sacred-land lump sums (lượng), by root grade: [min, max]. Values are tunable.
  var SECT_GAIN = {
    5: [20000, 60000], 6: [100000, 300000], 7: [500000, 1500000], 8: [2000000, 5000000],
    9: [10000000, 30000000], 10: [100000000, 300000000], 11: [1000000000, 3000000000]
  };

  // Chance of entering a sacred land right after the root is revealed (from Cực phẩm up).
  var SECT_CHANCE = { 5: 0.8, 6: 1, 7: 0.9, 8: 1, 9: 1, 10: 1, 11: 1 };   // Thiên 0.9 is an interpolation

  // A child's root comes from the parents (rules from the design):
  // - a parent with a top root (grade >= TOP_ROOT_GRADE): 20% the exact root of that parent; 5% a phế root
  //   (lowest grade, even with top-root parents); 30% a root higher than the stronger parent (+1 or +2 grades);
  //   otherwise the average of the parents' grades, rounded.
  // - ordinary parents: 5% a top root (grade TOP_ROOT_GRADE and up, from the HIGH table); otherwise the average.
  // Without any parent root, the normal roll is used.
  function clampGrade(g) { return Math.max(1, Math.min(GRADES.length - 1, g)); }
  function averageRoot(roots) {
    var base = pick(roots);
    var sum = 0;
    roots.forEach(function (r) { sum += r.grade; });
    return { kind: base.kind, name: base.name, grade: clampGrade(Math.round(sum / roots.length)) };
  }
  function inheritRoot(parentRoots) {
    var roots = parentRoots.filter(function (r) { return !!r; });
    if (!roots.length) return rollRoot();
    var tops = roots.filter(function (r) { return r.grade >= TOP_ROOT_GRADE; });
    if (tops.length) {
      var u = Math.random();
      if (u < 0.20) { var same = pick(tops); return { kind: same.kind, name: same.name, grade: same.grade }; }
      if (u < 0.25) return { kind: "ngũ hành", name: pick(ELEMENTS) + " linh căn", grade: 1 };
      if (u < 0.55) {
        var strong = roots.reduce(function (a, b) { return b.grade > a.grade ? b : a; });
        return { kind: strong.kind, name: strong.name, grade: clampGrade(strong.grade + 1 + Math.floor(Math.random() * 2)) };
      }
      return averageRoot(roots);
    }
    if (Math.random() < 0.05) {
      var h = pick(HIGH);
      return { kind: "cao cấp", name: h.name, grade: h.grade };
    }
    return averageRoot(roots);
  }
  function parentRootsOf(p) {
    var fam = getFam();
    var n = fam ? parentNodeOf(fam, p) : null;
    if (!n) return [];
    return [n.p, n.s].filter(function (x) { return !!x; }).map(function (x) { return x.spiritRoot || null; });
  }
  var TOP_ROOT_GRADE = 6;    // above Cực phẩm (5): Địa phẩm (6) up to Hỗn Độn phẩm (11)
  // Children only get their root here (inherited from the parents). Starting cultivation is done by an event:
  // top roots awaken on their own (checkRootAwaken), other roots are tested at 15 (checkSectTest).
  function autoStartChildren(people) {
    (people || []).forEach(function (c) {
      var p = c && c.peopleData;
      if (!p || !alive(p) || p.tuTien || (p.nl || 0) >= 10) return;
      if (p.spiritRoot === undefined) p.spiritRoot = inheritRoot(parentRootsOf(p));
    });
  }
  // A small yearly chance that an adult who has not started cultivating gets the opening offer, so it is not
  // only handed out through Ngọc Hòa Điền.
  var EXTRA_OFFER_CHANCE = 0.02;
  function extraCultivationOffers(people, queue) {
    if (!queue || Math.random() >= EXTRA_OFFER_CHANCE) return;
    var cands = (people || []).filter(function (c) {
      var p = c && c.peopleData;
      return !!p && alive(p) && !p.tuTien && !p.cyHolder && !p.tuOfferDone && (p.nl || 0) >= 14;
    });
    if (!cands.length) return;
    var pickC = cands[Math.floor(Math.random() * cands.length)];
    pickC.peopleData.tuOffer = true;
    pickC.peopleData.tuOfferDone = true;
    enqueue(queue, pickC, OPP_EVENT);
  }
  function grantCultivation(p) {
    if (p.tuTien) return;
    var root = p.spiritRoot !== undefined ? p.spiritRoot : inheritRoot(parentRootsOf(p));
    p.spiritRoot = root;                 // kept on the person, so their children can inherit it
    p.tuOffer = false;
    p.tuTien = newState(root ? "linh_can" : "luyen_the", root);
    var ann = rootAnnounce(root);
    var sect = !!root && root.grade >= 5 && Math.random() < (SECT_CHANCE[root.grade] || 0);
    if (sect) joinSect(p);
    var text = ann[1];
    if (sect) text += "\n\nĐạo hữu được thánh địa thu nhận. Từ nay không còn nghề nghiệp, thu nhập bằng 0, nhưng gia tộc sẽ nhận được ngân lượng từ thánh địa.";
    if (!root) text += "\nChuyển sang thể tu.";
    logLi(p, root ? "Linh căn: " + rootText(root) + "." : "Không có linh căn, luyện thể.");
    logLi(p, "Bắt đầu: " + label(p.tuTien) + ".");
    return { title: ann[0], text: text };      // shown as the cultivation result (onResult sets it on the result)
  }

  // Advance one stage. Crossing into a new major realm updates the lifespan and gives stat gains.
  function advance(t, p) {
    t.stage += 1;
    t.tribPending = false;
    var st = STAGES[t.stage];
    if (st.sub === 0 && st.major > 0) {
      var nl = lifeFor(st.major);
      t.life = nl < 0 ? -1 : Math.max(nl, t.cult + 1);
    }
    applyStats(p, st.major);
    if (st.major === ASCEND_MAJOR && st.sub === 0) logLi(p, "Phi thăng lên tiên giới.");
    logLi(p, "Đạt " + label(t) + ".");
  }

  // Decided when a tribulation is raised. Enough linh khí (the surplus covers the requirement) = passes
  // on its own. Short = a high chance to fail. Passing into Chân Tiên is "phi thăng" (ascension).
  function tribulationEvent(t) {
    var need = needOf(t.stage);
    var surplus = t.progress - need;
    // Root speed decides how likely the tribulation is to fail: Phàm about 90%, Thượng about 44%, Hỗn Độn about 15%.
    var rootGrade = t.root && GRADES[t.root.grade];
    var speed = rootGrade ? rootGrade.speed : 0.4;   // the root's own speed (GRADES), not progress per year
    var base = TRIB_FAIL_SHORT * Math.pow(0.4 / speed, TRIB_ROOT_EXP);
    var chance = Math.min(0.95, Math.max(0.05, base - 0.1 * Math.max(0, surplus) / need));
    var fail = surplus < need && Math.random() < chance;
    if (fail) return TRIB_VARIANT.fail;
    return majorOf(t) + 1 === ASCEND_MAJOR ? TRIB_VARIANT.phi : TRIB_VARIANT.normal;
  }
  // Saves from the 9-layer / 4-substage model are mapped to the 5-layer / 5-substage model.
  function migrate(t) {
    if (t.v === 2) return;
    var s2 = t.stage;
    if (s2 < 9) s2 = Math.min(s2, LUYEN_KHI_LAYERS - 1);
    else {
      var rel = s2 - 9, m = 1 + Math.floor(rel / 4), k = rel % 4;
      s2 = firstStageOf(m) + (k === 3 ? 4 : k);
    }
    t.stage = Math.min(s2, STAGES.length - 1);
    t.v = 2;
  }

  // ---- Cơ duyên được tu tiên (holder) -------------------------------------------------------
  // Held by one living family member (p.cyHolder). Starts with the eldest; on each death it passes
  // to the youngest living member. The new holder is asked once (event 6400).
  // The holder declined or gave up cultivation: the Ngọc Hòa Điền moves on to another member.
  function passHoaDien(p) {
    if (!p) return;
    p.cyHolder = false;
    p.cyPassed = true;
  }

  function updateHolder(people, queue) {
    var living = [], holder = null, hadHolder = false;
    for (var i2 = 0; i2 < people.length; i2++) {
      var p = people[i2] && people[i2].peopleData;
      if (!p) continue;
      if (p.cyHolder) hadHolder = true;
      if (p.cyHolder && alive(p)) holder = people[i2];
      if (alive(p)) living.push(people[i2]);
    }
    if (!living.length || holder) return holder;
    // Ngọc Hòa Điền: the youngest living member who is over 6 years old (the eldest at the start).
    var yearNow = (window.__playerData && window.__playerData._data && window.__playerData._data.year) || 0;
    var candidates = living.filter(function (c) {
      return !hadHolder || yearNow - (c.peopleData.sry || 0) > 6;
    });
    var fresh = candidates.filter(function (c) { return !c.peopleData.cyPassed; });
    if (fresh.length) candidates = fresh;              // prefer someone else than the one who passed it on
    if (!candidates.length) {
      for (var k3 = 0; k3 < people.length; k3++) if (people[k3] && people[k3].peopleData) people[k3].peopleData.cyHolder = false;
      return null;
    }
    var pickComp = null;
    for (var j = 0; j < candidates.length; j++) {
      var c = candidates[j];
      if (!pickComp) { pickComp = c; continue; }
      var a = birthKey(c.peopleData), b = birthKey(pickComp.peopleData);
      if (hadHolder ? a > b : a < b) pickComp = c;   // youngest after a death, eldest at the start
    }
    for (var k2 = 0; k2 < people.length; k2++) if (people[k2] && people[k2].peopleData) people[k2].peopleData.cyHolder = false;
    pickComp.peopleData.cyHolder = true;
    pickComp.peopleData.cyPassed = false;
    if (!pickComp.peopleData.tuTien && queue) enqueue(queue, pickComp, OPP_EVENT);
    return pickComp;
  }

  // ---- Lật đổ Hoàng quyền ------------------------------------------------------------------
  // Three conditions, each checked once per family (flags kept on each living member's record):
  //   vu_luc   : total martial power (wl) of living members >= 50000
  //   am_muu   : living members who hold the top official rank (career 0, Thái phó = nhất phẩm) >= 20
  //   tien_gia : living members at Trúc Cơ or above (not crippled) >= 5
  // Event ids 6501..6503 (see tools/port/tu_tien/gen_events.py); results 9700/9704/9708 = lật đổ.
  var REVOLT = {
    vu_luc:   { event: 6501, need: 50000 },
    am_muu:   { event: 6502, need: 20 },
    tien_gia: { event: 6503, need: 5 }
  };
  var REVOLT_ACCEPT = { 9700: "vu_luc", 9704: "am_muu", 9708: "tien_gia" };
  var TOP_OFFICIAL_CAREER = 0, TOP_OFFICIAL_RANK = 6;

  function revoltCounts(people) {
    var wl = 0, top = 0, truc = 0;
    for (var i2 = 0; i2 < people.length; i2++) {
      var p = people[i2] && people[i2].peopleData;
      if (!alive(p)) continue;
      wl += p.wl || 0;
      if (p.zyid === TOP_OFFICIAL_CAREER && p.zydj >= TOP_OFFICIAL_RANK) top++;
      if (p.tuTien && p.tuTien.active && STAGES[p.tuTien.stage].major >= 1) truc++;
    }
    return { vu_luc: wl, am_muu: top, tien_gia: truc };
  }

  // Queues a revolt event the first time its condition is met in this family.
  function checkRevolt(people, queue, holderComp) {
    if (!people || !queue) return;
    var seen = {}, living = [];
    for (var i2 = 0; i2 < people.length; i2++) {
      var p = people[i2] && people[i2].peopleData;
      if (!alive(p)) continue;
      living.push(people[i2]);
      if (p.revoltSeen) for (var k in p.revoltSeen) seen[k] = true;
    }
    if (!living.length) return;
    var counts = revoltCounts(people), comp = holderComp || living[0];
    for (var key in REVOLT) {
      if (seen[key] || counts[key] < REVOLT[key].need) continue;
      enqueue(queue, comp, REVOLT[key].event);
      for (var j = 0; j < living.length; j++) {
        var lp = living[j].peopleData;
        if (!lp.revoltSeen) lp.revoltSeen = {};
        lp.revoltSeen[key] = true;
      }
      seen[key] = true;
    }
  }

  // ---- Ngọc bội Hòa Điền (id 100) ---------------------------------------------------------
  // Spending -1 lượng a month: the game's own monthly check reads cjbIds, so the port makes it read
  // hasHoaDien() instead (the item is granted into cpIds, which that check never looked at).
  // On purchase, the youngest living member is the cơ duyên holder and is asked once to cultivate.
  // Later, when the holder dies, the youngest living member takes over (updateHolder).
  var HOA_DIEN = 100, PHONG_BOI_SHOP = 107, KILL_COST = 1;
  function hasHoaDien(d) {
    return !!d && ((d.cpIds || []).indexOf(HOA_DIEN) >= 0 || (d.cjbIds || []).indexOf(HOA_DIEN) >= 0);
  }
  function ownsHoaDien() {
    return window.__playerData ? hasHoaDien(window.__playerData._data) : false;
  }
  // Called when a treasure is granted. Returns true when the normal stat grant must be skipped.
  function skipAttr(id, gameScene) {
    if (id !== HOA_DIEN) return false;
    if (gameScene && gameScene.allPeopleData) {
      for (var i2 = 0; i2 < gameScene.allPeopleData.length; i2++) {
        var c = gameScene.allPeopleData[i2];
        if (c && c.peopleData) c.peopleData.cyHolder = false;
      }
      updateHolder(gameScene.allPeopleData, gameScene.eventDataQueue);
    }
    return true;
  }
  // Phong Bồi (shop): two random living members are marked toward a throne: Hoàng Đế or Tiên Đế.
  // The treasure itself is recorded as owned (cjbIds 107) by the game, so it shows in Gia bảo.
  function onPhongBoi(people) {
    var living = [];
    for (var i2 = 0; i2 < people.length; i2++) if (people[i2] && alive(people[i2].peopleData)) living.push(people[i2]);
    for (var k = 0; k < 2 && living.length; k++) {
      var j = Math.floor(Math.random() * living.length);
      var comp = living.splice(j, 1)[0];
      var title = pick(["Hoàng Đế", "Tiên Đế"]);
      comp.peopleData.phongBoi = title;
      logLi(comp.peopleData, "Được Phong Bồi chọn: hướng tới " + title + ".");
    }
  }

  // ---- Profile popup: "Tiêu diệt" button next to "Thăng cấp nghề nghiệp" -----------------
  // Cost: 1 lượng bạc. The member dies at once (same fields the game's own death path sets).
  function killFromProfile(view) {
    var pd = view.peopleData, pdata = window.__playerData;
    if (!pd || !pdata || pd.zt === "死亡") return;
    if (pdata._data.money < KILL_COST) return;               // not enough silver
    pdata.updateMoney(-KILL_COST, true);
    pd.zt = "死亡"; pd.sr = 0; pd.zyid = -1; pd.zzid = -1; pd.zysy = 0; pd.dy = pdata._data.year;
    pd.cyHolder = false;
    try { redrawFamilyTree(); } catch (eK) {}
    logLi(pd, "Bị tiêu diệt, năm " + pdata._data.year + ".");
    pdata.saveData();
    if (view._tieuDietNode) view._tieuDietNode.active = false;
  }
  // The silver lượng icon: the money sprite of the top bar (the component that owns moneyIconNode).
  function findSilverFrame() {
    var found = null;
    (function walk(n) {
      if (!n || found) return;
      var cs = n.getComponents ? n.getComponents(cc.Component) : [];
      for (var i2 = 0; i2 < cs.length; i2++) {
        var m = cs[i2].moneyIconNode;
        var sp = m && m.getComponent && m.getComponent(cc.Sprite);
        if (sp && sp.spriteFrame) { found = sp.spriteFrame; return; }
      }
      for (var j = 0; j < n.children.length && !found; j++) walk(n.children[j]);
    })(cc.director.getScene());
    return found;
  }
  // A cultivator's career slot shows the realm; the bar shows progress to the next realm
  // (at Viên mãn the bar is full and the tribulation waits). Non-cultivators with no career
  // have no bar.

  // ---- Tiên Thể: full detail (every attribute), in a scrollable panel ---------------------------
  function r1(x) { return Math.round(x * 10) / 10; }
  function tienTheDetail(p) {
    var t = p && p.tuTien;
    if (!t || !t.active) return [];
    var lines = [];
    var m = majorOf(t), st = STAGES[t.stage];
    lines.push("Linh căn: " + (t.root
      ? t.root.name + " — " + GRADES[t.root.grade].name + " (tốc độ x" + GRADES[t.root.grade].speed + ")"
      : "không có (thể tu, tốc độ chậm)"));
    lines.push("Con đường: " + (t.path === "luyen_the" ? "luyện thể (thể tu)" : "linh căn (tu sĩ)"));
    lines.push("Tu vi: " + label(t));
    lines.push("Đại cảnh giới: " + MAJORS[m] + ", tiểu cảnh " + SUBS[st.sub] + " (" + (st.sub + 1) + "/" + SUBS.length + ")");
    var need = needOf(t.stage) || 1, prog = t.progress || 0;
    lines.push("Linh khí: " + Math.floor(prog) + "/" + Math.floor(need) + " (" + Math.floor(100 * prog / need) + "%)");
    var ys = yearsPerStage(t);
    lines.push("Tốc độ: khoảng " + r1(ys) + " năm để qua một tiểu cảnh, tích lũy " + window.__r2(speedOf(t)) + " linh khí mỗi năm.");
    lines.push("Còn khoảng " + r1(ys * Math.max(0, 1 - prog / need)) + " năm để lên tiểu cảnh kế tiếp.");
    if (m < MAJORS.length - 1) {
      lines.push("Còn khoảng " + r1(yearsToNextMajor(t)) + " năm để đạt " + MAJORS[m + 1] + " (cần thiên kiếp ở cuối Viên mãn).");
    } else {
      lines.push("Đã đạt cảnh giới cao nhất.");
    }
    if (t.tribPending) lines.push("Đang chờ thiên kiếp.");
    if (t.life >= 0) {
      lines.push("Thọ nguyên: đã tu " + (t.cult || 0) + " năm, tối đa " + t.life + " năm (còn " + Math.max(0, t.life - (t.cult || 0)) + " năm).");
    } else {
      lines.push("Thọ nguyên: không giới hạn.");
    }
    if (p.thanhDia) lines.push("Ở thánh địa từ năm " + p.thanhDia.since + ": gửi tiền về gia tộc mỗi năm.");
    lines.push("— Thuộc tính —");
    lines.push("Trí tuệ: " + window.__r2(p.zs));
    lines.push("EQ: " + window.__r2(p.qs));
    lines.push("Võ lực: " + window.__r2(p.wl));
    lines.push("Sức khỏe: " + window.__r2(p.jk));
    lines.push("Tâm trạng: " + window.__r2(p.xq));
    if (typeof p.nl === "number") lines.push("Tuổi: " + p.nl);
    return lines;
  }

  // Finds a node by name anywhere under a node (used to copy the game's close button).
  function findNamed(node, name) {
    if (!node) return null;
    if (node.name === name) return node;
    for (var i = 0; i < node.children.length; i++) {
      var f = findNamed(node.children[i], name);
      if (f) return f;
    }
    return null;
  }

  // Tiên Thể panel: a dimmed layer, a panel with a title, a scrollable text, and the game's own X button
  // copied into the top-right corner. Tapping the dim layer closes it too.
  function showTienThe(view, p) {
    var host = view && view.node;
    if (!host || !host.isValid || !p) return;
    var old = host.getChildByName("tienTheOverlay");
    if (old) old.destroy();
    var W = host.width || 600, H = host.height || 700;
    var ov = new cc.Node("tienTheOverlay");
    ov.parent = host;
    ov.zIndex = 9999;
    ov.setContentSize(W, H);
    ov.setPosition(0, 0);
    ov.addComponent(cc.BlockInputEvents);
    var dim = ov.addComponent(cc.Graphics);
    dim.fillColor = new cc.Color(0, 0, 0, 150);
    dim.rect(-W / 2, -H / 2, W, H);
    dim.fill();
    ov.on(cc.Node.EventType.TOUCH_END, function () { ov.destroy(); });

    var pw = Math.min(W - 30, 500), ph = Math.min(H - 60, 600);
    var pn = new cc.Node("panel");
    pn.parent = ov;
    var pg = pn.addComponent(cc.Graphics);
    pg.fillColor = new cc.Color(232, 244, 226, 255);
    pg.strokeColor = new cc.Color(70, 120, 110, 255);
    pg.lineWidth = 6;
    pg.roundRect(-pw / 2, -ph / 2, pw, ph, 18);
    pg.fill();
    pg.stroke();
    pn.on(cc.Node.EventType.TOUCH_END, function (e) { if (e && e.stopPropagation) e.stopPropagation(); });

    var title = new cc.Node("title");
    title.parent = pn;
    title.setPosition(0, ph / 2 - 36);
    var tl = title.addComponent(cc.Label);
    tl.string = "Tiên Thể";
    tl.fontSize = 30;
    title.color = new cc.Color(50, 90, 80, 255);

    // Close button: the game's own "btnCloseBtn" copied into the corner; a drawn X if it is not found.
    var src = findNamed(host, "btnCloseBtn");
    var closeNode = null;
    if (src) {
      closeNode = cc.instantiate(src);
      closeNode.parent = pn;
      closeNode.setScale(Math.min(1, 60 / Math.max(1, src.width)));
      closeNode.setPosition(pw / 2 - 34, ph / 2 - 34);
      var cb = closeNode.getComponent(cc.Button);
      if (cb) cb.clickEvents = [];
      closeNode.on(cc.Node.EventType.TOUCH_END, function () { ov.destroy(); });
    } else {
      closeNode = new cc.Node("close");
      closeNode.parent = pn;
      closeNode.setPosition(pw / 2 - 34, ph / 2 - 34);
      var xg = closeNode.addComponent(cc.Graphics);
      xg.strokeColor = new cc.Color(70, 120, 110, 255);
      xg.lineWidth = 5;
      xg.moveTo(-14, -14); xg.lineTo(14, 14); xg.moveTo(14, -14); xg.lineTo(-14, 14);
      xg.stroke();
      closeNode.width = 40; closeNode.height = 40;
      closeNode.on(cc.Node.EventType.TOUCH_END, function () { ov.destroy(); });
    }

    // Scrollable text area.
    var vw = pw - 40, vh = ph - 90;
    var viewNode = new cc.Node("tienTheView");
    viewNode.parent = pn;
    viewNode.setContentSize(vw, vh);
    viewNode.setPosition(0, -30);
    viewNode.addComponent(cc.Mask);
    var content = new cc.Node("content");
    content.parent = viewNode;
    content.anchorX = 0.5; content.anchorY = 1;
    content.setContentSize(vw, vh);
    content.setPosition(0, vh / 2);
    var body = new cc.Node("body");
    body.parent = content;
    body.anchorX = 0.5; body.anchorY = 1;
    body.setPosition(0, -8);
    var bl = body.addComponent(cc.Label);
    bl.string = tienTheDetail(p).join("\n");
    bl.fontSize = 21;
    bl.lineHeight = 30;
    bl.overflow = cc.Label.Overflow.RESIZE_HEIGHT;
    bl.enableWrapText = true;
    bl.horizontalAlign = cc.Label.HorizontalAlign.LEFT;
    body.color = new cc.Color(40, 60, 55, 255);
    body.width = vw - 24;
    var sv = viewNode.addComponent(cc.ScrollView);
    sv.content = content;
    sv.vertical = true;
    sv.horizontal = false;
    sv.elastic = true;
    sv.inertia = true;
    // After the text is laid out, size the scroll content to it so the whole text can be scrolled.
    cc.director.getScheduler().scheduleCallbackForTarget(ov, function () {
      if (!body.isValid) return;
      content.setContentSize(vw, Math.max(vh, body.height + 16));
      body.setPosition(0, -8);
      sv.scrollToTop(0);
    }, 0, 0, 0.05, false);
    return ov;
  }

  // Zoom and pan of the family tree with a touchpad or mouse: pinch (Ctrl + wheel) zooms, a two-finger swipe
  // or the mouse wheel pans. The game only handles two-finger touch on a touchscreen.
  function ensureWheelZoom() {
    if (window.__tuWheelBound) return;
    var canvas = cc && cc.game && cc.game.canvas;
    if (!canvas) return;
    window.__tuWheelBound = true;
    canvas.addEventListener("wheel", function (e) {
      var g = findGameComponent();
      if (!g || !g.gameRoot) return;
      e.preventDefault();
      var root = g.gameRoot;
      if (e.ctrlKey) {
        var s = root.scale * (1 - e.deltaY * 0.01);
        root.scale = Math.min(1, Math.max(0.2, s));
      } else {
        root.x -= e.deltaX;
        root.y -= e.deltaY;
      }
    }, { passive: false });
  }

  function decorateCultivation(view) {
    var pd = view.peopleData, t = pd && pd.tuTien;
    var lb = view.zhiYeLb, bar = view.zhiYeShuLianDuBar, barLb = view.zhiYeShuLianDuLb;
    if (!lb || !bar) return;
    if (t && t.active) {
      lb.string = "【" + label(t) + (t.tribPending ? " — chờ lôi kiếp" : "") + "】";
      // Tapping the cultivation line opens the Tiên Thể panel (bound once per label node).
      if (lb.node && !lb.node.__tienTheBound) {
        lb.node.__tienTheBound = true;
        lb.node.on(cc.Node.EventType.TOUCH_END, function () { showTienThe(view, view.peopleData); });
      }
      var need = needOf(t.stage), frac = Math.min(1, t.progress / need);
      bar.node.parent.active = true; bar.progress = frac;
      if (barLb) barLb.string = "Linh khí " + Math.floor(t.progress) + "/" + Math.floor(need);
    } else if (pd && pd.zyid === -1) {
      // Hide the whole frame (the bar, its label and the +10 beside it), not only the bar.
      bar.node.parent.active = false;
    }
  }
  function decorateProfile(view) {
    view._tuProfile = true;
    try { guardCard(view); preloadHoaAssets(); } catch (eG) {}
    decorateCultivation(view);
    var bg = view.node && view.node.getChildByName("bg");
    var src = bg && bg.getChildByName("btnJingSheng");
    if (!bg || !src) return;
    // The game's debug panel (Chinese GM buttons) shows in the packaged app, because the app runs
    // under Electron and the original check treats that as a browser build. Hide it for players.
    var gm = bg.getChildByName("GMNode");
    if (gm) gm.active = false;
    var b = bg.getChildByName("btnTieuDiet");
    if (!b) {
      // Put the two buttons side by side in one row, centred as a pair.
      var gap = 12, w = src.width;
      var wgt = src.getComponent(cc.Widget); if (wgt) wgt.enabled = false;
      src.x = src.x - (2 * w + gap) / 2 + w / 2;
      b = cc.instantiate(src);
      b.name = "btnTieuDiet";
      b.x = src.x + w + gap;
      b.y = src.y;
      var bw = b.getComponent(cc.Widget); if (bw) bw.enabled = false;
      bg.addChild(b);
      var btn = b.getComponent(cc.Button);
      if (btn) btn.clickEvents = [];
      // Same button as "Thăng cấp nghề nghiệp": keep its frame, keep one text line, hide every other
      // text line (and the "x2"), and swap the gold icon for the silver lượng icon.
      var labels = b.getComponentsInChildren(cc.Label), kept = labels[0];
      if (kept) {
        var chain = [];
        for (var x = kept.node; x && x !== b; x = x.parent) chain.push(x);
        var all = [];
        (function collect(n) { for (var q = 0; q < n.children.length; q++) { all.push(n.children[q]); collect(n.children[q]); } })(b);
        var silver = findSilverFrame(), iconDone = false, iconNd = null;
        for (var a2 = 0; a2 < all.length; a2++) {
          var nd = all[a2];
          if (chain.indexOf(nd) >= 0) continue;                       // the path to the kept text stays
          if (nd.getComponent(cc.Label)) { nd.active = false; continue; }   // other text lines / x2
          var sp = nd.getComponent(cc.Sprite);
          if (sp && !iconDone && silver && nd.width < b.width * 0.5) {     // the small gold icon
            sp.spriteFrame = silver; nd.active = true; iconDone = true; iconNd = nd;
          } else if (sp && nd.width < b.width * 0.5) {
            nd.active = false;
          }
        }
        // Every text line inside the kept chain is hidden except the kept one.
        for (var c2 = 0; c2 < labels.length; c2++) if (labels[c2] !== kept) labels[c2].node.active = false;
        kept.string = "Tiêu diệt (1 lượng)"; kept.node.active = true;
        // Centre the text in the button; the silver icon sits at the left edge. Positions are set in the
        // button's own space (world coordinates), so the parents' offsets do not matter.
        var placeInB = function (nd, x, y) {
          if (!nd || !nd.parent) return;
          nd.setPosition(nd.parent.convertToNodeSpaceAR(b.convertToWorldSpaceAR(cc.v2(x, y))));
        };
        kept.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        kept.verticalAlign = cc.Label.VerticalAlign.CENTER;
        kept.enableWrapText = false;
        kept.node.width = b.width - 70;
        placeInB(kept.node, 14, 0);
        if (iconNd) placeInB(iconNd, -b.width / 2 + 26, 0);
      }
      b.on(cc.Node.EventType.TOUCH_END, function () { killFromProfile(view); });
    }
    view._tieuDietNode = b;
    b.active = !!view.peopleData && view.peopleData.zt !== "死亡";
    view._tuBoNode = bg.getChildByName("btnTuBoTuTien");
    if (view._tuBoNode) { view._tuBoNode.active = false; view._tuBoNode.getComponent(cc.Button) && (view._tuBoNode.getComponent(cc.Button).clickEvents = []); }
  }

  // ---- Game over: "Tuyệt diệt" title and "Quật khởi" (revive the youngest for 1000 bạc) -----
  var REVIVE_COST = 0, gameOverFamily = null;
  function beforeGameOver(familyData) { gameOverFamily = familyData || null; }   // called before the game clears it
  // Youngest member who died (an expelled member left the family, he did not die).
  function youngestDead(fam) {
    var best = null;
    (function walk(node) {
      if (!node) return;
      [node.p, node.s].forEach(function (x) {
        if (x && x.zt === "死亡" && !x.expelled && (!best || birthKey(x) > birthKey(best))) best = x;
      });
      (node.c || []).forEach(walk);
    })(fam);
    return best;
  }
  // Quật khởi: pay REVIVE_COST lượng; the youngest dead member is alive again and the whole family
  // is kept as it was at the end (beforeGameOver snapshot). The game restarts into that family.
  function revive(view) {
    var pdata = window.__playerData;
    if (!pdata || !gameOverFamily) return;
    var who = youngestDead(gameOverFamily);
    if (!who) return;
    who.zt = "";
    delete who.dy;                       // the year of death no longer applies
    logLi(who, "Được Quật khởi hồi sinh.");
    pdata._data.familyData = gameOverFamily;
    pdata.saveData();
    view._wipePending = false;           // revived: the family must not be wiped
    view._revived = true;                // keep the running game: close the result, resume the timer
    view.onBtnClose();
  }
  function decorateResult(view) {
    var root = view.node;
    var labels = root.getComponentsInChildren(cc.Label);
    var srcLabel = null;
    for (var i2 = 0; i2 < labels.length; i2++) {
      if (labels[i2].string === "Thất bại") labels[i2].string = "Tuyệt diệt";
      if (labels[i2].string === "Bắt đầu lại") srcLabel = labels[i2];
    }
    var src = srcLabel && srcLabel.node.parent;
    if (!src || root.getChildByName("btnQuatKhoi")) return;
    var b = cc.instantiate(src);
    b.name = "btnQuatKhoi";
    b.y = src.y - src.height - 18;
    src.parent.addChild(b);
    var btn = b.getComponent(cc.Button);
    if (btn) btn.clickEvents = [];
    var blabels = b.getComponentsInChildren(cc.Label), kept = blabels[0];
    for (var c2 = 0; c2 < blabels.length; c2++) if (blabels[c2] !== kept) blabels[c2].node.active = false;
    var pdata = window.__playerData, canAfford = !!pdata && pdata._data.money >= REVIVE_COST;
    var candidate = youngestDead(gameOverFamily);
    if (kept) {
      kept.string = "Quật khởi";
      kept.node.active = true;
    }
    // Greyed out when it cannot be used: not enough lượng, or nobody died (only expelled members).
    if (btn) btn.interactable = !!candidate;
    var kids = b.children.slice();
    for (var k2 = 0; k2 < kids.length; k2++) if (kids[k2] !== (kept && kept.node) && !kids[k2].getComponentInChildren(cc.Label)) kids[k2].active = false;
    b.on(cc.Node.EventType.TOUCH_END, function () { revive(view); });
  }

  // The engine picks an event's target. A cultivator keeps the ordinary events: the target is not swapped.
  // Career and study events are removed for them in filterQueue instead.
  function pickTarget(people, u) {
    return u;
  }

  // ---- Expulsion ----------------------------------------------------------------------------
  // An expelled member is out of the family: the card is grey (the game's dead state), with no age,
  // no portrait, and "Đã bị trục xuất" in place of income.
  function expel(p) {
    if (!p) return;
    p.zt = "死亡";
    p.expelled = true;
    p.sr = 0; p.zyid = -1; p.zzid = -1; p.zysy = 0;
    var d = window.__playerData && window.__playerData._data;
    if (d) p.dy = d.year;
    logLi(p, "Bị trục xuất khỏi gia tộc.");
  }
  function decorateCard(view) {
    try { guardCard(view); preloadHoaAssets(); } catch (eG) {}
    var pd = view.peopleData;
    if (!pd || !pd.expelled) return;
    if (view.shouRuLb) {
      view.shouRuLb.string = "Đã bị trục xuất";
      view.shouRuLb.node.color = new cc.Color(100, 100, 100);
    }
    if (view.ageLb) view.ageLb.node.active = false;
    if (view.iconSpr) view.iconSpr.active = false;
  }

  // ---- Nhận nuôi --------------------------------------------------------------------------
  // No living member is 18 or older: the youngest living child under 18 is very likely to be adopted by a new couple.
  // Under 4: only "Đồng ý". From 4 to 17: "Có" / "Không". From 18 on the child is an adult and this does not come up.
  // Each child is asked once.
  var ADOPT_ADULT = 18, ADOPT_CHANCE = 0.9, ADOPT_SINGLE_BELOW = 4;
  var ADOPT_SINGLE_EVENT = 6601, ADOPT_CHOICE_EVENT = 6602, ADOPT_YES = 9981, ADOPT_NO = 9982;
  var SURNAMES = "李王張劉陳楊趙黃周吳徐孫胡朱高林何郭馬羅梁宋鄭韓唐馮于董蕭程曹袁鄧許沈彭呂蘇盧蔣蔡丁魏薛葉杜汪田姜范石金陸孔白崔康毛邱秦江顧侯孟武喬".split("");
  var GIVEN_F = "秀娟英華慧巧美娜靜淑惠珠翠雅芝玉萍紅娥玲芬芳燕彩春菊蘭鳳潔梅琳素雲蓮真環雪榮霞香月鶯媛艷佳嘉瓊珍貞莉桂婭晶秋珊莎青倩婷姣婉嫻瑾露瑤嬋雁蓓儀丹蓉眉君琴蕊薇菁夢嵐苑馨韻藝詠純悅冰欣柔竹曉歡楓芸菲宜可舒枝思麗".split("");
  var GIVEN_M = "偉剛勇毅俊峰強軍平文輝力明永健世廣志義興良海山仁波寧貴福生龍元勝學祥才發武新利清飛彬富順信子傑濤昌成康星光天達安中茂進林有堅和彪博誠先敬震振壯會思群豪心邦承樂紹功松善厚慶磊民友裕河哲江超浩亮政謙亨奇固之輪翰朗伯宏言若鳴朋斌梁棟維啟克倫翔旭鵬晨辰士以建家致樹炎德行時泰盛".split("");
  var MID = "笑樂瑞桐皓辰易仁義信佳嘉之伯雲希興慶令維梓子宇沐若欣".split("");
  function ageOf(p, year) { return year - (p.sry || 0); }
  function randomSurnameOtherThan(surname) {
    var s;
    do { s = pick(SURNAMES); } while (s === surname);
    return s;
  }
  // Every person who is in the family tree (members, spouses, ex-spouses). A person removed from the tree
  // (a phantom, or a view that was destroyed) is not a candidate for adoption.
  function treePeopleSet(fam) {
    var set = new Set();
    (function walk(n) {
      if (!n) return;
      if (n.p) set.add(n.p);
      if (n.s) set.add(n.s);
      (n.ex || []).forEach(function (x) { if (x) set.add(x); });
      (n.c || []).forEach(function (cn) { if (cn) walk(cn); });
    })(fam);
    return set;
  }
  function checkAdoption(people, year, queue) {
    var child = null, i, p;
    var fam = getFam();
    var inTree = fam ? treePeopleSet(fam) : null;
    for (i = 0; i < people.length; i++) {
      p = people[i] && people[i].peopleData;
      if (!p || (inTree && !inTree.has(p))) continue;
      if (!alive(p)) continue;
      if (ageOf(p, year) >= ADOPT_ADULT) return;               // someone grown up: no adoption
      if (!p.adoptAsked && (!child || birthKey(p) > birthKey(child.peopleData))) child = people[i];
    }
    if (!child || Math.random() >= ADOPT_CHANCE) return;
    child.peopleData.adoptAsked = true;
    enqueue(queue, child, ageOf(child.peopleData, year) < ADOPT_SINGLE_BELOW ? ADOPT_SINGLE_EVENT : ADOPT_CHOICE_EVENT);
  }
  // The child is adopted by a new couple. The child takes the couple's surname, and the family takes it too:
  // every living member who carried the old family surname gets the new one (the same rule as a family rename).
  // Creates the adoptive couple when the family head is dead. Only the adoption event calls this.
  // The dead couple stays in the tree, one level down, with the adopted child inside it.
  function makeAdoptiveCouple(child) {
    var mgr = window.__hoaDienMgr || window.__playerData;
    var pdata = mgr && (mgr._data ? mgr : mgr._p_data);
    var g = window.__gameDataInst;
    var fam = pdata && pdata._data && pdata._data.familyData;
    if (!g || !fam || !fam.p) return false;
    var yr = pdata._data.year || 1000;
    var origXs = child.origXs || child.xs || pdata._data.familySurname;
    function newPerson(gender) {
      var x = g.createPeopleData("", gender, 0);
      x.xs = randomSurnameOtherThan(origXs);
      x.sry = yr - 30;
      x.xynf = x.sry;
      x.zt = "";
      return x;
    }
    var bio = { p: fam.p, s: fam.s, c: fam.c || [], isCouple: true };
    fam.p = newPerson(1);
    fam.s = newPerson(2);
    fam.p.adoptive = true; fam.s.adoptive = true;
    fam.c = [bio];
    return true;
  }

  function adoptChild(p) {
    var d = window.__playerData && window.__playerData._data;
    if (!p || !d) return;
    var headNow = getFam();
    if (headNow && headNow.p && headNow.p.zt === "死亡" && (!headNow.s || headNow.s.zt === "死亡")
        && !headNow.p.adoptive) {
      makeAdoptiveCouple(p);
    }
    // Only this child changes surname. The family surname and the other members keep theirs.
    var origXs = p.origXs || p.xs || d.familySurname;
    // The adoptive father already exists in the tree: the child takes his surname, and the mother's surname
    // is made different from the child's original one.
    var famNow = getFam();
    var newSurname = (famNow && famNow.p && famNow.p.adoptive && famNow.p.xs && famNow.p.xs !== origXs)
      ? famNow.p.xs : randomSurnameOtherThan(origXs);
    if (famNow && famNow.s && famNow.s.adoptive && famNow.s.xs === origXs) famNow.s.xs = randomSurnameOtherThan(origXs);
    p.origXs = origXs;
    p.adoptFather = { xs: newSurname, mz: pick(MID) + pick(GIVEN_M) };
    p.adoptMother = { xs: randomSurnameOtherThan(origXs), mz: pick(MID) + pick(GIVEN_F) };
    p.xs = newSurname;
    p.adoptAsked = true;
    logLi(p, "Được một cặp vợ chồng nhận nuôi. Đổi sang họ cha mẹ nuôi.");
  }


  // ---- Tiên Thể: four lines for the profile of a cultivator -----------------------------------
  // Spiritual root and grade, the current stage (tầng), progress through the stage, and the years left
  // until the next major realm (đại cảnh giới). Years are the sum of the remaining stages of this realm.
  function yearsToNextMajor(t) {
    var m = majorOf(t), s = t.stage, total = 0;
    var last = s;
    for (var k = s; k < STAGES.length; k++) { if (STAGES[k].major === m) last = k; else break; }
    for (var k2 = s; k2 <= last; k2++) {
      var need = needOf(k2) || 1;
      var left = k2 === s ? Math.max(0, 1 - (t.progress || 0) / need) : 1;
      total += yearsPerStage({ path: t.path, root: t.root, stage: k2 }) * left;
    }
    return total;
  }
  function tienThe(p) {
    var t = p && p.tuTien;
    if (!t || !t.active) return [];
    var m = majorOf(t);
    var rootLine = t.root
      ? "Linh căn: " + t.root.name + ", " + GRADES[t.root.grade].name
      : "Linh căn: không có (thể tu)";
    var need = needOf(t.stage) || 1;
    var lines = [rootLine, "Tu vi: " + label(t) + ", tiến độ " + Math.floor(((t.progress || 0) / need) * 100) + "%"];
    if (m >= MAJORS.length - 1) {
      lines.push("Đã đạt cảnh giới cao nhất.");
    } else {
      lines.push("Còn khoảng " + Math.round(yearsToNextMajor(t) * 10) / 10 + " năm để đạt " + MAJORS[m + 1] + ".");
    }
    return lines;
  }

  // ---- Từ bỏ tu tiên ----------------------------------------------------------------------
  // The cultivation state is dropped: tu vi disappears and the career held before cultivation is returned
  // (ly-lich-dac-ta.md). The game's income is recalculated for everyone afterwards.
  function giveUp(p) {
    var t = p && p.tuTien;
    if (!t || !t.active) return false;
    var prev = t.prevCareer;
    p.tuTien = null;
    passHoaDien(p);
    logLi(p, "Từ bỏ tu tiên.");
    if (prev && prev.zyid !== undefined && prev.zyid !== -1) {
      p.zyid = prev.zyid; p.zydj = prev.zydj; p.zysy = 0;      // zysy 0: the game rolls the wage again
      logLi(p, "Trả lại nghề cũ.");
    } else {
      p.zyid = -1; p.zysy = 0; p.sr = 0;
    }
    return true;
  }
  // Từ bỏ tu tiên và tìm nghề mới: the cultivation ends, Ngọc Hòa Điền passes on, and a new career of the
  // same level as the old one is drawn at random. window.TuTienCareers = [{ zyid, zydj }, ...] lists the
  // careers. Without that list, the old career is returned (the same as giveUp).
  // Careers from the game's zhiYeData: each industry id (zyid) with its ranks (zydj index). Only the industries
  // open to everyone (unlock = 1) are listed; ranks per industry follow the game's pinJi lists.
  var CAREER_RANKS = { 0: 7, 1: 6, 2: 6, 3: 6, 4: 6, 5: 6, 6: 6, 7: 6, 8: 6 };
  if (!window.TuTienCareers) {
    window.TuTienCareers = [];
    Object.keys(CAREER_RANKS).forEach(function (id) {
      for (var r = 0; r < CAREER_RANKS[id]; r++) window.TuTienCareers.push({ zyid: Number(id), zydj: r });
    });
  }
  var NAMING_EVENT = 13;   // the game's "Đặt tên" event: its child is given through childData
  var SCHOOL_AGE = 14;   // the game's study state ("读书") is used below this age
  function retrainCareer(p) {
    var t = p && p.tuTien;
    if (!t || !t.active) return false;
    var prev = t.prevCareer || { zyid: p.zyid, zydj: p.zydj };
    if ((p.nl || 0) < SCHOOL_AGE) {
      p.tuTien = null;
      passHoaDien(p);
      p.zt = "读书";                  // study state: attends school, no career
      p.zyid = -1; p.zydj = 0; p.zysy = 0;
      logLi(p, "Từ bỏ tu tiên, đi học.");
      return true;
    }
    var list = window.TuTienCareers || [];
    var pool = list.filter(function (c) {
      return c && c.zydj === prev.zydj && c.zyid !== prev.zyid;
    });
    if (!pool.length) return giveUp(p);
    var pick = pool[Math.floor(Math.random() * pool.length)];
    p.tuTien = null;
    passHoaDien(p);
    logLi(p, "Từ bỏ tu tiên, tìm nghề mới.");
    p.zyid = pick.zyid; p.zydj = pick.zydj; p.zysy = 0;
    logLi(p, "Nghề mới: cấp " + pick.zydj + ".");
    return true;
  }
  // Root shown in the "Linh căn thức tỉnh" result, so each grade reads differently.
  function textFor(resultData, person, text) {
    if (!resultData || !STARTER_RESULTS[resultData.id] || !person) return text;
    if (!person.tuTien) grantCultivation(person);
    var t = person.tuTien;
    if (!t) return text;
    var line = t.root
      ? "Linh căn: " + rootText(t.root) + (t.root.grade <= 2 ? ". Tu luyện rất chậm." : ".")
      : "Không có linh căn, luyện thể.";
    return line + "\n" + text;
  }
  function giveUpFromProfile(view) {
    var pd = view.peopleData;
    if (!pd || !pd.tuTien || !pd.tuTien.active || pd.zt === "死亡") return;
    if (!giveUp(pd)) return;
    var g = findGameComponent();
    if (g && g.updateShouRuShuJu) g.updateShouRuShuJu();
    if (window.__playerData) window.__playerData.saveData();
    if (view._tuBoNode) view._tuBoNode.active = false;
    if (typeof view.updateJobData === "function") view.updateJobData();
  }

  // ---- Thu nhập hằng tháng từ sự kiện (vĩnh viễn) -----------------------------------------
  // Each event adds to shouRuAdd. The game's calcShouRu adds it to the wage after every recalculation,
  // so the change stays for the rest of the person's life. Dead or expelled members earn nothing.
  function addMonthlyIncome(p, amount) {
    if (!p || !amount) return;
    p.shouRuAdd = (p.shouRuAdd || 0) + amount;
    logLi(p, "Thu nhập hằng tháng " + (amount >= 0 ? "+" : "") + amount + " lượng.");
  }
  function applyIncome(p) {
    if (!p || !p.shouRuAdd || !alive(p) || p.expelled || typeof p.sr !== "number") return;
    p.sr = Math.round((p.sr + p.shouRuAdd) * 10) / 10;
  }

  // ---- Visuals (runtime, no asset edits) ----------------------------------------------------
  // Cultivators from Trúc Cơ on have a gold card background: the card's saturated colours (pink, mint,
  // blue) are turned to gold while keeping lightness, so the card keeps its shape and shading.
  function goldPixel(r, g, b) {
    var R = r / 255, G = g / 255, B = b / 255;
    var max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min;
    if (max === 0 || d / max < 0.12) return [r, g, b];          // white, grey, black: unchanged
    var v = max, sat = d / max, h = 48;                          // gold hue, in degrees
    var c = v * sat, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
    var r1 = c, g1 = x, b1 = 0;                                  // 0 <= h < 60
    return [Math.round((r1 + m) * 255), Math.round((g1 + m) * 255), Math.round((b1 + m) * 255)];
  }
  var goldFrames = [];
  function goldFrameOf(frame) {
    var tex = frame && frame.getTexture && frame.getTexture();
    if (!tex || typeof tex.getHtmlElementObj !== "function") return frame;
    for (var i = 0; i < goldFrames.length; i++) if (goldFrames[i].src === tex) return goldFrames[i].dst;
    var img = tex.getHtmlElementObj();
    if (!img || !img.width) return frame;
    var canvas = document.createElement("canvas");
    canvas.width = img.width; canvas.height = img.height;
    var ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    var data = ctx.getImageData(0, 0, canvas.width, canvas.height), px = data.data;
    for (var k = 0; k < px.length; k += 4) {
      if (px[k + 3] === 0) continue;
      var c2 = goldPixel(px[k], px[k + 1], px[k + 2]);
      px[k] = c2[0]; px[k + 1] = c2[1]; px[k + 2] = c2[2];
    }
    ctx.putImageData(data, 0, 0);
    var nt = new cc.Texture2D();
    nt.initWithElement(canvas);
    nt.handleLoadedTexture();
    var nf = new cc.SpriteFrame(nt);
    goldFrames.push({ src: tex, dst: nf });
    return nf;
  }
  function isCultivatorFromTrucCo(p) {
    if (!p || !p.tuTien || !p.tuTien.active || !STAGES[p.tuTien.stage]) return false;
    return STAGES[p.tuTien.stage].major >= 1;
  }
  // Gold card background for Trúc Cơ and above: the gold card image shipped with the mod
  // (port/tu_tien/gold_card.png). It is loaded once as a sprite frame. If it cannot be loaded, the card
  // falls back to a gold tint.
  var goldCardFrame = null, goldCardLoading = false, goldCardWaiters = [];
  function loadGoldCard(cb) {
    if (goldCardFrame) { cb(goldCardFrame); return; }
    goldCardWaiters.push(cb);
    if (goldCardLoading) return;
    goldCardLoading = true;
    var img = new Image();
    img.onload = function () {
      try {
        var tex = new cc.Texture2D();
        tex.initWithElement(img);
        tex.handleLoadedTexture();
        goldCardFrame = new cc.SpriteFrame(tex);
      } catch (e) { goldCardFrame = null; }
      goldCardWaiters.forEach(function (w) { w(goldCardFrame); });
      goldCardWaiters = [];
    };
    img.onerror = function () {
      goldCardWaiters.forEach(function (w) { w(null); });
      goldCardWaiters = [];
    };
    img.src = "port/tu_tien/gold_card.png";
  }
  function isKimDanOrAbove(p) {
    return !!p && !!p.tuTien && p.tuTien.active && !!STAGES[p.tuTien.stage] && STAGES[p.tuTien.stage].major >= 2;
  }
  // Hóa Thần (major 4) and above: the game's highest card frame for each gender (texture/UI/男卡片1, texture/UI/女卡片1).
  var hoaThanFrames = {};
  function loadHoaThanCard(file, cb) {
    if (hoaThanFrames[file]) { cb(hoaThanFrames[file]); return; }
    var img = new Image();
    img.onload = function () {
      try {
        var tex = new cc.Texture2D();
        tex.initWithElement(img);
        tex.handleLoadedTexture();
        hoaThanFrames[file] = new cc.SpriteFrame(tex);
        cb(hoaThanFrames[file]);
      } catch (e) { cb(null); }
    };
    img.onerror = function () { cb(null); };
    img.src = "port/tu_tien/" + file;
  }
  // Hóa Thần and above: the game's highest card frame (男卡片1 / 女卡片1 in the common bundle) and the new head
  // sprite (port/tu_tien/head_hoathan_*.png) in the head slot. Both are fitted to the slot the game uses.
  var hoaFrames = {}, hoaHeads = {};
  function setHoaFrame(view, frame) {
    if (!cardBg(view) || !frame) return;
    guardCard(view);
    cardBg(view).spriteFrame = frame;
  }
  // World-space scale of a node along x (how many screen pixels one local unit covers).
  function axScale(n) {
    var w = n.width;
    if (!(w > 0)) return 1;
    var a = n.convertToWorldSpaceAR(cc.v2(-n.anchorX * w, 0));
    var b = n.convertToWorldSpaceAR(cc.v2((1 - n.anchorX) * w, 0));
    var k = Math.abs(b.x - a.x) / w;
    return k > 0 ? k : 1;
  }
  function setHoaHead(view, frame) {
    if (!view.iconSpr || !frame) return;
    guardCard(view);
    var comp = view.iconSpr.getComponent ? view.iconSpr.getComponent(cc.Sprite) : null;
    if (!comp) return;
    comp.node.active = true;
    comp.spriteFrame = frame;
  }
  function loadHoaFrame(path, cb) {
    if (hoaFrames[path]) { cb(hoaFrames[path]); return; }
    var bundle = cc && cc.assetManager && cc.assetManager.getBundle && cc.assetManager.getBundle("common");
    if (!bundle) { cb(null); return; }
    bundle.load(path, cc.SpriteFrame, function (err, f) {
      if (!err && f) { hoaFrames[path] = f; cb(f); } else cb(null);
    });
  }
  function loadHoaHead(file, cb) {
    if (hoaHeads[file]) { cb(hoaHeads[file]); return; }
    var img = new Image();
    img.onload = function () {
      try {
        var tex = new cc.Texture2D();
        tex.initWithElement(img);
        tex.handleLoadedTexture();
        hoaHeads[file] = new cc.SpriteFrame(tex);
        cb(hoaHeads[file]);
      } catch (e) { cb(null); }
    };
    img.onerror = function () { cb(null); };
    img.src = "port/tu_tien/" + file;
  }
  // Load the Hóa Thần frames and heads once, as soon as the game can load them, so a card drawn
  // for the first time already has them (no flash of the game's default avatar).
  var hoaPreloaded = false, hoaInflight = {};
  function preloadHoaAssets() {
    if (hoaPreloaded) return;
    if (typeof cc === "undefined" || !cc.Texture2D) return;
    var heads = ["head_hoathan_nam.png", "head_hoathan_nu.png"];
    var frames = ["texture/UI/男卡片1", "texture/UI/女卡片1"];
    heads.forEach(function (f) {
      if (!hoaHeads[f] && !hoaInflight[f]) { hoaInflight[f] = 1; loadHoaHead(f, function () { delete hoaInflight[f]; }); }
    });
    frames.forEach(function (f) {
      if (!hoaFrames[f] && !hoaInflight[f]) { hoaInflight[f] = 1; loadHoaFrame(f, function () { delete hoaInflight[f]; }); }
    });
    hoaPreloaded = heads.every(function (f) { return !!hoaHeads[f]; }) && frames.every(function (f) { return !!hoaFrames[f]; });
  }
  // ---- Synchronous guard for the card sprites --------------------------------------------
  // The game sets a card's frame and avatar in asynchronous callbacks, so the game's default is drawn
  // first and the Hóa Thần one comes later. The setter below replaces any frame the game assigns to a
  // Hóa Thần card at the moment it is assigned, so nothing else is ever drawn.
  function hoaPersonOf(card) {
    var p = card && (card._peopleData || card.peopleData || card._tuHeadPerson);
    return (p && p.tuTien && p.tuTien.active && majorOf(p.tuTien) >= 4) ? p : null;
  }
  function spriteFrameDesc(obj) {
    var o = obj;
    while (o) {
      var d = Object.getOwnPropertyDescriptor(o, "spriteFrame");
      if (d) return d;
      o = Object.getPrototypeOf(o);
    }
    return null;
  }
  // Size and place a Hóa Thần sprite from the card's own original layout (recorded while the card is not
  // Hóa Thần). Called right after every assignment, so the game's own size reset can never win.
  function fitHoaSprite(card, sp) {
    var o = card._tuOrig;
    if (!o || !sp || !sp.node || !sp.node.isValid) return;
    sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
    if (sp === card.bgSpr) {
      var fr = sp.spriteFrame;
      if (!fr || !o.bgW || !o.bgH) return;
      var fo = fr.getOriginalSize();
      var k = Math.min(o.bgW / (fo.width || 1), o.bgH / (fo.height || 1));
      sp.node.setContentSize(fo.width * k, fo.height * k);
    } else {
      var t = sp.node;
      var side = Math.min(o.iconW, o.iconH) * 1.25;   // 25% larger than the game's own head, same centre
      t.anchorX = o.ax; t.anchorY = o.ay;
      t.scaleX = o.sx; t.scaleY = o.sy;
      t.setContentSize(side, side);
      t.setPosition(o.x, o.y);
    }
  }
  function guardSprite(card, sp, pick) {
    if (!sp || sp._tuGuard) return;
    var d = spriteFrameDesc(sp);
    if (!d || !d.get || !d.set) return;
    sp._tuGuard = true;
    Object.defineProperty(sp, "spriteFrame", {
      configurable: true,
      enumerable: d.enumerable,
      get: function () { return d.get.call(this); },
      set: function (v) {
        var forced = pick();
        d.set.call(this, forced || v);
        if (forced) fitHoaSprite(card, this);
      }
    });
  }
  function guardCard(card) {
    if (!card) return;
    var ic = card.iconSpr && card.iconSpr.getComponent ? card.iconSpr.getComponent(cc.Sprite) : null;
    // Record the card's normal layout while it is not Hóa Thần (the game's own sizes and positions).
    if (!hoaPersonOf(card)) {
      var o = {};
      if (card.bgSpr && card.bgSpr.node && !card._tuProfile) { o.bgW = card.bgSpr.node.width; o.bgH = card.bgSpr.node.height; }
      if (ic && ic.node) {
        var t = ic.node;
        o.iconW = t.width || 100; o.iconH = t.height || 100;
        o.x = t.x; o.y = t.y; o.ax = t.anchorX; o.ay = t.anchorY; o.sx = t.scaleX; o.sy = t.scaleY;
      }
      card._tuOrig = o;
    }
    if (card.bgSpr && !card._tuProfile) guardSprite(card, card.bgSpr, function () {
      var p = hoaPersonOf(card);
      return p ? (hoaFrames[p.xb !== "女" ? "texture/UI/男卡片1" : "texture/UI/女卡片1"] || null) : null;
    });
    if (ic) guardSprite(card, ic, function () {
      var p = hoaPersonOf(card);
      return p ? (hoaHeads[p.xb !== "女" ? "head_hoathan_nam.png" : "head_hoathan_nu.png"] || null) : null;
    });
  }
  function applyHoaThan(view, pd) {
    var nam = pd.xb !== "女";
    var framePath = nam ? "texture/UI/男卡片1" : "texture/UI/女卡片1";
    var headFile = nam ? "head_hoathan_nam.png" : "head_hoathan_nu.png";
    loadHoaFrame(framePath, function (g) {
      if (view.node && view.node.isValid) setHoaFrame(view, g);
    });
    loadHoaHead(headFile, function (h) {
      if (view.node && view.node.isValid) setHoaHead(view, h);
    });
  }
  // Identity check, run every few ticks on every person card. A problem is logged and fixed where it can be:
  //  - the age, gender, names and the five stats must be valid (a NaN or a negative stat is reset);
  //  - the head picture must match the person's current age and gender (a child with an old head gets its head
  //    redrawn at once). The expected head comes from the game's own getHeadIconUrl.
  var validateCount = 0;
  function validatePeople() {
    var gs = findGameComponent();
    if (!gs || !gs.allPeopleData) return;
    var gd = window.__gameDataInst;
    gs.allPeopleData.forEach(function (c) {
      var p = c && c.peopleData;
      if (!c || !c.node || !c.node.isValid || !p) return;
      var fixes = [];
      if (typeof p.nl !== "number" || !isFinite(p.nl) || p.nl < 0) { p.nl = 0; fixes.push("tuổi"); }
      ["zs", "qs", "wl", "jk", "xq"].forEach(function (k) {
        if (typeof p[k] !== "number" || !isFinite(p[k])) { p[k] = 0; fixes.push(k); }
        else if (p[k] < 0) { p[k] = 0; fixes.push(k + " âm"); }
      });
      if (p.xb !== "男" && p.xb !== "女") fixes.push("giới tính lạ: " + p.xb);
      if (!p.xs || !p.mz) fixes.push("thiếu tên");
      if (gd && gd.getHeadIconUrl) {
        var expected = gd.getHeadIconUrl(p);
        if (c._headKey !== expected) {
          if (c._headKey !== undefined && c.updatePeople) { c.updatePeople(); fixes.push("ảnh đầu"); }
          c._headKey = expected;
        }
      }
      if (fixes.length && (c._lastFix || "") !== fixes.join(", ")) {
        c._lastFix = fixes.join(", ");
        console.warn("[TuTien] kiểm tra nhân vật " + (p.xs || "?") + ": " + c._lastFix);
      }
    });
  }
  // The card is redrawn by the game only when its data is loaded, so a cultivator who just reached a new realm
  // keeps the old card. Each tick, any card whose realm changed is updated, and the Hóa Thần head is put back
  // if the game set its own head again.
  // Size to keep a node at: its own size, or the size of the sprite it showed before (a node can start at 0x0).
  function sizeOf(node, sp) {
    var w = node.width, h = node.height;
    if (!(w > 0 && h > 0) && sp && sp.spriteFrame) {
      var o = sp.spriteFrame.getOriginalSize();
      w = o.width; h = o.height;
    }
    if (!(w > 0 && h > 0)) { w = 200; h = 200; }
    return { w: w, h: h };
  }
  // The card background is the card node's own Sprite (the game's person card has no bgSpr field).
  function cardBg(v) {
    if (!v) return null;
    if (v.bgSpr) return v.bgSpr;
    var sp = v.node && v.node.isValid && v.node.getComponent(cc.Sprite);
    return sp || null;
  }
  // Every person card the game creates registers here (the parent list misses some cards, e.g. children).
  var cardRegistry = [];
  function onCardInit(c) { if (c && cardRegistry.indexOf(c) < 0) cardRegistry.push(c); }
  // Every person card in the scene (the parent list misses some cards, e.g. children), found by walking the scene.
  function allCardComps() {
    var out = [], seen = [];
    cardRegistry = cardRegistry.filter(function (c) { return c && c.node && c.node.isValid; });
    cardRegistry.forEach(function (c) { if (seen.indexOf(c) < 0) { seen.push(c); out.push(c); } });
    (function walk(n) {
      if (!n) return;
      (n._components || []).forEach(function (c) {
        if (c && c.peopleData && seen.indexOf(c) < 0) { seen.push(c); out.push(c); }
      });
      (n.children || []).forEach(walk);
    })(cc.director.getScene());
    return out;
  }
  function refreshCultivationCards() {
    preloadHoaAssets();
    hideWelfareOnTimer();
    allCardComps().forEach(function (c) { try { guardCard(c); } catch (eG) {} });
    var cards = allCardComps();
    var gsl = findGameComponent();
    if (gsl && gsl.allPeopleData) gsl.allPeopleData.forEach(function (c) { if (c && cards.indexOf(c) < 0) cards.push(c); });
    if (!cards.length) return;
    cards.forEach(function (c) {
      if (!c || !c.node || !c.node.isValid) return;
      if (c._tuProfile) return;
      var p = c.peopleData;
      var m = p && p.tuTien && p.tuTien.active ? majorOf(p.tuTien) : -1;
      if (c._tuMajorShown !== m) { c._tuMajorShown = m; recolorCard(c); return; }
      // The game re-draws the avatar when it refreshes a card; put the Hóa Thần avatar back if it changed.
      // Thẻ Hóa Thần dùng khung thẻ gốc của game (không có chữ ghép sẵn), nên giữ nhãn chữ của game hiển thị.
      var labelKeys = ["nameLb", "ageLb", "shouRuLb"];
      labelKeys.forEach(function (k) {
        var l = c[k];
        if (l && l.node && l.node.isValid) l.node.active = true;
      });
      // The game can redraw the card and put its own frame back: re-apply the Hóa Thần frame at once.
      if (m >= 4 && p && cardBg(c)) {
        var framePath = p.xb !== "女" ? "texture/UI/男卡片1" : "texture/UI/女卡片1";
        var hf = hoaFrames[framePath];
        if (hf && cardBg(c).spriteFrame !== hf) setHoaFrame(c, hf);
        else if (!hf) loadHoaFrame(framePath, function () {});
      }
      if (m >= 4 && c.iconSpr && p) {
        var headFile = p.xb !== "女" ? "head_hoathan_nam.png" : "head_hoathan_nu.png";
        var isp = c.iconSpr.getComponent && c.iconSpr.getComponent(cc.Sprite);
        var hf = hoaHeads[headFile];
        if (isp && hf && isp.spriteFrame !== hf) setHoaHead(c, hf);
        else if (isp && !hf) loadHoaHead(headFile, function () {});
      }
      // Trúc Cơ to Kim Đan: the game can redraw the card and put its blue frame back, so re-apply the gold frame.
      if (m >= 1 && m < 4 && cardBg(c)) {
        if (!goldCardFrame) loadGoldCard(function () {});
        if (goldCardFrame && cardBg(c).spriteFrame !== goldCardFrame) {
          cardBg(c).spriteFrame = goldCardFrame;
          cardBg(c).node.color = new cc.Color(255, 255, 255, 255);
        }
      }
      if (m >= 4 && c.iconSpr && c._tuHeadFrame !== c.iconSpr.getComponent(cc.Sprite).spriteFrame) {
        var nam = p.xb !== "女";
        var h = hoaHeads[nam ? "head_hoathan_nam.png" : "head_hoathan_nu.png"];
        if (h) { setHoaHead(c, h); c._tuHeadFrame = c.iconSpr.getComponent(cc.Sprite).spriteFrame; }
      }
    });
  }
  function recolorCard(view) {
    if (!view || !cardBg(view) || !cardBg(view).spriteFrame) return;
    var pd = view._peopleData || view.peopleData;
    if (pd && pd.tuTien && pd.tuTien.active && majorOf(pd.tuTien) >= 4) {
      applyHoaThan(view, pd);
      return;
    }
    // Below Hóa Thần: the game's own head and background come back.
    if (view._origBg && cardBg(view)) {
      cardBg(view).sizeMode = cc.Sprite.SizeMode.TRIMMED;
      cardBg(view).node.setContentSize(view._origBg.w, view._origBg.h);
      view._origBg = null;
    }
    if (view._origIcon && view.iconSpr) {
      var tr = view._origIconTr;
      var rc = view.iconSpr.getComponent ? view.iconSpr.getComponent(cc.Sprite) : null;
      var rt = rc && rc.node;
      if (rt && tr) {
        rt.anchorX = tr.ax; rt.anchorY = tr.ay;
        rt.setPosition(tr.x, tr.y);
        rt.scaleX = tr.sx; rt.scaleY = tr.sy;
      }
      if (rt) rt.setContentSize(view._origIcon.w, view._origIcon.h);
      view._origIcon = null; view._origIconTr = null;
    }
    if (!isCultivatorFromTrucCo(pd)) return;
    loadGoldCard(function (frame) {
      if (!view.node || !view.node.isValid || !cardBg(view)) return;
      if (frame) {
        cardBg(view).spriteFrame = frame;
        cardBg(view).node.color = new cc.Color(255, 255, 255, 255);
        return;
      }
      var nf = null;
      try { nf = goldFrameOf(cardBg(view).spriteFrame); } catch (e) { nf = null; }
      if (nf && nf !== cardBg(view).spriteFrame) {
        cardBg(view).spriteFrame = nf;
        cardBg(view).node.color = new cc.Color(255, 255, 255, 255);
      } else {
        cardBg(view).node.color = isKimDanOrAbove(pd) ? new cc.Color(255, 200, 60, 255) : new cc.Color(255, 228, 130, 255);
      }
    });
  }
  // The bottom bar's backdrop is removed; its buttons (direct children with a Button) stay.
  function hideBottomBackdrop(gs) {
    var root = gs && gs.node && gs.node.getChildByName("bottomNode");
    if (!root || root.__tuBgHidden) return;
    root.__tuBgHidden = true;
    var own = root.getComponent(cc.Sprite);
    if (own) own.enabled = false;
    root.children.forEach(function (c) {
      if (c.getComponent(cc.Button) || c.getComponent(cc.Label)) return;
      var sp = c.getComponent(cc.Sprite);
      if (sp) sp.enabled = false;
    });
  }

  // ---- Hooks ------------------------------------------------------------------------------
  function flags() {
    var d = window.__playerData && window.__playerData._data;
    if (!d) return {};
    if (!d.tuFlags) d.tuFlags = { twins: false, genius: false };
    return d.tuFlags;
  }
  function onResult(p, r) {
    try { syncTree(); } catch (eSr) { console.error("[TuTien] sync", eSr); }
    if (!r) return;
    if (EXPEL_RESULTS[r.id] && p) { expel(p); return; }     // the target leaves the family
    if (!alive(p)) return;
    if (r.id === TWIN_RESULT) { flags().twins = true; return; }
    if (r.id === OPP_TU_TIEN) {                       // accept: drop the career, start cultivation
      if (p.tuTien) return;
      var prevCareer = { zyid: p.zyid, zydj: p.zydj };   // kept so that giving up cultivation can restore it
      if (p.zyid !== undefined && p.zyid !== -1) { p.zyid = -1; logLi(p, "Từ bỏ nghề hiện tại."); }
      var ann = grantCultivation(p);
      if (p.tuTien) p.tuTien.prevCareer = prevCareer;
      if (ann) { r.biaoTi = ann.title; r.neiRong = ann.text; }   // the result screen shows the root
      return;
    }
    if (ROOT_REVEAL_RESULTS[r.id]) {                   // awakened root, or the sect test

      if (p.tuTien) return;
      var annR = grantCultivation(p);
      if (annR) { r.biaoTi = annR.title; r.neiRong = annR.text; }
      return;
    }
    if (r.id === OPP_LAM_NGHE) { passHoaDien(p); logLi(p, "Tiếp tục làm nghề."); return; }
    if (r.id === ADOPT_YES) { adoptChild(p); return; }
    if (r.id === ADOPT_NO) { logLi(p, "Không được nhận nuôi, ở lại gia tộc."); return; }
    if (REVOLT_ACCEPT[r.id]) {                        // lật đổ Hoàng quyền chosen
      p.revoltDone = REVOLT_ACCEPT[r.id];
      logLi(p, "Khởi binh lật đổ Hoàng quyền (" + REVOLT_ACCEPT[r.id] + ").");
      return;
    }
    var t = p.tuTien;
    if ((r.id === TRIB_RESULT.pass || r.id === TRIB_RESULT.phi) && t && t.active) {
      t.progress = Math.max(0, t.progress - needOf(t.stage));   // the tribulation uses the surplus
      t.tribPending = false;
      advance(t, p);
      logLi(p, r.id === TRIB_RESULT.phi ? "Vượt thiên kiếp, phi thăng lên tiên giới."
                                         : "Vượt thiên kiếp, đạt " + label(t) + ".");
      return;
    }
    if (r.id === TRIB_RESULT.fail && t && t.active) {          // back to the first stage of this realm
      t.stage = firstStageOf(majorOf(t));
      t.progress = 0;
      t.tribPending = false;
      logLi(p, "Thiên kiếp thất bại. Tu vi quay về " + label(t) + ", tiếp tục tu luyện.");
      return;
    }
    if (r.id === TRIB_POSTPONE && t && t.active) {    // postpone: try again later
      t.tribPending = false;
      t.postponeUntil = t.cult + POSTPONE_YEARS;
      logLi(p, "Hoãn độ kiếp, tăng thêm thực lực.");
      return;
    }
    if (STARTER_RESULTS[r.id] && !t) grantCultivation(p);   // event 007: linh căn awakened
    if (r.id === PHE_BODY && t && t.active) {               // phế phẩm: give up the root, train the body
      t.path = "luyen_the";
      logLi(p, "Bỏ linh căn phế phẩm, chuyển sang thể tu.");
    }
    if (r.id === PHE_WANDER && t && t.active) logLi(p, "Rời gia tộc, phiêu bạt giang hồ.");
    if (r.id === PHE_REVOLT && t && t.active) {
      p.revoltDone = "khởi nghĩa";
      logLi(p, "Nổi dậy khởi nghĩa chống triều đình.");
    }
  }

  var OPEN_TO_ALL = {};
  function allowEvent(p, g) {
    // Expulsion events ("Trục xuất") only fire after their precursor succeeded; otherwise the
    // selector skips them and picks other events.
    if (g && EXPEL_NEEDS[g.id] !== undefined) return expelReady(g.id);
    if (g && OPEN_TO_ALL[g.id]) return true;
    if (!g || g.chuFaTiaoJian !== TAG_TU) return false;
    if (!(p && p.tuTien && p.tuTien.active && p.tuTien.path === "linh_can" && alive(p))) return false;
    return eventAllowed(g.id, p.tuTien, livingCount());
  }

  // True when some child (a person, or a couple node holding children) is still alive.
  function hasLivingHeir(list) {
    return (list || []).some(function (cn) {
      if (!cn) return false;
      if (cn.isCouple) return hasLivingHeir(cn.c);
      return !!cn.p && cn.p.zt !== "死亡";
    });
  }

  // ---- Thánh địa ------------------------------------------------------------------------
  // A cultivator who enters a sacred land has no career, so the income reads +0 lượng / tháng.
  // The family receives a lump sum from the sacred land now and then.
  // Entry is decided at the root reveal (see grantCultivation).
  function joinSect(p) {
    var t = p && p.tuTien;
    if (!t || !t.active || p.thanhDia || !alive(p)) return false;
    var pdata = window.__playerData;
    p.thanhDia = { since: (pdata && pdata._data && pdata._data.year) || 0 };
    p.zyid = -1; p.zydj = 0; p.zysy = 0; p.shouRuAdd = 0;
    logLi(p, "Gia nhập thánh địa.");
    return true;
  }
  // ---- Gặp gỡ / yêu đương: người yêu cùng cảnh giới ----------------------------------------
  // Events of type 相遇 (encounter), 成亲 (marriage), 怀孕, 生娃, 取名字 (the romance/family line).
  var ROMANCE_IDS = {};
  [1,2,3,4,5,6,7,8,9,10,11,12,13,218,219,220].forEach(function (k) { ROMANCE_IDS[k] = true; });
  for (var rk = 5001; rk <= 5029; rk++) ROMANCE_IDS[rk] = true;
  for (var rk2 = 5808; rk2 <= 5812; rk2++) ROMANCE_IDS[rk2] = true;
  var PARTNER_MATCH_CHANCE = 0.9;   // 90%: a cultivator of the same realm or one realm away; else a mortal
  // Called by the game right after it creates a new partner for an encounter (triggerSpecialEvent).
  function matchPartner(holder, partner) {
    if (!holder || !partner || !holder.tuTien || !holder.tuTien.active) return;
    var hm = majorOf(holder.tuTien);
    if (hm < 1) return;                       // Trúc Cơ and up only
    if (Math.random() >= PARTNER_MATCH_CHANCE) return;   // mortal partner
    var cand = [];
    for (var m = hm - 1; m <= hm + 1; m++) if (m >= 0 && m < ASCEND_MAJOR) cand.push(m);
    var major = pick(cand);
    var stage = firstStageOf(major) + rng(0, stagesIn(major) - 1);
    var root = rollRoot();
    var st = newState(root ? "linh_can" : "luyen_the", root);
    st.stage = stage;
    st.v = 2;
    st.life = lifeFor(major) < 0 ? -1 : Math.max(lifeFor(major), 1);
    partner.tuTien = st;
    logLi(partner, "Bắt đầu: " + label(st) + ".");
  }

  // ---- Quà thánh địa -----------------------------------------------------------------------
  // Each year, every living member of a sacred land gets 1 gift (40%: 2 gifts). A gift is gold (金砖) or
  // silver (lượng); gold gifts come 35% less often than silver ones. The reward is added at once and is
  // shown with the game's normal event window, which has a single option: "Nhận".
  var GIFT_GOLD_W = 0.65, GIFT_SILVER_W = 1;     // gold weight is 35% lower than silver
  var GIFT_EVENT_ID = 9990;
  function checkSect(people) {
    var pdata = window.__playerData;
    if (!pdata || !pdata._data || !people) return;
    for (var i = 0; i < people.length; i++) {
      var comp = people[i];
      var p = comp && comp.peopleData;
      if (!p || !alive(p) || !p.tuTien || !p.tuTien.active || !p.thanhDia) continue;
      var n = Math.random() < 0.4 ? 2 : 1;
      for (var k = 0; k < n; k++) {
        var isGold = Math.random() < GIFT_GOLD_W / (GIFT_GOLD_W + GIFT_SILVER_W);
        var g;
        if (isGold) {
          g = { p: p, kind: "gold", amount: 1 + (Math.random() < 0.5 ? 1 : 0) };
        } else {
          var range = SECT_GAIN[(p.tuTien.root && p.tuTien.root.grade) || 5] || SECT_GAIN[5];
          g = { p: p, kind: "silver", amount: Math.round(range[0] + Math.random() * (range[1] - range[0])) };
        }
        grantGift(g);
        showGiftEvent(comp);
      }
    }
  }
  function grantGift(g) {
    var pdata = window.__playerData;
    if (!pdata) return;
    if (g.kind === "gold") { pdata.updateGold(g.amount, true); logLi(g.p, "Thánh địa tặng " + g.amount + " kim tài cho gia tộc."); }
    else { pdata.updateMoney(g.amount, true); logLi(g.p, "Thánh địa tặng " + g.amount + " lượng cho gia tộc."); }
  }
  // Queues the gift event for this member in the game's own event queue.
  function showGiftEvent(comp) {
    var gs = findGameComponent();
    if (!gs || !gs.eventDataQueue) return;
    gs.eventDataQueue.unshift({ peopleCon: comp, treeNodeData: comp._treeNodeData,
                                event_id: GIFT_EVENT_ID, spouseData: void 0, childData: void 0 });
    try { if (typeof gs.checkEventDataQueue === "function") gs.checkEventDataQueue(); } catch (e) {
      console.error("[TuTien] gift event failed: " + e);
    }
  }
  // The daily welfare (每日福利) button is removed for good: it is hidden again on a timer,
  // so it cannot come back when the main screen is redrawn.
  var lastWelfareHide = 0;
  function hideWelfareOnTimer() {
    var now = Date.now();
    if (now - lastWelfareHide < 1000) return;
    lastWelfareHide = now;
    try { hideDailyWelfare(cc.director.getScene()); } catch (eW) {}
  }


  // Sets a spouse on a tree node. A dead previous spouse is kept as the node's history, and the
  // new spouse must not share the previous spouse's surname.
  function setSpouse(node, sp) {
    if (!node || !sp) return;
    var cur = node.s;
    if (cur && cur !== sp && sp.xs === cur.xs) {
      var g = window.__gameDataInst;
      for (var k = 0; g && k < 30; k++) {
        var r = g.radromName("", sp.xb === "女" ? 2 : 1);
        if (r && r.xing && r.xing !== cur.xs) { sp.xs = r.xing; break; }
      }
    }
    if (cur && cur !== sp && !alive(cur)) {
      node.ex = node.ex || [];
      node.ex.push(cur);
    }
    node.s = sp;
    // The game emits AddSpouseNode right after this call (dealResult) and draws the spouse itself.
    // Refreshing the couple here as well would move the card twice, so only the data is set here.
  }

  // ---- Expulsion events: precursor required -----------------------------------------------
  // 6087 Đứa trẻ bị nguyền rủa   needs a child born this year (set by the birth code)
  // 6099 Thiên tài tự phế tu vi  needs a living genius (cultivator with root grade >= 6)
  // 6027 Tàn hồn cổ tiên         needs a living cultivator at Nguyên Anh or above
  var EXPEL_NEEDS = { 6087: "birth", 6099: "genius", 6027: "nguyenAnh", 9983: "birth", 9984: "birth", 9985: "genius", 9986: "genius", 9987: "nguyenAnh", 9988: "nguyenAnh" };
  var GENIUS_GRADE = 6;
  function livingPeople() {
    var gs = findGameComponent();
    if (!gs || !gs.allPeopleData) return [];
    return gs.allPeopleData.map(function (c) { return c && c.peopleData; }).filter(function (p) { return alive(p); });
  }
  function expelReady(id) {
    var need = EXPEL_NEEDS[id];
    var pd = getPdata();
    var year = pd && pd._data ? pd._data.year : 0;
    if (need === "birth") return !!window.__lastBirth && window.__lastBirth.year === year && window.__lastBirth.n >= 1;
    var ps = livingPeople();
    if (need === "genius") return ps.some(function (p) {
      return p.tuTien && p.tuTien.active && p.tuTien.root && p.tuTien.root.grade >= GENIUS_GRADE;
    });
    if (need === "nguyenAnh") return ps.some(function (p) {
      return p.tuTien && p.tuTien.active && p.tuTien.stage != null && STAGES[p.tuTien.stage].major >= 3;
    });
    return false;
  }

  // ---- Family tree sync -------------------------------------------------
  function getPdata() {
    var mgr = window.__hoaDienMgr || window.__playerData;
    return mgr && (mgr._data ? mgr : mgr._p_data);
  }
  function getFam() {
    var pd = getPdata();
    return pd && pd._data ? pd._data.familyData : null;
  }
  // The node holder (p) must be alive. If p is dead and the spouse is alive, the dead one moves to history.
  function normalizeNode(n) {
    if (!n) return;
    if (n.p && n.s && !alive(n.p) && alive(n.s)) {
      n.ex = n.ex || [];
      n.ex.unshift(n.p);
      n.p = n.s;
      n.s = undefined;
    }
    (n.c || []).forEach(normalizeNode);
  }
  function treeSig(n) {
    if (!n) return "-";
    var p = n.p || {}, s = n.s || {};
    var ex = (n.ex || []).map(function (x) { return (x.xs || "") + (x.mz || "") + (x.zt || ""); }).join("|");
    return [p.xs, p.mz, p.zt, s.xs, s.mz, s.zt, ex, (n.c || []).map(treeSig).join(",")].join("#");
  }
  var lastSig = null;
  function syncTree() {
    var fam = getFam();
    if (!fam) return;
    var sig = treeSig(fam);
    if (lastSig === null) { lastSig = sig; return; }
    if (sig !== lastSig) requestRedraw();
  }
  function requestRedraw() {
    window.__treeDirty = true;
    pumpRedraw();
  }
  // Redraw as soon as no event layer is open, so the tree updates at once.
  function pumpRedraw() {
    if (!window.__treeDirty) return;
    var ui = window.__cUI;
    if (ui && ui.getLayerList && ui.getLayerList().length > 0) { setTimeout(pumpRedraw, 300); return; }
    // Wait while the game's mask is up: an event is panning the camera to a family card, and a tree
    // rebuild would destroy the card it is moving to (the camera then jumps to a stale position).
    var gsM = findGameComponent();
    if (gsM && gsM.maskNode && gsM.maskNode.active) { setTimeout(pumpRedraw, 300); return; }
    window.__treeDirty = false;
    var fam = getFam();
    if (fam) {
      normalizeNode(fam);
      lastSig = treeSig(fam);
      var pd = getPdata();
      if (pd && pd.saveData) pd.saveData();
    }
    try { redrawFamilyTree(); } catch (eR) { console.error("[TuTien] redraw", eR); }
    setTimeout(drawCoupleLines, 1200);
  }
  // Horizontal lines inside each couple row: [dead spouses..., holder, spouse].
  function drawCoupleLines() {
    var gs = findGameComponent();
    if (!gs || !gs.graphicsRoot || !gs.allTreeRootCons) return;
    var g = gs.graphicsRoot;
    var space = g.node;
    g.strokeColor = cc.color(35, 121, 143, 255);
    gs.allTreeRootCons.forEach(function (c) {
      if (!c || !c.people || !c.people.isValid) return;
      var row = (c.exCards || []).slice();
      row.push(c.people);
      if (c.spouse && c.spouse.active) row.push(c.spouse);
      for (var i = 0; i < row.length - 1; i++) {
        var a = row[i], b = row[i + 1];
        var pa = space.convertToNodeSpaceAR(a.convertToWorldSpaceAR(cc.v2(a.width / 2, 0)));
        var pb = space.convertToNodeSpaceAR(b.convertToWorldSpaceAR(cc.v2(-b.width / 2, 0)));
        g.moveTo(pa.x, pa.y);
        g.lineTo(pb.x, pb.y);
      }
    });
    g.stroke();
  }

  // Family head couple (familyData.p / familyData.s). Runs once a year.
  //  - Both parents dead and a child is alive: two adoptive parents (a man and a woman) take their place.
  //  - One spouse dead, the other alive: the survivor remarries a new partner of the opposite sex.
  // A living child who was adopted (adoptFather set by adoptChild), searched through the whole tree.
  function findAdoptedChild(node) {
    if (!node || !node.c) return null;
    for (var i = 0; i < node.c.length; i++) {
      var cn = node.c[i];
      if (!cn) continue;
      if (!cn.isCouple && cn.p && cn.p.adoptFather && alive(cn.p)) return cn.p;
      var deeper = findAdoptedChild(cn);
      if (deeper) return deeper;
    }
    return null;
  }
  function checkFamily() {
    var g = window.__gameDataInst;
    var mgr = window.__hoaDienMgr || window.__playerData;
    var pdata = mgr && (mgr._data ? mgr : mgr._p_data);
    if (!g || !pdata || !pdata._data) return;
    var fam = pdata._data.familyData;
    if (!fam || !fam.p) return;
    if (canonicalPeople(fam, findGameComponent())) pdata.saveData();
    if (purgePhantoms(fam)) { console.warn("[TuTien] đã xóa nhân vật ảo"); pdata.saveData(); }
    var surname = fam.p.xs;
    // Repair people created by earlier builds with the default birth year (2020, a future year here):
    // a birth year after the current year gives a negative age. Set them to a 30-year-old adult.
    var nowYear = pdata._data.year || 1000;
    function fixAge(x) { if (x && x.sry > nowYear) { x.sry = nowYear - 30; x.xynf = x.sry; } }
    fixAge(fam.p); fixAge(fam.s);
    (fam.c || []).forEach(function (cn) { if (cn) { fixAge(cn.p); fixAge(cn.s); } });
    // Adoptive parents are created only by the adoption event (adoptChild), never here.
    return;
  }


  // ---- Dọn nhân vật ảo -------------------------------------------------------------------
  // A phantom member is the same person object placed twice in the family tree, or a copy with
  // exactly the same data. Its first occurrence (in tree order) is kept; every other reference is
  // removed from familyData, so the tree is drawn without it and it stays gone after a reload.
  function personSig(p) {
    try {
      return JSON.stringify(p, function (k, v) {
        if (k === "cyHolder" || k === "cyPassed" || k === "revoltSeen" || k.indexOf("__") === 0) return undefined;
        return v;
      });
    } catch (e) { return null; }
  }
  function purgePhantoms(fam) {
    if (!fam || !fam.p) return 0;
    var seenObj = new Set(), seenSig = {}, removed = 0;
    function isPhantom(p) {
      if (!p) return false;
      if (seenObj.has(p)) return true;
      var sig = personSig(p);
      if (sig && seenSig[sig]) return true;
      seenObj.add(p);
      if (sig) seenSig[sig] = true;
      return false;
    }
    // The head couple is always real: claim it first.
    isPhantom(fam.p); isPhantom(fam.s);
    function walk(node) {
      if (!node || !node.c) return;
      node.c = node.c.filter(function (cn) {
        if (!cn) return false;
        if (cn.isCouple) {
          if (isPhantom(cn.p)) { cn.p = null; removed++; }
          if (isPhantom(cn.s)) { cn.s = null; removed++; }
          walk(cn);
          return !!(cn.p || cn.s) || (cn.c && cn.c.length > 0);
        }
        if (isPhantom(cn.p)) { removed++; return false; }
        walk(cn);
        return true;
      });
    }
    walk(fam);
    return removed;
  }

  // Edits the family tree in place to match familyData. The game's full rebuild (removeAllChildren +
  // createTreeRootNode) is not used: each view node whose data is gone (a phantom) is destroyed, each
  // missing direct child gets one view added with the game's own addChild, and the lines are redrawn.
  function collectTreeNodes(fam) {
    var list = [];
    (function walk(n) {
      if (!n || !n.c) return;
      n.c.forEach(function (cn) {
        if (!cn) return;
        list.push({ node: cn, parent: n });
        walk(cn);
      });
    })(fam);
    return list;
  }



  // ---- Họ của con: theo bố; nếu không có bố thì theo mẹ ----------------------------------------
  // The child takes the surname of the father of the couple it belongs to (the living male if there is
  // one, otherwise the male who is there). If there is no father, the mother's surname is used. When the
  // mother remarries, the new husband becomes the father, so the children follow his surname.
  function applyChildSurnames(fam) {
    var changed = 0;
    (function walk(node) {
      if (!node || !node.c) return;
      var partners = [node.p, node.s].filter(function (x) { return !!x; });
      var males = partners.filter(function (x) { return x.xb !== "女"; });
      var females = partners.filter(function (x) { return x.xb === "女"; });
      var father = males.filter(alive)[0] || males[0] || null;
      var mother = females.filter(alive)[0] || females[0] || null;
      var target = father ? father.xs : (mother ? mother.xs : null);
      node.c.forEach(function (cn) {
        if (!cn) return;
        if (cn.isCouple) { walk(cn); return; }
        if (cn.p && target && cn.p.xs !== target) { cn.p.xs = target; changed++; }
        walk(cn);
      });
    })(fam);
    return changed;
  }

  // ---- Một người, một đối tượng -------------------------------------------------------------
  // The game keeps no person id, and a save that is read back can split one person into copies (the
  // same person as a spouse in one place and as a child in another). Every person gets a tuId, which is
  // saved with the person. All references to the same tuId are then replaced by one object. A save from
  // before this rule is merged once, by name and gender inside the family, and then marked as done.
  function newTuId() { return "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function canonicalPeople(fam, gs) {
    if (!fam || !fam.p) return 0;
    var migrate = !fam.tuMigrated;
    var legacy = {}, byId = {}, fixed = 0;
    function visit(x) {
      if (!x) return x;
      if (!x.tuId) {
        if (migrate && (x.nl || 0) > 1 && x.mz) {
          var key = (x.xs || "") + "|" + (x.mz || "") + "|" + (x.xb || "");
          if (!legacy[key]) legacy[key] = newTuId();
          x.tuId = legacy[key];
        } else {
          x.tuId = newTuId();
        }
      }
      if (!byId[x.tuId]) byId[x.tuId] = x;
      return byId[x.tuId];
    }
    (function walk(node) {
      if (!node) return;
      ["p", "s"].forEach(function (k) {
        if (node[k]) { var c = visit(node[k]); if (c !== node[k]) { node[k] = c; fixed++; } }
      });
      if (node.ex) node.ex = node.ex.map(function (x) {
        if (!x) return x;
        var c = visit(x); if (c !== x) fixed++; return c;
      });
      if (node.c) node.c.forEach(function (cn) { if (cn) walk(cn); });
    })(fam);
    fam.tuMigrated = true;
    // The game's own person cards point at the same objects, so they follow the canonical one too.
    if (gs && gs.allPeopleData) {
      gs.allPeopleData.forEach(function (c) {
        var d = c && c.peopleData;
        if (d && d.tuId && byId[d.tuId] && byId[d.tuId] !== d) { c.peopleData = byId[d.tuId]; fixed++; }
      });
    }
    return fixed;
  }

  // Refresh one view's cards from its data, the way the game's own initTreeNodeData does (initData on
  // the person card, then spouse or ex-spouse display). Only this view is touched; nothing is rebuilt.
  // What a couple's cards show: who is in it, whether each is alive, and the ex-spouses.
  function cardSig(node) {
    if (!node) return "";
    var p = node.p || {}, sp = node.s || {};
    var ex = (node.ex || []).map(function (x) { return (x && (x.xs || "") + (x.mz || "") + (x.zt || "")) ; }).join("|");
    return [p.xs, p.mz, p.zt, sp.xs, sp.mz, sp.zt, ex].join("#");
  }
  // Clears the lines and draws the family lines plus the couple lines, after the layout has settled.
  function redrawLinesSoon(gs, delay) {
    setTimeout(function () {
      try {
        if (!gs || !gs.graphicsRoot || !gs.familyRoot) return;
        gs.graphicsRoot.clear();
        gs.drawLineFromParentToChildren(gs.familyRoot.children[0], true);
        drawCoupleLines();
      } catch (e) { console.error("[TuTien] redraw lines", e); }
    }, delay || 600);
  }

  function refreshView(comp) {
    var node = comp && comp.treeNodeData;
    if (!node || !comp.people || !comp.people.isValid) return;
    var card = comp.people.getComponents(cc.Component).filter(function (c) { return c && typeof c.initData === "function"; })[0];
    if (card) { card.initData(node.p); card._treeNodeData = node; }
    if (node.s) { if (comp.showSpouseNode) comp.showSpouseNode(); }
    else if (comp.showExSpouses) comp.showExSpouses();
    comp._tuShown = { p: node.p, s: node.s, sig: cardSig(node) };
    redrawLinesSoon(findGameComponent(), 600);
  }
  function viewOf(gs, node) {
    if (!gs || !gs.allTreeRootCons) return null;
    for (var i = 0; i < gs.allTreeRootCons.length; i++) {
      var c = gs.allTreeRootCons[i];
      if (c && c.treeNodeData === node && c.node && c.node.isValid) return c;
    }
    return null;
  }

  // Edits the family tree in place to match familyData:
  //  1. a view whose data is gone (phantom) is destroyed;
  //  2. a view whose couple (p/s) changed has only its cards refreshed;
  //  3. a view that is missing is created at once; a view whose data moved to another parent is re-parented;
  //  4. lines are redrawn once.
  // Adopted children belong to the adoptive couple (the family head), so they sit in its row with its own children.
  function rehomeAdopted(fam) {
    if (!fam || !fam.p || !fam.p.adoptive || !fam.c) return 0;
    var moved = 0;
    fam.c.slice().forEach(function (bio) {
      if (!bio || !bio.isCouple || !bio.c) return;
      var keep = [];
      bio.c.forEach(function (cn) {
        if (cn && !cn.isCouple && cn.p && cn.p.adoptFather && alive(cn.p)) { fam.c.push(cn); moved++; }
        else keep.push(cn);
      });
      bio.c = keep;
    });
    return moved;
  }

  function syncTreeView(fam) {
    var gs = findGameComponent();
    if (!gs || !gs.familyRoot || !gs.allTreeRootCons || !fam) return false;
    rehomeAdopted(fam);
    var changed = false, layoutParents = [];

    // 0. The game registers a new view in allTreeRootCons only on its first frame (start()). Until then the
    // view is already under its parent. Adopt such views, and drop a second view of a person who has one.
    var registered = gs.allTreeRootCons.filter(function (c) { return c && c.node && c.node.isValid; });
    var claimed = new Set();
    registered.forEach(function (c) { if (c.treeNodeData) claimed.add(c.treeNodeData); });
    registered.slice().forEach(function (c) {
      if (!c.childrenRoot || !c.childrenRoot.isValid) return;
      c.childrenRoot.children.slice().forEach(function (k) {
        var kc = k.getComponent(c.constructor);
        if (!kc || !kc.treeNodeData || registered.indexOf(kc) >= 0) return;
        if (claimed.has(kc.treeNodeData)) { k.destroy(); changed = true; return; }
        claimed.add(kc.treeNodeData);
        registered.push(kc);
      });
    });
    gs.allTreeRootCons = registered;

    // 0b. One person, one child card. If a second card (and its data node) exists for a person who already
    // has one, the second is removed from the family data and from the view.
    function dropDataNode(root, target) {
      (function walk(n) {
        if (!n || !n.c) return false;
        var idx = n.c.indexOf(target);
        if (idx >= 0) { n.c.splice(idx, 1); return true; }
        for (var i = 0; i < n.c.length; i++) if (n.c[i] && walk(n.c[i])) return true;
        return false;
      })(root);
    }
    var seenPeople = new Set();
    var unique = [];
    var inTreeNow = new Set(collectTreeNodes(fam).map(function (e) { return e.node; }));
    inTreeNow.add(fam);
    registered.forEach(function (c) {
      var node = c.treeNodeData;
      if (!node || node === fam || node.isCouple) { unique.push(c); return; }
      if (!inTreeNow.has(node)) { unique.push(c); return; }   // a stale view: left for step 1 to remove
      var person = node.p;
      if (!person) { unique.push(c); return; }
      if (seenPeople.has(person)) {
        dropDataNode(fam, node);
        if (c.node && c.node.isValid) c.node.destroy();
        changed = true;
        return;
      }
      seenPeople.add(person);
      unique.push(c);
    });
    registered = unique;
    gs.allTreeRootCons = registered;

    var entries = collectTreeNodes(fam);
    var inData = new Set(); entries.forEach(function (e) { inData.add(e.node); }); inData.add(fam);

    // 1. Remove views whose data no longer exists.
    var kept = [];
    gs.allTreeRootCons.forEach(function (c) {
      if (!c || !c.node || !c.node.isValid) return;
      if (c.treeNodeData && c.treeNodeData !== fam && !inData.has(c.treeNodeData)) {
        if (c.parentTree && layoutParents.indexOf(c.parentTree) < 0) layoutParents.push(c.parentTree);
        c.node.destroy();
        changed = true;
        return;
      }
      kept.push(c);
    });
    gs.allTreeRootCons = kept;
    if (gs.allPeopleData) {
      gs.allPeopleData = gs.allPeopleData.filter(function (c) { return c && c.node && c.node.isValid; });
    }

    // 2. Refresh cards whose couple changed (includes the family head after an adoption).
    kept.forEach(function (c) {
      if (!c.treeNodeData) return;
      var sh = c._tuShown;
      if (!sh || sh.p !== c.treeNodeData.p || sh.s !== c.treeNodeData.s || sh.sig !== cardSig(c.treeNodeData)) { refreshView(c); changed = true; }
    });

    // 3. Create missing views, and re-parent views whose data now sits under another parent.
    var byData = new Map();
    kept.forEach(function (c) { if (c.treeNodeData) byData.set(c.treeNodeData, c); });
    entries.forEach(function (e) {
      var parentView = byData.get(e.parent);
      if (!parentView || !parentView.childrenRoot) return;
      var comp = byData.get(e.node);
      if (comp) {
        if (comp.parentTree !== parentView && comp.node && comp.node.isValid) {
          var oldParent = comp.parentTree;
          comp.node.parent = parentView.childrenRoot;
          comp.initParent(parentView);
          if (oldParent && layoutParents.indexOf(oldParent) < 0) layoutParents.push(oldParent);
          layoutParents.push(parentView);
          changed = true;
        }
        return;
      }
      if (!gs.treeRootPrefab) return;
      var n = cc.instantiate(gs.treeRootPrefab);
      n.parent = parentView.childrenRoot;
      var newComp = n.getComponent(parentView.constructor);
      if (!newComp) { n.destroy(); return; }
      newComp.initParent(parentView);
      newComp.initTreeNodeData(e.node, 1);
      newComp._tuShown = { p: e.node.p, s: e.node.s, sig: cardSig(e.node) };
      gs.allTreeRootCons.push(newComp);
      byData.set(e.node, newComp);
      layoutParents.push(parentView);
      changed = true;
    });

    // 4. Re-layout the parents that changed, then redraw the lines once.
    layoutParents.forEach(function (pc) { if (pc && pc.node && pc.node.isValid && pc.updateWidth) pc.updateWidth(); });
    if (changed) {
      setTimeout(function () {
        try {
          gs.graphicsRoot.clear();
          gs.drawLineFromParentToChildren(gs.familyRoot.children[0], true);
          drawCoupleLines();
        } catch (e) { console.error("[TuTien] redraw lines", e); }
      }, 600);
    }
    return true;
  }

  function redrawFamilyTree() {
    var pd = getPdata();
    var fam = pd && pd._data && pd._data.familyData;
    var gsNow = findGameComponent();
    if (canonicalPeople(fam, gsNow)) { console.warn("[TuTien] gộp bản sao của một người"); pd.saveData(); }
    if (applyChildSurnames(fam)) pd.saveData();
    if (purgePhantoms(fam)) { console.warn("[TuTien] đã xóa nhân vật ảo khỏi cây gia tộc"); pd.saveData(); }
    return syncTreeView(fam);
  }

  // Removes the daily welfare (每日福利) button from the main screen: it is the node whose label
  // reads 每日福利 (or its Vietnamese form); the button (node with a cc.Button, else the parent) is hidden.
  function hideDailyWelfare(root) {
    if (!root) return;
    var labels = root.getComponentsInChildren(cc.Label);
    for (var i = 0; i < labels.length; i++) {
      var s = labels[i].string || "";
      if (s.indexOf("每日福利") < 0 && !/phúc lợi|Phúc lợi|quà hằng ngày|Quà hằng ngày|quà tặng hàng ngày/i.test(s)) continue;
      // Hide only the button that carries the label. Never hide a parent container: that can take
      // unrelated screens (such as the event menu) down with it.
      var n = labels[i].node, target = null;
      for (var x = n; x && x !== root; x = x.parent) {
        if (x.getComponent(cc.Button)) { target = x; break; }
      }
      if (target) target.active = false;
    }
  }

  // ---- Linh căn: thức tỉnh (đỉnh cấp) và tông môn thử (các cấp còn lại) ------------------
  // Top roots (Thần phẩm and above) awaken on their own between ages 6 and 14: 50% a year before 10,
  // certain at 10. Each child gets this once. The root starts cultivation without a test.
  var ROOT_AWAKEN_EVENT = 9993, ROOT_AWAKEN_RESULT = 9994;
  var ROOT_AWAKEN_MIN = 6, ROOT_AWAKEN_MAX = 14, ROOT_AWAKEN_SURE = 10;
  // Other roots: at 15 a sect recruits disciples. Choosing "Thử linh căn" shows the root like the
  // Ngọc Hòa Điền opportunity pop-up. Children without a root never get this.
  var SECT_TEST_EVENT = 9995, SECT_TEST_RESULT = 9996, SECT_DECLINE_RESULT = 9997;
  var SECT_TEST_AGE = 15;
  var ROOT_REVEAL_RESULTS = {};
  ROOT_REVEAL_RESULTS[ROOT_AWAKEN_RESULT] = true;
  ROOT_REVEAL_RESULTS[SECT_TEST_RESULT] = true;
  OPEN_TO_ALL[ROOT_AWAKEN_EVENT] = true;
  OPEN_TO_ALL[SECT_TEST_EVENT] = true;
  function checkRootAwaken(people, queue) {
    if (!queue || !people) return;
    for (var i = 0; i < people.length; i++) {
      var comp = people[i], p = comp && comp.peopleData;
      if (!p || !alive(p) || p.tuTien || p.rootAwakenDone || !p.spiritRoot) continue;
      if (p.spiritRoot.grade < TOP_ROOT_GRADE) continue;
      var age = p.nl || 0;
      if (age < ROOT_AWAKEN_MIN || age > ROOT_AWAKEN_MAX) continue;
      if (age >= ROOT_AWAKEN_SURE || Math.random() < 0.5) {
        p.rootAwakenDone = true;
        enqueue(queue, comp, ROOT_AWAKEN_EVENT);
      }
    }
  }
  function checkSectTest(people, queue) {
    if (!queue || !people) return;
    for (var i = 0; i < people.length; i++) {
      var comp = people[i], p = comp && comp.peopleData;
      if (!p || !alive(p) || p.tuTien || p.sectTestDone || !p.spiritRoot) continue;
      if ((p.nl || 0) !== SECT_TEST_AGE) continue;
      p.sectTestDone = true;
      enqueue(queue, comp, SECT_TEST_EVENT);
    }
  }

  function onYear(people, year, queue) {
    try { syncTree(); } catch (eS) { console.error("[TuTien] sync", eS); }
    try { checkFamily(); } catch (eFam) { console.error("[TuTien] family", eFam); }
    try { checkSect(people); } catch (eSect) { console.error("[TuTien] sect", eSect); }
    try { hideBottomBackdrop(findGameComponent()); } catch (e0) {}
    if (!people || !queue) return;
    lastLiving = 0; lastCult = 0;
    for (var g0 = 0; g0 < people.length; g0++) {
      var gp = people[g0] && people[g0].peopleData;
      if (gp && gp.tuTien && gp.tuTien.root && gp.tuTien.root.grade >= 8) flags().genius = true;
    }
    for (var n = 0; n < people.length; n++) if (people[n] && alive(people[n].peopleData)) {
      lastLiving++;
      if (people[n].peopleData.tuTien && people[n].peopleData.tuTien.active) lastCult++;
    }
    var holder = updateHolder(people, queue);
    try { autoStartChildren(people); } catch (eAuto) { console.error("[TuTien] auto", eAuto); }
    try { extraCultivationOffers(people, queue); } catch (eOff) { console.error("[TuTien] offer", eOff); }
    checkRevolt(people, queue, holder);
    checkAdoption(people, year, queue);
    try { checkRootAwaken(people, queue); } catch (eRoot) { console.error("[TuTien] root awaken", eRoot); }
    try { checkSectTest(people, queue); } catch (eSect2) { console.error("[TuTien] sect test", eSect2); }
    for (var i2 = 0; i2 < people.length; i2++) {
      var comp = people[i2], p = comp && comp.peopleData;
      if (!alive(p) || !p.tuTien || !p.tuTien.active) continue;
      var t = p.tuTien;
      migrate(t);
      t.cult += 1;
      t.progress += speedOf(t);
      if (t.life >= 0 && t.cult >= t.life) {          // lifespan ends: the game's own death path
        t.active = false;
        logLi(p, "Thọ nguyên cạn ở " + label(t) + ".");
        enqueue(queue, comp, LIFESPAN_EVENT);
        continue;
      }
      // Stat growth through the years (stage-up gains are separate, in advance()).
      var g = statGain(STAGES[t.stage].major);
      ["wl", "zs", "jk"].forEach(function (key) { p[key] = (p[key] || 0) + g[key] * YEARLY_FRACTION; });

      if (isPhe(t) && !t.pheIntro) { t.pheIntro = true; enqueue(queue, comp, PHE_INTRO); continue; }
      if (Math.random() < CULT_EVENT_CHANCE) {
        var ev = pickEvent(t, livingCount());
        if (ev !== null) enqueue(queue, comp, ev);
      }
      // Each tiểu cảnh (stage) is passed as soon as the linh khí is enough, and the surplus carries over,
      // so several stages can be passed in one year. A đại cảnh (major realm) is different: at the end of
      // its last stage the tribulation (thiên kiếp) is raised, and the cultivator waits for it.
      while (t.progress >= needOf(t.stage) && !t.tribPending && t.stage < STAGES.length - 1) {
        var st = STAGES[t.stage];
        if (st.sub === SUBS.length - 1 && st.major < MAJORS.length - 1) {
          // End of Viên mãn: the next realm needs a tribulation (not before a postponement ends).
          if (t.cult >= t.postponeUntil) {
            t.tribPending = true;
            enqueue(queue, comp, tribulationEvent(t));
          }
          break;
        }
        t.progress -= needOf(t.stage);      // the surplus carries over to the next stage
        advance(t, p);
      }
    }
  }

  // Career events (the choice after study, and "người ta chọn từ chính/từ thương") do not apply to
  // someone who has taken up cultivation. Removed from the queue just before it is shown.

  // ---- Sự kiện cần cha / mẹ ------------------------------------------------------------------
  // window.TuTienParentEvents = { eventId: "mother" | "father" | "parent" } lists the events whose choices
  // or results mention mẹ / bố. "mother" needs a living mother, "father" a living father, "parent" at
  // least one living parent. An event not in the table is not checked. The member's parents are the
  // couple node that holds the member as a child; the mother is the female one (xb === "女").
  function isFemale(x) { return !!x && x.xb === "女"; }
  function parentNodeOf(node, p) {
    if (!node || !node.c) return null;
    for (var i = 0; i < node.c.length; i++) {
      var cn = node.c[i];
      if (!cn) continue;
      if (cn.isCouple) {
        if (cn.p === p) return node;
        var deeper = parentNodeOf(cn, p);
        if (deeper) return deeper;
      } else if (cn.p === p) return node;
    }
    return null;
  }
  function hasLivingParent(p, need) {
    var fam = getFam();
    if (!fam || !p || !fam.p) return false;
    var n = parentNodeOf(fam, p);
    if (!n) return false;
    var mother = false, father = false;
    [n.p, n.s].forEach(function (x) {
      if (!x || !alive(x)) return;
      if (isFemale(x)) mother = true; else father = true;
    });
    if (need === "mother") return mother;
    if (need === "father") return father;
    return mother || father;
  }

  function filterQueue(queue) {
    var careers = window.TuTienCareerEvents || [];
    try { syncTree(); } catch (eT) { console.error("[TuTien] sync tick", eT); }
    try { ensureWheelZoom(); } catch (eW) { }
    try { refreshCultivationCards(); } catch (eR) { }
    timeDiagCount = (timeDiagCount + 1) % 120;
    if (timeDiagCount === 0) { try { timeDiag(); } catch (eT) { } }
    validateCount = (validateCount + 1) % 20;
    if (validateCount === 0) { try { validatePeople(); } catch (eV) { console.error("[TuTien] check", eV); } }
    if (!queue) return;
    for (var i2 = queue.length - 1; i2 >= 0; i2--) {
      var q = queue[i2], p = q && q.peopleCon && q.peopleCon.peopleData;
      if (!p) continue;
      // From Trúc Cơ on, a cultivator only meets cultivation events (6000+ and the port's own events),
      // plus the romance/family events below. Ordinary mortal-life events are dropped.
      if (p.tuTien && p.tuTien.active && majorOf(p.tuTien) >= 1 && q.event_id < 6000 && !ROMANCE_IDS[q.event_id]) { queue.splice(i2, 1); continue; }
      if (p.tuTien && p.tuTien.active && careers.indexOf(q.event_id) >= 0) { queue.splice(i2, 1); continue; }
      if (q.event_id === OPP_EVENT && !p.cyHolder && !p.tuOffer) queue.splice(i2, 1);
      if (q.event_id === NAMING_EVENT && !q.childData) {
        var holder = q.treeNodeData || (q.peopleCon && q.peopleCon._treeNodeData);
        var kids = (holder && holder.c || []).filter(function (cn) {
          return cn && !cn.isCouple && cn.p && !cn.p.tuNameEvt && (cn.p.nl || 0) <= 1;
        });
        if (kids.length) { kids[0].p.tuNameEvt = true; q.childData = kids[0].p; }
      }
      var need = (window.TuTienParentEvents || {})[q.event_id];
      if (need && !hasLivingParent(p, need)) { queue.splice(i2, 1); continue; }
    }
  }

  // ---- Test hook: Shift+H -----------------------------------------------------------------
  function findGameComponent() {
    var found = null;
    (function walk(n) {
      if (!n || found) return;
      var comps = n._components || [];
      for (var i2 = 0; i2 < comps.length; i2++) {
        var c = comps[i2];
        if (c && c.allPeopleData && c.eventDataQueue) { found = c; return; }
      }
      n.children.forEach(walk);
    })(cc.director.getScene());
    return found;
  }
  function debugStartYoungest() {
    var g = findGameComponent();
    if (!g) { console.log("[TuTien] no game component yet"); return null; }
    var best = null;
    for (var i2 = 0; i2 < g.allPeopleData.length; i2++) {
      var comp = g.allPeopleData[i2], p = comp && comp.peopleData;
      if (!alive(p)) continue;
      if (!best || birthKey(p) > birthKey(best.p)) best = { comp: comp, p: p };
    }
    if (!best) return null;
    var p = best.p;
    if (!p.tuTien) {
      var root = { kind: "đặc biệt", name: "Hỏa linh căn (test)", grade: 7 };
      p.tuTien = newState("linh_can", root);
      logLi(p, "Thử linh căn: Hỏa linh căn (test), Thiên phẩm.");
      logLi(p, "Bắt đầu: " + label(p.tuTien) + ".");
    }
    lastLiving = 0;
    for (var m = 0; m < g.allPeopleData.length; m++) if (alive(g.allPeopleData[m].peopleData)) lastLiving++;
    var ev = pickEvent(p.tuTien, lastLiving) || 6001;
    g.eventDataQueue.unshift({ peopleCon: best.comp, treeNodeData: best.comp._treeNodeData,
                               event_id: ev, spouseData: void 0, childData: void 0 });
    try { if (typeof g.checkEventDataQueue === "function") g.checkEventDataQueue(); } catch (err) {
      console.error("[TuTien] checkEventDataQueue failed: " + err);
    }
    return { event_id: ev, born: p.sry };
  }
  // Test only: Shift+G swaps the gender of every Hóa Thần cultivator on screen (nam <-> nữ), then redraws the cards.
  function debugFlipHoaGender() {
    var cards = allCardComps(), n = 0;
    cards.forEach(function (c) {
      var p = hoaPersonOf(c);
      if (!p) return;
      p.xb = p.xb === "女" ? "男" : "女";
      n++;
      try { if (c.updatePeople) c.updatePeople(); } catch (eU) {}
    });
    try { refreshCultivationCards(); } catch (eR) {}
    console.log("[TuTien] đổi giới tính " + n + " người Hóa Thần");
    return n;
  }
  if (window.addEventListener) window.addEventListener("keydown", function (e) {
    if (e.shiftKey && (e.key === "H" || e.key === "h") && !e.ctrlKey && !e.altKey) debugStartYoungest();
    if (e.shiftKey && (e.key === "G" || e.key === "g") && !e.ctrlKey && !e.altKey) debugFlipHoaGender();
  });

  // Test only: Shift+G flips the gender of every Hóa Thần person on screen (男 <-> 女), so both avatars and
  // both card frames can be checked without starting a new game.
  function debugFlipHoaGender() {
    var g = findGameComponent();
    var cards = allCardComps();
    if (g && g.allPeopleData) g.allPeopleData.forEach(function (c) { if (c && cards.indexOf(c) < 0) cards.push(c); });
    var n = 0;
    cards.forEach(function (c) {
      var p = hoaPersonOf(c);
      if (!p) return;
      p.xb = p.xb === "女" ? "男" : "女";
      n++;
      try { if (typeof c.updatePeople === "function") c.updatePeople(); } catch (eU) {}
      try { recolorCard(c); } catch (eR) {}
    });
    console.log("[TuTien] test: flipped gender of " + n + " Hóa Thần person(s)");
    return n;
  }
  if (window.addEventListener) window.addEventListener("keydown", function (e) {
    if (e.shiftKey && (e.key === "G" || e.key === "g") && !e.ctrlKey && !e.altKey) debugFlipHoaGender();
  });

  // ---- Safety: a failing hook is logged and skipped, so the event queue never freezes ----------
  function guard(name, fn, fallback) {
    return function () {
      try { return fn.apply(this, arguments); }
      catch (err) { console.error("[TuTien] " + name + " failed:", err); return fallback; }
    };
  }
  var pickTargetSafe = function (people, u) {
    try { return pickTarget(people, u); }
    catch (err) { console.error("[TuTien] pickTarget failed:", err); return u; }
  };
  // Queue-blocking diagnostics: logs why events are waiting (mask, cooldown, open layers, paused timer).
  var blockedTicks = 0;
  // When events wait but no layer is on screen, the mask or the paused timer is left over from an event
  // whose close never ran. After RECOVER_TICKS such ticks the mask is cleared and the timer resumed.
  // The first queued events and who they are for (age, career, realm), so a stuck queue can be traced.
  function queueSummary(queue) {
    if (!queue || !queue.length) return [];
    return queue.slice(0, 5).map(function (q) {
      var p = q.peopleCon && q.peopleCon.peopleData || {};
      return { event: q.event_id, sry: p.sry, zyid: p.zyid, zt: p.zt, cult: !!(p.tuTien && p.tuTien.active) };
    });
  }
  // ---- Shop lock ---------------------------------------------------------------------------
  // A purchase sets the shop's _canPurchase to false and waits for the payment result. Offline there is no
  // result, so the flag stayed false and every purchase in that shop was locked. After PURCHASE_WAIT seconds
  // with no result, the lock is released and the player is told payment is unavailable.
  var PURCHASE_WAIT = 15;
  function guardPurchase(view, nodeName, notify) {
    if (!view || typeof view.scheduleOnce !== "function") return;
    view.scheduleOnce(function () {
      if (view._canPurchase !== false) return;      // the result arrived: nothing to do
      view._canPurchase = true;
      try { if (typeof view._hideBuyingIndicator === "function") view._hideBuyingIndicator(nodeName); } catch (err) {}
      if (typeof notify === "function") notify();
    }, PURCHASE_WAIT);
  }

  // ---- Ngọc Hòa Điền in the treasure shop -------------------------------------------------
  // Added as one more product, a copy of an existing product node, so it looks and behaves like the others.
  // Offline, nothing is charged (the other treasures' prices come from the store, which is not available here).
    function defineHoaDienHolder() {
    if (window.__TuTienHoaDienHolder) return window.__TuTienHoaDienHolder;
    window.__TuTienHoaDienHolder = cc.Class({
      name: "TuTienHoaDienHolder",
      extends: cc.Component,
      methods: {
        onBuyHoaDien: function () { purchaseHoaDien(this._view, this._card); }
      }
    });
    return window.__TuTienHoaDienHolder;
  }

  function addTreasureNode(view, data, def, lc) {
    if (!view || !view.product || !def || !data) return;
    if (data.cjbIds && data.cjbIds.indexOf(HOA_DIEN) >= 0) return;   // already owned: no button
    if (view.product.getChildByName("btnHoaDien")) return;
    var src = view.product.children[0];
    if (!src) return;
    var n = cc.instantiate(src);
    n.name = "btnHoaDien";
    view.product.addChild(n);
    var nameNode = n.getChildByName("name");
    if (nameNode) nameNode.getComponent(cc.Label).string = "Ngọc Hòa Điền";
    var lab = n.getChildByName("laParent") && n.getChildByName("laParent").getChildByName("parent") &&
              n.getChildByName("laParent").getChildByName("parent").getChildByName("name");
    if (lab) lab.getComponent(cc.Label).string = "Chi tiêu mỗi tháng giảm 1 lượng";
    try { if (typeof view.updateIcon === "function") view.updateIcon(def.name, n.getChildByName("icon")); } catch (eIc) {}
    // The copy carries the original product's Button events (onBtnShop), which would buy a product
    // that does not exist and grant nothing. Clear every Button in the copy and wire only our handler.
    var comps = n.getComponentsInChildren(cc.Button);
    if (n.getComponent(cc.Button)) comps.push(n.getComponent(cc.Button));
    for (var c3 = 0; c3 < comps.length; c3++) comps[c3].clickEvents = [];
    // Same click mechanism as the shop's own product buttons: a cc.Button whose ClickEvent calls
    // a component method. (A raw TOUCH_END listener is not what the shop uses, so it was not reliable.)
    var buyNode = n.getChildByName("btnGoumai") || n;
    var holderDef = defineHoaDienHolder();
    var holder = n.getComponent(holderDef) || n.addComponent(holderDef);
    holder._view = view; holder._card = n;
    var btn = buyNode.getComponent(cc.Button) || n.getComponent(cc.Button) || buyNode.addComponent(cc.Button);
    btn.interactable = true; btn.enabled = true; buyNode.active = true; n.active = true;
    var ce = new cc.Component.EventHandler();
    ce.target = n; ce.component = "TuTienHoaDienHolder"; ce.handler = "onBuyHoaDien";
    btn.clickEvents = [ce];
    var priceNode = buyNode.getChildByName("zs_parent") && buyNode.getChildByName("zs_parent").getChildByName("text");
    if (priceNode) priceNode.getComponent(cc.Label).string = "$3.99";
  }
  // Same flow as the other treasures: the card goes to the "buying" state, the purchase completes after
  // PURCHASE_WAIT, then the reward popup shows and the card is removed. Price text is shown like the others.
  function purchaseHoaDien(view, card) {
    if (!view || !card || view._canPurchase === false) return;
    view._canPurchase = false;
    try { if (typeof view._showBuyingIndicator === "function") view._showBuyingIndicator(card.name); } catch (eI) {}
    view.scheduleOnce(function () {
      view._canPurchase = true;
      try { if (typeof view._hideBuyingIndicator === "function") view._hideBuyingIndicator(card.name); } catch (eH) {}
      buyHoaDien(view, card);
    }, PURCHASE_WAIT);
  }

  function buyHoaDien(view, node) {
    var mgr = window.__hoaDienMgr || window.__playerData;
    var pdata = mgr && (mgr._data ? mgr : mgr._p_data);
    if (!pdata || !pdata._data) { console.error("[TuTien] Ngọc Hòa Điền: no player data"); return; }
    var d = pdata._data;
    if (!d.cjbIds) d.cjbIds = [];
    if (d.cjbIds.indexOf(HOA_DIEN) < 0) d.cjbIds.push(HOA_DIEN);
    if (node) node.active = false;
    try { pdata.saveData(); } catch (e1) { console.error("[TuTien] save failed", e1); }
    // Owning it moves the cơ duyên holder rule (same as a granted treasure).
    try { skipAttr(HOA_DIEN, findGameComponent()); } catch (e2) { console.error("[TuTien] holder update failed", e2); }
    // Same reward popup as the other treasures (the game scene owns showBaoBei and allPeopleData).
    try {
      var gs = findGameComponent();
      if (gs && typeof gs.showBaoBei === "function") gs.showBaoBei([HOA_DIEN], []);
    } catch (e3) { console.error("[TuTien] reward popup failed", e3); }
  }

  // Log-only diagnostics: never changes game state. Prints why events wait, and which events they are.
  var noticeShown = false;
  function trace(eventId, p) {
    console.log("[TuTien] dispatch event " + eventId + " sry=" + (p && p.sry) + " zt=" + (p && p.zt) + " zyid=" + (p && p.zyid));
  }
  function diag(queueLen, mask, cd, layers, paused, notify, queue) {
    if (!queueLen) { blockedTicks = 0; noticeShown = false; return; }
    if (!mask && cd <= 0 && !layers && !paused) { blockedTicks = 0; return; }
    blockedTicks++;
    if (blockedTicks === 600 && !noticeShown && typeof notify === "function") {
      noticeShown = true;
      var why = layers ? "có " + layers + " cửa sổ đang mở" : (mask ? "lớp che còn sót" : "đồng hồ đang tạm dừng");
      try { notify("Sự kiện đang chờ: " + why + " (" + queueLen + " sự kiện)"); } catch (err) {}
    }
    if (blockedTicks === 120 || blockedTicks % 1200 === 0)
      console.warn("[TuTien] events waiting for " + blockedTicks + " ticks:", { mask: !!mask, cooldown: cd, layers: layers, paused: paused, queue: queueLen, head: queueSummary(queue) });
  }

  // Twins and triplets: the game's naming event names one child only. When a child is named, every other
  // unnamed baby born the same day gets its own naming event, one after another.
  var namedSet = new WeakSet(), queuedSet = new WeakSet();
  function onNamed(child) {
    if (!child) return;
    namedSet.add(child);
    var gs = findGameComponent();
    if (!gs || !gs.allPeopleData || !gs.eventDataQueue) return;
    var named = null;
    for (var i2 = 0; i2 < gs.allPeopleData.length; i2++) {
      if (gs.allPeopleData[i2] && gs.allPeopleData[i2].peopleData === child) { named = gs.allPeopleData[i2]; break; }
    }
    if (!named) return;
    for (var k = 0; k < gs.allPeopleData.length; k++) {
      var c = gs.allPeopleData[k], p = c && c.peopleData;
      if (!p || p === child || namedSet.has(p) || queuedSet.has(p)) continue;
      if (p.sry !== child.sry || p.srm !== child.srm || p.srd !== child.srd || (p.nl || 0) > 1) continue;
      queuedSet.add(p);
      gs.eventDataQueue.unshift({ peopleCon: named, treeNodeData: named._treeNodeData, event_id: 13,
                                  spouseData: void 0, childData: p });
    }
    try { if (typeof gs.checkEventDataQueue === "function") gs.checkEventDataQueue(); } catch (e) {
      console.error("[TuTien] onNamed: " + e);
    }
  }

  // Bảng thông tin người: game vừa gán avatar mặc định, mình thay bằng avatar + thẻ Hóa Thần nếu đã Hóa Thần.
  function afterDetailHead(view) {
    var p = view && view._tuHeadPerson;
    if (!p || !p.tuTien || !p.tuTien.active || majorOf(p.tuTien) < 4) return;
    var nam = p.xb !== "女";
    var headFile = nam ? "head_hoathan_nam.png" : "head_hoathan_nu.png";
    // Only the avatar changes on the profile page; its background stays the game's own.
    loadHoaHead(headFile, function (h) {
      if (h && view.iconSpr && view.iconSpr.isValid) setHoaHead(view, h);
    });
  }

  // ---- Popup chọn thành viên (xuanQuJiaDingItem) ------------------------------------------
  // The member picker draws each head from menKeRes (the game's own head by name), not through the card code
  // above, so a Hóa Thần member kept the game's head in this popup. Same rule here: Hóa Thần gets the Hóa Thần head.
  function hoaHeadFile(p) { return p.xb !== "女" ? "head_hoathan_nam.png" : "head_hoathan_nu.png"; }
  function isHoaPerson(p) { return !!p && !!p.tuTien && p.tuTien.active && majorOf(p.tuTien) >= 4; }
  function refreshSelectItems() {
    var scene = cc.director.getScene();
    if (!scene) return;
    (function walk(n) {
      if (!n) return;
      (n._components || []).forEach(function (c) {
        if (!c || !c.jiaDingData || !c.headIconSpr || !c.node || !c.node.isValid) return;
        var sp = c.headIconSpr;
        if (!sp.node || !sp.node.isValid) return;
        var p = c.jiaDingData;
        if (!isHoaPerson(p)) return;
        var file = hoaHeadFile(p);
        var hf = hoaHeads[file];
        if (!hf) { loadHoaHead(file, function () {}); return; }
        // Synchronous guard: the game sets its own head in a later callback; this keeps the Hóa Thần head in place.
        if (!sp._tuGuard) guardSprite(c, sp, function () {
          return isHoaPerson(c.jiaDingData) ? (hoaHeads[hoaHeadFile(c.jiaDingData)] || null) : null;
        });
        if (sp.spriteFrame !== hf) {
          if (!c._tuHeadSize && sp.node.width > 0 && sp.node.height > 0) c._tuHeadSize = { w: sp.node.width, h: sp.node.height };
          sp.spriteFrame = hf;
          if (c._tuHeadSize) {
            sp.sizeMode = cc.Sprite.SizeMode.CUSTOM;
            sp.node.setContentSize(c._tuHeadSize.w, c._tuHeadSize.h);
          }
        }
      });
      (n.children || []).forEach(walk);
    })(scene);
  }

  // Vòng cập nhật thẻ: chạy liên tục để thẻ đổi khung/avatar ngay cả khi không có sự kiện nào.
  // Trước đây việc này chỉ chạy khi game lọc hàng đợi sự kiện, nên trên cây gia tộc thẻ không đổi.
  setInterval(function () {
    try { refreshCultivationCards(); } catch (eI) { console.error("[TuTien] card refresh: " + (eI && eI.stack || eI)); }
    try { refreshSelectItems(); } catch (eS) { console.error("[TuTien] member picker: " + (eS && eS.stack || eS)); }
  }, 250);

  var api = {
    joinSect: joinSect, onResult: onResult, allowEvent: allowEvent, onYear: onYear, setSpouse: setSpouse, rollRoot: rollRoot, filterQueue: filterQueue, hideDailyWelfare: hideDailyWelfare,
    matchPartner: matchPartner, debugStartYoungest: debugStartYoungest, debugFlipHoaGender: debugFlipHoaGender, onNamed: onNamed, afterDetailHead: afterDetailHead, onCardInit: onCardInit, pickEvent: pickEvent, eventAllowed: eventAllowed,
    giveUp: giveUp, giveUpFromProfile: giveUpFromProfile, addMonthlyIncome: addMonthlyIncome, applyIncome: applyIncome,
    skipAttr: skipAttr, hasHoaDien: hasHoaDien, onPhongBoi: onPhongBoi, decorateProfile: decorateProfile, decorateCultivation: decorateCultivation,
    killFromProfile: killFromProfile, expel: expel, flags: flags, decorateCard: decorateCard, pickTarget: pickTarget, beforeGameOver: beforeGameOver, decorateResult: decorateResult, youngestDead: youngestDead,
    setLiving: function (n) { lastLiving = n; }, isPhe: isPhe, yearsPerStage: yearsPerStage, speedOf: speedOf,
    tienThe: tienThe, retrainCareer: retrainCareer, checkAdoption: checkAdoption, adoptChild: adoptChild, checkRevolt: checkRevolt, revoltCounts: revoltCounts, label: label, STAGES: STAGES, needOf: needOf,
    MAJORS: MAJORS, LIFESPAN: LIFESPAN, GRADES: GRADES,
    tribulationEvent: tribulationEvent, updateHolder: updateHolder, passHoaDien: passHoaDien,
    guardPurchase: guardPurchase, textFor: textFor, diag: diag, trace: trace, revive: revive, addTreasureNode: addTreasureNode, buyHoaDien: buyHoaDien, recolorCard: recolorCard, hideBottomBackdrop: hideBottomBackdrop, goldPixel: goldPixel
  };
  // Every hook the game calls is guarded (a thrown error is logged, not allowed to stop the game).
  var FALLBACK = { allowEvent: false, skipAttr: false };
  Object.keys(api).forEach(function (k) {
    if (typeof api[k] !== "function" || k === "pickTarget" || k === "diag") return;
    api[k] = guard(k, api[k], FALLBACK[k]);
  });
  api.pickTarget = pickTargetSafe;
  return api;
})();


// Diagnostic only (changes nothing). The game stops its clock and stops delivering events while one of these
// is set: an event layer is open, the mask is up, an event is waiting, or the time is paused. The line below
// shows all of them, every 120 ticks, so the blocking one can be seen in the console.
var timeDiagCount = 0;
function timeDiag() {
  var gs = findGameComponent();
  if (!gs) return;
  var ui = window.__cUI;
  var layers = ui && ui.getLayerList ? ui.getLayerList().length : "?";
  var mask = gs.maskNode ? gs.maskNode.active : "?";
  var wait = gs._targetEventCd;
  var q = gs.eventDataQueue ? gs.eventDataQueue.length : "?";
  var pauseCount = "?";
  try { pauseCount = gs.topUI.timeRoot.getComponent("timeRoot").pauseCount; } catch (e) { }
  var year = gs.yearLb ? gs.yearLb.string : "?";
  console.log("[TuTien] chẩn đoán | lớp mở=" + layers + " | mask=" + mask + " | chờ sự kiện=" + wait +
    " | hàng đợi=" + q + " | tạm dừng=" + pauseCount + " | năm=" + year);
}
