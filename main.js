/* Paste the registration form link between the quotes when it is ready.
   Every Register button on the site will then open it. */
const REGISTER_URL = "";

const $ = (s) => document.querySelector(s);

if (REGISTER_URL) {
  document.querySelectorAll("[data-register], #reg-btn").forEach((a) => {
    a.href = REGISTER_URL;
    a.removeAttribute("download");
  });
  $("#reg-btn").textContent = "Register";
  $("#reg-text").textContent = "Registrations are open.";
  document.querySelectorAll("[data-reg-note]").forEach((n) => { n.textContent = "Registrations are open."; });
}

/* Phone menu */
const menu = $(".menu"), nav = $("#nav");
const setMenu = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "Close" : "Menu";
};
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

/* The bar takes the colours of whatever section is under it */
const bar = $(".header");
const watchBar = () => {
  watchBar.io?.disconnect();
  watchBar.io = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) {
      bar.classList.remove("ink", "paper", "sun");
      bar.classList.add(["ink", "paper", "sun"].find((c) => e.target.classList.contains(c)));
    }
  }, { rootMargin: `-36px 0px ${38 - innerHeight}px 0px` });
  document.querySelectorAll("main > section, .footer").forEach((s) => watchBar.io.observe(s));
};
watchBar();
addEventListener("resize", watchBar);

/* Mix, dark or light */
const looks = document.querySelectorAll("[data-look]");
const showLook = () => looks.forEach((b) => b.setAttribute("aria-pressed", b.dataset.look === document.documentElement.dataset.theme));
looks.forEach((b) => b.addEventListener("click", () => {
  document.documentElement.dataset.theme = b.dataset.look;
  try { localStorage.setItem("taksh-colours", b.dataset.look); } catch {}
  showLook();
}));
showLook();

/* Sponsors: one row, moving left to right one logo at a time, with a rest between moves */
const belt = $(".belt"), row = $(".logos");
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const REST = 2200, MOVE = 700;
  let hold = false, shown = false;
  belt.classList.add("moving");
  row.querySelectorAll("img").forEach((i) => { i.loading = "eager"; });
  belt.addEventListener("pointerenter", () => { hold = true; });
  belt.addEventListener("pointerleave", () => { hold = false; });
  new IntersectionObserver(([e]) => { shown = e.isIntersecting; }).observe(belt);
  setInterval(() => {
    if (hold || !shown || document.hidden) return;
    const step = row.children[1].offsetLeft - row.children[0].offsetLeft;
    row.prepend(row.lastElementChild);
    row.animate([{ transform: `translateX(${-step}px)` }, { transform: "none" }], { duration: MOVE, easing: "cubic-bezier(.65,0,.35,1)" });
  }, REST + MOVE);
}
