import fs from "node:fs";
import path from "node:path";
import { Config } from "@remotion/cli/config";

const findSharedChromeHeadlessShell = (startDir: string): string | null => {
  const exeName =
    process.platform === "win32"
      ? "chrome-headless-shell.exe"
      : "chrome-headless-shell";
  let dir = startDir;

  for (;;) {
    const base = path.join(
      dir,
      "node_modules",
      ".remotion",
      "chrome-headless-shell"
    );
    if (fs.existsSync(base)) {
      const stack = [base];
      while (stack.length > 0) {
        const current = stack.pop()!;
        let entries: fs.Dirent[];
        try {
          entries = fs.readdirSync(current, { withFileTypes: true });
        } catch {
          continue;
        }
        for (const entry of entries) {
          const full = path.join(current, entry.name);
          if (entry.isFile() && entry.name === exeName) {
            return full;
          }
          if (entry.isDirectory()) {
            stack.push(full);
          }
        }
      }
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }

  return null;
};

const sharedBrowser = findSharedChromeHeadlessShell(process.cwd());
if (sharedBrowser) {
  Config.setBrowserExecutable(sharedBrowser);
}

Config.setRspack(true);
Config.setCachingEnabled(false);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");
