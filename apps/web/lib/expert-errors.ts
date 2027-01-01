function logServerError(label: string, error: unknown): void {
  if (error instanceof Error) {
    const code =
      "code" in error &&
      typeof error.code === "string" &&
      /^[A-Z]\d{4}$/.test(error.code)
        ? error.code
        : undefined;
    const message = error.message
      .replace(/postgres(?:ql)?:\/\/[^\s"'`]+/gi, "postgresql://[redacted]")
      .replace(
        /\b(password|secret|token|authorization|api[_-]?key|service[_-]?role[_-]?key)\s*[=:]\s*[^\s,;]+/gi,
        "$1=[redacted]"
      )
      .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [redacted]")
      .slice(0, 500);
    console.error(label, {
      name: error.name,
      ...(code ? { code } : {}),
      message,
    });
    return;
  }

  console.error(label, { type: typeof error });
}

export function logExpertServerError(label: string, error: unknown): void {
  logServerError(`[expert:${label}]`, error);
}

export function logTakeCaseServerError(error: unknown): void {
  logServerError("[take-case]", error);
}
