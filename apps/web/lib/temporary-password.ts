import { randomInt } from "node:crypto";

const TEMPORARY_PASSWORD_CHARACTERS =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

export function createTemporaryPassword(): string {
  return Array.from(
    { length: 12 },
    () =>
      TEMPORARY_PASSWORD_CHARACTERS[
        randomInt(0, TEMPORARY_PASSWORD_CHARACTERS.length)
      ]
  ).join("");
}
