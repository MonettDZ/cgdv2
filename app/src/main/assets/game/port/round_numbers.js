// Làm tròn số thập phân trên mọi nhãn (cc.Label) tới 2 chữ số sau dấu phẩy.
// Số bị làm tròn có thêm dấu "≈" phía trước. Ví dụ: 30.0000000333333 -> ≈30, 144.5 giữ nguyên, -3.14159 -> ≈-3.14.
// Chỉ đụng tới số có từ 3 chữ số thập phân trở lên, nên ngày tháng như "1000.02.02" không bị ảnh hưởng.
(function () {
  "use strict";
  var NUM = /-?\d+\.\d+/g;

  var APPROX = "\u2248";  // dấu ≈

  // Trả về số đã làm tròn; có "≈" nếu giá trị thực sự thay đổi.
  function roundMatch(m) {
    var dot = m.indexOf(".");
    if (m.length - dot - 1 <= 2) return m;
    var v = parseFloat(m);
    var r = Math.round(v * 100) / 100;
    if (r === v) return String(r);
    return APPROX + String(r);
  }

  function roundText(s) { return s.replace(NUM, roundMatch); }
  window.__roundText = roundText;

  function hook() {
    var proto = cc.Label && cc.Label.prototype;
    var d = proto && Object.getOwnPropertyDescriptor(proto, "string");
    if (!d || !d.set) { console.warn("[round_numbers] không thể gắn vào cc.Label.string"); return false; }
    Object.defineProperty(proto, "string", {
      configurable: true,
      enumerable: d.enumerable,
      get: d.get,
      set: function (v) {
        if (typeof v === "string") v = roundText(v);
        else if (typeof v === "number" && isFinite(v) && !Number.isInteger(v)) {
          var r = Math.round(v * 100) / 100;
          v = (r === v) ? v : APPROX + String(r);
        }
        d.set.call(this, v);
      }
    });
    return true;
  }

  // Engine đã được nạp trước file này (xem index.html), nên hook ngay.
  if (!hook()) console.warn("[round_numbers] chưa áp dụng làm tròn");
})();
