import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registering a plugin twice is a no-op in GSAP, so this module is safe to import from several components.
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
