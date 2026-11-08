export type DomainErrorCode =
  | "INVALID_INPUT"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "EMAIL_TAKEN"
  | "INVALID_CREDENTIALS"
  | "ALREADY_SUPPORTED"
  | "REPORT_CLOSED"
  | "INVALID_TRANSITION"
  | "ASSIGNEE_REQUIRED"
  | "RESOLUTION_NOTE_REQUIRED"
  | "CONCURRENT_UPDATE";

/** A broken business rule. Its message is safe to show to the end user. */
export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}
