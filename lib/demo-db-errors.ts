function readCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;

  const directCode = (error as { code?: unknown }).code;
  if (typeof directCode === "string") return directCode;

  const cause = (error as { cause?: unknown }).cause;
  if (cause && typeof cause === "object") {
    const causeCode = (cause as { code?: unknown }).code;
    if (typeof causeCode === "string") return causeCode;
  }

  return undefined;
}

function readMessage(error: unknown): string {
  if (!error || typeof error !== "object") return "";

  const message = (error as { message?: unknown }).message;
  if (typeof message === "string") return message;

  return "";
}

export function isMissingDemoTableError(error: unknown): boolean {
  const maybeCode = readCode(error);
  if (
    maybeCode === "P1001" ||
    maybeCode === "P2021" ||
    maybeCode === "P2022" ||
    maybeCode === "3F000" ||
    maybeCode === "42P01"
  ) {
    return true;
  }

  const message = readMessage(error).toLowerCase();
  if (!message) return false;

  return [
    "can't reach database server",
    "cannot reach database server",
    "connection timed out",
    "connect timeout",
    "timed out fetching a new connection",
    "does not exist in the current database",
    "schema",
    "relation",
    "no schema has been selected",
    "does not exist"
  ].some((needle) => message.includes(needle));
}

const UNREACHABLE_CODES = new Set(["P1001", "P1002", "P1008", "P1017", "P2024"]);

const UNREACHABLE_NEEDLES = [
  "can't reach database server",
  "cannot reach database server",
  "connection timed out",
  "connect timeout",
  "timed out fetching a new connection"
];

// True when the database could not be reached at all (for example a serverless
// database waking from idle), as opposed to a missing table or column.
export function isDatabaseUnreachableError(error: unknown): boolean {
  const maybeCode = readCode(error);
  if (maybeCode && UNREACHABLE_CODES.has(maybeCode)) return true;

  const message = readMessage(error).toLowerCase();
  if (!message) return false;

  return UNREACHABLE_NEEDLES.some((needle) => message.includes(needle));
}

type DatabaseRetryOptions = {
  retries?: number;
  delayMs?: number;
};

// Retries an operation when the database is unreachable, so the first request
// after an idle period does not surface as an error to a visitor.
export async function withDatabaseRetry<T>(
  operation: () => Promise<T>,
  options: DatabaseRetryOptions = {}
): Promise<T> {
  const retries = options.retries ?? 1;
  const delayMs = options.delayMs ?? 1000;
  let attempt = 0;

  for (;;) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= retries || !isDatabaseUnreachableError(error)) throw error;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
}
