// Must match the CHECK constraint on public.profiles.username.
export const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
export const USERNAME_HINT = "3–20 characters: letters, numbers and underscores.";

export function isValidUsername(value: string): boolean {
  return USERNAME_PATTERN.test(value);
}
