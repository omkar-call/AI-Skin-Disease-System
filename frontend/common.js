// Shared by every page
(function(){
const themeToggle = document.getElementById("themeToggle");
const iconMoon = document.getElementById("iconMoon");
const iconSun = document.getElementById("iconSun");

// =====================================
// Theme toggle (persisted)
// =====================================

function applyTheme(theme){
  document.body.classList.toggle("dark", theme === "dark");
  if (iconMoon && iconSun){
    // SVG elements ignore the .hidden property, so set the attribute
    iconMoon.toggleAttribute("hidden", theme === "dark");
    iconSun.toggleAttribute("hidden", theme !== "dark");
  }
}

try {
  const savedTheme = localStorage.getItem("dermascopeTheme");
  if (savedTheme) {
    applyTheme(savedTheme);
  }
} catch (e) { /* localStorage unavailable — default light theme */ }

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("dermascopeTheme", next); } catch (e) {}
});

// =====================================
// Scroll reveal + stat counters
// =====================================
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!calm && "IntersectionObserver" in window){
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("waiting");
      entry.target.querySelectorAll("[data-count]").forEach(countUp);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".reveal").forEach((el) => {
    el.classList.add("waiting");
    observer.observe(el);
  });
}

function countUp(el){
  const target = Number(el.dataset.count);
  const start = performance.now();
  (function tick(now){
    const p = Math.max(0, Math.min(1, (now - start) / 1200));
    el.textContent = (el.dataset.prefix || "") +
      Math.round(target * p).toLocaleString("en-US") + (el.dataset.suffix || "");
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}
})();
