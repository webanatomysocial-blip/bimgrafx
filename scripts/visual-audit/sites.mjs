// Reference and local URLs for the visual audit. Reference routes are the Framer paths; local routes are ours.
// Local runs use a production build (`next start`), never the dev server, so timings reflect shipped code.
export const SITES = {
  reference: "https://bimgrafxv2.framer.website",
  local: process.env.AUDIT_LOCAL_ORIGIN ?? "http://localhost:3400",
};

export const ROUTES = {
  home: { reference: "/version-2", local: "/" },
  about: { reference: "/about", local: "/about" },
  services: { reference: "/what-we-offer", local: "/services" },
  "project-delivery": { reference: "/project-delivery", local: "/project-delivery" },
  projects: { reference: "/projects", local: "/projects" },
  insights: { reference: "/blog", local: "/insights" },
  events: { reference: "/inner-events-page", local: "/events" },
  contact: { reference: "/contact", local: "/contact" },
};

export const VIEWPORTS = {
  "1920x1080": [1920, 1080],
  "1440x900": [1440, 900],
  "1024x768": [1024, 768],
  "768x1024": [768, 1024],
  "390x844": [390, 844],
};

// Per-site element probes. Reference layers are named in Framer ("data-framer-name"); local elements use the
// stable names we set (data-intro-target, the intro image file names) or CSS-module class substrings.
export const PROBES = {
  reference: {
    wordmark: '[data-framer-name="Headline"]',
    description: '[data-framer-name="Description"]',
    cta: '[data-framer-name="CTA"]',
    clients: '[data-framer-name="Clients"]',
    ticker: '[data-framer-name="Ticker"]',
    contentLayer: '[data-framer-name="Content"]',
    line: '[data-framer-name="Line"]',
    header: '[data-framer-name="Nav"]',
    sceneList: '[data-framer-name="Frame Scene List"]',
    sceneStage: '[data-framer-name="Frame Scene"] > div',
    sceneImg: '[data-framer-name="Frame Scene"] img',
  },
  local: {
    wordmark: "[data-intro-target]",
    introMark: 'img[src*="wordmark-black"]',
    introLayer: '[class*="HomepageIntro_layer"]',
    introLines: '[class*="HomepageIntro_lines"]',
    description: '[class*="description"]',
    cta: 'a[class*="ctaButton"]',
    clients: '[class*="lLQXvq_clients"], [class*="clients"]',
    header: "header",
    sceneList: 'section:has([style*="clip-path"])',
    sceneStage: 'section:has([style*="clip-path"]) > div',
    sceneImg: '[style*="clip-path"]',
  },
};
