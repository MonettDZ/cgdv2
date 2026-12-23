window.__require = function e(t, n, o) {
function a(c, r) {
if (!n[c]) {
if (!t[c]) {
var s = c.split("/");
s = s[s.length - 1];
if (!t[s]) {
var l = "function" == typeof __require && __require;
if (!r && l) return l(s, !0);
if (i) return i(s, !0);
throw new Error("Cannot find module '" + c + "'");
}
c = s;
}
var d = n[c] = {
exports: {}
};
t[c][0].call(d.exports, function(e) {
return a(t[c][1][e] || e);
}, d, d.exports, e, t, n, o);
}
return n[c].exports;
}
for (var i = "function" == typeof __require && __require, c = 0; c < o.length; c++) a(o[c]);
return a;
}({
ceBianLanNode: [ function(e, t, n) {
"use strict";
cc._RF.push(t, "6c77fQSlwZKrbvhGnXgml8Z", "ceBianLanNode");
var o, a = this && this.__extends || (o = function(e, t) {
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
}), i = this && this.__decorate || function(e, t, n, o) {
var a, i = arguments.length, c = i < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, n) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, n, o); else for (var r = e.length - 1; r >= 0; r--) (a = e[r]) && (c = (i < 3 ? a(c) : i > 3 ? a(t, n, c) : a(t, n)) || c);
return i > 3 && c && Object.defineProperty(t, n, c), c;
};
Object.defineProperty(n, "__esModule", {
value: !0
});
var c = e("../../../loadingScene/SSSGF/common/module/AssetsUtils"), r = e("../../../loadingScene/SSSGF/common/utils/Utils"), s = e("../../../loadingScene/SSSGF/config/ClientEvent"), l = e("../../../loadingScene/SSSGF/config/Config"), d = e("../../../loadingScene/SSSGF/dataManagers/dataUtils/cangPinData"), p = e("../../../loadingScene/SSSGF/dataManagers/GameDataMager"), f = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), u = e("../../../loadingScene/view/base/ViewBase"), _ = e("../../../loadingScene/view/layer/gameLayer/getCangPinLayer"), g = e("../../../loadingScene/view/scene/GameScene"), y = e("../../../loadingScene/view/SceneUI/TopUI"), h = cc._decorator, S = h.ccclass, v = h.property, m = function(e) {
a(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.btnCeBianLan = null;
t.btnJiangLi = null;
t.comReward = null;
t.firstReward = null;
t.ksNode = null;
t.ttNode = null;
t.blNode = null;
t._last_day = 0;
t._talday = 0;
t.come_scene = !1;
return t;
}
t.prototype.onLoad = function() {
this.ksNode.active = !!window.ks;
this.ttNode.active = !!window.tt;
this.blNode.active = !!window.bl;
cc.sys.isBrowser && (this.ttNode.active = !0);
};
t.prototype.start = function() {
var e = cc.sys.localStorage.getItem("ceBianLanJiangLicyfz") || "0";
e && (e = Number(e));
this._last_day = e;
this._talday = Math.floor(r.default.getDateSeconds() / 864e5);
if (window.tt || window.bl) {
var t = l.pfApi.getLaunchOptionsSync();
"021036" != t.scene && "021001" != t.scene && "101001" != t.scene && "101036" != t.scene || (this.come_scene = !0);
} else this.come_scene = !0;
window.ks && ("sidebar_miniprogram" == p._game_data._join_game_scene || "sidebar_new" == p._game_data._join_game_scene ? this.come_scene = !0 : this.come_scene = !1);
this._last_day == this._talday && (this.come_scene = !0);
this.btnCeBianLan.active = !this.come_scene;
this.btnJiangLi.active = this.come_scene;
s._EventTargetMager.on("fanHuiYouXi", this.fanHuiYouXi, this);
window.ks && (this.btnCeBianLan.active = !1);
this.updateRewardView();
};
t.prototype.updateRewardView = function() {
if (f._p_data._data.cbljlcs < 3) {
this.comReward.active = !1;
this.firstReward.active = !0;
for (var e = 0; e < 3; e++) {
var t = this.firstReward.children[e].getChildByName("color");
e < f._p_data._data.cbljlcs ? t.active = !0 : t.active = !1;
}
1 == f._p_data._data.cbljlcs && l.cBunbleMager.loadBundle("cangPinRes", function() {
console.log("-------加载藏品资源包成功");
});
} else {
this.comReward.active = !0;
this.firstReward.active = !1;
}
};
t.prototype.onHideCeBianLanNode = function() {
l.cSound.playEffect(l.cRes.Sound.btn_0);
s._EventTargetMager.off("fanHuiYouXi", this.fanHuiYouXi, this);
l.cUI.removeLayer(this.node, !0);
l.cUI.removeLayer(this.node);
};
t.prototype.onBtnCeBianLan = function() {
l.cSound.playEffect(l.cRes.Sound.btn_0);
window.tt ? tt.navigateToScene({
scene: "sidebar",
success: function(e) {
console.log("跳转侧边栏成功", e);
},
fail: function(e) {
console.log("跳转侧边栏失败", e);
}
}) : bl ? bl.navigateToScene({
scene: "sidebar",
success: function() {
console.log("navigate to scene success");
},
fail: function(e) {
console.log("navigate to scene fail: ", e);
}
}) : this.onHideCeBianLanNode();
};
t.prototype.fanHuiYouXi = function(e) {
if ("021036" == e || "021001" == e || "101001" == e || "101036" == e || "sidebar_miniprogram" == e || "sidebar_new" == e) {
this.come_scene = !0;
this.btnCeBianLan.active = !this.come_scene;
this.btnJiangLi.active = this.come_scene;
window.ks && (this.btnCeBianLan.active = !1);
}
};
t.prototype.on_get = function() {
if (this._talday != this._last_day) {
if (0 == f._p_data._data.cbljlcs) {
y.topUI.addGoldEffect(this.node.convertToWorldSpaceAR(cc.v2()), 2);
if (-1 == f._p_data._data.jstb.indexOf("cp")) {
f._p_data._data.jstb.push("cp");
g.gameScene.showTuBiaoLayer("cangPin", "藏品", g.gameScene.btn_cangPin);
}
} else if (1 == f._p_data._data.cbljlcs) {
var e = d.default[40];
f._p_data._data.cpIds.push(e.id);
var t = e.attr;
if (1 == f._p_data.setcpattrAdd(e.id, e.value)) for (var n = 0; n < g.gameScene.allPeopleData.length; n++) null != g.gameScene.allPeopleData[n].peopleData[t] && (g.gameScene.allPeopleData[n].peopleData[t] += e.value);
l.cUI.addLayer(l.cRes.Prefab.getCangPinLayer).then(function(t) {
t.getComponent(_.default).initData(e, !1);
});
} else if (2 == f._p_data._data.cbljlcs) {
l.cUI.showTips("解锁镖局行业");
-1 == f._p_data._data.jshyid.indexOf(11) && f._p_data._data.jshyid.push(11);
} else y.topUI.addGoldEffect(this.node.convertToWorldSpaceAR(cc.v2()), 2);
f._p_data._data.cbljlcs++;
cc.sys.localStorage.setItem("ceBianLanJiangLicyfz", this._talday);
this.onHideCeBianLanNode();
} else {
l.cSound.playEffect(l.cRes.Sound.btn_0);
l.cUI.showTips("今日已領取，明天再來吧");
}
};
t.prototype.onDisable = function() {
y.topUI.showRootNode();
y.topUI.showBanNode();
y.topUI.resumeTimer();
l.pfApi.checkFeedSubscribeStatus("play", 3);
l.cBunbleMager.removeBundle(c.default.getBundleName(l.cRes.Prefab.ceBianLanNode));
};
i([ v({
type: cc.Node,
tooltip: "显示侧边栏按钮"
}) ], t.prototype, "btnCeBianLan", void 0);
i([ v({
type: cc.Node,
tooltip: "Nhận thưởng"
}) ], t.prototype, "btnJiangLi", void 0);
i([ v({
type: cc.Node,
tooltip: "Thưởng chung"
}) ], t.prototype, "comReward", void 0);
i([ v({
type: cc.Node,
tooltip: "前三天奖励"
}) ], t.prototype, "firstReward", void 0);
i([ v({
type: cc.Node,
tooltip: "Nút Kuaishou"
}) ], t.prototype, "ksNode", void 0);
i([ v({
type: cc.Node,
tooltip: "Nút ByteDance"
}) ], t.prototype, "ttNode", void 0);
i([ v({
type: cc.Node,
tooltip: "B站节点"
}) ], t.prototype, "blNode", void 0);
return i([ S ], t);
}(u.default);
n.default = m;
cc._RF.pop();
}, {
"../../../loadingScene/SSSGF/common/module/AssetsUtils": void 0,
"../../../loadingScene/SSSGF/common/utils/Utils": void 0,
"../../../loadingScene/SSSGF/config/ClientEvent": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/GameDataMager": void 0,
"../../../loadingScene/SSSGF/dataManagers/dataUtils/cangPinData": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0,
"../../../loadingScene/view/layer/gameLayer/getCangPinLayer": void 0,
"../../../loadingScene/view/scene/GameScene": void 0
} ],
iconCon: [ function(e, t, n) {
"use strict";
cc._RF.push(t, "acf71ROGMZB77Ct20wv4aen", "iconCon");
var o, a = this && this.__extends || (o = function(e, t) {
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
}), i = this && this.__decorate || function(e, t, n, o) {
var a, i = arguments.length, c = i < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, n) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, n, o); else for (var r = e.length - 1; r >= 0; r--) (a = e[r]) && (c = (i < 3 ? a(c) : i > 3 ? a(t, n, c) : a(t, n)) || c);
return i > 3 && c && Object.defineProperty(t, n, c), c;
};
Object.defineProperty(n, "__esModule", {
value: !0
});
var c = e("../../../firstScene/maJiaGameParams"), r = e("../../../loadingScene/SSSGF/config/Config"), s = cc._decorator, l = s.ccclass, d = (s.property, 
function(e) {
a(t, e);
function t() {
return null !== e && e.apply(this, arguments) || this;
}
t.prototype.start = function() {
var e = this;
r.cBunbleMager.get_bundle_texture("ceBianLan", "icons/" + c._maJiaParam.maJiaBaoKey).then(function(t) {
e.node.getComponent(cc.Sprite).spriteFrame = t;
});
};
return i([ l ], t);
}(cc.Component));
n.default = d;
cc._RF.pop();
}, {
"../../../firstScene/maJiaGameParams": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0
} ],
nameLb: [ function(e, t, n) {
"use strict";
cc._RF.push(t, "2e7d3rYSVVGE6tynXkQFbs9", "nameLb");
var o, a = this && this.__extends || (o = function(e, t) {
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
}), i = this && this.__decorate || function(e, t, n, o) {
var a, i = arguments.length, c = i < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, n) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, n, o); else for (var r = e.length - 1; r >= 0; r--) (a = e[r]) && (c = (i < 3 ? a(c) : i > 3 ? a(t, n, c) : a(t, n)) || c);
return i > 3 && c && Object.defineProperty(t, n, c), c;
};
Object.defineProperty(n, "__esModule", {
value: !0
});
var c = e("../../../firstScene/maJiaGameParams"), r = cc._decorator, s = r.ccclass, l = (r.property, 
function(e) {
a(t, e);
function t() {
return null !== e && e.apply(this, arguments) || this;
}
t.prototype.start = function() {
this.node.getComponent(cc.Label).string = c._maJiaParam.param.name;
};
return i([ s ], t);
}(cc.Component));
n.default = l;
cc._RF.pop();
}, {
"../../../firstScene/maJiaGameParams": void 0
} ],
step2: [ function(e, t, n) {
"use strict";
cc._RF.push(t, "5f57csthwVGD6shic/72BZo", "step2");
var o, a = this && this.__extends || (o = function(e, t) {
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
}), i = this && this.__decorate || function(e, t, n, o) {
var a, i = arguments.length, c = i < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, n) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, n, o); else for (var r = e.length - 1; r >= 0; r--) (a = e[r]) && (c = (i < 3 ? a(c) : i > 3 ? a(t, n, c) : a(t, n)) || c);
return i > 3 && c && Object.defineProperty(t, n, c), c;
};
Object.defineProperty(n, "__esModule", {
value: !0
});
var c = e("../../../firstScene/maJiaGameParams"), r = cc._decorator, s = r.ccclass, l = (r.property, 
function(e) {
a(t, e);
function t() {
return null !== e && e.apply(this, arguments) || this;
}
t.prototype.onLoad = function() {
this.node.getComponent(cc.Label).string = "第2步：在侧边栏，点击" + c._maJiaParam.param.name;
};
return i([ s ], t);
}(cc.Component));
n.default = l;
cc._RF.pop();
}, {
"../../../firstScene/maJiaGameParams": void 0
} ]
}, {}, [ "ceBianLanNode", "iconCon", "nameLb", "step2" ]);