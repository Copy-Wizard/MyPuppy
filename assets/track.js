/* MyPuppy site analytics. Logs page views and clicks on "start trial" and "buy" buttons to our own database.
   No cookies, no third parties: a random visitor id lives in this browser's storage only.
   Also keeps where the visitor came from (?src=, utm_source, affiliate ?a=) and passes it to checkout links. */
(function () {
  var URL_ = "https://uirjizztbzorkxychwfb.supabase.co/rest/v1/site_events";
  var KEY = "sb_publishable_tVIoh9mA7cX8ZNTCjdnnlA_zW8bcx73";
  var ok = function (v, n) { return typeof v === "string" && /^[A-Za-z0-9_.-]{1,60}$/.test(v) && v.length <= (n || 60); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function rid() { return Math.random().toString(36).slice(2, 12) + Date.now().toString(36); }
  var q; try { q = new URLSearchParams(location.search); } catch (e) { q = { get: function () { return null; } }; }

  // Source: ?src= wins, then utm_source. Kept for 30 days, last one wins.
  var src = q.get("src") || q.get("utm_source");
  if (ok(src)) { src = src.toLowerCase(); set("mypuppy-src", src); set("mypuppy-src-at", String(Date.now())); }
  else {
    src = get("mypuppy-src");
    var at = +get("mypuppy-src-at") || 0;
    if (!ok(src) || Date.now() - at > 30 * 864e5) src = null;
  }
  var aff = q.get("a") || q.get("affiliate_id");
  if (ok(aff, 40)) set("mypuppy-aff", aff); else aff = get("mypuppy-aff");
  if (!ok(aff, 40)) aff = null;

  var vid = get("mypuppy-vid"); if (!ok(vid, 40)) { vid = rid(); set("mypuppy-vid", vid); }
  var sid; try { sid = sessionStorage.getItem("mypuppy-sid"); if (!ok(sid, 40)) { sid = rid(); sessionStorage.setItem("mypuppy-sid", sid); } } catch (e) { sid = null; }

  var refHost = null;
  try { if (document.referrer) { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (h && h !== location.hostname.replace(/^www\./, "")) refHost = h.slice(0, 100); } } catch (e) {}
  var w = Math.min(screen.width || 9999, innerWidth || 9999);
  var device = /iPad|Tablet/i.test(navigator.userAgent) ? "tablet" : (w < 768 ? "mobile" : "desktop");
  var clean = function (v, n) { return v ? String(v).slice(0, n) : null; };

  function send(event) {
    if (/^(localhost|127\.|file)/.test(location.hostname || "file")) return;
    var body = {
      event: event, path: location.pathname.slice(0, 200), ref_host: refHost, src: src,
      utm_source: clean(q.get("utm_source"), 60), utm_medium: clean(q.get("utm_medium"), 60), utm_campaign: clean(q.get("utm_campaign"), 80),
      aff: aff, vid: vid, sid: sid, device: device, lang: clean(navigator.language, 20)
    };
    try {
      fetch(URL_, { method: "POST", keepalive: true, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(body) }).catch(function () {});
    } catch (e) {}
  }
  window.mypuppyTrack = send;
  window.mypuppySource = function () { return src; };

  // Pass the source to Gumroad so sales show it (utm_source).
  function tagBuy(a) {
    if (!src || a.dataset.srcTagged) return;
    try { var u = new URL(a.href); if (!u.searchParams.get("utm_source")) { u.searchParams.set("utm_source", src); a.href = u.toString(); } a.dataset.srcTagged = "1"; } catch (e) {}
  }
  function scan() { document.querySelectorAll('a[href*="gumroad.com"]').forEach(tagBuy); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan); else scan();

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a || !a.href) return;
    if (/gumroad\.com/.test(a.href)) { tagBuy(a); send("click_buy"); }
    else { var p = ""; try { p = new URL(a.href).pathname; } catch (e2) {} if (/^\/app\/?$/.test(p) && !/^\/app\//.test(location.pathname)) send("click_trial"); }
  }, true);

  send("view");
})();
