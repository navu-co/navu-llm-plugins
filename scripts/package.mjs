import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SharedFiles } from "./shared-files.mjs";

/**
 * Writes the ZIP to upload to OpenAI into dist/. With --staging, writes both plugins for testing against Navu's staging servers
 * instead, as folders and a ZIP. A staging build is never submitted.
 */
class PluginPackager {
  static STAGING_HOSTS = { "https://mcp.navu.co": "https://mcp-staging.navu.co", "https://accounts.navu.co": "https://accounts-staging.navu.co" };
  static SERVER_FILES = { claude: ".mcp.json", openai: "mcp.json" };

  static run(staging) {
    const target = join(SharedFiles.ROOT, "dist", staging ? "staging" : "release");
    rmSync(target, { recursive: true, force: true });
    mkdirSync(target, { recursive: true });
    for (const plugin of staging ? ["claude", "openai"] : ["openai"]) {
      const folder = join(target, plugin);
      cpSync(join(SharedFiles.ROOT, "plugins", plugin), folder, { recursive: true });
      if (staging) {
        PluginPackager.useStaging(join(folder, PluginPackager.SERVER_FILES[plugin]));
      }
    }
    const { version } = JSON.parse(readFileSync(join(target, "openai", "plugin.json"), "utf8"));
    const zip = join(target, `navu-openai-${version}${staging ? "-staging" : ""}.zip`);
    // The manifest must be at the ZIP's root.
    execFileSync("zip", ["-q", "-r", "-X", zip, "."], { cwd: join(target, "openai") });
    console.log(`Wrote ${zip}`);
  }

  static useStaging(path) {
    let text = readFileSync(path, "utf8");
    for (const [production, stagingHost] of Object.entries(PluginPackager.STAGING_HOSTS)) {
      text = text.replaceAll(production, stagingHost);
    }
    writeFileSync(path, text);
  }
}

PluginPackager.run(process.argv.includes("--staging"));
