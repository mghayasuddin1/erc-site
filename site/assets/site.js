/* ERC website: theme, motion, count-ups, Mariam, lead forms. No dependencies. */
(function () {
"use strict";
var site = document.getElementById("site");
if (!site) return;
var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var WA = "923422350350";
var $ = function (sel, root) { return (root || document).querySelector(sel); };
var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* ---------------- theme */
function isDark() { return !site.classList.contains("t-light"); }
function applyTheme(t) {
  site.classList.remove("t-dark", "t-light"); site.classList.add(t === "light" ? "t-light" : "t-dark");
  document.documentElement.className = "";
  $$('[data-act="theme"]').forEach(function (b) { b.textContent = t === "light" ? "Dark mode" : "Light mode"; });
  var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "light" ? "#F4F2EC" : "#0A0D0F");
  paintLayers();
}
applyTheme(store.get("erc-theme") === "light" ? "light" : "dark");

/* ---------------- count-ups */
function fmt(v) { return Math.round(v).toLocaleString("en-US"); }
var counts = $$("[data-count]");
function runCount(el) {
  var end = +el.getAttribute("data-count");
  if (reduce) { el.textContent = fmt(end); return; }
  var t0 = performance.now();
  (function tick(now) { var t = Math.min(1, (now - t0) / 2000), e = 1 - Math.pow(1 - t, 3); el.textContent = fmt(end * e); if (t < 1) requestAnimationFrame(tick); })(t0);
}
if (window.IntersectionObserver && !reduce) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); runCount(e.target); } }); }, { threshold: 0.3 });
  counts.forEach(function (el) { el.textContent = "0"; io.observe(el); });
}

/* ---------------- hero background */
(function () {
  var cv = document.getElementById("bg"); if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"), W = 0, H = 0, link = 210, nodes = [], pk = [];
  var R = function (a, b) { return a + Math.random() * (b - a); };
  function fit() {
    var r = cv.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === W && h === H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (W && H) nodes.forEach(function (n) { n.x *= w / W; n.y *= h / H; });
    W = w; H = h; link = w < 700 ? 130 : 210;
    var count = Math.max(22, Math.min(60, Math.round(w * h / 20000)));
    while (nodes.length < count) nodes.push({ x: R(0, W), y: R(0, H), vx: R(-0.22, 0.22), vy: R(-0.22, 0.22) });
    nodes.length = count; pk = [];
    for (var i = 0; i < 8; i++) pk.push({ a: (i * 7) % count, b: (i * 11 + 3) % count, t: Math.random() });
  }
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(cv); else window.addEventListener("resize", fit);
  var visible = true;
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
  function frame() {
    if (visible) {
      var dark = isDark(), line = dark ? "46,230,200" : "21,20,28";
      ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1;
      nodes.forEach(function (n) { if (!reduce) { n.x += n.vx; n.y += n.vy; } if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1; });
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) { ctx.strokeStyle = "rgba(" + line + "," + (1 - d / link) * (dark ? 0.45 : 0.22) + ")"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = dark ? "rgba(46,230,200,0.9)" : "rgba(21,20,28,0.55)";
      nodes.forEach(function (n) { ctx.beginPath(); ctx.arc(n.x, n.y, 2.2, 0, 6.3); ctx.fill(); });
      pk.forEach(function (p, i) {
        if (!reduce) p.t += 0.007;
        if (p.t > 1) { p.t = 0; p.a = p.b; p.b = Math.floor(R(0, nodes.length)); }
        var a = nodes[p.a], b = nodes[p.b]; if (!a || !b) return;
        ctx.fillStyle = i % 2 ? "#FFD91F" : (dark ? "#E9F0F2" : "#2B3BFF");
        ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * p.t, a.y + (b.y - a.y) * p.t, 4.5, 0, 6.3); ctx.fill();
      });
    }
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ---------------- homepage 3D stack and typed line */
var LINES = ["Brand and admissions: we fill your seats.", "Digital campus: we run your website and LMS.", "Teaching talent: we put teachers in every class."];
var layers = $$("[data-layer]"), active = 0, hold = 0, tyTimer = null;
function paintLayers() {
  if (!layers) return;
  var dark = isDark();
  layers.forEach(function (el) {
    var i = +el.getAttribute("data-layer"), on = i === active;
    el.style.transform = "translateZ(" + (i * 86 + (on ? 52 : 0)) + "px) scale(" + (on ? 1.06 : 1) + ")";
    el.style.background = on ? "#FFD91F" : (dark ? "rgba(18,24,28,0.82)" : "rgba(255,255,255,0.82)");
    el.style.color = on ? "#15141C" : (dark ? "#E9F0F2" : "#15141C");
    el.style.borderColor = on ? "#FFD91F" : (dark ? "rgba(46,230,200,0.85)" : "#15141C");
    el.style.boxShadow = on ? "0 0 70px rgba(255,217,31,0.55)" : "none";
  });
}
function typeLine(i) {
  active = i; paintLayers();
  var out = $("#typed"); if (!out) return;
  clearInterval(tyTimer);
  if (reduce) { out.textContent = LINES[i]; return; }
  var n = 0, s = LINES[i]; out.textContent = "";
  tyTimer = setInterval(function () { n++; out.textContent = s.slice(0, n); if (n >= s.length) clearInterval(tyTimer); }, 24);
}
if (layers.length) {
  layers.forEach(function (el) {
    var pick = function () { hold = Date.now(); var i = +el.getAttribute("data-layer"); if (i !== active) typeLine(i); };
    el.addEventListener("mouseenter", pick); el.addEventListener("click", pick);
  });
  paintLayers();
  if (!reduce) setInterval(function () { if (Date.now() - hold > 7000) typeLine((active + 1) % 3); }, 4600);
}

/* ---------------- lead sending */
function sendLead(data) {
  data.page = location.pathname; data.ts = new Date().toISOString();
  return fetch("/api/lead.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), keepalive: true })
    .then(function (r) { return r.json().catch(function () { return { ok: r.ok }; }); })
    .catch(function () { return { ok: false }; });
}

/* ---------------- enquiry forms */
$$('form[data-form="lead"]').forEach(function (f) {
  var box = f.closest("section") || document;
  f.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
    var err = $('[data-if="leadErrShown"]', box), errTxt = $("[data-lead-err]", box);
    if (!d.name || !(d.phone || d.email)) {
      if (errTxt) errTxt.textContent = "Please add your name and a WhatsApp number or email so we can reach you.";
      if (err) err.hidden = false; return;
    }
    if (err) err.hidden = true;
    var btn = $('button[type="submit"]', f); if (btn) { btn.disabled = true; btn.style.opacity = ".6"; }
    d.source = "Enquiry form";
    sendLead(d).then(function (r) {
      if (btn) { btn.disabled = false; btn.style.opacity = ""; }
      if (!r || !r.ok) {
        if (errTxt) errTxt.textContent = "Sorry, that did not go through. Please try again, or message us on WhatsApp at +92 342 2350350.";
        if (err) err.hidden = false; return;
      }
      $$("[data-lead-name]", box).forEach(function (n) { n.textContent = d.name.split(" ")[0]; });
      var open = $('[data-if="leadOpen"]', box), done = $('[data-if="leadDone"]', box);
      if (open) open.hidden = true;
      if (done) done.hidden = false;
      if (!open) f.reset();
      if (window.gtag) window.gtag("event", "generate_lead", { method: "form" });
    });
  });
});
$$('[data-act="lead-reset"]').forEach(function (b) {
  b.addEventListener("click", function () {
    var box = b.closest("section") || document, open = $('[data-if="leadOpen"]', box), done = $('[data-if="leadDone"]', box);
    var f = $('form[data-form="lead"]', box); if (f) f.reset();
    if (done) done.hidden = true; if (open) open.hidden = false;
  });
});

/* ---------------- Mariam */
class Brain {
constructor() { this.state = {}; }
get st() { return this.state; }
lang(t) {
if (/[؀-ۿ]/.test(t)) return "ur";
if (/\b(mujhe|mujhay|hamein|humein|humain|hamara|hamari|hamare|mera|meri|mere|chahiye|chahiyen|chahte|chahta|chahti|kya|kia|kaise|kesay|kitna|kitne|kitni|aap|ap|hai|hain|hy|nahi|nai|karna|karwana|krna|bata|batao|bataen|bataein|sakte|sakti|wala|wali|bhai|ji|jee|shukriya|acha|theek|naam|shehar|bachon|bachay|parhane|ustad|dakhla|daakhla|admission\s+barhane)\b/i.test(t)) return "ru";
return "en";
}
extract(t) {
const o = {};
const em = t.match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (em) o.email = em[0];
const ph = t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/, "").match(/\+?\d[\d\s-]{8,15}\d/); if (ph) o.phone = ph[0].replace(/\s+/g, " ").trim();
const bu = t.match(/((rs\.?|pkr|aed|sar|usd|\$)\s*\d[\d,.]*\s*(k|lac|lakh|lakhs|million|m|thousand|hazar|hazaar)?|\d[\d,.]*\s*(k|lac|lakh|lakhs|million|thousand|hazar|hazaar|pkr|rs|aed|sar|usd|ہزار|لاکھ)\b)/i); if (bu && !ph) o.budget = bu[0].trim();
const cities = ["Karachi", "Lahore", "Islamabad", "Rawalpindi", "Hyderabad", "Multan", "Faisalabad", "Peshawar", "Quetta", "Sialkot", "Gujranwala", "Sukkur", "Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Riyadh", "Jeddah", "Dammam", "Doha", "Muscat", "Kuwait", "Manama"];
const ur = { "کراچی": "Karachi", "لاہور": "Lahore", "اسلام آباد": "Islamabad", "راولپنڈی": "Rawalpindi", "حیدرآباد": "Hyderabad", "ملتان": "Multan", "فیصل آباد": "Faisalabad", "پشاور": "Peshawar", "کوئٹہ": "Quetta", "دبئی": "Dubai", "ریاض": "Riyadh", "جدہ": "Jeddah" };
const c = cities.find((x) => new RegExp("\\b" + x + "\\b", "i").test(t)) || ur[Object.keys(ur).find((k) => t.indexOf(k) >= 0)];
if (c) o.city = c;
const sol = this.solutionOf(t); if (sol) o.solution = sol;
return o;
}
solutionOf(t) {
const b = /admission|marketing|social|campaign|ads|advert|brand|video|dvc|photo|event|instagram|facebook|tiktok|leads|enrol|dakhl|daakhl|marketing|promotion|parents|داخل|مارکیٹنگ|اشتہار|سوشل|ویڈیو|برانڈ/i.test(t);
const c = /website|web site|site|lms|portal|moodle|learndash|online class|app|system|ویب|سائٹ|پورٹل|ایل ایم ایس|آن لائن/i.test(t);
const tl = /teacher|faculty|tutor|ustad|ustaad|ustani|parhane|staff|virtual|استاد|ٹیچر|اساتذہ|پڑھانے/i.test(t);
const n = [b, c, tl].filter(Boolean).length;
if (n > 1 || /\b(all|sab|sub|everything|teeno|tino)\b|سب/i.test(t)) return "More than one";
return b ? "Brand and admissions" : c ? "Digital campus" : tl ? "Teaching talent" : "";
}
T() { return {
en: { pitch: { "Brand and admissions": "We can run your admissions end to end: content, a campaign built for your season, Meta and Google ads, and fast follow-up of every enquiry, measured by admissions, not likes.", "Digital campus": "We can build a fast website that turns visits into enquiries, and set up and run an LMS your teachers will actually use, with training included.", "Teaching talent": "We can put qualified teachers in your classrooms live on screen, on your timetable, and arrange cover when someone is away.", "More than one": "We can bring it all under one team: admissions marketing, your website and LMS, and teachers, so one partner answers for the result." },
price: "Pricing depends on scope: a monthly retainer, a fixed package or a custom quote. If you share a rough budget, our consultant will shape the proposal around it.",
ask: { solution: "Tell me a little about your institute. What would you most like to improve: admissions, your website or LMS, or teachers?", name: "May I have your name, so our consultant knows who to speak with?", phone: "What is the best WhatsApp number to reach you on?", city: "Which city is your institute in?", budget: "Do you have a rough monthly budget in mind? It is fine to skip this." },
done: "Thank you, {name}. I have passed everything to our team, and a consultant will contact you on WhatsApp shortly. Anything else I can help with?",
gen: "Happy to help." },
ru: { pitch: { "Brand and admissions": "Hum aapke admissions ka poora kaam sambhal sakte hain: content, season ke liye campaign, Meta aur Google ads, aur har enquiry ka fori follow-up. Natija admissions mein napte hain, likes mein nahi.", "Digital campus": "Hum aapke liye tez website bana sakte hain jo visitors ko enquiries mein badle, aur ek LMS set up aur manage kar sakte hain jo aapke teachers waqai istemal karein, training ke saath.", "Teaching talent": "Hum qualified teachers aapki classes mein live screen par, aapke timetable ke mutabiq de sakte hain, aur chutti par cover ka intezam bhi karte hain.", "More than one": "Hum sab kuch ek team ke under la sakte hain: admissions marketing, website aur LMS, aur teachers, taake result ka zimmedar ek hi partner ho." },
price: "Qeemat kaam par depend karti hai: monthly retainer, fixed package ya custom quote. Agar aap andaza budget bata dein to hamara consultant usi hisaab se proposal banayega.",
ask: { solution: "Apne institute ke baare mein thoda batayein. Aap sab se zyada kya behtar karna chahte hain: admissions, website ya LMS, ya teachers?", name: "Aapka naam kya hai, taake hamara consultant aap se baat kar sake?", phone: "Aap ka WhatsApp number kya hai?", city: "Aapka institute kis shehar mein hai?", budget: "Kya aapke zehen mein koi andaza monthly budget hai? Na batana chahein to koi baat nahi." },
done: "Shukriya, {name}. Maine aapki tafseelat team ko de di hain, hamara consultant jald WhatsApp par aap se rabta karega. Aur kuch poochna chahein?",
gen: "Zaroor, main madad karti hoon." },
ur: { pitch: { "Brand and admissions": "ہم آپ کے داخلوں کا پورا کام سنبھال سکتے ہیں: کنٹینٹ، سیزن کے لیے کیمپین، میٹا اور گوگل اشتہارات، اور ہر انکوائری کا فوری فالو اپ۔", "Digital campus": "ہم آپ کے لیے تیز ویب سائٹ بنا سکتے ہیں جو وزیٹرز کو انکوائری میں بدلے، اور ایسا LMS سیٹ اپ اور منیج کر سکتے ہیں جو آپ کے اساتذہ واقعی استعمال کریں، ٹریننگ کے ساتھ۔", "Teaching talent": "ہم اہل اساتذہ آپ کی کلاسوں میں لائیو اسکرین پر، آپ کے ٹائم ٹیبل کے مطابق فراہم کر سکتے ہیں، اور چھٹی پر متبادل کا انتظام بھی کرتے ہیں۔", "More than one": "ہم سب کچھ ایک ٹیم کے تحت لا سکتے ہیں: داخلوں کی مارکیٹنگ، ویب سائٹ اور LMS، اور اساتذہ، تاکہ نتیجے کا ذمہ دار ایک ہی پارٹنر ہو۔" },
price: "قیمت کام پر منحصر ہے: ماہانہ ریٹینر، فکسڈ پیکج یا کسٹم کوٹ۔ اگر آپ اندازاً بجٹ بتا دیں تو ہمارا کنسلٹنٹ اسی حساب سے پروپوزل بنائے گا۔",
ask: { solution: "اپنے ادارے کے بارے میں تھوڑا بتائیں۔ آپ سب سے زیادہ کیا بہتر کرنا چاہتے ہیں: داخلے، ویب سائٹ یا LMS، یا اساتذہ؟", name: "آپ کا نام کیا ہے، تاکہ ہمارا کنسلٹنٹ آپ سے بات کر سکے؟", phone: "آپ کا واٹس ایپ نمبر کیا ہے؟", city: "آپ کا ادارہ کس شہر میں ہے؟", budget: "کیا آپ کے ذہن میں کوئی اندازاً ماہانہ بجٹ ہے؟ نہ بتانا چاہیں تو کوئی بات نہیں۔" },
done: "شکریہ، {name}۔ میں نے آپ کی تفصیلات ٹیم کو دے دی ہیں، ہمارا کنسلٹنٹ جلد واٹس ایپ پر آپ سے رابطہ کرے گا۔ کچھ اور پوچھنا چاہیں؟",
gen: "ضرور، میں مدد کرتی ہوں۔" } }; }
rule(text, lead0) {
const st = this.st, d0 = this.lang(text), lg = (d0 === "en" && st.lang && !/\b(the|we|i|need|want|my|our|is|are|have|please|how|what|can|do|you|looking|help)\b/i.test(text)) ? st.lang : d0, T = this.T()[lg], out = [], lead = Object.assign({}, lead0), asked = Object.assign({}, st.asked || {}), extra = {};
const skip = /^(no|nope|skip|later|not now|nahi|nai|nahin|abhi nahi|pata nahi|نہیں|نہی|بعد میں|ابھی نہیں)(\s|$|[.!،۔])/i.test(text);
const last = st.lastAsk;
if (last === "name" && !lead.name && !skip) { const nm = text.replace(/^(my name is|i am|i'm|this is|mera naam|mera nam|میرا نام)\s*/i, "").replace(/\s*(hai|hy|ہے)\.?$/i, "").trim(); if (nm && nm.length < 40 && !/\d/.test(nm)) lead.name = nm; }
if (last === "city" && !lead.city && !skip && text.length < 40) lead.city = text.replace(/\s*(mein|main|میں|hai|ہے)\.?$/i, "").trim();
if (last === "budget" && !lead.budget && !skip && text.length < 60) lead.budget = text;
if (last === "solution" && !lead.solution && text.length > 3) lead.need = text.slice(0, 160);
if (last) asked[last] = true;
if (/price|cost|fee|budget|charge|rate|package|quote|kitna|kitne|kitni|qeemat|qimat|paise|kharcha|کتن|قیمت|فیس|بجٹ|خرچ/i.test(text) && !extra.pricedOnce) { out.push(T.price); extra.pricedOnce = true; }
if (lead.solution && !st.pitched) { out.push(T.pitch[lead.solution]); extra.pitched = true; }
let ask = null;
if (!lead.solution && !asked.solution) ask = "solution";
else if (!lead.name) ask = "name";
else if (!lead.phone && !lead.email) ask = "phone";
else if (!lead.city && !asked.city) ask = "city";
else if (!lead.budget && !asked.budget) ask = "budget";
let done = false;
if (ask) out.push(T.ask[ask]);
else if (lead.name && (lead.phone || lead.email)) { done = true; if (!st.done) out.push(T.done.replace("{name}", lead.name.split(" ")[0])); else out.push(T.gen + " " + (lg === "en" ? "Our consultant will cover the details with you on WhatsApp." : lg === "ru" ? "Baqi tafseel hamara consultant WhatsApp par bata dega." : "باقی تفصیل ہمارا کنسلٹنٹ واٹس ایپ پر بتا دے گا۔")); }
if (!out.length) out.push(T.gen);
extra.lastAsk = ask; extra.asked = asked; extra.lang = lg;
return { reply: out.join(" "), lead: lead, done: done, extra: extra };
}

}
var brain = new Brain(), log = [], typing = false, sentLead = false;
var orb = $("#m-orb"), panel = $("#m-panel"), list = $("#m-list"), leadBar = $("#m-lead"), form = $("#m-form"), input = $("#chat-in");
var GREET = "Hi, I am Mariam from ERC. Tell me about your institute and what you would like to improve, and I will suggest how we can help. Aap Urdu mein bhi baat kar sakte hain.";
var CHIPS = ["We need more admissions", "Website or LMS", "Mujhe teachers chahiye", "ہمیں داخلے بڑھانے ہیں"];
function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text != null) e.textContent = text; return e; }
function rtl(t) { return /[\u0600-\u06FF]/.test(t) ? "rtl" : "auto"; }
function summaryRows() {
  var L = brain.state.lead || {};
  return [["Solution", L.solution], ["Name", L.name], ["WhatsApp", L.phone], ["Email", L.email], ["City", L.city], ["Institute", L.institute], ["Budget", L.budget], ["Need", L.need]].filter(function (r) { return r[1]; });
}
function summaryText() { return "New enquiry from erc.com.pk (Mariam)\n" + summaryRows().map(function (r) { return r[0] + ": " + r[1]; }).join("\n"); }
function render() {
  var dark = isDark();
  list.textContent = "";
  log.forEach(function (m) {
    var me = m.who === "me", b = el("div", "align-self:" + (me ? "flex-end" : "flex-start") + ";max-width:86%;padding:10px 14px;border-radius:16px;font-size:15px;line-height:1.45;white-space:pre-wrap;background:" + (me ? "#FFD91F" : (dark ? "#1C262C" : "#EEECE4")) + ";color:" + (me ? "#15141C" : (dark ? "#E9F0F2" : "#15141C")), m.text);
    b.dir = rtl(m.text); list.appendChild(b);
  });
  if (typing) list.appendChild(el("div", "align-self:flex-start;color:var(--mu);font-size:13px;padding:4px 6px", "Mariam is typing…"));
  if (brain.state.done) {
    var card = el("div", "align-self:stretch;margin-top:6px;border:1.5px solid #FFD91F;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:8px");
    card.appendChild(el("div", "font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--ac2)", "Your enquiry summary"));
    summaryRows().forEach(function (r) {
      var row = el("div", "display:flex;gap:10px;font-size:14px"); row.appendChild(el("span", "flex:0 0 72px;color:var(--mu)", r[0]));
      var v = el("span", "flex:1;min-width:0;overflow-wrap:anywhere", r[1]); v.dir = "auto"; row.appendChild(v); card.appendChild(row);
    });
    var wa = el("a", "display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:999px;font-weight:700;font-size:14px;background:#1DB954;color:#06210F;margin-top:4px", "Continue on WhatsApp");
    wa.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(summaryText()); wa.target = "_blank"; wa.rel = "noopener";
    card.appendChild(wa); list.appendChild(card);
  }
  if (log.length <= 1 && !typing) {
    var wrap = el("div", "display:flex;flex-wrap:wrap;gap:8px;margin-top:4px");
    CHIPS.forEach(function (c) { var b = el("button", "", c); b.className = "m-chip"; b.type = "button"; b.dir = "auto"; b.addEventListener("click", function () { say(c); }); wrap.appendChild(b); });
    list.appendChild(wrap);
  }
  var L = brain.state.lead || {}, line = [L.solution, L.name, L.phone || L.email, L.city].filter(Boolean).join(" · ");
  leadBar.hidden = !line || !!brain.state.done; leadBar.textContent = "Saved for follow-up: " + line;
  list.scrollTop = list.scrollHeight;
}
function openChat() {
  if (!log.length) log.push({ who: "bot", text: GREET });
  panel.hidden = false; orb.hidden = true; render();
  setTimeout(function () { input.focus(); }, 50);
}
function closeChat() { panel.hidden = true; orb.hidden = false; orb.focus(); }
function say(raw) {
  var text = String(raw || "").trim(); if (!text || typing) return;
  log.push({ who: "me", text: text }); input.value = "";
  var st = brain.state, lead0 = Object.assign({}, st.lead || {}, brain.extract(text));
  st.lead = lead0; st.count = (st.count || 0) + 1; typing = true; render();
  setTimeout(function () {
    var f = brain.rule(text, lead0);
    Object.assign(st, f.extra || {});
    var L = Object.assign({}, lead0, f.lead || {}); st.lead = L;
    var ok = !!(L.name && (L.phone || L.email));
    st.done = ok && (!!f.done || !!st.done);
    log.push({ who: "bot", text: f.reply }); typing = false; render();
    if (st.done && !sentLead) {
      sentLead = true; st.lastSig = JSON.stringify(L);
      var d = Object.assign({ source: "Mariam chat" }, L);
      d.transcript = log.map(function (m) { return (m.who === "me" ? "Visitor: " : "Mariam: ") + m.text; }).join("\n");
      sendLead(d).then(function (r) { if (!r || !r.ok) sentLead = false; });
      if (window.gtag) window.gtag("event", "generate_lead", { method: "chat" });
    } else if (sentLead && st.done) {
      // later details (email, budget) after the first send: send an update once the visitor adds something new
      var sig = JSON.stringify(L);
      if (sig !== st.lastSig) { st.lastSig = sig; var u = Object.assign({ source: "Mariam chat (update)" }, L); sendLead(u); }
    }
  }, 650);
}
if (orb && panel) {
  form.addEventListener("submit", function (ev) { ev.preventDefault(); say(input.value); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !panel.hidden) closeChat(); });
}

/* ---------------- clicks */
document.addEventListener("click", function (ev) {
  var t = ev.target.closest ? ev.target.closest("[data-act]") : null; if (!t) return;
  var act = t.getAttribute("data-act");
  if (act === "theme") { var nt = isDark() ? "light" : "dark"; store.set("erc-theme", nt); applyTheme(nt); if (panel && !panel.hidden) render(); }
  else if (act === "chat") { ev.preventDefault(); openChat(); }
  else if (act === "chat-close") closeChat();
});
})();
