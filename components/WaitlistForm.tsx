"use client";

import { FormEvent, useState } from "react";
import styles from "./WaitlistForm.module.css";

type FormState = "idle" | "loading" | "success" | "error";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) {
      setState("error");
      setMessage("Please enter your email.");
      return;
    }

    setState("loading");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Something went wrong.");
      }

      setState("success");
      setMessage(data.message ?? "You're on the list.");
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }

  return (
    <div className={styles.wrapper}>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <label className={styles.label} htmlFor="email">
          Email address
        </label>
        <div className={styles.row}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Type your email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state === "error") {
                setState("idle");
                setMessage("");
              }
            }}
            className={styles.input}
            disabled={state === "loading" || state === "success"}
            required
          />
          <button
            type="submit"
            className={styles.button}
            disabled={state === "loading" || state === "success"}
          >
            {state === "loading" ? "Joining…" : "Join the waitlist"}
          </button>
        </div>
      </form>
      {message ? (
        <p
          className={
            state === "error" ? styles.feedbackError : styles.feedbackSuccess
          }
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
