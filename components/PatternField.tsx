"use client";

import { useEffect, useRef } from "react";
import styles from "./PatternField.module.css";

export function PatternField() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instanceRef = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let cancelled = false;

    import("../pattern.js").then(({ PatternCanvas }) => {
      if (cancelled) return;
      const instance = new PatternCanvas(canvas, container);
      instance.mount();
      instanceRef.current = instance;
    });

    return () => {
      cancelled = true;
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.patternField} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.patternCanvas} />
    </div>
  );
}
