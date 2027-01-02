import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/** A private copy of the demo on its own port, which a test can change or switch off. Switched off is the honest form of "no network". */
export async function ownServer() {
  const dir = mkdtempSync(path.join(tmpdir(), "pypath-"));
  cpSync("dist-pages", dir, { recursive: true });

  async function start(port: number) {
    const child = spawn(process.execPath, ["scripts/pages-server.mjs", dir, String(port)], { stdio: ["ignore", "pipe", "inherit"] });
    const url = await new Promise<string>((resolve, reject) => {
      child.stdout.once("data", (line: Buffer) => resolve(line.toString().trim()));
      child.once("exit", () => reject(new Error("the server did not start")));
    });
    return { child, url };
  }
  let running = await start(0);
  const { url } = running;

  const read = (file: string) => readFileSync(path.join(dir, file), "utf8");
  const write = (file: string, text: string) => writeFileSync(path.join(dir, file), text);
  const stop = () =>
    new Promise<void>((resolve) => {
      if (running.child.exitCode !== null || running.child.signalCode) return resolve();
      running.child.once("exit", () => resolve());
      running.child.kill();
    });

  return {
    url,
    read,
    write,
    stop,
    async restart() {
      await stop();
      running = await start(Number(new URL(url).port));
    },
    /** Publish a new version whose only change is the page title. `honest: false` leaves the file list out of step, like half a deploy. */
    publish(title: string, { honest = true } = {}) {
      const before = read("index.html");
      const after = before.replace(/<title>.*<\/title>/, `<title>${title}</title>`);
      const hash = (text: string) => createHash("sha256").update(text).digest("base64");
      write("index.html", after);
      write("404.html", after);
      write("sw.js", read("sw.js").replace(/"index\.html":"[^"]+"/, `"index.html":"${hash(honest ? after : `${after} `)}"`));
    },
    async remove() {
      await stop();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
