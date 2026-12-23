window.__require = function e(t, a, o) {
function i(d, p) {
if (!a[d]) {
if (!t[d]) {
var s = d.split("/");
s = s[s.length - 1];
if (!t[s]) {
var _ = "function" == typeof __require && __require;
if (!p && _) return _(s, !0);
if (n) return n(s, !0);
throw new Error("Cannot find module '" + d + "'");
}
d = s;
}
var c = a[d] = {
exports: {}
};
t[d][0].call(c.exports, function(e) {
return i(t[d][1][e] || e);
}, c, c.exports, e, t, a, o);
}
return a[d].exports;
}
for (var n = "function" == typeof __require && __require, d = 0; d < o.length; d++) i(o[d]);
return i;
}({
paoShangLayer: [ function(e, t, a) {
"use strict";
cc._RF.push(t, "4ac70EymsZHHq9rfxu26eOf", "paoShangLayer");
var o, i = this && this.__extends || (o = function(e, t) {
return (o = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var a in t) Object.prototype.hasOwnProperty.call(t, a) && (e[a] = t[a]);
})(e, t);
}, function(e, t) {
o(e, t);
function a() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (a.prototype = t.prototype, new a());
}), n = this && this.__decorate || function(e, t, a, o) {
var i, n = arguments.length, d = n < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, a) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) d = Reflect.decorate(e, t, a, o); else for (var p = e.length - 1; p >= 0; p--) (i = e[p]) && (d = (n < 3 ? i(d) : n > 3 ? i(t, a, d) : i(t, a)) || d);
return n > 3 && d && Object.defineProperty(t, a, d), d;
};
Object.defineProperty(a, "__esModule", {
value: !0
});
var d = e("../../../firstScene/AndroidApi"), p = e("../../../firstScene/maJiaGameParams"), s = e("../../../in18/LocalizationManager"), _ = e("../../../loadingScene/SSSGF/common/utils/HttpRequest"), c = e("../../../loadingScene/SSSGF/common/utils/Utils"), r = e("../../../loadingScene/SSSGF/config/ClientEvent"), l = e("../../../loadingScene/SSSGF/config/Config"), h = e("../../../loadingScene/SSSGF/dataManagers/GameDataMager"), u = e("../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager"), g = e("../../../loadingScene/view/base/ViewBase"), m = e("../../../loadingScene/view/scene/GameScene"), f = e("../../../loadingScene/view/SceneUI/TopUI"), S = cc._decorator, y = S.ccclass, v = S.property, b = function(e) {
i(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.duiWuItems = [];
t.qiDongZiJinNode = void 0;
t.btnChuFa = void 0;
t.lengQueNode = void 0;
t.cdTimeLb = null;
t.yuGuShouYiLb = null;
t.qiDongZiJinLb = null;
t.moneySlider = null;
t.qiDongZiJin = 0;
t.paoShangShouYi = 0;
t._peopleData = [ void 0, void 0, void 0, void 0, void 0 ];
t._selectIndex = 0;
t.paoShangNode = void 0;
t.timeLb = null;
t.paoShangJinDuLb = null;
t.yiHuoDeLb = null;
t.btnDaoDa = void 0;
t.maCheNode = void 0;
t.btnJieShu = void 0;
t.ziJinJinDuSpr = void 0;
t.goldAd = void 0;
t._startAction = !1;
t.baseCount = 0;
t._last_x = -1e3;
t._runAddSpeedAction = !1;
return t;
}
t.prototype.onLoad = function() {
var e = 1, t = cc.winSize.height / cc.winSize.width;
t < 1.78 && (e = t / 2);
this.node.getChildByName("bg").scale = e;
};
t.prototype.start = function() {
this.maCheNode.position = cc.v2(-227, -170);
window.ga.onModEnter({
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: ""
});
d.default.get().trackEvent("transport_enter");
r._EventTargetMager.on(r.Event_Key.XuanQuZuRen, this.onXuanQuZuRen, this);
r._EventTargetMager.on(r.Event_Key.UpdatePaoShangTime, this.UpdatePaoShangTime, this);
for (var e = 0, t = 0; t < m.gameScene.allPeopleData.length; t++) if (1 == m.gameScene.allPeopleData[t].peopleData.psdw) {
this._peopleData[e] = m.gameScene.allPeopleData[t].peopleData;
if (5 == ++e) break;
}
this.updatePeople();
if (0 == u._p_data._data.psksTime) this.updatePaoShangView(); else {
l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle", !0);
this.updatePaoShangZhongView();
this.maCheNode.getComponent(cc.Animation).play();
this._startAction = !0;
this.maCheNode.getComponent(cc.Animation).setCurrentTime(.1 * (7200 - u._p_data._data.psTime));
this.scheduleOnce(function() {}, 2);
}
this.updateCount();
};
t.prototype.updateCount = function() {
var e = c.default.getGoldCount(1, u._p_data._data.paoShang_count);
if (e > 0) {
this.goldAd.parent.getChildByName("label").x = 26;
this.goldAd.active = !0;
this.goldAd.getChildByName("yiHuoDeLb").active = !0;
this.goldAd.getChildByName("金币").active = !0;
this.goldAd.getChildByName("yiHuoDeLb").getComponent(cc.Label).string = "x" + e;
this.goldAd.parent.getChildByName("label").getComponent(cc.Label).string = s.lcDataManger.get().getText_zh("刷新");
} else {
this.goldAd.active = !1;
if (2 == u._p_data._data.clearAd || 2 == u._p_data._data.SVIP) {
this.goldAd.active = !0;
this.goldAd.getChildByName("yiHuoDeLb").active = !1;
this.goldAd.getChildByName("金币").active = !1;
this.goldAd.parent.getChildByName("label").x = 0;
}
var t = u._p_data._data.paoShang_count > 3 ? 3 : u._p_data._data.paoShang_count;
this.goldAd.parent.getChildByName("label").getComponent(cc.Label).string = s.lcDataManger.get().getText_zh("刷新") + "(" + t + "/3)";
window.tt && (this.goldAd.parent.getChildByName("label").getComponent(cc.Label).string = s.lcDataManger.get().getText_zh("刷新"));
}
};
t.prototype.update = function() {
this._startAction && (this._last_x > this.maCheNode.x && -.6 != this.maCheNode.scaleX ? this.maCheNode.scaleX = -.6 : this._last_x < this.maCheNode.x && .6 != this.maCheNode.scaleX && (this.maCheNode.scaleX = .6));
};
t.prototype.updatePaoShangView = function() {
this.qiDongZiJinNode.active = !0;
this.paoShangNode.active = !1;
this.onMoneySlider();
if (0 != u._p_data._data.pskscdTime) {
this.lengQueNode.active = !0;
this.btnChuFa.active = !1;
l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle_2", !0);
} else {
this.lengQueNode.active = !1;
this.btnChuFa.active = !0;
0 != u._p_data._data.psksTime ? l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle", !0) : l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle_2", !0);
}
this.updateCount();
};
t.prototype.onDisable = function() {
f.topUI.showBanNode();
f.topUI.resumeTimer();
f.topUI.scaleRootScaleSmall();
r._EventTargetMager.off(r.Event_Key.XuanQuZuRen, this.onXuanQuZuRen, this);
window.ga.onModExit({
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: ""
});
d.default.get().trackEvent("退出跑商界面");
r._EventTargetMager.off(r.Event_Key.UpdatePaoShangTime, this.UpdatePaoShangTime, this);
l.cBunbleMager.removeBundle("paoShang");
};
t.prototype.onBtnXuanZheZuRen = function(e, t) {
if (0 == u._p_data._data.psksTime) if (0 == u._p_data._data.pskscdTime) {
l.cSound.playEffect(l.cRes.Sound.btn_0);
this._selectIndex = Number(t);
if (null == this._peopleData[this._selectIndex]) for (var a = 0; a < this._peopleData.length; a++) if (null == this._peopleData[a]) {
this._selectIndex = a;
break;
}
l.cUI.addLayer(l.cRes.Prefab.xuanQuZuRenLayer).then(function(e) {
e.getComponent("xuanQuZuRenLayer").initData(-2);
});
} else l.cUI.showTips(s.lcDataManger.get().getText_zh("行商冷卻中，無法操作")); else l.cUI.showTips(s.lcDataManger.get().getText_zh("商隊已出發，無法操作"));
};
t.prototype.onXuanQuZuRen = function(e) {
this._peopleData[this._selectIndex] && (this._peopleData[this._selectIndex].psdw = 0);
this._peopleData[this._selectIndex] = e;
this._peopleData[this._selectIndex].psdw = 1;
this.updatePeople();
this.jisuanshouyi(this.baseCount);
};
t.prototype.updatePeople = function() {
for (var e = this, t = 0, a = function(a) {
var i = o.duiWuItems[a].getChildByName("icon").getComponent(cc.Sprite), n = o.duiWuItems[a].getChildByName("maoZi").getComponent(cc.Sprite), d = o.duiWuItems[a].getChildByName("addFlag");
if (o._peopleData[a]) {
d.active = !1;
i.node.active = !0;
var p = h._game_data.getHeadIconUrl(o._peopleData[a]);
l.cBunbleMager.get_bundle_texture("common", "headIcon/" + p).then(function(t) {
e.node && (i.getComponent(cc.Sprite).spriteFrame = t);
});
if (0 == o._peopleData[a].zyid) {
n.node.active = !0;
l.cBunbleMager.get_bundle_texture("common", "UI/" + o._peopleData[a].xb + "官帽").then(function(e) {
n.spriteFrame = e;
});
} else n.node.active = !1;
t += o._peopleData[a].zs;
t += o._peopleData[a].qs;
} else {
d.active = !0;
i.node.active = !1;
n.node.active = !1;
}
}, o = this, i = 0; i < this.duiWuItems.length; i++) a(i);
this.baseCount = t;
};
t.prototype.jisuanshouyi = function(e) {
var t = 0, a = 0, o = 0;
if (this.qiDongZiJin <= 1e3) t = this.qiDongZiJin; else if (this.qiDongZiJin > 1e3 && this.qiDongZiJin <= 5e3) {
t = 1e3;
a = Math.round(this.qiDongZiJin - t);
} else if (this.qiDongZiJin > 5e3 && this.qiDongZiJin <= 1e5) {
t = 1e3;
a = 4e3;
o = Math.round(this.qiDongZiJin - t - a);
}
var i = 0;
t > 0 && (i += .0015 * t * e);
a > 0 && (i += .001 * a * e);
o > 0 && (i += 5e-4 * o * e);
i = Math.round(this.qiDongZiJin + i);
u._p_data._data.cjbIds.includes(111) && (i = Math.round(1.2 * i));
u._p_data._data.psSy = i;
this.paoShangShouYi = i;
u._p_data.saveData();
this.yuGuShouYiLb.string = s.LocalizationManager.get().getText("23") + i + s.LocalizationManager.get().getText("54");
return i;
};
t.prototype.onMoneySlider = function() {
var e = u._p_data._data.money;
e >= 1e5 && (e = 1e5);
this.qiDongZiJin = Math.floor(e * this.moneySlider.progress);
this.qiDongZiJinLb.string = c.default.number_conversion(this.qiDongZiJin);
this.ziJinJinDuSpr.fillRange = this.moneySlider.progress;
this.jisuanshouyi(this.baseCount);
};
t.prototype.onChuFa = function() {
var e = this;
l.cSound.playEffect(l.cRes.Sound.btn_0);
for (var t = !1, a = 0; a < this._peopleData.length; a++) if (null != this._peopleData[a]) {
t = !0;
break;
}
if (t) {
u._p_data._data.psSy <= 0 && this.jisuanshouyi(this.baseCount);
u._p_data._data.psTime = 7200;
c.default.getNetWorkTime(function(t) {
if (t < 0) cc.systemEvent.emit("showTips", "当前无网络，请稍后重试"); else {
u._p_data._data.psksTime = t;
u._p_data.saveData();
u._p_data._data.psSy = e.paoShangShouYi;
u._p_data._data.psMoney = e.qiDongZiJin;
u._p_data.updateMoney(-e.qiDongZiJin);
e.updatePaoShangZhongView();
e.btnDaoDa.active = !0;
e.btnJieShu.active = !1;
e.maCheNode.getComponent(cc.Animation).play();
e._startAction = !0;
u._p_data.saveData();
var a = "yxcq/savepoint?openId=" + u._p_data._data.openId + "&appName=chuanYueFaZe&contentId=CONTENT549123842";
_.HttpRequest.request(a, {}, function() {
console.log("上报时间成功");
}, function() {
console.log("上报时间失败");
}, !1, "GET");
l.cUI.play_sp_animation(e.maCheNode.getComponent(sp.Skeleton), "idle", !0);
window.ga.onModEnter({
pos_name: "跑商",
pos_ext: "出发",
pos_sub_ext: ""
});
d.default.get().trackEvent("transport_start");
m.gameScene.chuFaDingYue();
}
});
} else l.cUI.showTips(s.lcDataManger.get().getText_zh("請至少選擇一人進行行商"));
};
t.prototype.updatePaoShangZhongView = function() {
this.qiDongZiJinNode.active = !1;
this.paoShangNode.active = !0;
this.UpdatePaoShangTime();
};
t.prototype.UpdatePaoShangTime = function() {
if (0 != u._p_data._data.pskscdTime) if (u._p_data._data.pscd <= 0) {
if (this.lengQueNode.active) {
this.cdTimeLb.string = c.default.formatHourMinSeconds(0);
u._p_data._data.pskscdTime = 0;
this.updatePaoShangView();
this._startAction = !1;
this.maCheNode.position = cc.v2(-227, -170);
return;
}
if (0 == this._runAddSpeedAction) {
this.maCheNode.getComponent(cc.Animation).stop();
l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle_2", !0);
}
} else if (u._p_data._data.pskscdTime > 0 && this.lengQueNode.active) {
this.cdTimeLb.string = c.default.formatHourMinSeconds(u._p_data._data.pscd);
return;
}
if (u._p_data._data.psTime <= 0) {
this.timeLb.string = c.default.formatHourMinSeconds(0);
this.btnDaoDa.active = !1;
this.btnJieShu.active = !0;
this.paoShangJinDuLb.string = "行商中(4/4)";
this.paoShangJinDuLb.string = s.LocalizationManager.get().getText("32") + "(4/4)";
var e = Math.floor(u._p_data._data.psSy);
this.yiHuoDeLb.string = c.default.number_conversion(e);
this._startAction = !1;
this.maCheNode.getComponent(cc.Animation).stop();
l.cUI.play_sp_animation(this.maCheNode.getComponent(sp.Skeleton), "idle_2", !0);
} else {
this.timeLb.string = c.default.formatHourMinSeconds(u._p_data._data.psTime);
var t = 0;
if (u._p_data._data.psTime <= 1800) {
this.paoShangJinDuLb.string = s.LocalizationManager.get().getText("32") + "(3/4)";
t = Math.floor(.75 * u._p_data._data.psSy);
} else if (u._p_data._data.psTime <= 3600) {
this.paoShangJinDuLb.string = s.LocalizationManager.get().getText("32") + "(2/4)";
t = Math.floor(.5 * u._p_data._data.psSy);
} else if (u._p_data._data.psTime <= 5400) {
this.paoShangJinDuLb.string = s.LocalizationManager.get().getText("32") + "(1/4)";
t = Math.floor(.25 * u._p_data._data.psSy);
} else this.paoShangJinDuLb.string = s.LocalizationManager.get().getText("32") + "(0/4)";
this.yiHuoDeLb.string = c.default.number_conversion(t);
}
};
t.prototype.addClipSpeed = function(e) {
var t = this, a = this.maCheNode.getComponent(cc.Animation).currentClip.curveData.props.position[e].value, o = [ [ [ -257, -200 ], [ -226, -233 ], [ -175, -237 ], [ -96, -234 ] ], [ [ -257, -200 ], [ -226, -233 ], [ -175, -237 ], [ -96, -234 ] ], [ [ 180, -181 ], [ 136, -121 ], [ 161, -82 ], [ 187, -36 ] ], [ [ 169, 90 ], [ 189, 117 ], [ 211, 137 ], [ 233, 164 ] ], [ [ 82, 175 ], [ 10, 174 ], [ -56, 183 ], [ -127, 207 ] ] ];
cc.tween(this.maCheNode).to(.3, {
x: o[e][0][0],
y: o[e][0][1]
}).to(.2, {
x: o[e][1][0],
y: o[e][1][1]
}).to(.2, {
x: o[e][2][0],
y: o[e][2][1]
}).to(.2, {
x: o[e][3][0],
y: o[e][3][1]
}).to(.3, {
x: a[0],
y: a[1]
}).call(function() {
t._runAddSpeedAction = !1;
t.maCheNode.getComponent(cc.Animation).setCurrentTime(.1 * (7200 - u._p_data._data.psTime));
t.maCheNode.getComponent(cc.Animation).resume();
t.UpdatePaoShangTime();
}).start();
};
t.prototype.onBtnDaoDa = function() {
var e = this;
if (1 != this._runAddSpeedAction) {
l.cSound.playEffect(l.cRes.Sound.btn_0);
var t = function() {
var t = 0;
if (u._p_data._data.psTime > 7200) {
u._p_data._data.psTime = 7200;
t = 0;
} else if (u._p_data._data.psTime > 5400) {
u._p_data._data.psTime = 5400;
t = 1;
} else if (u._p_data._data.psTime > 3600) {
u._p_data._data.psTime = 3600;
t = 2;
} else if (u._p_data._data.psTime > 1800) {
u._p_data._data.psTime = 1800;
t = 3;
} else {
u._p_data._data.psTime = 0;
t = 4;
}
l.cSound.playEffect("effect/跑商加速");
e._runAddSpeedAction = !0;
u._p_data._data.psksTime = u._p_data._data.psksTime - 1800;
var a = .1 * (7200 - u._p_data._data.psTime);
console.error("时间", a);
var o = e.maCheNode.getChildByName("sheng_cheng");
o.active = !0;
l.cUI.play_sp_animation(o.getComponent(sp.Skeleton), "bao", !1, function() {
e.addClipSpeed(t);
});
e.UpdatePaoShangTime();
u._p_data.saveData();
};
this.maCheNode.getComponent(cc.Animation).pause();
if (2 != u._p_data._data.clearAd && 2 != u._p_data._data.SVIP) {
window.ga.onAdRequest({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "跑商快速到达"
});
l.pfApi.showVideoAd(function() {
t();
window.ga.onAdFinish({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "跑商快速到达"
});
d.default.get().trackEvent("onAdFinish", !0);
}, function() {
window.ga.onAdCancel({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "跑商快速到达"
});
}, function() {
window.ga.onAdShow({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "跑商快速到达"
});
d.default.get().cocos_AndroidLog("跑商快速到达广告展示");
});
} else t();
}
};
t.prototype.onBtnCd = function() {
var e = this;
l.cSound.playEffect(l.cRes.Sound.btn_0);
var t = function() {
u._p_data._data.paoShang_count++;
u._p_data._data.pskscdTime = 0;
u._p_data._data.pscd = 0;
u._p_data.saveData();
e.updatePaoShangView();
e.maCheNode.position = cc.v2(-227, -170);
}, a = c.default.getGoldCount(1, u._p_data._data.paoShang_count);
console.error("Xuất ra xem", u._p_data._data.paoShang_count, a);
if (a > 0) if (u._p_data._data.gold > a) {
u._p_data.updateGold(-a, !0);
t();
} else l.cUI.addLayer(l.cRes.Prefab.getGoldLayer); else if (2 != u._p_data._data.clearAd && 2 != u._p_data._data.SVIP) {
window.ga.onAdRequest({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "Làm mới buôn bán"
});
l.pfApi.showVideoAd(function() {
t();
window.ga.onAdFinish({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "Làm mới buôn bán"
});
d.default.get().trackEvent("onAdFinish", !0);
d.default.get().trackEvent("onAdFinished");
}, function() {
window.ga.onAdCancel({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "Làm mới buôn bán"
});
}, function() {
window.ga.onAdShow({
pos_type: 2,
pos_name: "跑商",
pos_ext: "",
pos_sub_ext: "",
why: "Làm mới buôn bán"
});
d.default.get().cocos_AndroidLog("跑商刷新广告展示");
});
} else t();
};
t.prototype.onBtnJieShu = function() {
l.cSound.playEffect(l.cRes.Sound.btn_0);
u._p_data._data.psTime = -1;
u._p_data._data.psksTime = 0;
for (var e = 0; e < this._peopleData.length; e++) null != this._peopleData[e] && (this._peopleData[e].psdw = 0);
this._peopleData = [ void 0, void 0, void 0, void 0, void 0 ];
u._p_data._data.pscd = 7200;
u._p_data._data.pskscdTime = c.default.getDateSeconds(1e3);
var t = Math.floor(u._p_data._data.psSy);
f.topUI.addMoneyEffect(this.node.convertToWorldSpaceAR(cc.v2()), t);
this.updatePaoShangView();
this.updatePeople();
if (0 != p._maJiaParam.param.zhiWanIDs.length) {
var a = p._maJiaParam.param.appName, o = p._maJiaParam.param.zhiWanIDs[0], i = "yxcq/savepoint?openId=" + u._p_data._data.openId + "&appName=" + a + "&contentId=" + o;
_.HttpRequest.request(i, {}, function() {
console.log("上报时间成功");
}, function() {
console.log("上报时间失败");
}, !1, "GET");
u._p_data.saveData();
window.ga.onModEnter({
pos_name: "跑商",
pos_ext: "Kết thúc buôn bán",
pos_sub_ext: ""
});
d.default.get().trackEvent("transport_end");
}
};
t.prototype.onClose = function() {
l.cSound.playEffect(l.cRes.Sound.btn_0);
l.cUI.removeLayer(this.node);
m.gameScene.updateHongDian();
m.gameScene.maskNode.active = !1;
};
n([ v({
type: [ cc.Node ],
tooltip: "Nút chọn"
}) ], t.prototype, "duiWuItems", void 0);
n([ v({
type: cc.Node,
tooltip: "选择启动资金节点"
}) ], t.prototype, "qiDongZiJinNode", void 0);
n([ v({
type: cc.Node,
tooltip: "Nút xuất phát"
}) ], t.prototype, "btnChuFa", void 0);
n([ v({
type: cc.Node,
tooltip: "Nút thời gian hồi"
}) ], t.prototype, "lengQueNode", void 0);
n([ v(cc.Label) ], t.prototype, "cdTimeLb", void 0);
n([ v(cc.Label) ], t.prototype, "yuGuShouYiLb", void 0);
n([ v(cc.Label) ], t.prototype, "qiDongZiJinLb", void 0);
n([ v(cc.Slider) ], t.prototype, "moneySlider", void 0);
n([ v({
type: cc.Node,
tooltip: "跑商中节点"
}) ], t.prototype, "paoShangNode", void 0);
n([ v(cc.Label) ], t.prototype, "timeLb", void 0);
n([ v(cc.Label) ], t.prototype, "paoShangJinDuLb", void 0);
n([ v(cc.Label) ], t.prototype, "yiHuoDeLb", void 0);
n([ v({
type: cc.Node,
tooltip: "视频到达按钮"
}) ], t.prototype, "btnDaoDa", void 0);
n([ v({
type: cc.Node,
tooltip: "Nút xe ngựa"
}) ], t.prototype, "maCheNode", void 0);
n([ v({
type: cc.Node,
tooltip: "结束跑商按钮"
}) ], t.prototype, "btnJieShu", void 0);
n([ v({
type: cc.Sprite,
tooltip: "Tiến độ vốn"
}) ], t.prototype, "ziJinJinDuSpr", void 0);
n([ v({
type: cc.Node,
tooltip: "Hiển thị thỏi vàng"
}) ], t.prototype, "goldAd", void 0);
return n([ y ], t);
}(g.default);
a.default = b;
cc._RF.pop();
}, {
"../../../firstScene/AndroidApi": void 0,
"../../../firstScene/maJiaGameParams": void 0,
"../../../in18/LocalizationManager": void 0,
"../../../loadingScene/SSSGF/common/utils/HttpRequest": void 0,
"../../../loadingScene/SSSGF/common/utils/Utils": void 0,
"../../../loadingScene/SSSGF/config/ClientEvent": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/SSSGF/dataManagers/GameDataMager": void 0,
"../../../loadingScene/SSSGF/dataManagers/playerDataMager/PlayerDataMager": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../loadingScene/view/base/ViewBase": void 0,
"../../../loadingScene/view/scene/GameScene": void 0
} ]
}, {}, [ "paoShangLayer" ]);