const prompts = [...document.querySelectorAll(".prompt")];
const notes = prompts.map((prompt) => prompt.querySelector("details"));
const expand = document.querySelector(".expand-control");
const motion = document.querySelector(".motion-control");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");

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

let reduceMotion = false;
try {
  reduceMotion = localStorage.getItem("reading-reduce-motion") === "true";
} catch {
  // The motion control still works for this visit when browser storage is unavailable.
}

function updateMotionControl() {
  const reduced = reduceMotion || motionPreference.matches;
  document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  motion.setAttribute("aria-pressed", String(reduced));
  motion.disabled = motionPreference.matches;
  motion.textContent = motionPreference.matches ? "Motion reduced by system" : "Reduce motion";
}

motion.hidden = false;
motion.addEventListener("click", () => {
  reduceMotion = !reduceMotion;
  try {
    localStorage.setItem("reading-reduce-motion", String(reduceMotion));
  } catch {
    // The current preference is still applied below.
  }
  updateMotionControl();
});
motionPreference.addEventListener("change", updateMotionControl);
updateMotionControl();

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
