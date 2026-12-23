window.__require = function e(t, n, o) {
function i(r, c) {
if (!n[r]) {
if (!t[r]) {
var p = r.split("/");
p = p[p.length - 1];
if (!t[p]) {
var u = "function" == typeof __require && __require;
if (!c && u) return u(p, !0);
if (a) return a(p, !0);
throw new Error("Cannot find module '" + r + "'");
}
r = p;
}
var d = n[r] = {
exports: {}
};
t[r][0].call(d.exports, function(e) {
return i(t[r][1][e] || e);
}, d, d.exports, e, t, n, o);
}
return n[r].exports;
}
for (var a = "function" == typeof __require && __require, r = 0; r < o.length; r++) i(o[r]);
return i;
}({
jieShi: [ function(e, t, n) {
"use strict";
cc._RF.push(t, "9a53fDL8gJJSppn+HSByGzJ", "jieShi");
var o, i = this && this.__extends || (o = function(e, t) {
return (o = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var n in t) Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]);
})(e, t);
}, function(e, t) {
o(e, t);
function n() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (n.prototype = t.prototype, new n());
}), a = this && this.__decorate || function(e, t, n, o) {
var i, a = arguments.length, r = a < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, n) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) r = Reflect.decorate(e, t, n, o); else for (var c = e.length - 1; c >= 0; c--) (i = e[c]) && (r = (a < 3 ? i(r) : a > 3 ? i(t, n, r) : i(t, n)) || r);
return a > 3 && r && Object.defineProperty(t, n, r), r;
};
Object.defineProperty(n, "__esModule", {
value: !0
});
var r = e("../../../firstScene/AndroidApi"), c = e("../../../loadingScene/SSSGF/config/ClientEvent"), p = e("../../../loadingScene/SSSGF/config/Config"), u = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), d = e("../../../loadingScene/view/base/ViewBase"), l = e("../../../loadingScene/view/items/mainItems/fangChanItem"), h = e("../../../loadingScene/view/scene/GameScene"), s = e("../../../loadingScene/view/SceneUI/TopUI"), f = cc._decorator, g = f.ccclass, S = f.property, _ = function(e) {
i(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.zhuZhaiRoot = null;
t.shangPuRoot = null;
t._peopleData = null;
return t;
}
t.prototype.start = function() {
window.ga.onModEnter({
pos_name: "街市",
pos_ext: "",
pos_sub_ext: ""
});
r.default.get().trackEvent("Property_enter");
this.initZhuZhaiNode();
this.initShangPuNode();
c._EventTargetMager.on(c.Event_Key.UpdateJieShi, this.updateView, this);
if (6 == u._p_data._data.ydbq) {
var e = this.zhuZhaiRoot.parent;
e.y = .5 * e.height - .5 * cc.winSize.height + 82;
}
};
t.prototype.onDisable = function() {
s.topUI.showBanNode();
s.topUI.resumeTimer();
s.topUI.scaleRootScaleSmall();
h.gameScene && (h.gameScene.familyNode.active = !0);
c._EventTargetMager.off(c.Event_Key.UpdateJieShi, this.updateView, this);
window.ga.onModExit({
pos_name: "街市",
pos_ext: "",
pos_sub_ext: ""
});
r.default.get().trackEvent("退出街市");
p.cBunbleMager.removeBundle("jieShi");
};
t.prototype.initZhuZhaiNode = function() {
for (var e = 0; e < this.zhuZhaiRoot.children.length; e++) this.zhuZhaiRoot.children[e].getComponent(l.default).initData();
};
t.prototype.initShangPuNode = function() {
for (var e = 0; e < this.shangPuRoot.children.length; e++) this.shangPuRoot.children[e].getComponent(l.default).initData();
};
t.prototype.updateView = function() {
this.initZhuZhaiNode();
this.initShangPuNode();
};
a([ S({
type: cc.Node,
tooltip: "住宅根节点"
}) ], t.prototype, "zhuZhaiRoot", void 0);
a([ S({
type: cc.Node,
tooltip: "商铺根节点"
}) ], t.prototype, "shangPuRoot", void 0);
return a([ g ], t);
}(d.default);
n.default = _;
cc._RF.pop();
}, {
"../../../firstScene/AndroidApi": void 0,
"../../../loadingScene/SSSGF/config/ClientEvent": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0,
"../../../loadingScene/view/items/mainItems/fangChanItem": void 0,
"../../../loadingScene/view/scene/GameScene": void 0
} ]
}, {}, [ "jieShi" ]);