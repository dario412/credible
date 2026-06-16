import { PatternField } from "./PatternField";
import { HeroIntro } from "./HeroIntro";
import styles from "./LandingPage.module.css";

export function LandingPage() {
  return (
    <main className={styles.page}>
      <PatternField />

      <div className={styles.content}>
        <HeroIntro />
      </div>
    </main>
  );
}
