import path from "node:path";

// Defaults are dedicated E2E ports, so a running dev or production server on 3000/5000 is never touched.
export const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 3100);
export const API_PORT = Number(process.env.E2E_API_PORT ?? 5100);
export const WEB_ORIGIN = `http://localhost:${WEB_PORT}`;
export const API_ORIGIN = `http://127.0.0.1:${API_PORT}`;

const authDir = path.resolve(__dirname, "..", ".auth");
export const ADMIN_STATE = path.join(authDir, "admin.json");
export const EDITOR_STATE = path.join(authDir, "editor.json");
export const SAMPLE_IMAGE = path.resolve(__dirname, "..", "fixtures", "e2e-sample.png");
export const ADMIN_EMAIL = "e2e-admin@example.test";
export const EDITOR_EMAIL = "e2e-editor@example.test";
