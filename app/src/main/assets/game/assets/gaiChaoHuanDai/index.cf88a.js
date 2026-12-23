window.__require = function e(t, a, n) {
function i(c, r) {
if (!a[c]) {
if (!t[c]) {
var d = c.split("/");
d = d[d.length - 1];
if (!t[d]) {
var s = "function" == typeof __require && __require;
if (!r && s) return s(d, !0);
if (o) return o(d, !0);
throw new Error("Cannot find module '" + c + "'");
}
c = d;
}
var p = a[c] = {
exports: {}
};
t[c][0].call(p.exports, function(e) {
return i(t[c][1][e] || e);
}, p, p.exports, e, t, a, n);
}
return a[c].exports;
}
for (var o = "function" == typeof __require && __require, c = 0; c < n.length; c++) i(n[c]);
return i;
}({
chaoQianShiBian: [ function(e, t, a) {
"use strict";
cc._RF.push(t, "9af75GdaitEI6SCEgfFmFGe", "chaoQianShiBian");
var n, i = this && this.__extends || (n = function(e, t) {
return (n = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var a in t) Object.prototype.hasOwnProperty.call(t, a) && (e[a] = t[a]);
})(e, t);
}, function(e, t) {
n(e, t);
function a() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (a.prototype = t.prototype, new a());
}), o = this && this.__decorate || function(e, t, a, n) {
var i, o = arguments.length, c = o < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, a) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, a, n); else for (var r = e.length - 1; r >= 0; r--) (i = e[r]) && (c = (o < 3 ? i(c) : o > 3 ? i(t, a, c) : i(t, a)) || c);
return o > 3 && c && Object.defineProperty(t, a, c), c;
};
Object.defineProperty(a, "__esModule", {
value: !0
});
var c = e("../../../in18/LocalizationManager"), r = e("../../../loadingScene/SSSGF/common/utils/Utils"), d = e("../../../loadingScene/SSSGF/config/Config"), s = e("../../../loadingScene/SSSGF/dataManagers/GameDataMager"), p = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), _ = e("../../../loadingScene/view/base/ViewBase"), l = e("../../../loadingScene/view/SceneUI/TopUI"), f = cc._decorator, u = f.ccclass, g = f.property, h = function(e) {
i(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.content = null;
t.finishNode = null;
t.finishTipLb = null;
t.finishTitleLb = null;
t._actioning = !1;
return t;
}
t.prototype.start = function() {};
t.prototype.unlockedCqsb = function() {};
t.prototype.initView = function() {
if (s._game_data.jieJuId > -1) {
this.finishNode.active = !0;
this.node.getChildByName("bg").active = !1;
this.finishNode.opacity = 0;
cc.tween(this.finishNode).to(1, {
opacity: 255
}).start();
this.updateView();
} else this.finishNode.active = !1;
};
t.prototype.onBtnClose = function() {
if (!this._actioning) {
d.cSound.playEffect(d.cRes.Sound.btn_0);
d.cUI.removeLayer(this.node, !0);
}
};
t.prototype.onDisable = function() {
l.topUI.showBanNode();
l.topUI.resumeTimer();
l.topUI.scaleRootScaleSmall();
d.cBunbleMager.removeBundle(d.cRes.Prefab.chaoQianShiBian);
};
t.prototype.onBtnFinish = function() {
var e = this;
d.cSound.playEffect(d.cRes.Sound.btn_0);
this.finishNode.getComponent(cc.Button).interactable = !1;
cc.tween(this.finishNode).to(.5, {
opacity: 0
}).call(function() {
p._p_data._data.familyData = {
p: void 0,
s: void 0,
c: []
};
p._p_data._data.eventCount = 0;
p._p_data._data.zzIds = [];
p._p_data._data.spIds = [];
p._p_data._data.sczzIds = [];
p._p_data._data.scspIds = [];
p._p_data._data.jds = [];
p._p_data._data.gmcpt = 0;
p._p_data._data.zbsjt = 0;
p._p_data._data.qysjt = 0;
p._p_data._data.unlockedCqsb = [];
p._p_data._data.bsRate = 10;
p._p_data._data.jshyid = [ 0, 1, 2, 3, 4, 5, 6, 7, 8 ];
p._p_data.saveData();
d.cUI.addScene(d.cRes.Prefab.main_scene);
d.cUI.removeLayer(e.node);
}).start();
};
t.prototype.updateView = function() {
var e = [ "    XXXXXX推翻腐朽王朝，万众瞩目之下，他并未选择称帝，而是慧眼识人，扶持了一位贤明的君主。在他的辅佐下，新君实施仁政，百姓安居乐业。当国家步入正轨，XXXXXX带著家族悄然隐退，远离权力中心，回归自然。他们在山水间找到了内心的宁静，过上了简单而自由的生活，成为了后世传頌的佳话。", "    XXXXXX成功推翻暴政王朝，自立为帝，年号「啟明」。但XXXXXX自知治国非其所长，于是广招贤才。然而，用人不当，权臣趁机篡权，啟明二年，XXXXXX及家族被诬陷，全家被押入天牢，不久即遭满门抄斩，啟明王朝也随之摇摇欲坠。", "    XXXXXX推翻旧王朝，自己登基称帝，年号定为「新元」。在他的治理下，朝堂清明，百姓安乐，盛世景象持续了两百多年，史称「新元盛世」。 然而，到了第三百二十年，后代子孙暴政橫行，引发民怨沸腾，最终被起交军推翻。新朝建立，改国号為「大正」，历史翻开新的一页。" ], t = s._game_data.jieJuId;
t = c.LocalizationManager.get().getText_zh([ "讓賢歸隱，自在逍遙", "用人不當，滿門遭殃", "盛世興衰，朝代更迭" ][s._game_data.jieJuId]);
this.finishTitleLb.string = t;
var a = e[s._game_data.jieJuId];
(a = c.LocalizationManager.get().getText_zh(e[s._game_data.jieJuId])).indexOf("XXXXXX") > -1 && (a = r.default.replaceAll(a, "XXXXXX", c.lcDataManger.get().getText_zh(s._game_data.jieJuRenWu.peopleData.xs) + c.lcDataManger.get().getText_mz(s._game_data.jieJuRenWu.peopleData.mz)));
this.finishTipLb.string = a;
};
o([ g(cc.Node) ], t.prototype, "content", void 0);
o([ g(cc.Node) ], t.prototype, "finishNode", void 0);
o([ g(cc.Label) ], t.prototype, "finishTipLb", void 0);
o([ g(cc.Label) ], t.prototype, "finishTitleLb", void 0);
return o([ u ], t);
}(_.default);
a.default = h;
cc._RF.pop();
}, {
"../../../in18/LocalizationManager": void 0,
"../../../loadingScene/SSSGF/common/utils/Utils": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/GameDataMager": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0
} ]
}, {}, [ "chaoQianShiBian" ]);