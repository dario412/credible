export type EmailValidationResult =
  | { ok: true; email: string }
  | { ok: false; error: string };
