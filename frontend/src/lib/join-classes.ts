// Joins CSS Module and optional class names. Public components use this instead of cn(), which depends on Tailwind's merge helper.
export function joinClasses(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
