window.__require = function a(e, t, n) {
function o(_, i) {
if (!t[_]) {
if (!e[_]) {
var r = _.split("/");
r = r[r.length - 1];
if (!e[r]) {
var c = "function" == typeof __require && __require;
if (!i && c) return c(r, !0);
if (d) return d(r, !0);
throw new Error("Cannot find module '" + _ + "'");
}
_ = r;
}
var s = t[_] = {
exports: {}
};
e[_][0].call(s.exports, function(a) {
return o(e[_][1][a] || a);
}, s, s.exports, a, e, t, n);
}
return t[_].exports;
}
for (var d = "function" == typeof __require && __require, _ = 0; _ < n.length; _++) o(n[_]);
return o;
}({
MainScene: [ function(a, e, t) {
"use strict";
cc._RF.push(e, "b9c09mVugNGIab9sLWwn0me", "MainScene");
var n, o = this && this.__extends || (n = function(a, e) {
return (n = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(a, e) {
a.__proto__ = e;
} || function(a, e) {
for (var t in e) Object.prototype.hasOwnProperty.call(e, t) && (a[t] = e[t]);
})(a, e);
}, function(a, e) {
n(a, e);
function t() {
this.constructor = a;
}
a.prototype = null === e ? Object.create(e) : (t.prototype = e.prototype, new t());
}), d = this && this.__decorate || function(a, e, t, n) {
var o, d = arguments.length, _ = d < 3 ? e : null === n ? n = Object.getOwnPropertyDescriptor(e, t) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) _ = Reflect.decorate(a, e, t, n); else for (var i = a.length - 1; i >= 0; i--) (o = a[i]) && (_ = (d < 3 ? o(_) : d > 3 ? o(e, t, _) : o(e, t)) || _);
return d > 3 && _ && Object.defineProperty(e, t, _), _;
};
Object.defineProperty(t, "__esModule", {
value: !0
});
var _ = a("../../../firstScene/AndroidApi"), i = a("../../../in18/LocalizationManager"), r = a("../../../loadingScene/SSSGF/common/module/AssetsUtils"), c = a("../../../loadingScene/SSSGF/common/utils/Utils"), s = a("../../../loadingScene/SSSGF/config/Config"), p = a("../../../loadingScene/SSSGF/dataManagers/dataUtils/cangPinData"), l = a("../../../loadingScene/SSSGF/dataManagers/GameDataMager"), g = a("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), f = a("../../../loadingScene/view/base/ViewBase"), u = a("../../../loadingScene/view/scene/GameScene"), S = a("../../../loadingScene/view/SceneUI/TopUI"), m = cc._decorator, y = m.ccclass, v = m.property, b = function(a) {
o(e, a);
function e() {
var e = null !== a && a.apply(this, arguments) || this;
e.game_version = "v1.0.0";
e.clickStartNode = void 0;
return e;
}
e.prototype.onLoad = function() {
if (cc.sys.platform == cc.sys.BYTEDANCE_GAME && tt.getLogManager) {
l._game_data.feedbackLogManager || (l._game_data.feedbackLogManager = tt.getLogManager());
l._game_data.feedbackLogManager.log("进入加载页");
}
console.log("MainScene onLoad");
s.cUI.hideAllTips();
s.cNodePool.clearAll();
this.initScene();
this.initPlatform();
window.ga.onLevelStart({
pos_name: "性别页",
pos_ext: "Bắt đầu tải",
pos_index: 910009,
pos_sub_ext: ""
});
window.ga.onLevelStart({
pos_name: "性别选择页",
pos_ext: "",
pos_index: 8e3,
pos_sub_ext: ""
});
_.default.get().trackEvent("select_initial1");
s.cSound.playMusic(s.cRes.Sound.game_bgm);
l._game_data.feedbackLogManager && l._game_data.feedbackLogManager.log("进入选择性别场景");
l._game_data._join_game_scene.indexOf("3041") > -1 ? this.clickStartNode.active = !0 : console.log("firstOpen:", g._p_data._data.firstOpen);
};
e.prototype.start = function() {
S.topUI.hideRootNode();
window.ga.onModEnter({
pos_name: "性别选择页",
pos_ext: "",
pos_sub_ext: ""
});
_.default.get().trackEvent("Select_Gender");
};
e.prototype.initPlatform = function() {};
e.prototype.initScene = function() {};
e.prototype.loadGameScene = function(a) {
window.ga.onModExit({
pos_name: "性别选择页",
pos_ext: "",
pos_sub_ext: ""
});
_.default.get().trackEvent("select_exit");
s.cUI.addScene(s.cRes.Prefab.game_scene).then(function(e) {
e.$(u.default).initData(a);
s.cBunbleMager.removeBundle(r.default.getBundleName(s.cRes.Prefab.main_scene));
});
};
e.prototype.onBtnClearData = function() {
if (cc.sys.isBrowser || cc.sys.platform === cc.sys.BYTEDANCE_GAME && "preview" == tt.env.VERSION) {
g._p_data.clearData();
g._p_data.saveGameDataToServer();
}
};
e.prototype.onBtnMan = function() {
this.createData("男");
};
e.prototype.onBtnWomen = function() {
this.createData("女");
};
e.prototype.createData = function(a) {
window.ga.onLevelStart({
pos_name: "Nhấn để chọn",
pos_ext: "",
pos_index: 8001,
pos_sub_ext: ""
});
_.default.get().trackEvent("点击选择8001");
l._game_data.jieJuId = -1;
S.topUI.timeRoot.getComponent("timeRoot").pauseCount = 0;
var e = l._game_data.createPeopleData("", "男" == a ? 1 : 2);
g._p_data._data.familySurname = e.xs;
null != g._p_data._data.familySurname && "" != g._p_data._data.familySurname && "null" != g._p_data._data.familySurname || (g._p_data._data.familySurname = i.lcDataManger.get().getText_zh("陳"));
g._p_data._data.money = 300;
2 == g._p_data._data.SVIP && (g._p_data._data.money = 999999);
e.sry = 980;
l._game_data.radomXueLi(e);
g._p_data._data.s_m = 0;
g._p_data._data.shengwaCount = 0;
g._p_data._data.jds = [];
g._p_data._data.zzIds = [];
g._p_data._data.spIds = [];
g._p_data._data.year = 1e3;
g._p_data._data.lyxht = 1004;
g._p_data._data.month = e.srm;
g._p_data._data.day = e.srd;
g._p_data._data.eventCount = 0;
e.nl = g._p_data._data.year - e.sry;
g._p_data._data.zzsm = e.nl;
g._p_data._data.zbsjt = 0;
g._p_data._data.qysjt = 0;
g._p_data._data.jbsj = 0;
e.zs = 80;
e.qs = 80;
e.wl = 83;
e.jk = 78;
e.xq = 72;
l._game_data.jbsj = 0;
g._p_data._data.qiYuUrl = [];
g._p_data._data.zzjxQyUrl = 0;
g._p_data._data.byhlsldnf > 0 && (g._p_data._data.byhlsldnf = 1002);
g._p_data._data.cjbIds.indexOf(103) > -1 && (e.zs += 10);
g._p_data._data.cjbIds.indexOf(104) > -1 && (e.qs += 10);
if (g._p_data._data.cjbIds.indexOf(105) > -1) {
e.wl += 10;
e.xq += 3;
}
if (g._p_data._data.cjbIds.indexOf(106) > -1) {
e.zs += 10;
e.jk += 3;
}
if (g._p_data._data.cjbIds.indexOf(107) > -1) {
e.qs += 10;
e.wl += 3;
}
if (g._p_data._data.cjbIds.indexOf(108) > -1) {
e.jk += 10;
e.zs += 3;
}
if (g._p_data._data.cjbIds.indexOf(109) > -1) {
e.xq += 10;
e.qs += 3;
}
g._p_data._data.cjbIds.indexOf(110) > -1 && (e.zysld += 10);
var t = g._p_data._data.cpIds;
t = c.default.removeDuplicates(t);
for (var n = 0; n < t.length; n++) {
var o = p.default[t[n]];
null != e[o.attr] && (e[o.attr] += o.value);
}
for (n = 0; n < g._p_data._data.qiuZhuTasks.length; n++) 1 == g._p_data._data.qiuZhuTasks[n].state && (g._p_data._data.qiuZhuTasks[n].state = 0);
this.loadGameScene(e);
window.ga.onModEnter({
pos_name: "游戏",
pos_ext: "",
pos_sub_ext: ""
});
_.default.get().trackEvent("Vào game");
};
e.prototype.onBtnShowStats = function() {};
e.prototype.huiFuYouXiChangJing = function() {
console.log("----------huiFuYouXiChangJing:");
l._game_data.feedbackLogManager && l._game_data.feedbackLogManager.log("直玩场景进入，重新拉取到数据尝试进入游戏");
g._p_data._data.familyData.p ? s.cUI.addScene(s.cRes.Prefab.game_scene).then(function(a) {
l._game_data.feedbackLogManager && l._game_data.feedbackLogManager.log("直玩场景进入，重新拉取到数据尝试进入游戏成功");
a.getComponent("GameScene").startGame();
console.log("-----join_game_scene1", l._game_data._join_game_scene);
}) : l._game_data.feedbackLogManager && l._game_data.feedbackLogManager.log("直玩场景进入，重新拉取到数据尝试进入游戏是失败");
};
d([ v(cc.Node) ], e.prototype, "clickStartNode", void 0);
return d([ y ], e);
}(f.default);
t.default = b;
cc._RF.pop();
}, {
"../../../firstScene/AndroidApi": void 0,
"../../../in18/LocalizationManager": void 0,
"../../../loadingScene/SSSGF/common/module/AssetsUtils": void 0,
"../../../loadingScene/SSSGF/common/utils/Utils": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/GameDataMager": void 0,
"../../../loadingScene/SSSGF/dataManagers/dataUtils/cangPinData": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0,
"../../../loadingScene/view/scene/GameScene": void 0
} ]
}, {}, [ "MainScene" ]);