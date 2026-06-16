export const INTRO_TIMING = {
  wordStaggerMs: 165,
  wordStartMs: 520,
  wordDurationMs: 1100,
  subtitleOverlap: 0.42,
  formGapMs: 820,
  revealDurationMs: 1200,
  logoDelayMs: 420,
  logoDurationMs: 1400,
};

export const INTRO_WORDS = [
  { text: "The", accent: false },
  { text: "talent agency", accent: true },
  { text: "for", accent: false },
  { text: "the", accent: false },
  { text: "expert", accent: false },
  { text: "economy.", accent: false },
];

export function getSubtitleDelay(wordCount = INTRO_WORDS.length) {
  const { wordStartMs, wordStaggerMs, wordDurationMs, subtitleOverlap } =
    INTRO_TIMING;
  return (
    wordStartMs +
    (wordCount - 2) * wordStaggerMs +
    wordDurationMs * subtitleOverlap
  );
}

export function getFormDelay(subtitleDelay = getSubtitleDelay()) {
  return subtitleDelay + INTRO_TIMING.formGapMs;
}
