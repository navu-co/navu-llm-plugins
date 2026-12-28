import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/** The files both plugins carry a copy of, built from `shared/` and the repo's license. */
export class SharedFiles {
  static ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
  static PLUGINS = ["plugins/claude", "plugins/openai"];
  static BASICS_MARKER = "<!-- skill-basics -->";

  static read(path) {
    return readFileSync(join(SharedFiles.ROOT, path));
  }

  static skillNames() {
    return readdirSync(join(SharedFiles.ROOT, "shared/skills"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  }

  /** What each copy should hold, by its path from the repo's root. */
  static expected() {
    const files = new Map();
    const basics = SharedFiles.read("shared/skill-basics.md").toString("utf8").trimEnd();
    for (const plugin of SharedFiles.PLUGINS) {
      files.set(`${plugin}/LICENSE`, SharedFiles.read("LICENSE"));
      files.set(`${plugin}/README.md`, SharedFiles.read("shared/plugin-readme.md"));
      for (const name of SharedFiles.skillNames()) {
        const skill = SharedFiles.read(`shared/skills/${name}/SKILL.md`).toString("utf8");
        if (skill.split(SharedFiles.BASICS_MARKER).length !== 2) {
          throw new Error(`shared/skills/${name}/SKILL.md must contain ${SharedFiles.BASICS_MARKER} exactly once`);
        }
        files.set(`${plugin}/skills/${name}/SKILL.md`, Buffer.from(skill.split(SharedFiles.BASICS_MARKER).join(basics)));
      }
    }
    files.set("plugins/openai/assets/logo.png", SharedFiles.read("shared/assets/logo.png"));
    return files;
  }

  static filesUnder(path) {
    const full = join(SharedFiles.ROOT, path);
    return readdirSync(full, { withFileTypes: true, recursive: true }).filter((entry) => !entry.isDirectory()).map((entry) => relative(SharedFiles.ROOT, join(entry.parentPath, entry.name))).sort();
  }

  static write() {
    const files = SharedFiles.expected();
    for (const plugin of SharedFiles.PLUGINS) {
      rmSync(join(SharedFiles.ROOT, plugin, "skills"), { recursive: true, force: true });
    }
    for (const [path, content] of files) {
      const full = join(SharedFiles.ROOT, path);
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content);
    }
    return files.size;
  }
}
