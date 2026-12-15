/**
 * MySQL DATETIME has whole-second precision and rounds fractions up. A publish time of
 * 12:00:00.600 is stored as 12:00:01, which is in the "future" against UTC_TIMESTAMP() and hides
 * the content. Publish times are therefore truncated to the second before they are stored.
 */
export function toWholeSecond(date: Date): Date {
  return new Date(Math.floor(date.getTime() / 1000) * 1000);
}

export function nowUtc(): Date {
  return toWholeSecond(new Date());
}
