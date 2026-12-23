// bist_donus.py ile ayni kurallar (JS portu)
function ema(x, per) { var k = 2 / (per + 1), o = [x[0]]; for (var i = 1; i < x.length; i++) o.push(x[i] * k + o[i - 1] * (1 - k)); return o; }
function rsiSeri(c) {
  var n = c.length, out = []; for (var i = 0; i < n; i++) out.push(50);
  if (n < 16) return out;
  var ag = 0, al = 0, d;
  for (var i = 1; i < 15; i++) { d = c[i] - c[i - 1]; if (d > 0) ag += d; else al -= d; }
  ag /= 14; al /= 14; out[14] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  for (var i = 15; i < n; i++) {
    d = c[i] - c[i - 1];
    ag = (ag * 13 + Math.max(d, 0)) / 14; al = (al * 13 + Math.max(-d, 0)) / 14;
    out[i] = al === 0 ? 100 : 100 - 100 / (1 + ag / al);
  }
  return out;
}
function sum(a, s, e) { var t = 0; for (var i = s; i < e; i++) t += a[i]; return t; }
function sma(c, i, k) { return i >= k - 1 ? sum(c, i - k + 1, i + 1) / k : 0; }
function mn(a, s, e) { var m = Infinity; for (var i = s; i < e; i++) if (a[i] < m) m = a[i]; return m; }
function mx(a, s, e) { var m = -Infinity; for (var i = s; i < e; i++) if (a[i] > m) m = a[i]; return m; }

function analiz(o, h, l, c, v, esik) {
  var n = c.length;
  if (n < 61 || c[0] <= 0) return null;
  var i = n - 1;
  if (c[i] <= 0 || c[i - 1] <= 0) return null;
  var gun = c[i] / c[i - 1] - 1, bes = c[i - 5] > 0 ? c[i] / c[i - 5] - 1 : 0;
  var m = mn(l, i - 29, i + 1); if (m <= 0) return null;
  var idx = -1; for (var j = i - 29; j <= i; j++) if (l[j] === m) idx = j;
  var dipGun = i - idx, dipYuk = c[i] / m - 1;
  var dusus = m / mx(c, i - 59, idx + 1) - 1;
  var rsi = rsiSeri(c), rsiNow = rsi[i], rsiMin = mn(rsi, i - 9, i + 1);
  var e12 = ema(c, 12), e26 = ema(c, 26), macd = [];
  for (var k = 0; k < n; k++) macd.push(e12[k] - e26[k]);
  var sg = ema(macd, 9), hist = [];
  for (var k = 0; k < n; k++) hist.push(macd[k] - sg[k]);
  var macdT = "-";
  if (hist[i] > 0 && (hist[i - 1] <= 0 || hist[i - 2] <= 0 || hist[i - 3] <= 0)) macdT = "KESISIM";
  else if (hist[i] < 0 && hist[i] > hist[i - 1] && hist[i - 1] > hist[i - 2]) macdT = "TOPARLIYOR";
  var yukari = false, asagi = false;
  if (c[i] > sma(c, i, 10)) for (var j = 1; j <= 3; j++) if (c[i - j] <= sma(c, i - j, 10)) yukari = true;
  if (c[i] < sma(c, i, 10)) for (var j = 1; j <= 3; j++) if (c[i - j] > sma(c, i - j, 10)) asagi = true;
  var ortV = sum(v, i - 20, i) / 20, ortTl = 0;
  for (var k = i - 20; k < i; k++) ortTl += v[k] * c[k];
  ortTl = ortTl / 20 / 1e6;
  var volx = ortV > 0 ? v[i] / ortV : 0, likit = ortTl >= esik;
  var zayif = 0;
  if (hist[i] < 0 && (hist[i - 1] >= 0 || hist[i - 2] >= 0 || hist[i - 3] >= 0)) zayif++;
  if (asagi) zayif++;
  if (gun <= -0.03 && volx >= 1.3) zayif++;
  if (c[i] <= mn(c, i - 20, i)) zayif++;
  var s = 0;
  s += dusus <= -.3 ? 20 : dusus <= -.2 ? 15 : dusus <= -.12 ? 10 : dusus <= -.08 ? 4 : 0;
  if (dipGun >= 2 && dipGun <= 15) s += (dipYuk >= .03 && dipYuk <= .15) ? 15 : (dipYuk >= .01 && dipYuk <= .25) ? 7 : 0;
  if (rsiMin < 35 && rsiNow > rsiMin + 4 && rsiNow <= 60) s += 15;
  else if (rsiMin < 35 && rsiNow > rsiMin) s += 7;
  s += macdT === "KESISIM" ? 15 : macdT === "TOPARLIYOR" ? 7 : 0;
  if (yukari) s += 10;
  if (h[i] > l[i] && c[i] > o[i] && (c[i] - l[i]) / (h[i] - l[i]) >= 0.6) s += 5;
  s += (gun > 0 && volx >= 1.3) ? 10 : (gun > 0 && volx >= 1) ? 4 : 0;
  s += (bes > 0 && bes <= .15) ? 10 : bes > .15 ? 3 : 0;
  if (gun < -0.02) s -= 10;
  s = Math.max(0, Math.min(100, s));
  var sinyal;
  if (!likit) sinyal = "BEKLE";
  else if (zayif >= 2 && s < 35 && gun < 0 && c[i] < sma(c, i, 10) && (zayif >= 3 || (gun <= -0.03 && volx >= 1.3))) sinyal = "SAT";
  else if (s >= 70 && zayif === 0 && gun > 0 && volx >= 1 && c[i] > sma(c, i, 10) && dusus <= -0.12) sinyal = "AL";
  else sinyal = "BEKLE";
  return { fiyat: c[i], gun: gun, bes: bes, dusus: dusus, dipten: dipYuk, dipGun: dipGun, rsi: rsiNow,
    macd: macdT, hacimX: volx, ortHacim: ortTl, likit: likit, skor: Math.round(s), zayif: zayif, sinyal: sinyal };
}
function seriCikar(js) {
  try {
    var r = js.chart.result[0], q = r.indicators.quote[0], O = [], H = [], L = [], C = [], V = [];
    for (var i = 0; i < q.close.length; i++) {
      if (q.open[i] == null || q.high[i] == null || q.low[i] == null || q.close[i] == null) continue;
      O.push(q.open[i]); H.push(q.high[i]); L.push(q.low[i]); C.push(q.close[i]); V.push(q.volume[i] || 0);
    }
    return { ad: (r.meta && (r.meta.shortName || r.meta.longName)) || "", o: O, h: H, l: L, c: C, v: V };
  } catch (e) { return null; }
}
if (typeof module !== "undefined") module.exports = { analiz: analiz, seriCikar: seriCikar };
