import { cacheLife } from "next/cache";

// Cached so prerendering does not read the clock. The year changes at most once a day, so a day-long window is accurate.
export async function currentYear(): Promise<number> {
  "use cache";
  cacheLife({ revalidate: 86400, expire: 604800 });
  return new Date().getFullYear();
}
