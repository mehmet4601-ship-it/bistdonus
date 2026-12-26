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

function analiz(o, h, l, c, v, esik, endeks) {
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
  var kovala = gun >= 0.07;                                  // gun icinde %7+ yukselmis: kovalama riski
  var endUst = !(endeks && endeks.ust === false);            // endeks 20g ortalamanin altindaysa daha siki
  var alSkor = endUst ? 85 : 90;
  var guclu = !(endeks && endeks.gun != null) || gun > endeks.gun;  // bugun endeksten guclu mu
  var sinyal;
  if (!likit) sinyal = "BEKLE";
  else if (zayif >= 2 && s < 35 && gun < 0 && c[i] < sma(c, i, 10) && (zayif >= 3 || (gun <= -0.03 && volx >= 1.3))) sinyal = "SAT";
  else if (s >= alSkor && zayif === 0 && gun > 0 && !kovala && guclu && volx >= 1 && c[i] > sma(c, i, 10) && dusus <= -0.12) sinyal = "AL";
  else sinyal = "BEKLE";
  // ---- islem plani (detay penceresi icin) ----
  var tr = [], atr = 0;
  for (var k = 1; k < n; k++) tr.push(Math.max(h[k] - l[k], Math.abs(h[k] - c[k - 1]), Math.abs(l[k] - c[k - 1])));
  atr = sum(tr, 0, 14) / 14; for (var k = 14; k < tr.length; k++) atr = (atr * 13 + tr[k]) / 14;
  var px = c[i], ma10 = sma(c, i, 10), ma20 = sma(c, i, 20), zirve = mx(c, i - 59, i + 1);
  var plo = [], phi = [];
  for (var k = Math.max(3, n - 80); k < n - 3; k++) {
    var a1 = true, a2 = true;
    for (var j = 1; j <= 3; j++) { if (!(l[k] < l[k - j] && l[k] < l[k + j])) a1 = false; if (!(h[k] > h[k - j] && h[k] > h[k + j])) a2 = false; }
    if (a1) plo.push(l[k]); if (a2) phi.push(h[k]);
  }
  var destek = null, direnc = null;
  for (var k = 0; k < plo.length; k++) if (plo[k] < px && (destek === null || plo[k] > destek)) destek = plo[k];
  for (var k = 0; k < phi.length; k++) if (phi[k] > px && (direnc === null || phi[k] < direnc)) direnc = phi[k];
  if (destek === null) destek = mn(l, i - 19, i + 1);
  if (direnc === null) direnc = mx(h, i - 19, i + 1);
  // ---- ADAY: AL'a yaklasan, erken donus isaretleri tasiyan hisseler ----
  var up = 0, dn = 0;
  for (var k = i - 9; k <= i; k++) { if (c[k] > c[k - 1]) up += v[k]; else if (c[k] < c[k - 1]) dn += v[k]; }
  var birikim = dn > 0 ? up / dn : (up > 0 ? 9 : 0);
  var yDip = false, uyumsuz = false, pl = [];
  for (var k = Math.max(3, n - 60); k < n - 3; k++) {
    var okp = true; for (var j = 1; j <= 3; j++) if (!(l[k] < l[k - j] && l[k] < l[k + j])) okp = false;
    if (okp) pl.push(k);
  }
  if (pl.length >= 2) {
    var p2 = pl[pl.length - 1], p1 = pl[pl.length - 2];
    if (p2 - p1 >= 5) {
      if (l[p2] >= l[p1] * 0.98) yDip = true;
      if (l[p2] <= l[p1] * 1.03 && rsiSeri(c)[p2] > rsiSeri(c)[p1] + 3) uyumsuz = true;
    }
  }
  var ustSinir = Math.min(0.15, Math.max(0.06, 2.5 * atr / px));
  var isaretler = [
    { ok: macdT !== "-", t: "MACD toparliyor / kesisim" },
    { ok: rsiMin < 40 && rsiNow >= rsiMin + 4 && rsiNow <= 60, t: "RSI asiri satimdan donuyor" },
    { ok: dipGun >= 2 && dipGun <= 8, t: "Dip yeni olusmus (2-8 gun once)" },
    { ok: dipYuk >= 0.03 && dipYuk <= ustSinir, t: "Dipten %3-" + Math.round(100 * ustSinir) + " yukselmis (sinir = 2,5 x ATR)" },
    { ok: birikim >= 1.2, t: "Hacim birikimi (yukselen gun hacmi >= 1,2x dusen gun)" },
    { ok: yDip || uyumsuz, t: "Yuksek dip / cift dip ya da RSI uyumsuzlugu" },
    { ok: h[i] > l[i] && c[i] > o[i] && (c[i] - l[i]) / (h[i] - l[i]) >= 0.6, t: "Guclu kapanis (gunun ust %40'inda, yesil mum)" }
  ];
  if (endeks && endeks.bes != null) isaretler.push({ ok: bes > endeks.bes, t: "Son 5 gunde endeksten guclu" });
  var isaretSayi = 0; for (var k = 0; k < isaretler.length; k++) if (isaretler[k].ok) isaretSayi++;
  var etiket = sinyal;
  if (sinyal === "BEKLE" && likit && endUst && !kovala && guclu && zayif === 0 && dusus <= -0.12 && gun >= -0.02 && px >= ma10 * 0.97 && s >= 55 && isaretSayi >= 6) etiket = "ADAY";
  // ---- GUCLU: 2024-2026 testinde (3 yilda da) ayni rejimdeki hisselerden iyi cikan tek kriter ailesi ----
  var ma50 = sma(c, i, 50), ret20 = c[i] / c[i - 20] - 1;
  var guclu20 = likit && gun > 0 && gun < 0.07 && ma20 > ma50 && px > ma50 && ret20 >= 0.10 && volx >= 0.9 && !!(endeks && endeks.ust === true);
  if (guclu20 && sinyal !== "SAT") etiket = "GUCLU";
  var seviye = null;
  if (sinyal === "AL" || etiket === "ADAY") {
    var sr = Math.min(m - 0.2 * atr, px - 1.0 * atr), st = Math.max(sr, px - 2.5 * atr), risk = px - st;
    seviye = { giris: px, stop: st, hedef1: px + risk, hedef2: px + 2 * risk, risk: risk };
  }
  if (etiket === "GUCLU") { var st = px - 2 * atr; seviye = { giris: px, stop: st, risk: px - st }; }
  var eksik = [];
  if (!likit) eksik.push("Hacim dusuk (ort. " + ortTl.toFixed(1) + " mn TL < " + esik + ")");
  if (s < alSkor) eksik.push("Skor " + Math.round(s) + " (" + alSkor + " gerekli)");
  if (kovala) eksik.push("Kovalama riski: bugun %" + (100 * gun).toFixed(1) + " yukselmis (%7 ustu AL/ADAY olmaz)");
  if (!guclu) eksik.push("Bugun endeksten zayif (endeks " + (100 * endeks.gun).toFixed(1) + "%)");
  if (!endUst) eksik.push("Endeks 20g ortalamanin altinda: AL icin skor " + alSkor + ", ADAY yok");
  if (zayif > 0) eksik.push("Zayiflik " + zayif + " (0 olmali)");
  if (!(gun > 0)) eksik.push("Bugun yukari kapanmadi");
  if (!(volx >= 1)) eksik.push("Hacim " + volx.toFixed(1) + "x (1x gerekli)");
  if (!(px > ma10)) eksik.push("Fiyat MA10 (" + ma10.toFixed(2) + ") altinda");
  if (!(dusus <= -0.12)) eksik.push("Onceki dusus %" + (100 * -dusus).toFixed(0) + " (en az %12)");
  if (etiket !== "GUCLU") {
    if (!(ma20 > ma50 && px > ma50)) eksik.push("GUCLU icin: MA20 > MA50 ve fiyat MA50 ustunde olmali");
    if (!(ret20 >= 0.10)) eksik.push("GUCLU icin: 20 gunde en az %10 yukselmis olmali (su an %" + (100 * ret20).toFixed(0) + ")");
    if (!(endeks && endeks.ust === true)) eksik.push("GUCLU icin: BIST 100 20 gunluk ortalamanin ustunde olmali");
  }
  var neden = [];
  if (hist[i] < 0 && (hist[i - 1] >= 0 || hist[i - 2] >= 0 || hist[i - 3] >= 0)) neden.push("MACD son 3 barda negatife dondu");
  if (asagi) neden.push("Fiyat MA10 altina indi");
  if (gun <= -0.03 && volx >= 1.3) neden.push("Hacimli sert dusus");
  if (c[i] <= mn(c, i - 20, i)) neden.push("20 gunluk en dusuk kapanis");
  return { fiyat: c[i], gun: gun, bes: bes, dusus: dusus, dipten: dipYuk, dipGun: dipGun, rsi: rsiNow,
    macd: macdT, etiket: etiket, isaretler: isaretler, isaretSayi: isaretSayi, hacimX: volx, ortHacim: ortTl, likit: likit, skor: Math.round(s), zayif: zayif, sinyal: sinyal,
    atr: atr, ma10: ma10, ma20: ma20, zirve: zirve, dip: m, guclu: etiket === "GUCLU", destek: destek, direnc: direnc, ma50: ma50, ret20: ret20, seviye: seviye, eksik: eksik, neden: neden };
}
function seriCikar(js) {
  try {
    var r = js.chart.result[0], q = r.indicators.quote[0], O = [], H = [], L = [], C = [], V = [], T = [];
    for (var i = 0; i < q.close.length; i++) {
      if (q.close[i] == null) continue;
      var cl = q.close[i];
      O.push(q.open[i] == null ? cl : q.open[i]); H.push(q.high[i] == null ? cl : q.high[i]);
      L.push(q.low[i] == null ? cl : q.low[i]); C.push(cl); V.push(q.volume[i] || 0); T.push(r.timestamp ? r.timestamp[i] : 0);
    }
    var m = r.meta || {}, n = C.length, gun = function (t) { return Math.floor((t + 10800) / 86400); };
    var rp = m.regularMarketPrice, rt = m.regularMarketTime;
    if (n && rp > 0 && rt) {
      if (gun(T[n - 1]) === gun(rt)) {
        C[n - 1] = rp; H[n - 1] = Math.max(H[n - 1], rp); L[n - 1] = Math.min(L[n - 1], rp);
      } else if (gun(rt) > gun(T[n - 1])) {
        var hi = m.regularMarketDayHigh > 0 ? m.regularMarketDayHigh : rp, lo = m.regularMarketDayLow > 0 ? m.regularMarketDayLow : rp;
        O.push(C[n - 1]); H.push(Math.max(hi, rp)); L.push(Math.min(lo, rp)); C.push(rp); V.push(m.regularMarketVolume || 0); T.push(rt);
      }
    }
    var son = T.length ? T[T.length - 1] : 0;
    return { ad: m.shortName || m.longName || "", o: O, h: H, l: L, c: C, v: V, tarih: son, piyasaZamani: rt || 0 };
  } catch (e) { return null; }
}
// 5 dakikalik gun ici veriden en guncel fiyati al (Yahoo sayfasindaki 1G grafigiyle ayni kaynak)
function gunIciUygula(d, js) {
  var r = js.chart.result[0], q = r.indicators.quote[0], ts = r.timestamp || [], n = d.c.length;
  var gun = function (t) { return Math.floor((t + 10800) / 86400); };
  var lastC = null, lastT = 0, hi = -Infinity, lo = Infinity, vol = 0, first = null, sonGun = null;
  for (var i = ts.length - 1; i >= 0; i--) if (q.close[i] != null) { sonGun = gun(ts[i]); break; }
  for (var i = 0; i < ts.length; i++) {
    if (q.close[i] == null || gun(ts[i]) !== sonGun) continue;
    if (first === null) first = q.open[i] != null ? q.open[i] : q.close[i];
    lastC = q.close[i]; lastT = ts[i];
    hi = Math.max(hi, q.high[i] != null ? q.high[i] : lastC); lo = Math.min(lo, q.low[i] != null ? q.low[i] : lastC);
    vol += q.volume[i] || 0;
  }
  if (lastC === null || !n) return false;
  var gd = gun(d.tarih || 0), gi = gun(lastT);
  if (gi === gd) {
    d.c[n - 1] = lastC; d.h[n - 1] = Math.max(d.h[n - 1], hi); d.l[n - 1] = Math.min(d.l[n - 1], lo);
    if (vol > d.v[n - 1]) d.v[n - 1] = vol;
  } else if (gi > gd) {
    d.o.push(first); d.h.push(hi); d.l.push(lo); d.c.push(lastC); d.v.push(vol);
  } else return false;
  d.tarih = lastT; d.piyasaZamani = lastT;
  return true;
}

// ---- ERKEN: gun ici sinyali. Saatlik testte (2025-26) yalnizca 12:00 ve 13:00 civari ayni saatteki yesil hisselerden iyi cikti;
// 11:00, 14:00 ve sonrasi tutarli degildi. 12:00: gun ici %1,5-7; 13:00: gun ici %3-7 ve BIST 100 20g ortalama ustunde.
// Ortak: fiyat acilis araligi tepesinin ve VWAP ustunde, ayni saate gore hacim >= 1,5x, onceki gun MA20 > MA50 ve kapanis > MA50, likit.
function erkenUygula(r, d, js, endeks) {
  var res = js.chart.result[0], q = res.indicators.quote[0], ts = res.timestamp || [], n = d.c.length;
  var gun = function (t) { return Math.floor((t + 10800) / 86400); }, tod = function (t) { return (t + 10800) % 86400; };
  var gunler = {}, sira = [];
  for (var i = 0; i < ts.length; i++) {
    if (q.close[i] == null) continue;
    var g = gun(ts[i]);
    if (!gunler[g]) { gunler[g] = []; sira.push(g); }
    gunler[g].push(i);
  }
  if (!sira.length || n < 60) return;
  var bugun = sira[sira.length - 1];
  if (gun(d.tarih || 0) !== bugun) return;
  var pc = d.c[n - 2], m20 = 0, m50 = 0;
  for (var k = n - 21; k <= n - 2; k++) m20 += d.c[k]; m20 /= 20;
  for (var k = n - 51; k <= n - 2; k++) m50 += d.c[k]; m50 /= 50;
  var trend = m20 > m50 && pc > m50, endUst = !!(endeks && endeks.ust === true);
  var son = tod(ts[gunler[bugun][gunler[bugun].length - 1]]);
  var VAR = [
    { ad: "12:00", kes: 43200, ilk: 39600, minRet: 0.015, endGerek: false },
    { ad: "13:00", kes: 46800, ilk: 43200, minRet: 0.03, endGerek: true }
  ];
  var adaylar = [], bekle = null, yok = null;
  VAR.forEach(function (V) {
    var bI = gunler[bugun].filter(function (k) { return tod(ts[k]) < V.kes; });
    if (!bI.length || son < V.kes - 900) { if (!bekle) bekle = V.ad + "'dan sonra hesaplanir"; return; }
    var ilk = gunler[bugun].filter(function (k) { return tod(ts[k]) < V.ilk; });
    if (!ilk.length) return;
    var orh = -Infinity; ilk.forEach(function (k) { orh = Math.max(orh, q.high[k] != null ? q.high[k] : q.close[k]); });
    var cumV = 0, pv = 0;
    bI.forEach(function (k) {
      var cl = q.close[k], hi = q.high[k] != null ? q.high[k] : cl, lo = q.low[k] != null ? q.low[k] : cl, v = q.volume[k] || 0;
      cumV += v; pv += ((hi + lo + cl) / 3) * v;
    });
    var px = q.close[bI[bI.length - 1]], vwap = cumV > 0 ? pv / cumV : px;
    var onceki = [];
    for (var s = sira.length - 2; s >= 0 && onceki.length < 20; s--) {
      var ks = gunler[sira[s]].filter(function (k) { return tod(ts[k]) < V.kes; });
      if (ks.length < 15 + (V.kes > 43200 ? 12 : 0)) continue;
      var tv = 0; ks.forEach(function (k) { tv += q.volume[k] || 0; });
      onceki.push(tv);
    }
    if (onceki.length < 10) { yok = "gecmis gun ici hacim verisi yok (uygulamayi guncelle)"; return; }
    var ort = 0; onceki.forEach(function (x) { ort += x; }); ort /= onceki.length;
    var volr = ort > 0 ? cumV / ort : 0, ret = px / pc - 1;
    var kr = [
      { ok: ret >= V.minRet && ret < 0.07, t: V.ad + "'a kadar %" + (100 * V.minRet).toFixed(1).replace(".", ",") + "-7 yukari (su an %" + (100 * ret).toFixed(1) + ")" },
      { ok: volr >= 1.5, t: "Ayni saate gore hacim >= 1,5x (su an " + volr.toFixed(1) + "x)" },
      { ok: px > orh, t: "Fiyat acilis araligi tepesinin (" + orh.toFixed(2) + ") ustunde" },
      { ok: px > vwap, t: "Fiyat gun ici VWAP (" + vwap.toFixed(2) + ") ustunde" },
      { ok: trend, t: "Onceki gun MA20 > MA50 ve kapanis MA50 ustunde" },
      { ok: r.likit, t: "Yeterli islem hacmi (likit)" }
    ];
    if (V.endGerek) kr.push({ ok: endUst, t: "BIST 100 20 gunluk ortalamanin ustunde" });
    var e = { saat: V.ad, px: px, ret: ret, volr: volr, k: kr };
    e.ok = kr.every(function (x) { return x.ok; });
    e.say = kr.filter(function (x) { return x.ok; }).length;
    adaylar.push(e);
  });
  if (!adaylar.length) { r.erken = bekle ? { bekle: bekle } : yok ? { yok: yok } : null; return; }
  adaylar.sort(function (x, y) { return (y.ok - x.ok) || (y.say - x.say); });
  var e = adaylar[0];
  r.erken = e;
  if (e.ok && r.sinyal !== "SAT") {
    r.etiket = "ERKEN";
    var st = e.px - 2 * r.atr;
    r.seviye = { giris: e.px, stop: st, risk: e.px - st };
  }
}
if (typeof module !== "undefined") module.exports = { erkenUygula: erkenUygula, gunIciUygula: gunIciUygula, analiz: analiz, seriCikar: seriCikar };
