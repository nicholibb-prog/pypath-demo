import fs from "node:fs";

export default function globalSetup() {
  if (!fs.existsSync("dist/index.html")) {
    throw new Error(
      "dist/index.html is missing. Playwright webServer runs `npm run build && npm run preview` before tests.",
    );
  }
}
