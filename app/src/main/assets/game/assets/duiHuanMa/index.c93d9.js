window.__require = function e(t, o, a) {
function n(r, c) {
if (!o[r]) {
if (!t[r]) {
var d = r.split("/");
d = d[d.length - 1];
if (!t[d]) {
var s = "function" == typeof __require && __require;
if (!c && s) return s(d, !0);
if (i) return i(d, !0);
throw new Error("Cannot find module '" + r + "'");
}
r = d;
}
var u = o[r] = {
exports: {}
};
t[r][0].call(u.exports, function(e) {
return n(t[r][1][e] || e);
}, u, u.exports, e, t, o, a);
}
return o[r].exports;
}
for (var i = "function" == typeof __require && __require, r = 0; r < a.length; r++) n(a[r]);
return n;
}({
duiHuanMaJiangLi: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "88bb2HU7kVDlohE7rsWlXiQ", "duiHuanMaJiangLi");
var a, n = this && this.__extends || (a = function(e, t) {
return (a = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var o in t) Object.prototype.hasOwnProperty.call(t, o) && (e[o] = t[o]);
})(e, t);
}, function(e, t) {
a(e, t);
function o() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (o.prototype = t.prototype, new o());
}), i = this && this.__decorate || function(e, t, o, a) {
var n, i = arguments.length, r = i < 3 ? t : null === a ? a = Object.getOwnPropertyDescriptor(t, o) : a;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) r = Reflect.decorate(e, t, o, a); else for (var c = e.length - 1; c >= 0; c--) (n = e[c]) && (r = (i < 3 ? n(r) : i > 3 ? n(t, o, r) : n(t, o)) || r);
return i > 3 && r && Object.defineProperty(t, o, r), r;
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var r = e("../../../firstScene/maJiaGameParams"), c = e("../../../loadingScene/SSSGF/common/module/AssetsUtils"), d = e("../../../loadingScene/SSSGF/common/utils/HttpRequest"), s = e("../../../loadingScene/SSSGF/config/Config"), u = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), p = e("../../../loadingScene/view/base/ViewBase"), l = e("../../../loadingScene/view/SceneUI/TopUI"), f = cc._decorator, h = f.ccclass, g = f.property, m = function(e) {
n(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.editBox = void 0;
t.mainNode = void 0;
t.getRewardNode = void 0;
return t;
}
t.prototype.start = function() {
this.getRewardNode.active = !1;
};
t.prototype.initData = function() {
var e = r._maJiaParam.param.duiHuanMa[0];
this.editBox.string = e;
};
t.prototype.onBtnExit = function() {
s.cSound.playEffect(s.cRes.Sound.btn_0);
l.topUI.resumeTimer();
s.cUI.removeLayer(this.node);
s.cBunbleMager.removeBundle(c.default.getBundleName(s.cRes.Prefab.duiHuanMaJiangLi));
};
t.prototype.onBtnGetReward = function() {
var e = this;
s.cSound.playEffect(s.cRes.Sound.btn_0);
if ("" != this.editBox.string) if ("清除数据" != this.editBox.string) if (-1 != r._maJiaParam.param.duiHuanMa.indexOf(this.editBox.string)) {
if (cc.sys.localStorage.getItem(this.editBox.string)) {
s.cUI.showTips("此兌換碼已被使用");
return;
}
this.showGetRewardNode();
cc.sys.localStorage.setItem(this.editBox.string, "1");
u._p_data.saveData();
} else {
var t = this.editBox.string;
if (-1 != u._p_data._data.dhm.indexOf(t)) s.cUI.showTips("此兌換碼已被使用"); else if (-1 != t.indexOf("dhm")) if (window.dhmdata) this.checkDuiHuanMa(t); else {
var o = s.cUI.createNodeSync("prefab/loadingNode");
o.parent = s.cUI.getGameLoadingRoot();
d.HttpRequest.loadRemoteFile("https://game-res.tos-cn-beijing.volces.com/other-res/json/gfzp_cyfz/dhmdata.json", function(a) {
if (a) {
window.dhmdata = a.json;
e.checkDuiHuanMa(t);
} else s.cUI.showTips("發生了一點小問題，請稍後再試！");
o.destroy();
});
} else s.cUI.showTips("兌換碼無效");
} else {
u._p_data.clearData();
u._p_data.saveGameDataToServer();
cc.sys.localStorage.clear();
cc.assetManager.cacheManager && cc.assetManager.cacheManager.clearCache();
window.tt && this.scheduleOnce(function() {
tt.restartMiniProgramSync();
}, .2);
} else s.cUI.showTips("無效的兌換碼");
};
t.prototype.checkDuiHuanMa = function(e) {
if (window.dhmdata[e]) {
u._p_data._data.dhm.push(e);
var t = window.dhmdata[e].m, o = window.dhmdata[e].g, a = window.dhmdata[e].x;
t && l.topUI.addMoneyEffect(this.node.convertToWorldSpaceAR(cc.v2()), t);
o && l.topUI.addGoldEffect(this.node.convertToWorldSpaceAR(cc.v2()), o);
a && l.topUI.addXuYuanPaiEffect(this.node.convertToWorldSpaceAR(cc.v2()), a);
} else s.cUI.showTips("此兌換碼無效");
};
t.prototype.showGetRewardNode = function() {
this.mainNode.active = !1;
this.getRewardNode.active = !0;
};
t.prototype.onBtnGet = function() {
var e = this;
l.topUI.addXuYuanPaiEffect(this.node.convertToWorldSpaceAR(cc.v2()), 2);
this.scheduleOnce(function() {
l.topUI.resumeTimer();
s.cUI.removeLayer(e.node);
s.cBunbleMager.removeBundle(c.default.getBundleName(s.cRes.Prefab.duiHuanMaJiangLi));
}, .2);
};
i([ g(cc.EditBox) ], t.prototype, "editBox", void 0);
i([ g(cc.Node) ], t.prototype, "mainNode", void 0);
i([ g(cc.Node) ], t.prototype, "getRewardNode", void 0);
return i([ h ], t);
}(p.default);
o.default = m;
cc._RF.pop();
}, {
"../../../firstScene/maJiaGameParams": void 0,
"../../../loadingScene/SSSGF/common/module/AssetsUtils": void 0,
"../../../loadingScene/SSSGF/common/utils/HttpRequest": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0
} ]
}, {}, [ "duiHuanMaJiangLi" ]);