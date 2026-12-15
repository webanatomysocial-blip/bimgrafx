import { test as base, type Page } from "@playwright/test";

export interface Watch {
  /** Declare an expected HTTP status for a URL, for tests that deliberately trigger it (e.g. wrong password). */
  allow(url: RegExp, status: number): void;
}

// The browser logs every failed request as a console error. The response check below already covers those.
const BROWSER_NOISE = [/Failed to load resource: the server responded with a status of/];

/**
 * Fails a test when the page reports an uncaught error, a console error, a failed request,
 * or an unexpected HTTP error from a page, the API or uploads. Applies to every page in the test's context.
 */
export const test = base.extend<{ watch: Watch }>({
  watch: [
    async ({ context }, use) => {
      const problems: string[] = [];
      const allowances: { url: RegExp; status: number }[] = [];

      const attach = (page: Page) => {
        page.on("pageerror", (error) => problems.push(`uncaught error: ${error.message}`));
        page.on("console", (message) => {
          if (message.type() !== "error") return;
          const text = message.text();
          if (BROWSER_NOISE.some((pattern) => pattern.test(text))) return;
          problems.push(`console error: ${text.slice(0, 300)}`);
        });
        page.on("requestfailed", (request) => {
          const reason = request.failure()?.errorText ?? "unknown";
          if (reason.includes("ERR_ABORTED")) return;
          problems.push(`request failed: ${request.method()} ${request.url()} (${reason})`);
        });
        page.on("response", (response) => {
          const url = response.url();
          const status = response.status();
          const request = response.request();
          const tracked = request.resourceType() === "document" || /\/(api|uploads)\//.test(url);
          if (!tracked || status < 400) return;
          if (allowances.some((a) => a.status === status && a.url.test(url))) return;
          problems.push(`HTTP ${status} ${request.method()} ${url}`);
        });
      };

      context.pages().forEach(attach);
      context.on("page", attach);
      await use({ allow: (url, status) => allowances.push({ url, status }) });

      if (problems.length > 0) {
        throw new Error(`Unexpected browser errors or HTTP responses:\n${problems.join("\n")}`);
      }
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";
