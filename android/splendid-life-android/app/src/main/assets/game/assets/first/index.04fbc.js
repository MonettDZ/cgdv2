window.__require = function e(t, r, o) {
function n(i, u) {
if (!r[i]) {
if (!t[i]) {
var f = i.split("/");
f = f[f.length - 1];
if (!t[f]) {
var s = "function" == typeof __require && __require;
if (!u && s) return s(f, !0);
if (c) return c(f, !0);
throw new Error("Cannot find module '" + i + "'");
}
i = f;
}
var p = r[i] = {
exports: {}
};
t[i][0].call(p.exports, function(e) {
return n(t[i][1][e] || e);
}, p, p.exports, e, t, r, o);
}
return r[i].exports;
}
for (var c = "function" == typeof __require && __require, i = 0; i < o.length; i++) n(o[i]);
return n;
}({
first: [ function(e, t, r) {
"use strict";
cc._RF.push(t, "e3319ps5YdBVqr+JKjKnL69", "first");
var o, n = this && this.__extends || (o = function(e, t) {
return (o = Object.setPrototypeOf || {
__proto__: []
} instanceof Array && function(e, t) {
e.__proto__ = t;
} || function(e, t) {
for (var r in t) Object.prototype.hasOwnProperty.call(t, r) && (e[r] = t[r]);
})(e, t);
}, function(e, t) {
o(e, t);
function r() {
this.constructor = e;
}
e.prototype = null === t ? Object.create(t) : (r.prototype = t.prototype, new r());
}), c = this && this.__decorate || function(e, t, r, o) {
var n, c = arguments.length, i = c < 3 ? t : null === o ? o = Object.getOwnPropertyDescriptor(t, r) : o;
if ("object" == typeof Reflect && "function" == typeof Reflect.decorate) i = Reflect.decorate(e, t, r, o); else for (var u = e.length - 1; u >= 0; u--) (n = e[u]) && (i = (c < 3 ? n(i) : c > 3 ? n(t, r, i) : n(t, r)) || i);
return c > 3 && i && Object.defineProperty(t, r, i), i;
};
Object.defineProperty(r, "__esModule", {
value: !0
});
var i = cc._decorator, u = i.ccclass, f = (i.property, function(e) {
n(t, e);
function t() {
var t = null !== e && e.apply(this, arguments) || this;
t.preAss = null;
return t;
}
t.prototype.onLoad = function() {
var e = this;
cc.assetManager.loadBundle("firstScene", function(t, r) {
if (t) {
console.log("包体没加载到!");
console.log(t.message);
} else {
console.log("Tải thành công");
e.preAss = r;
e.updateLoadMain();
}
});
};
t.prototype.updateLoadMain = function() {
this.preAss.loadScene("firstScene", function(e, t) {
return cc.director.runScene(t);
});
};
return c([ u ], t);
}(cc.Component));
r.default = f;
cc._RF.pop();
}, {} ]
}, {}, [ "first" ]);