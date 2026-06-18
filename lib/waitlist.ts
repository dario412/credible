import type { EmailValidationResult } from "./waitlist-types";
import {
  EMAIL_REGEX,
  WAITLIST_MESSAGES,
  normalizeEmail,
  validateEmail as validateEmailRaw,
  submitToWaitlist,
} from "../waitlist.js";

export {
  EMAIL_REGEX,
  WAITLIST_MESSAGES,
  normalizeEmail,
  submitToWaitlist,
};

export type { EmailValidationResult };

export function validateEmail(value: string): EmailValidationResult {
  return validateEmailRaw(value) as EmailValidationResult;
}
