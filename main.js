import { PatternCanvas } from "./pattern.js";
import { initIntroAnimations } from "./intro.js";
import { submitToWaitlist, validateEmail } from "./waitlist.js";

let patternInstance = null;

function initPattern() {
  const canvas = document.getElementById("pattern-canvas");
  const field = document.getElementById("pattern-field");

  if (!canvas || !field) return;

  patternInstance = new PatternCanvas(canvas, field);
  patternInstance.mount();
}

function setFormState({
  form,
  feedback,
  emailInput,
  submitButton,
  state,
  message = "",
}) {
  form.classList.toggle("form-error", state === "error");
  emailInput.classList.toggle("input-error", state === "error");
  emailInput.setAttribute("aria-invalid", state === "error" ? "true" : "false");

  feedback.textContent = message;
  feedback.className = "form-feedback";

  if (state === "error") {
    feedback.classList.add("error");
  } else if (state === "success") {
    feedback.classList.add("success");
  }

  const isLocked = state === "loading" || state === "success";
  emailInput.disabled = isLocked;
  submitButton.disabled = isLocked;
  submitButton.setAttribute("aria-busy", state === "loading" ? "true" : "false");

  submitButton.textContent =
    state === "loading"
      ? "Joining…"
      : state === "success"
        ? "Joined"
        : "Join the waitlist";
}

function initForm() {
  const form = document.getElementById("waitlist-form");
  const feedback = document.getElementById("form-feedback");
  const emailInput = document.getElementById("email");
  const submitButton = form?.querySelector("button[type='submit']");

  if (!form || !feedback || !emailInput || !submitButton) return;

  emailInput.addEventListener("input", () => {
    if (form.classList.contains("form-error")) {
      setFormState({
        form,
        feedback,
        emailInput,
        submitButton,
        state: "idle",
      });
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const result = validateEmail(emailInput.value);

    if (!result.ok) {
      setFormState({
        form,
        feedback,
        emailInput,
        submitButton,
        state: "error",
        message: result.error,
      });
      emailInput.focus();
      return;
    }

    setFormState({
      form,
      feedback,
      emailInput,
      submitButton,
      state: "loading",
    });

    try {
      const successMessage = await submitToWaitlist(result.email);

      emailInput.value = "";
      setFormState({
        form,
        feedback,
        emailInput,
        submitButton,
        state: "success",
        message: successMessage,
      });
    } catch (error) {
      setFormState({
        form,
        feedback,
        emailInput,
        submitButton,
        state: "error",
        message:
          error instanceof Error ? error.message : "Something went wrong.",
      });
      emailInput.focus();
    }
  });
}

initIntroAnimations();
initPattern();
initForm();
