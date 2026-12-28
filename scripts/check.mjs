import { SharedFiles } from "./shared-files.mjs";

/** Checks the plugins against each other and against the limits the two directories publish. */
class PluginCheck {
  static OWN_FILES = ["plugins/claude/.claude-plugin/plugin.json", "plugins/claude/.mcp.json", "plugins/openai/mcp.json", "plugins/openai/plugin.json"];
  static SHARED_FIELDS = ["name", "version", "description", "author", "homepage", "repository", "license", "keywords"];
  static ASSISTANT_NAMES = /\b(claude|chatgpt|codex|openai|anthropic)\b/i;

  problems = [];

  run() {
    this.checkCopies();
    this.checkSkills();
    const claude = this.json("plugins/claude/.claude-plugin/plugin.json");
    const openai = this.json("plugins/openai/plugin.json");
    this.checkManifests(claude, openai);
    this.checkListing(openai.extensions["com.openai"]);
    this.checkServers();
    this.checkMarketplaces();
    this.checkLogo();
    return this.problems;
  }

  json(path) {
    return JSON.parse(SharedFiles.read(path).toString("utf8"));
  }

  require(condition, problem) {
    if (!condition) {
      this.problems.push(problem);
    }
  }

  limit(label, value, max) {
    this.require(typeof value === "string" && value.length > 0 && value.length <= max, `${label} must have 1 to ${max} characters; it has ${value?.length ?? 0}`);
  }

  https(label, value) {
    const url = typeof value === "string" ? URL.parse(value) : null;
    this.require(url !== null && url.protocol === "https:" && url.username === "" && url.hash === "", `${label} must be an https address`);
  }

  checkCopies() {
    const expected = SharedFiles.expected();
    const present = SharedFiles.PLUGINS.flatMap((plugin) => SharedFiles.filesUnder(plugin));
    for (const [path, content] of expected) {
      this.require(present.includes(path) && SharedFiles.read(path).equals(content), `${path} is out of date; run npm run sync`);
    }
    for (const path of present) {
      this.require(expected.has(path) || PluginCheck.OWN_FILES.includes(path), `${path} is not expected in a plugin`);
    }
  }

  checkSkills() {
    const tools = this.json("scripts/tool-names.json");
    for (const name of SharedFiles.skillNames()) {
      const text = SharedFiles.expected().get(`plugins/claude/skills/${name}/SKILL.md`).toString("utf8");
      const header = /^---\nname: (.+)\ndescription: (.+)\n---\n/.exec(text);
      this.require(header !== null && header[1] === name, `${name}: the skill must begin with its own name and a one-line description`);
      this.limit(`${name}: description`, header?.[2], 1024);
      this.require(!header?.[2].includes(": "), `${name}: the description must not contain a colon and a space, which break its YAML`);
      this.require(`navu:${name}`.length <= 64, `${name}: the skill's full name is over 64 characters`);
      this.require(!PluginCheck.ASSISTANT_NAMES.test(text), `${name}: names a particular AI assistant`);
      for (const [, tool] of text.matchAll(/`((?:get|find|list|search)_[a-z_]+)`/g)) {
        this.require(tools.includes(tool), `${name}: there is no tool named ${tool}`);
      }
    }
  }

  checkManifests(claude, openai) {
    for (const field of PluginCheck.SHARED_FIELDS) {
      this.require(JSON.stringify(claude[field]) === JSON.stringify(openai[field]), `the two plugin.json files differ in ${field}`);
    }
    this.require(/^\d+\.\d+\.\d+$/.test(claude.version), "the version must look like 1.0.0");
    this.limit("description", claude.description, 1024);
    this.https("homepage", claude.homepage);
    this.https("repository", claude.repository);
  }

  checkListing(openai) {
    const listing = openai.interface;
    this.limit("displayName", listing.displayName, 30);
    this.limit("shortDescription", listing.shortDescription, 30);
    this.limit("longDescription", listing.longDescription, 4000);
    this.limit("developerName", listing.developerName, 80);
    this.require(listing.capabilities.length <= 20 && listing.capabilities.every((entry) => entry.length <= 120), "capabilities: at most 20, of 120 characters each");
    this.require(listing.defaultPrompt.length <= 3 && listing.defaultPrompt.every((entry) => entry.length <= 128), "defaultPrompt: at most 3, of 128 characters each");
    for (const field of ["websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"]) {
      this.https(field, listing[field]);
    }
    const cases = openai.review.test_cases;
    this.require(cases.positive.length === 5 && cases.negative.length === 3, "review needs exactly 5 positive and 3 negative test cases");
    const tools = this.json("scripts/tool-names.json");
    for (const entry of cases.positive) {
      this.require(Boolean(entry.description && entry.prompt && entry.expected_behavior), `test case "${entry.description}" is incomplete`);
      for (const tool of entry.tools_triggered.split(", ")) {
        this.require(tools.includes(tool), `test case "${entry.description}": there is no tool named ${tool}`);
      }
    }
    this.limit("release_notes", openai.publication.release_notes, 4000);
  }

  checkServers() {
    const claude = this.json("plugins/claude/.mcp.json").mcpServers.navu;
    const openai = this.json("plugins/openai/mcp.json").mcpServers.navu;
    const auth = openai.extensions["com.openai"].auth;
    this.https("server address", claude.url);
    this.require(claude.url === openai.url && auth.resource === openai.url, "the plugins must use the same server address");
    this.https("authorizationUrl", auth.authorizationUrl);
    this.https("tokenUrl", auth.tokenUrl);
    this.require(auth.client.mode !== "dcr" || Boolean(auth.registrationUrl), "client mode dcr needs registrationUrl");
  }

  checkMarketplaces() {
    const claude = this.json(".claude-plugin/marketplace.json").plugins[0];
    const openai = this.json(".agents/plugins/marketplace.json").plugins[0];
    this.require(claude.source === "./plugins/claude" && openai.source.path === "./plugins/openai", "a marketplace points at the wrong folder");
  }

  checkLogo() {
    const logo = SharedFiles.read("shared/assets/logo.png");
    const width = logo.readUInt32BE(16);
    this.require(width === logo.readUInt32BE(20) && width >= 48 && width <= 4096 && logo.length <= 5 * 1024 * 1024, "the logo must be a square PNG of 48 to 4096 pixels, at most 5 MiB");
  }
}

const problems = new PluginCheck().run();
for (const problem of problems) {
  console.error(`✗ ${problem}`);
}
console.log(problems.length === 0 ? "✔ The plugins are consistent and within the directories' limits." : `${problems.length} problem(s).`);
process.exit(problems.length === 0 ? 0 : 1);
