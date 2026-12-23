window.__require = function e(t, o, n) {
function a(r, c) {
if (!o[r]) {
if (!t[r]) {
var s = r.split("/");
s = s[s.length - 1];
if (!t[s]) {
var p = "function" == typeof __require && __require;
if (!c && p) return p(s, !0);
if (i) return i(s, !0);
throw new Error("Cannot find module '" + r + "'");
}
r = s;
}
var l = o[r] = {
exports: {}
};
t[r][0].call(l.exports, function(e) {
return a(t[r][1][e] || e);
}, l, l.exports, e, t, o, n);
}
return o[r].exports;
}
for (var i = "function" == typeof __require && __require, r = 0; r < n.length; r++) a(n[r]);
return a;
}({
qianDaoLayer: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "a6e32K1eIREmpMEEzFYDbVF", "qianDaoLayer");
var n, a = this && this.__extends || (n = function(e, t) {
return (n = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var o in t) Object.prototype.hasOwnProperty.call(t, o) && (e[o] = t[o]);
})(e, t);
}, function(e, t) {
n(e, t);
function o() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (o.prototype = t.prototype, new o());
}), i = this && this.__decorate || function(e, t, o, n) {
var a, i = arguments.length, r = i < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, o) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) r = Reflect.decorate(e, t, o, n); else for (var c = e.length - 1; c >= 0; c--) (a = e[c]) && (r = (i < 3 ? a(r) : i > 3 ? a(t, o, r) : a(t, o)) || r);
return i > 3 && r && Object.defineProperty(t, o, r), r;
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var r = e("../../../firstScene/AndroidApi"), c = e("../../../loadingScene/SSSGF/common/utils/Utils"), s = e("../../../loadingScene/SSSGF/config/ClientEvent"), p = e("../../../loadingScene/SSSGF/config/Config"), l = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), d = e("../../../loadingScene/view/base/ViewBase"), u = e("../../../loadingScene/view/SceneUI/TopUI"), f = cc._decorator, S = f.ccclass, _ = f.property, g = function(e) {
a(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.yiQianDao = void 0;
t._talday = 0;
return t;
}
t.prototype.onLoad = function() {
this._talday = Math.floor(c.default.getDateSeconds() / 864e5);
s._EventTargetMager.on("qianDaoDay", this.updateView, this);
};
t.prototype.onEnable = function() {
e.prototype.onEnable.call(this);
l._p_data.saveData();
window.ga.onModEnter({
pos_name: "签到",
pos_ext: "",
pos_sub_ext: ""
});
r.default.get().trackEvent("Enter签到");
this.updateView();
};
t.prototype.onDisable = function() {
window.ga.onModExit({
pos_name: "签到",
pos_ext: "",
pos_sub_ext: ""
});
r.default.get().trackEvent("Exit签到");
s._EventTargetMager.off("qianDaoDay", this.updateView, this);
};
t.prototype.updateView = function() {
l._p_data._data.sld != this._talday ? this.yiQianDao.active = !1 : this.yiQianDao.active = !0;
};
t.prototype.getReward = function() {
s._EventTargetMager.emit("zhuJieMianQiaoDao");
};
t.prototype.onBtnExit = function() {
p.cSound.playEffect(p.cRes.Sound.btn_0);
cc.sys.localStorage.getItem("requestSubscribeMessage") || cc.sys.localStorage.setItem("requestSubscribeMessage", 1);
u.topUI.resumeTimer();
p.cUI.removeLayer(this.node);
};
i([ _({
type: cc.Node,
tooltip: "已经签到节点"
}) ], t.prototype, "yiQianDao", void 0);
return i([ S ], t);
}(d.default);
o.default = g;
cc._RF.pop();
}, {
"../../../firstScene/AndroidApi": void 0,
"../../../loadingScene/SSSGF/common/utils/Utils": void 0,
"../../../loadingScene/SSSGF/config/ClientEvent": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0
} ]
}, {}, [ "qianDaoLayer" ]);