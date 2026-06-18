export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const WAITLIST_MESSAGES = {
  empty: "Please enter your email.",
  invalid: "Please enter a valid email address.",
  success: "You're on the list. We'll be in touch soon.",
  network: "Unable to connect. Check your connection and try again.",
  server: "Something went wrong. Please try again.",
};

export function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

export function validateEmail(value) {
  const email = normalizeEmail(value);

  if (!email) {
    return { ok: false, error: WAITLIST_MESSAGES.empty };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: WAITLIST_MESSAGES.invalid };
  }

  return { ok: true, email };
}

export async function submitToWaitlist(email) {
  let response;

  try {
    response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch {
    throw new Error(WAITLIST_MESSAGES.network);
  }

  let data = {};

  try {
    data = await response.json();
  } catch {
    throw new Error(
      response.ok ? WAITLIST_MESSAGES.server : WAITLIST_MESSAGES.server,
    );
  }

  if (!response.ok) {
    throw new Error(data.error || WAITLIST_MESSAGES.server);
  }

  return data.message || WAITLIST_MESSAGES.success;
}
