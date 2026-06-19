"use client";

import { useEffect } from "react";
import { Logo } from "./Logo";
import { WaitlistForm } from "./WaitlistForm";
import {
  getFormDelay,
  getSubtitleDelay,
  INTRO_WORDS,
} from "../intro-config.js";
import styles from "./HeroIntro.module.css";

export function HeroIntro() {
  useEffect(() => {
    document.documentElement.classList.add("intro-ready");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const subtitleDelay = getSubtitleDelay();
    const formDelay = getFormDelay(subtitleDelay);

    const subtitle = document.getElementById("hero-subtitle");
    const form = document.getElementById("hero-form");

    if (subtitle) {
      subtitle.style.setProperty("--reveal-delay", `${subtitleDelay}ms`);
    }
    if (form) {
      form.style.setProperty("--reveal-delay", `${formDelay}ms`);
    }
  }, []);

  return (
    <>
      <header className={styles.header}>
        <Logo className={`${styles.logo} ${styles.introLogo}`} />
      </header>

      <section className={styles.hero}>
        <h1
          className={`${styles.title} ${styles.introTitle}`}
          aria-label={INTRO_WORDS.map((w) => w.text).join(" ")}
        >
          {INTRO_WORDS.map((word, index) => (
            <span key={word.text}>
              <span
                className={`${styles.word} ${word.accent ? styles.accent : ""}`}
                style={{ "--i": index } as React.CSSProperties}
              >
                {word.text}
              </span>
              {index < INTRO_WORDS.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        <p id="hero-subtitle" className={`${styles.subtitle} ${styles.introReveal}`}>
          We represent b2b creators, founders, operators and trusted voices.
        </p>

        <div id="hero-form" className={styles.introReveal}>
          <WaitlistForm />
        </div>
      </section>
    </>
  );
}
