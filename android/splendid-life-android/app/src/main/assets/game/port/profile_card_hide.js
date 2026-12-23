// Ẩn phần thẻ nhân vật còn sót lại trong trang cá nhân (layer "peopleInfoLayer").
// Chỉ TẮT component (enabled = false) của khung thẻ, không ẩn node, để avatar và các thành phần khác vẫn hiện.
// 1) Khung thẻ (bgSpr) và dòng "+xx Lượng/tháng" (shouRuLb) của component thẻ.
// 2) Sprite trong layer có frame tên chứa "卡片" / "card", trừ sprite avatar.
// 3) Nhấn F9 để in cây node của cả scene ra console (dùng để tìm phần còn sót).
(function () {
  "use strict";
  var LAYER = "peopleInfoLayer";
  var CARD_FRAME = /卡片|card/i;
  var HIDE_CARD_BG = true;
  var HIDE_INCOME_LINE = true;

  function findNodeByName(n, name) {
    if (!n) return null;
    if (n.name === name) return n;
    for (var i = 0; i < n.children.length; i++) { var r = findNodeByName(n.children[i], name); if (r) return r; }
    return null;
  }

  function findCardComp(node) {
    for (var n = node; n; n = n.parent) {
      var cs = n._components || [];
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (c && c.shouRuLb && c.bgSpr !== undefined) return c;
      }
    }
    return null;
  }

  // Các component avatar cần giữ lại.
  function protectedSet(card) {
    var set = [];
    ["iconSpr", "headIconSpr", "avatarSpr"].forEach(function (k) { if (card && card[k]) set.push(card[k]); });
    return set;
  }

  function hideSpritesInLayer(layer, keep) {
    (function walk(n) {
      var cs = n._components || [];
      for (var i = 0; i < cs.length; i++) {
        var c = cs[i];
        if (!c || keep.indexOf(c) >= 0) continue;
        if (c.spriteFrame && c.spriteFrame.name && CARD_FRAME.test(c.spriteFrame.name) && c.enabled) c.enabled = false;
      }
      for (var j = 0; j < n.children.length; j++) walk(n.children[j]);
    })(layer);
  }

  function tick() {
    var scene = cc.director.getScene();
    if (!scene) return;
    var layer = findNodeByName(scene, LAYER);
    if (!layer) return;
    var marker = findNodeByName(layer, "btnJingSheng");
    var card = marker && findCardComp(marker);
    var keep = protectedSet(card);
    if (card) {
      if (HIDE_CARD_BG && card.bgSpr && card.bgSpr.enabled) card.bgSpr.enabled = false;
      if (HIDE_INCOME_LINE && card.shouRuLb && card.shouRuLb.enabled) card.shouRuLb.enabled = false;
    }
    hideSpritesInLayer(layer, keep);
  }

  function dump(n, depth) {
    var pad = new Array(depth + 1).join("  ");
    var info = "";
    var cs = n._components || [];
    for (var i = 0; i < cs.length; i++) {
      var c = cs[i];
      if (c && c.spriteFrame && c.spriteFrame.name) info += " [frame=" + c.spriteFrame.name + (c.enabled ? "" : " OFF") + "]";
    }
    console.log(pad + n.name + (n.active ? "" : " (node hidden)") + info);
    for (var j = 0; j < n.children.length; j++) dump(n.children[j], depth + 1);
  }

  window.addEventListener("keydown", function (e) {
    if (e.key === "F9") {
      var scene = cc.director.getScene();
      console.log("=== CÂY SCENE (" + (scene && scene.name) + ") ===");
      if (scene) dump(scene, 0);
    }
  });

  setInterval(function () { try { tick(); } catch (e) { /* trang chưa mở */ } }, 300);
})();
