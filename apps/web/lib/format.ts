// Mask a 10-digit Nepal phone number for display, e.g. "98******12".
export function maskPhone(phone: string): string {
  const cleaned = phone.trim();
  if (cleaned.length <= 4) {
    return cleaned;
  }
  return `${cleaned.slice(0, 2)}${"*".repeat(cleaned.length - 4)}${cleaned.slice(-2)}`;
}

// Format a Date or ISO string into a readable short date.
export function formatDate(
  value: Date | string,
  locale: "ne" | "en"
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat(locale === "ne" ? "ne-NP" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

// Format a Date or ISO string for an HTML <input type="date"> value (YYYY-MM-DD).
export function toDateInputValue(value: Date | string | null): string {
  if (!value) {
    return "";
  }
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
