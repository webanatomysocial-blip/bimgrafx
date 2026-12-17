import { cacheLife } from "next/cache";

// The UTC calendar day as YYYY-MM-DD, cached for an hour so prerendering does not read the clock.
// Used to label homepage events as upcoming or past.
export async function todayIso(): Promise<string> {
  "use cache";
  cacheLife({ revalidate: 3600, expire: 86400 });
  return new Date().toISOString().slice(0, 10);
}
