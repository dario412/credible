import {
  INTRO_TIMING,
  INTRO_WORDS,
  getFormDelay,
  getSubtitleDelay,
} from "./intro-config.js";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildTitle(titleEl) {
  titleEl.innerHTML = "";
  titleEl.setAttribute("aria-label", INTRO_WORDS.map((w) => w.text).join(" "));

  INTRO_WORDS.forEach((word, index) => {
    const span = document.createElement("span");
    span.className = word.accent ? "word accent" : "word";
    span.textContent = word.text;
    span.style.setProperty("--i", String(index));
    titleEl.appendChild(span);

    if (index < INTRO_WORDS.length - 1) {
      titleEl.appendChild(document.createTextNode(" "));
    }
  });
}

function setRevealDelay(el, delayMs) {
  el.style.setProperty("--reveal-delay", `${delayMs}ms`);
}

export function initIntroAnimations() {
  const logo = document.querySelector(".logo");
  const title = document.querySelector(".title");
  const subtitle = document.querySelector(".subtitle");
  const formWrapper = document.querySelector(".form-wrapper");

  if (!logo || !title || !subtitle || !formWrapper) return;

  if (prefersReducedMotion()) {
    title.classList.add("intro-title");
    title.style.opacity = "1";
    logo.style.opacity = "1";
    subtitle.style.opacity = "1";
    formWrapper.style.opacity = "1";
    document.documentElement.classList.add("intro-ready");
    return;
  }

  buildTitle(title);

  const subtitleDelay = getSubtitleDelay();
  const formDelay = getFormDelay(subtitleDelay);

  logo.classList.add("intro-logo");
  title.classList.add("intro-title");
  subtitle.classList.add("intro-reveal");
  formWrapper.classList.add("intro-reveal");

  setRevealDelay(subtitle, subtitleDelay);
  setRevealDelay(formWrapper, formDelay);

  const totalDuration = formDelay + INTRO_TIMING.revealDurationMs;
  window.setTimeout(() => {
    document.documentElement.classList.add("intro-ready");
  }, totalDuration);
}
