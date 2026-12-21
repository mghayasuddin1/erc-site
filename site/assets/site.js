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
/* traffic source: first landing in this visit (utm, ad click id or referrer) */
var trafficSource = (function () {
  try {
    var k = "erc-src", v = sessionStorage.getItem(k);
    if (v) return v;
    var q = new URLSearchParams(location.search), parts = [];
    ["utm_source", "utm_medium", "utm_campaign"].forEach(function (n) { if (q.get(n)) parts.push(q.get(n)); });
    if (!parts.length && q.get("gclid")) parts.push("google ads");
    if (!parts.length && q.get("fbclid")) parts.push("facebook / instagram");
    if (!parts.length) {
      var r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
      parts.push(!r ? "direct" : (r.indexOf("erc.com.pk") >= 0 ? "direct" : r));
    }
    v = parts.join(" / ").slice(0, 80) + " → " + location.pathname;
    sessionStorage.setItem(k, v);
    return v;
  } catch (e) { return ""; }
})();
function sendLead(data) {
  data.page = location.pathname; data.ts = new Date().toISOString(); data.traffic = trafficSource;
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
if (/\b(mujhe|mujhay|hamein|humein|humain|hamara|hamari|hamare|mera|meri|mere|chahiye|chahiyen|chahte|chahta|chahti|kya|kia|kaise|kese|kesay|kitna|kitne|kitni|aap|ap|apka|aapka|hai|hain|hy|ho|nahi|nai|nahin|ni|nhi|karna|karo|kro|karte|krte|karwana|krna|bata|batao|bataen|bataein|batayen|sakte|sakti|wala|wali|bhai|ji|jee|shukriya|acha|accha|theek|thik|naam|shehar|bachon|bachay|parhane|ustad|dakhla|daakhla|pehle|pehlay|baat|detay|dete|dety|kaam|kon|kaun|kahan|kab|kyun|kyon|salam|assalam|aoa)\b/i.test(t)) return "ru";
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
const b = /admission|marketing|social|campaign|\bads\b|advert|brand|video|dvc|photo|event|instagram|facebook|tiktok|leads|enrol|dakhl|daakhl|promotion|داخل|مارکیٹنگ|اشتہار|سوشل|ویڈیو|برانڈ/i.test(t);
const c = /website|web site|\bsite\b|\blms\b|portal|moodle|learndash|online class|\bapp\b|system|ویب|سائٹ|پورٹل|ایل ایم ایس/i.test(t);
const tl = /teacher|faculty|tutor|ustad|ustaad|ustani|parhane|staff|virtual|استاد|ٹیچر|اساتذہ|پڑھانے/i.test(t);
const n = [b, c, tl].filter(Boolean).length;
if (n > 1 || /\b(all of|sab kuch|sub kuch|everything|teeno|tino)\b|سب کچھ/i.test(t)) return "More than one";
return b ? "Brand and admissions" : c ? "Digital campus" : tl ? "Teaching talent" : "";
}
intents(t) {
const has = (re) => re.test(t), i = {};
i.greet = has(/^\s*((hi|hello|hey|salam|salaam|assalam|aoa|asalam)\b|السلام|سلام|ہیلو)/i);
i.services = has(/service|what do you (do|offer)|what you do|offer|kya karte|kia karte|kya kaam|kia kaam|kya dete|kia dete|kya detay|kia detay|kia dety|kya provide|خدمات|سروس|کیا کرتے|کیا دیتے/i);
i.about = has(/who are you\b|about (you|erc)|what is erc|who is erc|company|tum kaun|aap kaun|ap kon|aap kon|kon ho|kaun ho|erc kya|کون ہیں|کون ہو/i);
i.price = has(/price|cost|fee|budget|charge|rate|package|quote|kitna|kitne|kitni|qeemat|qimat|paise|paisay|kharcha|کتن|قیمت|فیس|بجٹ|خرچ/i);
i.proof = has(/client|portfolio|experience|example|work done|result|kis ke saath|kin ke|track record|case stud|reference|کلائنٹ|تجربہ/i);
i.process = has(/how (does it|do you|it) work|process|steps|kaise kaam|kese kaam|kaise hota|kya hoga|طریقہ|کیسے/i);
i.where = has(/where|office|location|address|kahan|kahaan|کہاں|دفتر/i);
i.hours = has(/timing|hours|open|kab tak|kis waqt|وقت/i);
i.human = has(/call me|talk to (a|someone|human|person)|real person|human|consultant se|banda|insaan|kisi se baat|بات کر/i);
i.thanks = has(/thank|thanks|shukriya|shukria|jazak|شکریہ/i);
i.bye = has(/\b(bye|allah hafiz|khuda hafiz|ok bye)\b|اللہ حافظ|خدا حافظ/i);
i.refuse = has(/^(no|nope|nah|not now|later|skip|nahi|nahin|nai|ni|nhi|na)(\s|$|[.!،۔])|pehle baat|pehlay baat|baat to karo|baat toh karo|first tell|tell me first|why.*(number|phone)|number kyun|number kyon|abhi nahi|baad mein|not comfortable|no need|نہیں|پہلے بات|بعد میں|ابھی نہیں/i);
i.question = /\?|؟/.test(t) || has(/^(what|how|why|which|can|do|does|is|kya|kia|kaise|kese|kyun|کیا|کیسے|کیوں)\b/i);
return i;
}
T() { return {
en: {
hello: "Hi! Good to have you here.",
intro: "ERC (E-Resource Center) has worked only with education businesses since 2016: schools, colleges, coaching centres and early learning centres in Pakistan and the Gulf. We also built and run Valeem, our own online tuition platform.",
services: "We help institutes in three ways: (1) Brand and admissions: social media, campaigns, videos, Meta and Google ads, and follow-up of enquiries. (2) Digital campus: a fast website and an LMS like Moodle or LearnDash, set up and run for you. (3) Teaching talent: qualified teachers who teach your classes live on screen.",
pitch: { "Brand and admissions": "For admissions, we handle it end to end: content, a campaign planned around your season, Meta and Google ads, and quick follow-up on every enquiry. We judge it by admissions, not likes.", "Digital campus": "For that, we build a fast website that turns visits into enquiries, and set up and run an LMS your teachers will actually use, with training included.", "Teaching talent": "We can put qualified teachers in your classrooms live on screen, on your timetable, and arrange cover when someone is away. Young Leaders Hub in Dubai runs this way.", "More than one": "We can cover all of it under one team: admissions marketing, your website and LMS, and teachers, so one partner answers for the result." },
price: "There is no fixed price list. It depends on scope, and we work on a monthly retainer, a fixed package or a custom quote. A rough budget helps our consultant suggest the right fit.",
proof: "We have worked with IBA CEDIR, the Meritorious network, Burooj Institute, Young Leaders Hub in Dubai, The City School PAF Chapter and Reads School, among others: 60K+ course enrollments, 50M+ views and 100K+ posts designed for clients.",
process: "It is simple: a short call to understand your institute, then a proposal with scope and cost, and once you agree, a dedicated team starts and reports results to you regularly.",
where: "We are based in Karachi and work with institutes across Pakistan and in the Gulf, mostly online, with on-site visits when needed.",
hours: "Our team works Monday to Friday, 9 am to 5 pm, Pakistan time, but you can leave a message here any time.",
nice: "Nice to meet you, {name}.",
short: "In short: admissions marketing, websites and LMS, and live teachers. Which one should I explain in more detail?",
noted: "Noted.",
human: "Of course. A consultant can call or WhatsApp you.",
talkFirst: "Sure, no rush, let's talk first. Ask me anything about how we work.",
thanks: "You're welcome!",
bye: "Thanks for stopping by. You can reach us any time on WhatsApp or at contact@erc.com.pk.",
qualify: ["What kind of institute do you run, and roughly how many students?", "What is the biggest challenge at your institute right now?", "Is this for one campus or several?"],
ask: { solution: ["What would you most like to improve: admissions, your website or LMS, or teachers?", "Which of these matters most to you right now: admissions, website/LMS, or teachers?"], name: ["By the way, what's your name?", "May I know your name?"], phone: ["If you'd like, share your WhatsApp number and a consultant will send you ideas for your institute. No pressure.", "Whenever you're ready, a WhatsApp number helps our consultant follow up with a proper plan."], city: ["Which city is your institute in?"], budget: ["Do you have a rough monthly budget in mind? Fine to skip."] },
nocontact: "No problem. Whenever you want, you can tap WhatsApp at the top of this chat or email contact@erc.com.pk.",
done: "Thank you, {name}. I've passed everything to our team, and a consultant will get in touch with you soon. Anything else you'd like to know?",
after: "Our consultant will go through this with you on WhatsApp as well.",
gen: ["Got it.", "I see.", "Okay."] },
ru: {
hello: "Assalam o alaikum! Khush aamdeed.",
intro: "ERC (E-Resource Center) 2016 se sirf education businesses ke saath kaam kar raha hai: schools, colleges, coaching centres aur early learning centres, Pakistan aur Gulf mein. Valeem, hamara apna online tuition platform, bhi humne banaya aur chalate hain.",
services: "Hum institutes ki teen tarah madad karte hain: (1) Brand aur admissions: social media, campaigns, videos, Meta aur Google ads, aur enquiries ka follow-up. (2) Digital campus: tez website aur LMS (Moodle ya LearnDash), set up bhi aur manage bhi. (3) Teaching talent: qualified teachers jo aapki classes live screen par parhate hain.",
pitch: { "Brand and admissions": "Admissions ke liye hum poora kaam sambhalte hain: content, aapke season ke hisaab se campaign, Meta aur Google ads, aur har enquiry ka fori follow-up. Natija admissions se napte hain, likes se nahi.", "Digital campus": "Iske liye hum tez website banate hain jo visitors ko enquiries mein badle, aur LMS set up aur manage karte hain jo teachers waqai use karein, training ke saath.", "Teaching talent": "Hum qualified teachers aapki classes mein live screen par, aapke timetable ke mutabiq dete hain, aur chutti par cover ka intezam bhi. Dubai ka Young Leaders Hub isi tarah chal raha hai.", "More than one": "Hum sab ek team ke under kar sakte hain: admissions marketing, website aur LMS, aur teachers, taake result ka zimmedar ek hi partner ho." },
price: "Koi fixed price list nahi hai. Kaam ke hisaab se monthly retainer, fixed package ya custom quote hota hai. Andaza budget bata dein to consultant sahi option suggest kar dega.",
proof: "Hum IBA CEDIR, Meritorious network, Burooj Institute, Dubai ke Young Leaders Hub, The City School PAF Chapter aur Reads School ke saath kaam kar chuke hain: 60K+ course enrollments, 50M+ views aur clients ke liye 100K+ posts.",
process: "Tareeqa simple hai: pehle ek chhoti si call jis mein aapke institute ko samjhte hain, phir scope aur cost ke saath proposal, aur aap ke agree karne par dedicated team kaam shuru karti hai aur results report karti hai.",
where: "Hum Karachi mein hain aur poore Pakistan aur Gulf ke institutes ke saath kaam karte hain, zyada tar online, zaroorat ho to visit bhi.",
hours: "Team Monday se Friday, subah 9 se shaam 5 baje tak kaam karti hai, lekin aap yahan kabhi bhi message chhor sakte hain.",
nice: "Aap se mil kar khushi hui, {name}.",
short: "Mukhtasar: admissions marketing, website aur LMS, aur live teachers. In mein se kis ki tafseel bataun?",
noted: "Note kar liya.",
human: "Bilkul. Hamara consultant aapko call ya WhatsApp kar sakta hai.",
talkFirst: "Ji bilkul, koi jaldi nahi, pehle baat karte hain. Hamare kaam ke baare mein jo poochna ho poochein.",
thanks: "Koi baat nahi!",
bye: "Aane ka shukriya. Aap kabhi bhi WhatsApp ya contact@erc.com.pk par rabta kar sakte hain.",
qualify: ["Aapka institute kis tarah ka hai, aur takreeban kitne students hain?", "Is waqt aapke institute ka sab se bara challenge kya hai?", "Ye ek campus ke liye hai ya zyada ke liye?"],
ask: { solution: ["Aap sab se zyada kya behtar karna chahte hain: admissions, website ya LMS, ya teachers?", "In mein se abhi aapke liye sab se ahem kya hai: admissions, website/LMS, ya teachers?"], name: ["Waise, aapka naam kya hai?", "Aapka naam jaan sakti hoon?"], phone: ["Agar aap chahein to apna WhatsApp number de dein, consultant aapke institute ke liye ideas bhej dega. Koi zabardasti nahi.", "Jab aap ready hon, WhatsApp number se consultant theek plan ke saath follow-up kar sakega."], city: ["Aapka institute kis shehar mein hai?"], budget: ["Koi andaza monthly budget hai? Na batana chahein to koi baat nahi."] },
nocontact: "Koi masla nahi. Jab chahein, is chat ke upar WhatsApp button daba dein ya contact@erc.com.pk par email kar dein.",
done: "Shukriya, {name}. Maine sab tafseel team ko de di hai, consultant jald aap se rabta karega. Aur kuch jaanna chahenge?",
after: "Consultant WhatsApp par bhi ye sab detail mein bata dega.",
gen: ["Theek hai.", "Samajh gayi.", "Acha."] },
ur: {
hello: "السلام علیکم! خوش آمدید۔",
intro: "ERC (ای ریسورس سینٹر) 2016 سے صرف تعلیمی اداروں کے ساتھ کام کر رہا ہے: اسکول، کالج، کوچنگ سینٹر اور ارلی لرننگ سینٹر، پاکستان اور خلیج میں۔ ویلیم، ہمارا اپنا آن لائن ٹیوشن پلیٹ فارم، بھی ہم نے بنایا ہے۔",
services: "ہم اداروں کی تین طرح مدد کرتے ہیں: (1) برانڈ اور داخلے: سوشل میڈیا، کیمپین، ویڈیوز، میٹا اور گوگل اشتہارات، اور انکوائری کا فالو اپ۔ (2) ڈیجیٹل کیمپس: تیز ویب سائٹ اور LMS، سیٹ اپ بھی اور انتظام بھی۔ (3) اساتذہ: اہل اساتذہ جو آپ کی کلاسیں لائیو اسکرین پر پڑھاتے ہیں۔",
pitch: { "Brand and admissions": "داخلوں کے لیے ہم پورا کام سنبھالتے ہیں: کنٹینٹ، سیزن کے مطابق کیمپین، میٹا اور گوگل اشتہارات، اور ہر انکوائری کا فوری فالو اپ۔", "Digital campus": "اس کے لیے ہم تیز ویب سائٹ بناتے ہیں جو وزیٹرز کو انکوائری میں بدلے، اور ایسا LMS سیٹ اپ اور منیج کرتے ہیں جو اساتذہ واقعی استعمال کریں، ٹریننگ کے ساتھ۔", "Teaching talent": "ہم اہل اساتذہ آپ کی کلاسوں میں لائیو اسکرین پر، آپ کے ٹائم ٹیبل کے مطابق دیتے ہیں، اور چھٹی پر متبادل کا انتظام بھی۔", "More than one": "ہم سب کچھ ایک ٹیم کے تحت کر سکتے ہیں: داخلوں کی مارکیٹنگ، ویب سائٹ اور LMS، اور اساتذہ۔" },
price: "کوئی مقررہ قیمت نہیں۔ کام کے حساب سے ماہانہ ریٹینر، فکسڈ پیکج یا کسٹم کوٹ ہوتا ہے۔ اندازاً بجٹ بتا دیں تو کنسلٹنٹ مناسب آپشن بتا دے گا۔",
proof: "ہم IBA CEDIR، میرٹوریس نیٹ ورک، بروج انسٹیٹیوٹ، دبئی کے ینگ لیڈرز ہب، دی سٹی اسکول اور ریڈز اسکول کے ساتھ کام کر چکے ہیں: 60 ہزار سے زیادہ کورس انرولمنٹس اور 5 کروڑ سے زیادہ ویوز۔",
process: "طریقہ آسان ہے: پہلے ایک مختصر کال، پھر اسکوپ اور قیمت کے ساتھ پروپوزل، اور آپ کی منظوری پر ٹیم کام شروع کرتی ہے اور نتائج رپورٹ کرتی ہے۔",
where: "ہم کراچی میں ہیں اور پورے پاکستان اور خلیج کے اداروں کے ساتھ کام کرتے ہیں۔",
hours: "ٹیم پیر سے جمعہ، صبح 9 سے شام 5 بجے تک کام کرتی ہے، لیکن آپ یہاں کبھی بھی پیغام چھوڑ سکتے ہیں۔",
nice: "آپ سے مل کر خوشی ہوئی، {name}۔",
short: "مختصراً: داخلوں کی مارکیٹنگ، ویب سائٹ اور LMS، اور لائیو اساتذہ۔ ان میں سے کس کی تفصیل بتاؤں؟",
noted: "نوٹ کر لیا۔",
human: "ضرور۔ ہمارا کنسلٹنٹ آپ کو کال یا واٹس ایپ کر سکتا ہے۔",
talkFirst: "جی بالکل، کوئی جلدی نہیں، پہلے بات کرتے ہیں۔ جو پوچھنا ہو پوچھیں۔",
thanks: "کوئی بات نہیں!",
bye: "آنے کا شکریہ۔ آپ کبھی بھی واٹس ایپ یا contact@erc.com.pk پر رابطہ کر سکتے ہیں۔",
qualify: ["آپ کا ادارہ کس قسم کا ہے، اور تقریباً کتنے طلبہ ہیں؟", "اس وقت آپ کے ادارے کا سب سے بڑا چیلنج کیا ہے؟", "یہ ایک کیمپس کے لیے ہے یا زیادہ کے لیے؟"],
ask: { solution: ["آپ سب سے زیادہ کیا بہتر کرنا چاہتے ہیں: داخلے، ویب سائٹ یا LMS، یا اساتذہ؟", "ان میں سے ابھی آپ کے لیے سب سے اہم کیا ہے؟"], name: ["ویسے، آپ کا نام کیا ہے؟", "آپ کا نام جان سکتی ہوں؟"], phone: ["اگر آپ چاہیں تو اپنا واٹس ایپ نمبر دے دیں، کنسلٹنٹ آپ کے ادارے کے لیے تجاویز بھیج دے گا۔ کوئی زبردستی نہیں۔", "جب آپ تیار ہوں، واٹس ایپ نمبر سے کنسلٹنٹ بہتر فالو اپ کر سکے گا۔"], city: ["آپ کا ادارہ کس شہر میں ہے؟"], budget: ["کوئی اندازاً ماہانہ بجٹ ہے؟ نہ بتانا چاہیں تو کوئی بات نہیں۔"] },
nocontact: "کوئی مسئلہ نہیں۔ جب چاہیں، اس چیٹ کے اوپر واٹس ایپ بٹن دبائیں یا contact@erc.com.pk پر ای میل کریں۔",
done: "شکریہ، {name}۔ میں نے تفصیلات ٹیم کو دے دی ہیں، کنسلٹنٹ جلد آپ سے رابطہ کرے گا۔ کچھ اور جاننا چاہیں گے؟",
after: "کنسلٹنٹ واٹس ایپ پر بھی یہ سب تفصیل سے بتا دے گا۔",
gen: ["ٹھیک ہے۔", "سمجھ گئی۔", "اچھا۔"] } }; }
rule(text, lead0) {
const st = this.st, d0 = this.lang(text);
const lg = (d0 === "en" && st.lang && !/\b(the|we|i|need|want|my|our|is|are|have|please|how|what|can|do|you|looking|help)\b/i.test(text)) ? st.lang : d0;
const T = this.T()[lg], it = this.intents(text), n = st.count || 1;
const out = [], lead = Object.assign({}, lead0), extra = {};
const askedN = Object.assign({}, st.askedN || {}), last = st.lastAsk, said = Object.assign({}, st.said || {});
const pick = (a, k) => Array.isArray(a) ? a[(k || 0) % a.length] : a;
// take answers to the last question
const plain = !it.question && !it.services && !it.about && !it.price && !it.proof && !it.process && !it.refuse;
if (last === "name" && !lead.name && plain) { const nm = text.replace(/^(my name is|i am|i'm|this is|it's|mera naam|mera nam|naam|میرا نام)\s*/i, "").replace(/\s*(hai|hy|ہے)\.?$/i, "").trim(); if (nm && nm.split(/\s+/).length <= 4 && nm.length < 40 && !/\d/.test(nm)) lead.name = nm; }
if (last === "city" && !lead.city && plain && text.length < 40) lead.city = text.replace(/\s*(mein|main|me|میں|hai|ہے)\.?$/i, "").trim();
if (last === "budget" && !lead.budget && plain && text.length < 60) lead.budget = text;
if (!lead.name && last === "qualify" && plain && /^[A-Z][a-z]{2,15}( [A-Z][a-z]{2,15})?$/.test(text.trim()) && !lead0.city) lead.name = text.trim();
if ((last === "solution" || last === "qualify") && plain && text.length > 3 && !/\d{5}|@/.test(text) && lead.name === lead0.name) lead.need = ((lead.need && last === "qualify") ? lead.need + " | " : "") + text.slice(0, 160);
const gotName = !lead0.name && lead.name, gotOther = (last === "city" && lead.city && !lead0.city) || (last === "budget" && lead.budget && !lead0.budget);
// refusal: back off for a few turns
let cool = st.coolUntil || 0;
if (it.refuse && (last === "phone" || last === "name" || last === "budget" || last === "city")) {
  cool = n + 3; extra.refusals = (st.refusals || 0) + 1;
  if (last === "budget" || last === "city") askedN[last] = 9;
  out.push(extra.refusals > 1 && last === "phone" ? T.nocontact : T.talkFirst);
} else if (it.refuse && (st.refusals || 0) > 0) { extra.refusals = st.refusals + 1; out.push(said.proof ? T.process : T.proof); said[said.proof ? "process" : "proof"] = 1; cool = n + 3; }
else if (it.refuse) { extra.refusals = 1; out.push(T.talkFirst); cool = n + 3; }
// answer what they asked
let answered = false;
if (it.greet && n <= 2 && !out.length) out.push(T.hello);
if (gotName) out.push(T.nice.replace("{name}", lead.name.split(" ")[0]));
if (gotOther) out.push(T.noted);
if (it.about) { out.push(T.intro); answered = true; }
if (it.services) { out.push(said.services ? T.short : T.services); said.services = 1; answered = true; }
if (it.process) { out.push(T.process); answered = true; }
if (it.proof && !said.proof) { out.push(T.proof); said.proof = 1; answered = true; }
if (it.price) { out.push(T.price); answered = true; }
if (it.where) { out.push(T.where); answered = true; }
if (it.hours) { out.push(T.hours); answered = true; }
if (it.human) { out.push(T.human); answered = true; cool = 0; }
if (lead.solution && !st.pitched) { out.push(T.pitch[lead.solution]); extra.pitched = true; answered = true; }
if (it.thanks && !answered) out.push(T.thanks);
if (it.bye) { out.push(T.bye); extra.lastAsk = null; extra.askedN = askedN; extra.coolUntil = cool; extra.lang = lg; return { reply: out.join(" "), lead: lead, done: !!(lead.name && (lead.phone || lead.email)), extra: extra }; }
// decide the next question, gently
const cooling = n < cool, contact = lead.phone || lead.email;
let ask = null;
if (it.human && !contact) ask = "phone";
else if (!lead.solution && (askedN.solution || 0) < 2 && !(cooling && answered)) ask = "solution";
else if (cooling) ask = (askedN.qualify || 0) < 3 ? "qualify" : null;
else if (!lead.name && (askedN.name || 0) < 2 && n >= 2) ask = "name";
else if (!contact && (askedN.phone || 0) < 3 && n >= 2) ask = "phone";
else if (contact && !lead.city && (askedN.city || 0) < 1) ask = "city";
else if (contact && !lead.budget && (askedN.budget || 0) < 1) ask = "budget";
let done = false;
if (lead.name && contact) {
  done = true;
  if (!st.done) { out.push(T.done.replace("{name}", lead.name.split(" ")[0])); ask = null; }
  else if (ask === "city" || ask === "budget") { /* keep collecting optional details */ }
  else if (!answered && !gotOther) out.push(T.after);
}
if (ask && !(done && !st.done)) {
  const q = ask === "qualify" ? pick(T.qualify, askedN.qualify) : pick(T.ask[ask], askedN[ask]);
  out.push(q); askedN[ask] = (askedN[ask] || 0) + 1;
}
if (!out.length) out.push(pick(T.gen, n) + " " + pick(T.qualify, n));
extra.lastAsk = ask; extra.askedN = askedN; extra.coolUntil = cool; extra.lang = lg; extra.said = said;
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
