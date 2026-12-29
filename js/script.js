const $ = (s) => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Menu
const menu = $(".menu"), nav = $("#nav");
const setMenu = (open) => { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); };
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));

// Typed role
if (!still) {
  const roles = ["Penetration tester", "Bug bounty researcher", "Full-stack developer"];
  const el = $("#role");
  let r = 0, n = roles[0].length, dir = -1;
  const step = () => {
    n += dir;
    el.textContent = roles[r].slice(0, n) || "\u00a0";
    let wait = dir > 0 ? 65 : 30;
    if (n === 0) { r = (r + 1) % roles.length; dir = 1; wait = 250; }
    else if (n === roles[r].length && dir > 0) { dir = -1; wait = 2200; }
    setTimeout(step, wait);
  };
  setTimeout(step, 2200);
}

// Hex rain, drawn only while the hero is visible
const cv = $("#rain"), cx = cv.getContext("2d");
let cols = [], seen = true, last = 0;
function size() {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  cv.width = w * d; cv.height = h * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  cx.font = "14px monospace";
  cols = Array.from({ length: Math.ceil(w / 26) }, () => Math.random() * h);
}
function draw(t) {
  if (seen && t - last > 70) {
    last = t;
    cx.fillStyle = "rgba(7,18,14,.08)";
    cx.fillRect(0, 0, cv.clientWidth, cv.clientHeight);
    cols.forEach((y, i) => {
      cx.fillStyle = Math.random() < 0.12 ? "#39f59a" : "#218a63";
      cx.fillText(Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase(), i * 26, y);
      cols[i] = y > cv.clientHeight + Math.random() * 300 ? 0 : y + 18;
    });
  }
  requestAnimationFrame(draw);
}
if (!still) {
  size();
  addEventListener("resize", size);
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(cv);
  requestAnimationFrame(draw);
}

// Severity bars grow when reached
new IntersectionObserver((e, o) => {
  if (e[0].isIntersecting) { e[0].target.classList.add("go"); o.disconnect(); }
}, { threshold: 0.3 }).observe($("#research"));

// Terminal
const out = $("#out"), input = $("#in"), past = [];
let at = 0;
const print = (text, cls) => {
  const d = document.createElement("div");
  if (cls) d.className = cls;
  d.textContent = text;
  out.append(d);
  out.scrollTop = out.scrollHeight;
};
const go = (id) => $(id).scrollIntoView();
const commands = {
  help: () => "whoami     who I am\nprojects   what I have built\nfindings   security research in numbers\nskills     languages, frameworks and tools\ncerts      certificates\ncv         download my CV\ncontact    how to reach me\nclear      clear the screen",
  whoami: () => "Rifnas IM. Penetration tester and developer in Sri Lanka.\nWeb, mobile and API security. Tamil, English and basic Sinhala.",
  projects: () => "QuantumSeal LK    post-quantum document signing\nHackGuardian      bug bounty workflow\nMobSafeSuite      live traffic analysis\nSecureCodeAI      AI code review\nQA-Automation     Selenium tests\n\nType 'open work' to see them.",
  findings: () => "critical  ####       4\nhigh      ####       4\nmedium    #########  9\nlow       ######     6\n\n23 findings, five organisations, my own ratings.",
  skills: () => { go("#skills"); return "Opening skills."; },
  certs: () => "EC-Council Ethical Hacking Essentials (EHE)\nTryHackMe Jr Penetration Tester, Web Fundamentals, Pre Security\nUdemy Ethical Hacking",
  cv: () => { const a = document.createElement("a"); a.href = "assets/cv.pdf"; a.download = "Mohamed_Rifnas_CV.pdf"; a.click(); return "Downloading CV."; },
  contact: () => "email     rifnas.techsec@gmail.com\nlinkedin  linkedin.com/in/rifnas-mohd-924990352\ngithub    github.com/Ripzecops",
  "open work": () => { go("#work"); return "Opening work."; },
  sudo: () => "visitor is not in the sudoers file. Nice try.",
};
function run(raw) {
  const cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!cmd) return;
  past.push(raw); at = past.length;
  if (cmd === "clear") { out.textContent = ""; return; }
  print("visitor:~$ " + raw, "in");
  const key = cmd.startsWith("sudo") ? "sudo" : cmd;
  if (Object.hasOwn(commands, key)) print(commands[key]());
  else print(`${raw}: command not found. Type help to see the list.`, "er");
}
$("#cli").addEventListener("submit", (e) => { e.preventDefault(); run(input.value); input.value = ""; });
input.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  at = Math.max(0, Math.min(past.length, at + (e.key === "ArrowUp" ? -1 : 1)));
  input.value = past[at] || "";
});
document.querySelectorAll(".quick button").forEach((b) => b.addEventListener("click", () => run(b.textContent)));
run("whoami");

// Copy email
$("#copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText("rifnas.techsec@gmail.com"); b.textContent = "Email copied"; }
  catch { b.textContent = "Copy failed, select the address"; }
  setTimeout(() => { b.textContent = "Copy email"; }, 2000);
});
