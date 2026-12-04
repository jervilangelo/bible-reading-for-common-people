const prompts = [...document.querySelectorAll(".prompt")];
const notes = prompts.map((prompt) => prompt.querySelector("details"));
const expand = document.querySelector(".expand-control");
const themeToggle = document.querySelector(".theme-toggle");
const root = document.documentElement;
const themeColor = document.querySelector('meta[name="theme-color"]');

function updateThemeControl() {
  themeToggle.setAttribute("aria-label", root.dataset.theme === "light" ? "Switch to dark mode" : "Switch to light mode");
}

themeToggle.hidden = false;
updateThemeControl();
themeToggle.addEventListener("click", () => {
  const theme = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = theme;
  updateThemeControl();
  themeColor.content = getComputedStyle(root).getPropertyValue("--paper").trim();
  try {
    localStorage.setItem("reading-theme", theme);
  } catch {
    // The active theme still works when storage is unavailable.
  }
});

function updateExpandControl() {
  expand.textContent = notes.every((note) => note.open) ? "Collapse all notes" : "Expand all notes";
}

expand.hidden = false;
expand.addEventListener("click", () => {
  const open = !notes.every((note) => note.open);
  for (const note of notes) note.open = open;
  updateExpandControl();
});
for (const note of notes) note.addEventListener("toggle", updateExpandControl);

if ("IntersectionObserver" in window) {
  const entered = new WeakSet();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.classList.toggle("is-visible", isIntersecting);
      if (!isIntersecting || entered.has(target)) continue;
      entered.add(target);
      target.classList.add("is-arriving");
      setTimeout(() => target.classList.remove("is-arriving"), 550);
    }
  });
  for (const zone of document.querySelectorAll(".motion-zone, .prompt")) observer.observe(zone);
}

function openLinkedPrompt() {
  let target;
  try {
    target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return;
  }
  const prompt = target?.closest(".prompt");
  if (!prompt) return;
  const note = prompt.querySelector("details");
  if (note.open) return;
  note.open = true;
  if (target.closest("details")) requestAnimationFrame(() => target.scrollIntoView());
}

addEventListener("hashchange", openLinkedPrompt);
openLinkedPrompt();
