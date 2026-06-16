import { PatternCanvas } from "./pattern.js";
import { initIntroAnimations } from "./intro.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let patternInstance = null;

function initPattern() {
  const canvas = document.getElementById("pattern-canvas");
  const field = document.getElementById("pattern-field");

  if (!canvas || !field) return;

  patternInstance = new PatternCanvas(canvas, field);
  patternInstance.mount();
}

function initForm() {
  const form = document.getElementById("waitlist-form");
  const feedback = document.getElementById("form-feedback");
  const emailInput = document.getElementById("email");
  const submitButton = form?.querySelector("button[type='submit']");

  if (!form || !feedback || !emailInput || !submitButton) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    feedback.textContent = "";
    feedback.className = "form-feedback";

    if (!EMAIL_REGEX.test(email)) {
      feedback.textContent = "Please enter a valid email address.";
      feedback.className = "form-feedback error";
      return;
    }

    submitButton.disabled = true;
    emailInput.disabled = true;
    submitButton.textContent = "Joining…";

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      feedback.textContent = data.message || "You're on the list.";
      feedback.className = "form-feedback success";
      emailInput.value = "";
      submitButton.textContent = "Joined";
    } catch (error) {
      feedback.textContent =
        error instanceof Error ? error.message : "Something went wrong.";
      feedback.className = "form-feedback error";
      submitButton.disabled = false;
      emailInput.disabled = false;
      submitButton.textContent = "Join the waitlist";
    }
  });
}

initIntroAnimations();
initPattern();
initForm();
