window.__require = function e(t, o, n) {
function i(c, a) {
if (!o[c]) {
if (!t[c]) {
var s = c.split("/");
s = s[s.length - 1];
if (!t[s]) {
var l = "function" == typeof __require && __require;
if (!a && l) return l(s, !0);
if (r) return r(s, !0);
throw new Error("Cannot find module '" + c + "'");
}
c = s;
}
var u = o[c] = {
exports: {}
};
t[c][0].call(u.exports, function(e) {
return i(t[c][1][e] || e);
}, u, u.exports, e, t, o, n);
}
return o[c].exports;
}
for (var r = "function" == typeof __require && __require, c = 0; c < n.length; c++) i(n[c]);
return i;
}({
NewScript: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "82bbdhziWhAUok7S4sXYonX", "NewScript");
var n = this && this.__assign || function() {
return (n = Object.assign || function(e) {
for (var t, o = 1, n = arguments.length; o < n; o++) {
t = arguments[o];
for (var i in t) Object.prototype.hasOwnProperty.call(t, i) && (e[i] = t[i]);
}
return e;
}).apply(this, arguments);
}, i = this && this.__awaiter || function(e, t, o, n) {
return new (o || (o = Promise))(function(i, r) {
function c(e) {
try {
s(n.next(e));
} catch (e) {
r(e);
}
}
function a(e) {
try {
s(n.throw(e));
} catch (e) {
r(e);
}
}
function s(e) {
e.done ? i(e.value) : (t = e.value, t instanceof o ? t : new o(function(e) {
e(t);
})).then(c, a);
var t;
}
s((n = n.apply(e, t || [])).next());
});
}, r = this && this.__generator || function(e, t) {
var o, n, i, r, c = {
label: 0,
sent: function() {
if (1 & i[0]) throw i[1];
return i[1];
},
trys: [],
ops: []
};
return r = {
next: a(0),
throw: a(1),
return: a(2)
}, "function" == typeof Symbol && (r[Symbol.iterator] = function() {
return this;
}), r;
function a(e) {
return function(t) {
return s([ e, t ]);
};
}
function s(r) {
if (o) throw new TypeError("Generator is already executing.");
for (;c; ) try {
if (o = 1, n && (i = 2 & r[0] ? n.return : r[0] ? n.throw || ((i = n.return) && i.call(n), 
0) : n.next) && !(i = i.call(n, r[1])).done) return i;
(n = 0, i) && (r = [ 2 & r[0], i.value ]);
switch (r[0]) {
case 0:
case 1:
i = r;
break;

case 4:
c.label++;
return {
value: r[1],
done: !1
};

case 5:
c.label++;
n = r[1];
r = [ 0 ];
continue;

case 7:
r = c.ops.pop();
c.trys.pop();
continue;

default:
if (!(i = c.trys, i = i.length > 0 && i[i.length - 1]) && (6 === r[0] || 2 === r[0])) {
c = 0;
continue;
}
if (3 === r[0] && (!i || r[1] > i[0] && r[1] < i[3])) {
c.label = r[1];
break;
}
if (6 === r[0] && c.label < i[1]) {
c.label = i[1];
i = r;
break;
}
if (i && c.label < i[2]) {
c.label = i[2];
c.ops.push(r);
break;
}
i[2] && c.ops.pop();
c.trys.pop();
continue;
}
r = t.call(e, c);
} catch (e) {
r = [ 6, e ];
n = 0;
} finally {
o = i = 0;
}
if (5 & r[0]) throw r[1];
return {
value: r[0] ? r[1] : void 0,
done: !0
};
}
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var c = function() {
function e() {
this.baseUrl = "https://sg-api.keepmobi.com";
this.path = "/user_account";
}
e.getInstance = function() {
e.instance || (e.instance = new e());
return e.instance;
};
e.prototype.setEnv = function(e) {
void 0 === e && (e = !1);
this.baseUrl = e ? "http://127.0.0.1:8201" : "https://sg-api.keepmobi.com";
};
e.prototype.sha256 = function(e) {
return i(this, void 0, Promise, function() {
var t, o, n;
return r(this, function(i) {
switch (i.label) {
case 0:
t = new TextEncoder();
o = t.encode(e);
return [ 4, crypto.subtle.digest("SHA-256", o) ];

case 1:
n = i.sent();
return [ 2, Array.from(new Uint8Array(n)).map(function(e) {
return e.toString(16).padStart(2, "0");
}).join("") ];
}
});
});
};
e.prototype.sign = function(e, t, o, n, c, a) {
return i(this, void 0, Promise, function() {
var i, s, l, u;
return r(this, function(r) {
switch (r.label) {
case 0:
i = "";
if ("POST" === e && o) {
s = Object.keys(o).sort();
l = {};
s.forEach(function(e) {
"signature" !== e && (l[e] = o[e]);
});
i = JSON.stringify(l);
}
u = n + "\n" + a + "\n" + e + "\n" + t + "\n" + i;
return [ 4, this.sha256(u + c) ];

case 1:
return [ 2, r.sent() ];
}
});
});
};
e.prototype.request = function(e, t, o, c) {
void 0 === c && (c = !0);
return i(this, void 0, Promise, function() {
var i, a, s, l, u, p, d, f, g;
return r(this, function(r) {
switch (r.label) {
case 0:
i = "" + this.baseUrl + this.path + t;
a = "" + this.path + t;
s = o;
l = "";
if (!c || !o) return [ 3, 2 ];
u = o.app_key, p = o.app_secret, d = o.timestamp;
return [ 4, this.sign(e, a, o, u, p, d) ];

case 1:
f = r.sent();
if ("GET" === e) {
g = new URLSearchParams(n(n({}, o), {
signature: f
}));
l = "?" + g.toString();
s = void 0;
} else s = n(n({}, o), {
signature: f
});
r.label = 2;

case 2:
return [ 4, fetch(i + ("GET" === e ? l : ""), {
method: e,
headers: {
"Content-Type": "application/json"
},
body: s ? JSON.stringify(s) : void 0
}) ];

case 3:
return [ 4, r.sent().json() ];

case 4:
return [ 2, r.sent() ];
}
});
});
};
e.prototype.requestWithHeader = function(e, t) {
return i(this, void 0, Promise, function() {
var o;
return r(this, function(i) {
switch (i.label) {
case 0:
o = "" + this.baseUrl + this.path + e;
return [ 4, fetch(o, {
method: "GET",
headers: n({
"Content-Type": "application/json"
}, t)
}) ];

case 1:
return [ 4, i.sent().json() ];

case 2:
return [ 2, i.sent() ];
}
});
});
};
e.prototype.health = function() {
return i(this, void 0, Promise, function() {
return r(this, function(e) {
switch (e.label) {
case 0:
return [ 4, this.request("GET", "/health", null, !1) ];

case 1:
return [ 2, e.sent() ];
}
});
});
};
e.prototype.login = function(e) {
return i(this, void 0, Promise, function() {
return r(this, function(t) {
switch (t.label) {
case 0:
return [ 4, this.request("POST", "/v1/auth/login", e) ];

case 1:
return [ 2, t.sent() ];
}
});
});
};
e.prototype.bindThirdParty = function(e) {
return i(this, void 0, Promise, function() {
return r(this, function(t) {
switch (t.label) {
case 0:
return [ 4, this.request("POST", "/v1/auth/bind_third_party", e) ];

case 1:
return [ 2, t.sent() ];
}
});
});
};
e.prototype.loginThirdParty = function(e) {
return i(this, void 0, Promise, function() {
return r(this, function(t) {
switch (t.label) {
case 0:
return [ 4, this.request("POST", "/v1/auth/login_third_party", e) ];

case 1:
return [ 2, t.sent() ];
}
});
});
};
e.prototype.recoverByGameUid = function(e) {
return i(this, void 0, Promise, function() {
return r(this, function(t) {
switch (t.label) {
case 0:
return [ 4, this.request("POST", "/v1/auth/recover_by_game_uid", e) ];

case 1:
return [ 2, t.sent() ];
}
});
});
};
e.prototype.deleteAccount = function(e) {
return i(this, void 0, Promise, function() {
return r(this, function(t) {
switch (t.label) {
case 0:
return [ 4, this.request("POST", "/v1/auth/delete_account", e) ];

case 1:
return [ 2, t.sent() ];
}
});
});
};
e.prototype.getBindings = function(e, t, o, n) {
return i(this, void 0, Promise, function() {
var i, c;
return r(this, function(r) {
switch (r.label) {
case 0:
i = this.path + "/v1/account/bindings";
return [ 4, this.sign("GET", i, null, t, o, n) ];

case 1:
c = r.sent();
return [ 4, this.requestWithHeader("/v1/account/bindings", {
"X-Game-Uid": e,
"X-App-Key": t,
"X-Timestamp": n.toString(),
"X-App-Secret": o,
"X-Signature": c
}) ];

case 2:
return [ 2, r.sent() ];
}
});
});
};
return e;
}();
o.default = c.getInstance();
cc._RF.pop();
}, {} ],
UserAccountAPI2: [ function(e, t) {
"use strict";
cc._RF.push(t, "48060bh1DxHeo2uM1XHsgs6", "UserAccountAPI2");
cc._RF.pop();
}, {} ],
bg_auto: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "d4e33cfBkNKN4KW+iD8tS5t", "bg_auto");
var n, i = this && this.__extends || (n = function(e, t) {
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
}), r = this && this.__decorate || function(e, t, o, n) {
var i, r = arguments.length, c = r < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, o) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, o, n); else for (var a = e.length - 1; a >= 0; a--) (i = e[a]) && (c = (r < 3 ? i(c) : r > 3 ? i(t, o, c) : i(t, o)) || c);
return r > 3 && c && Object.defineProperty(t, o, c), c;
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var c = cc._decorator, a = c.ccclass, s = (c.property, function(e) {
i(t, e);
function t() {
return null !== e && e.apply(this, arguments) || this;
}
t.prototype.start = function() {
this.node.width = cc.winSize.width;
this.node.height = cc.winSize.height;
};
return r([ a ], t);
}(cc.Component));
o.default = s;
cc._RF.pop();
}, {} ],
mask2: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "01b92/t1vZL0pTZ4FzkRMX3", "mask2");
var n, i = this && this.__extends || (n = function(e, t) {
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
}), r = this && this.__decorate || function(e, t, o, n) {
var i, r = arguments.length, c = r < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, o) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, o, n); else for (var a = e.length - 1; a >= 0; a--) (i = e[a]) && (c = (r < 3 ? i(c) : r > 3 ? i(t, o, c) : i(t, o)) || c);
return r > 3 && c && Object.defineProperty(t, o, c), c;
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var c = cc._decorator, a = c.ccclass, s = (c.property, function(e) {
i(t, e);
function t() {
return null !== e && e.apply(this, arguments) || this;
}
t.prototype.start = function() {
this.node.width = cc.winSize.width;
this.node.height = cc.winSize.height;
};
return r([ a ], t);
}(cc.Component));
o.default = s;
cc._RF.pop();
}, {} ],
userLogin_Layer: [ function(e, t, o) {
"use strict";
cc._RF.push(t, "75b0a0TZGFBbIgD8Zcc4+gi", "userLogin_Layer");
var n, i = this && this.__extends || (n = function(e, t) {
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
}), r = this && this.__decorate || function(e, t, o, n) {
var i, r = arguments.length, c = r < 3 ? t : null === n ? n = Object.getOwnPropertyDescriptor(t, o) : n;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) c = Reflect.decorate(e, t, o, n); else for (var a = e.length - 1; a >= 0; a--) (i = e[a]) && (c = (r < 3 ? i(c) : r > 3 ? i(t, o, c) : i(t, o)) || c);
return r > 3 && c && Object.defineProperty(t, o, c), c;
}, c = this && this.__read || function(e, t) {
var o = "function" == typeof Symbol && e[Symbol.iterator];
if (!o) return e;
var n, i, r = o.call(e), c = [];
try {
for (;(void 0 === t || t-- > 0) && !(n = r.next()).done; ) c.push(n.value);
} catch (e) {
i = {
error: e
};
} finally {
try {
n && !n.done && (o = r.return) && o.call(r);
} finally {
if (i) throw i.error;
}
}
return c;
}, a = this && this.__spread || function() {
for (var e = [], t = 0; t < arguments.length; t++) e = e.concat(c(arguments[t]));
return e;
};
Object.defineProperty(o, "__esModule", {
value: !0
});
var s = e("../../../firstScene/maJiaGameParams"), l = e("../../../in18/LocalizationManager"), u = e("../../../loadingScene/SSSGF/config/Config"), p = e("../../../loadingScene/view/SceneUI/TopUI"), d = e("../../../MBSDK/MBSDK"), f = e("../../../sdk/UserAccountAPI"), g = cc._decorator, h = g.ccclass, y = g.property, m = function(e) {
i(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.btn_audio = null;
t.userHeadIconParent = null;
t.avatar_select = null;
t.userAccountInfo = null;
t.userId_LB = null;
t.userIcon = null;
t.mainView = null;
t.bangding = null;
t.infoView = null;
t.delete_1 = null;
t.delete_2 = null;
t.delete_3 = null;
t.selectIndex = null;
t.selectName = null;
return t;
}
t.prototype.start = function() {
var e = this;
p.topUI.pauseTimer();
window.onAppleLoginFailed = this.onAppleLoginFailed.bind(this);
window.delUserApp = this.delUserApp.bind(this);
window.loginApp = this.loginApp.bind(this);
window.onGoogleLoginFailed = this.onGoogleLoginFailed.bind(this);
if (1 == window.isDebug2) {
cc.sys.localStorage.setItem("userInfo", "");
cc.sys.localStorage.setItem("game_uid", "");
}
this.selectName = cc.sys.localStorage.getItem("headIconName");
this.updateIcon();
this.mainView.active = !0;
this.updateMainView();
if (cc.sys.os == cc.sys.OS_IOS) {
cc.game.on(cc.game.EVENT_SHOW, function() {
e.checkAndRefreshToken();
});
this.schedule(function() {
e.checkAndRefreshToken();
}, 1800);
this.checkAndRefreshToken();
}
};
t.prototype.onAppleLoginFailed = function(e) {
var t, o;
if (e && "string" == typeof e && "" !== e.trim()) {
var n = {};
try {
n = JSON.parse(e);
} catch (t) {
console.error("[Apple登录] 错误信息解析失败:", e, t);
return;
}
var i = null !== (t = n.errCode) && void 0 !== t ? t : -999, r = null !== (o = n.msg) && void 0 !== o ? o : "Apple登录失败，请重试";
if (1001 !== i) {
console.log("Apple登录失败 msg=", r);
u.cUI.showTips(r);
} else console.log("[Apple登录] 用户主动取消登录");
} else console.log("[Apple登录] 登录失败，无错误信息");
};
t.prototype.checkAndRefreshToken = function() {
if (cc.sys.os == cc.sys.OS_IOS) {
var e = cc.sys.localStorage.getItem("userInfo");
if (e) {
var t = JSON.parse(e), o = Date.now() / 1e3;
if (t.expireTime && !(t.expireTime - o > 300)) {
console.log("[iOS谷歌登录] token即将过期，自动静默刷新");
jsb.reflection.callStaticMethod("ThirdPartyLogin", "getToken", null);
}
}
}
};
t.prototype.loginApp = function(e) {
var t, o, n = JSON.parse(e);
for (var i in n) if (Object.prototype.hasOwnProperty.call(n, i)) {
var r = n[i];
console.error("google登录", r, i);
}
var c = "";
"apple" === n.platform ? c = n.identityToken : "google" === n.platform && (c = n.idToken);
var a = {
app_key: s._maJiaParam.param.appKey,
app_secret: s._maJiaParam.param.appSecret,
timestamp: new Date().getTime(),
platform: n.platform,
platform_token: c,
client_version: window.mp_version
};
if (!c) return console.error("token为null");
var p = cc.sys.localStorage.getItem("userInfo"), g = {};
if (p) try {
g = JSON.parse(p);
} catch (e) {
g = {};
}
n.name && (g.name = n.name);
n.email && (g.email = n.email);
g.userId = n.userId;
g.platform = n.platform;
g.identityToken = null !== (t = n.identityToken) && void 0 !== t ? t : "";
g.idToken = null !== (o = n.idToken) && void 0 !== o ? o : "";
cc.sys.localStorage.setItem("userInfo", JSON.stringify(g));
var h = cc.sys.localStorage.getItem("game_uid");
if (h) {
a.game_uid = h;
console.log("输出绑定账号接口的参数22", a.game_uid);
}
console.log("输出绑定账号接口的参数", JSON.stringify(a), cc.sys.localStorage.getItem("userInfo"));
if (cc.sys.isNative && !cc.sys.isBrowser) {
var y = this;
console.log("开始绑定账号");
f.default.loginThirdParty(a).then(function(e) {
if (e) {
if (0 == e.code) {
cc.sys.localStorage.setItem("game_uid", e.data.game_uid);
cc.sys.localStorage.setItem("userBind", "1");
cc.systemEvent.emit("update_userBind");
y.bangding.active = !1;
y.mainView.active = !0;
y.updateMainView();
d.MBSDK.NativeBridge.get().FBEvent("Bind_User");
d.MBSDK.Payment.recoverHistoryFromServer(d.MBSDK.getPackageName());
} else u.cUI.showTips(l.lcDataManger.get().getTextCn("绑定账号失败"));
for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) {
var o = e[t];
console.log("绑定接口看看最后的输出 key:", t, "value:", JSON.stringify(o));
if ("data" == t) {
cc.sys.localStorage.setItem("game_uid", o.game_uid);
console.log("绑定接口拿到的game_uid ", t, cc.sys.localStorage.getItem("game_uid"));
}
}
}
});
} else {
console.error("虽然我不知道你为什么会进来", !cc.sys.isNative, cc.sys.isBrowser);
cc.sys.localStorage.setItem("game_uid", n.userId);
cc.sys.localStorage.setItem("userBind", "1");
cc.systemEvent.emit("update_userBind");
this.bangding.active = !1;
this.mainView.active = !0;
this.updateMainView();
}
};
t.prototype.delUserApp = function(e) {
console.error("输出实时获取的Token");
var t = cc.sys.localStorage.getItem("userInfo");
if (!t) return console.error("没有userInfo，不能删除账号");
t = JSON.parse(t);
var o = cc.sys.localStorage.getItem("game_uid");
if (!o && o.length < 10) return console.error("没有game_uid，不能删除账号");
var n = {
app_key: s._maJiaParam.param.appKey,
app_secret: s._maJiaParam.param.appSecret,
timestamp: new Date().getTime(),
platform: t.platform,
game_uid: o,
platform_token: e
};
console.log("输出删除接口的参数", JSON.stringify(n));
console.log("输出删除接口的token", e);
var i = this;
f.default.deleteAccount(n).then(function(e) {
if (e) {
if (0 == e.code) {
cc.sys.localStorage.setItem("userBind", "");
cc.systemEvent.emit("update_userBind");
cc.sys.localStorage.setItem("userInfo", "");
i.delete_2.active = !1;
i.delete_3.active = !0;
} else u.cUI.showTips(l.lcDataManger.get().getTextCn("账号删除失败"));
for (var t in e) if (Object.prototype.hasOwnProperty.call(e, t)) {
var o = e[t];
console.log("删除接口看看最后的输出 key:", t, "value:", JSON.stringify(o));
}
}
});
};
t.prototype.onBtnDeleteUser = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
var e = cc.sys.localStorage.getItem("userInfo");
if (!e) return console.error("没有userInfo，不能删除账号");
e = JSON.parse(e);
var t = cc.sys.localStorage.getItem("game_uid");
if (!t && t.length < 10) return console.error("没有game_uid，不能删除账号");
if (cc.sys.isNative && !cc.sys.isBrowser) cc.sys.os == cc.sys.OS_ANDROID ? jsb.reflection.callStaticMethod("sdk/ThirdPartyLogin", "getToken", "()V") : jsb.reflection.callStaticMethod("osBrige", "getToken"); else {
cc.sys.localStorage.setItem("userInfo", "");
cc.sys.localStorage.setItem("userBind", "");
cc.systemEvent.emit("update_userBind");
this.delete_2.active = !1;
this.delete_3.active = !0;
this.updateMainView();
}
};
t.prototype.onDisable = function() {
p.topUI.resumeTimer();
};
t.prototype.updateMainView = function() {
var e = cc.sys.localStorage.getItem("userInfo"), t = this.mainView.getChildByName("userAccountInfo");
if (!e) {
this.mainView.getChildByName("lb_parent").getChildByName("btnCopy").active = !1;
t.getChildByName("tipLB2").getComponent(cc.Label).string = l.lcDataManger.get().getTextCn("为了您的账户安全,请尽快绑定账号");
t.getChildByName("tipLB1").getComponent(cc.Label).string = l.lcDataManger.get().getTextCn("未绑定账号");
this.mainView.getChildByName("lb_parent").getChildByName("tipLB1").getComponent(cc.Label).string = "";
for (var o = 0; o < t.getChildByName("AccountIcon").children.length; o++) t.getChildByName("AccountIcon").children[o].active = !1;
t.getChildByName("AccountIcon").children[0].active = !0;
this.userId_LB.string = "";
return console.error("没有用户账号数据");
}
console.log("输出账号数据", e);
e = JSON.parse(e);
this.mainView.getChildByName("lb_parent").getChildByName("btnCopy").active = !0;
var n, i = (n = e.email).slice(0, 5) + "..." + n.slice(n.indexOf("@"));
t.getChildByName("tipLB2").getComponent(cc.Label).string = i;
t.getChildByName("tipLB1").getComponent(cc.Label).string = e.name;
t.getChildByName("AccountIcon").getChildByName("icon_" + e.platform).active = !0;
var r = cc.sys.localStorage.getItem("game_uid") ? cc.sys.localStorage.getItem("game_uid") : "";
this.userId_LB.string = function(e) {
return e.slice(0, 5) + "..." + e.slice(-5);
}(r);
this.mainView.getChildByName("lb_parent").getChildByName("tipLB1").getComponent(cc.Label).string = e.name;
};
t.prototype.updateInfoView = function() {
var e = cc.sys.localStorage.getItem("userInfo");
if (!e) return console.error("没有用户账号数据2");
e = JSON.parse(e);
var t, o = this.infoView.getChildByName("bg").getChildByName("userAccountInfo"), n = (t = e.email).slice(0, 5) + "..." + t.slice(t.indexOf("@"));
o.getChildByName("tipLB2").getComponent(cc.Label).string = n;
o.getChildByName("tipLB1").getComponent(cc.Label).string = e.name;
o.getChildByName("AccountIcon").getChildByName("icon_" + e.platform).active = !0;
var i = this.infoView.getChildByName("bg").getChildByName("lb_parent").getChildByName("userId").getChildByName("text"), r = function(e) {
return e.slice(0, 5) + "..." + e.slice(-5);
}(cc.sys.localStorage.getItem("game_uid"));
i.getComponent(cc.Label).string = r;
};
t.prototype.onBtnView = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
this.mainView.active = !1;
if (cc.sys.localStorage.getItem("game_uid") && cc.sys.localStorage.getItem("userInfo")) {
this.infoView.active = !0;
this.updateInfoView();
} else {
this.bangding.active = !0;
var e = this.bangding.getChildByName("bg").getChildByName("lb_parent");
e.getChildByName("facebook").active = !1;
e.getChildByName("apple").active = !0;
(cc.sys.isNative && cc.sys.os != cc.sys.OS_IOS || cc.sys.isBrowser) && (e.getChildByName("apple").active = !1);
}
};
t.prototype.onBtnClose = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
u.cUI.removeLayer(this.node);
};
t.prototype.onBtnCloseBangDing = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
this.bangding.active = !1;
this.mainView.active = !0;
};
t.prototype.onBtnClose_InfoView = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
this.infoView.active = !1;
this.mainView.active = !0;
};
t.prototype.onBtnClose_del = function(e, t) {
cc.audioEngine.playEffect(this.btn_audio, !1);
var o = Number(t);
this["delete_" + o].active = !1;
if (3 == o) {
this.updateMainView();
this.mainView.active = !0;
} else this.infoView.active = !0;
};
t.prototype.onBtnSave = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
if (this.selectName) {
cc.sys.localStorage.setItem("headIconName", this.selectName);
cc.systemEvent.emit("updateHeadIcon", this.selectName);
}
u.cUI.removeLayer(this.node);
};
t.prototype.onBtnCopy = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
var e = cc.sys.localStorage.getItem("game_uid");
if (e) if (cc.sys.isNative) {
cc.sys.os == cc.sys.OS_ANDROID ? jsb.reflection.callStaticMethod("sdk/SdkApi", "copyToClipboard", "(Ljava/lang/String;)V", e) : jsb.reflection.callStaticMethod("osBrige", "copyToClipboard:", e);
d.MBSDK.Payment.channel == d.MBSDK.NativeChannel.YueNan && u.cUI.showTips(l.lcDataManger.get().getTextCn("Sao chép thành công"));
} else this.onCopy(e); else u.cUI.showTips(l.lcDataManger.get().getTextCn("添加失败"));
};
t.prototype.onCopy = function(e) {
console.log("-------------str:", e);
window.tt ? tt.setClipboardData({
data: e,
success: function() {
u.cUI.showTips("Sao chép thành công");
},
fail: function() {
console.log("setClipboardData调用失败");
}
}) : cc.sys.platform == cc.sys.WECHAT_GAME ? window.wx.setClipboardData({
data: e,
success: function() {}
}) : cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID ? window.AndroidApi.copyText(e) : this.webCopyString(e);
};
t.prototype.webCopyString = function(e) {
console.log("复制");
var t = e, o = document.createElement("textarea");
o.value = t;
o.setAttribute("readonly", "");
o.style.contain = "strict";
o.style.position = "absolute";
o.style.left = "-9999px";
o.style.fontSize = "12pt";
var n, i = getSelection();
i.rangeCount > 0 && (n = i.getRangeAt(0));
document.body.appendChild(o);
o.select();
o.selectionStart = 0;
o.selectionEnd = t.length;
var r = !1;
try {
r = document.execCommand("copy");
} catch (e) {}
document.body.removeChild(o);
if (n) {
i.removeAllRanges();
i.addRange(n);
}
return r;
};
t.prototype.onBtnSelectHeadIcon = function(e) {
cc.audioEngine.playEffect(this.btn_audio, !1);
var t = e.target, o = this.selectName;
if (t.name != o) {
this.selectName = t.name;
this.updateIcon();
}
};
t.prototype.updateIcon = function() {
var e = this.selectName;
if (e) {
var t = this.userHeadIconParent.getChildByName(e);
this.avatar_select.parent = t;
this.avatar_select.setPosition(0, 0);
this.avatar_select.active = !0;
this.userIcon.getComponent(cc.Sprite).spriteFrame = t.getComponent(cc.Sprite).spriteFrame;
}
};
t.prototype.onBtnApple = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
cc.sys.os, cc.sys.OS_ANDROID, jsb.reflection.callStaticMethod("sdk/SdkApi", "loginGoogle", "()V");
};
t.prototype.onBtnGoogle = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
cc.sys.isNative && !cc.sys.isBrowser ? cc.sys.os == cc.sys.OS_ANDROID ? jsb.reflection.callStaticMethod("sdk/SdkApi", "loginGoogle", "()V") : jsb.reflection.callStaticMethod("osBrige", "loginGoogle", null) : this.loginApp(JSON.stringify({
userId: "115928864196345916377",
name: "刘超超",
email: "littleecho333@gmail.com",
idToken: "eyJhbGciOiJSUz",
platform: "google"
}));
};
t.prototype.onGoogleLoginFailed = function(e) {
var t;
if (e && "string" == typeof e && "" !== e.trim()) {
var o = {};
try {
o = JSON.parse(e);
} catch (t) {
console.error("[谷歌登录] 错误信息解析失败:", e, t);
return;
}
var n = null !== (t = o.errCode) && void 0 !== t ? t : -999;
o.msg;
1002 !== n || console.log("[谷歌登录] 用户取消登录");
} else console.log("[谷歌登录] 登录失败，无错误信息");
};
t.prototype.onBtnFacebook = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
cc.sys.os, cc.sys.OS_ANDROID, jsb.reflection.callStaticMethod("sdk/SdkApi", "loginFacebook", "()V");
};
t.prototype.onBtnLianXi = function() {
cc.audioEngine.playEffect(this.btn_audio, !1);
cc.sys.os == cc.sys.OS_ANDROID ? jsb.reflection.callStaticMethod("sdk/SdkApi", "openFacebookPage", "()V") : jsb.reflection.callStaticMethod("osBrige", "openFacebookPage");
};
t.prototype.onBtnDelQueRen = function(e, t) {
cc.audioEngine.playEffect(this.btn_audio, !1);
var o = Number(t);
if (1 == o) {
this.delete_1.active = !0;
this.infoView.active = !1;
var n = cc.sys.localStorage.getItem("userInfo");
if (!n) return console.error("没有用户账号数据2");
n = JSON.parse(n);
this.delete_1.getChildByName("bg").getChildByName("userId").getChildByName("text").getComponent(cc.Label).string = l.lcDataManger.get().getTextCn("玩家昵称") + ":" + n.name;
} else if (2 == o) {
this.delete_1.active = !1;
this.delete_2.active = !0;
}
};
t.prototype.loginApple = function() {
this.callStaticMethod("osBrige", "loginApple");
};
t.prototype.callStaticMethod = function(e, t) {
for (var o, n = [], i = 2; i < arguments.length; i++) n[i - 2] = arguments[i];
try {
var r = globalThis.jsb;
if (r && r.reflection && r.reflection.callStaticMethod) {
var c = t, s = (o = r.reflection).callStaticMethod.apply(o, a([ e, c ], n));
return null != s ? String(s) : "";
}
} catch (e) {}
return "";
};
r([ y({
type: cc.AudioClip,
tooltip: "点击音效"
}) ], t.prototype, "btn_audio", void 0);
r([ y({
type: cc.Node,
tooltip: "头像选择父节点"
}) ], t.prototype, "userHeadIconParent", void 0);
r([ y({
type: cc.Node,
tooltip: "√"
}) ], t.prototype, "avatar_select", void 0);
r([ y({
type: cc.Node,
tooltip: "用户账号信息"
}) ], t.prototype, "userAccountInfo", void 0);
r([ y({
type: cc.Label,
tooltip: "用户唯一id"
}) ], t.prototype, "userId_LB", void 0);
r([ y({
type: cc.Node,
tooltip: "用户头像"
}) ], t.prototype, "userIcon", void 0);
r([ y({
type: cc.Node,
tooltip: "主页面"
}) ], t.prototype, "mainView", void 0);
r([ y({
type: cc.Node,
tooltip: "绑定页面"
}) ], t.prototype, "bangding", void 0);
r([ y({
type: cc.Node,
tooltip: "详情页"
}) ], t.prototype, "infoView", void 0);
r([ y({
type: cc.Node,
tooltip: "刪除1"
}) ], t.prototype, "delete_1", void 0);
r([ y({
type: cc.Node,
tooltip: "刪除2"
}) ], t.prototype, "delete_2", void 0);
r([ y({
type: cc.Node,
tooltip: "刪除3"
}) ], t.prototype, "delete_3", void 0);
return r([ h ], t);
}(cc.Component);
o.default = m;
cc._RF.pop();
}, {
"../../../MBSDK/MBSDK": void 0,
"../../../firstScene/maJiaGameParams": void 0,
"../../../in18/LocalizationManager": void 0,
"../../../loadingScene/SSSGF/config/Config": void 0,
"../../../loadingScene/view/SceneUI/TopUI": void 0,
"../../../sdk/UserAccountAPI": void 0
} ]
}, {}, [ "NewScript", "UserAccountAPI2", "bg_auto", "mask2", "userLogin_Layer" ]);