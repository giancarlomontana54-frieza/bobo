/* =========================================================
   script.js - shared by index.html, content.html, resources.html
   Everything runs in the browser. No password is saved or sent.
   ========================================================= */

/* ---------- Mobile menu ---------- */
const menuBtn = document.getElementById("menuBtn");
const menu = document.getElementById("menu");
if (menuBtn && menu) {
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
}

/* ---------- Back-to-top button ---------- */
const topBtn = document.getElementById("topBtn");
if (topBtn) {
  window.addEventListener("scroll", () => { topBtn.hidden = window.scrollY < 400; });
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- Footer year ---------- */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- FAQ: keep only one answer open at a time ---------- */
const faqs = document.querySelectorAll("details.faq");
faqs.forEach(item => {
  item.addEventListener("toggle", () => {
    if (item.open) faqs.forEach(other => { if (other !== item) other.open = false; });
  });
});

/* ---------- Password strength checker (content.html only) ---------- */
const pw = document.getElementById("pw");
if (pw) {
  const toggle = document.getElementById("toggle");
  const bar = document.getElementById("bar");
  const verdict = document.getElementById("verdict");
  const suggest = document.getElementById("suggest");
  const ruleItems = document.querySelectorAll("#rules li");

  // A small list of very common passwords (real tools use huge lists)
  const COMMON = ["password", "123456", "qwerty", "abc123", "letmein", "iloveyou", "admin", "welcome", "monkey", "dragon", "login"];

  // Show / hide the typed text
  toggle.addEventListener("click", () => {
    const hidden = pw.type === "password";
    pw.type = hidden ? "text" : "password";
    toggle.textContent = hidden ? "Hide" : "Show";
    toggle.setAttribute("aria-pressed", hidden);
  });

  // True if the text has a common word, repeated letters, or a simple sequence
  function isPredictable(p) {
    const lower = p.toLowerCase();
    return COMMON.some(word => lower.includes(word)) || /(.)\1{2,}/.test(p) || /(0123|1234|2345|3456|abcd|qwer)/.test(lower);
  }

  function check() {
    const p = pw.value;
    const rules = {
      len: p.length >= 12,
      low: /[a-z]/.test(p),
      up: /[A-Z]/.test(p),
      num: /\d/.test(p),
      sym: /[^A-Za-z0-9]/.test(p),
      common: p.length > 0 && !isPredictable(p)
    };
    ruleItems.forEach(li => li.classList.toggle("ok", rules[li.dataset.r]));

    if (!p) {
      bar.style.width = "0";
      verdict.textContent = "Type a sample password to begin.";
      verdict.style.color = "";
      suggest.textContent = "";
      return;
    }

    // Each rule passed = 1 point. Extra length earns a bonus point.
    let score = Object.values(rules).filter(Boolean).length;
    if (p.length >= 16) score++;
    if (!rules.common) score = Math.min(score, 3); // predictable = never Strong
    if (p.length < 8) score = Math.min(score, 2);  // very short = always Weak

    let level = "Strong", color = "#4ade80", width = "100%";
    if (score <= 3) { level = "Weak"; color = "#fb7185"; width = "30%"; }
    else if (score <= 5) { level = "Medium"; color = "#fbbf24"; width = "65%"; }

    bar.style.width = width;
    bar.style.background = color;
    verdict.textContent = "Strength: " + level;
    verdict.style.color = color;

    const tips = [];
    if (!rules.len) tips.push("use at least 12 characters");
    if (!rules.up || !rules.low) tips.push("mix uppercase and lowercase letters");
    if (!rules.num) tips.push("add a number");
    if (!rules.sym) tips.push("add a symbol");
    if (!rules.common) tips.push("avoid common words and patterns like 1234");
    suggest.textContent = tips.length ? "Try to: " + tips.join(", ") + "." : "Great! Now use a different password for every account.";
  }
  pw.addEventListener("input", check);
}
