"use client";

import { FormEvent, useId, useRef, useState } from "react";
import {
  submitToWaitlist,
  validateEmail,
  WAITLIST_MESSAGES,
} from "@/lib/waitlist";
import styles from "./WaitlistForm.module.css";

type FormState = "idle" | "loading" | "success" | "error";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const feedbackId = useId();
  const hasError = state === "error";

  function clearErrorState() {
    if (state === "error") {
      setState("idle");
      setMessage("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = validateEmail(email);

    if (!result.ok) {
      setState("error");
      setMessage(result.error);
      inputRef.current?.focus();
      return;
    }

    setState("loading");
    setMessage("");

    try {
      const successMessage = await submitToWaitlist(result.email);
      setState("success");
      setMessage(successMessage);
      setEmail("");
    } catch (error) {
      setState("error");
      setMessage(
        error instanceof Error ? error.message : WAITLIST_MESSAGES.server,
      );
      inputRef.current?.focus();
    }
  }

  const isDisabled = state === "loading" || state === "success";
  const buttonLabel =
    state === "loading"
      ? "Joining…"
      : state === "success"
        ? "Joined"
        : "Join the waitlist";

  return (
    <div className={styles.wrapper}>
      <form
        className={`${styles.form} ${hasError ? styles.formError : ""}`}
        onSubmit={handleSubmit}
        noValidate
      >
        <label className={styles.label} htmlFor="email">
          Email address
        </label>
        <div className={styles.row}>
          <input
            ref={inputRef}
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            enterKeyHint="send"
            spellCheck={false}
            placeholder="Type your email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearErrorState();
            }}
            className={`${styles.input} ${hasError ? styles.inputError : ""}`}
            disabled={isDisabled}
            aria-invalid={hasError}
            aria-describedby={message ? feedbackId : undefined}
          />
          <button
            type="submit"
            className={styles.button}
            disabled={isDisabled}
            aria-busy={state === "loading"}
          >
            {buttonLabel}
          </button>
        </div>
      </form>
      {message ? (
        <p
          id={feedbackId}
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
