# navu-llm-plugins

Navu's plugins for Claude and for ChatGPT and Codex. Both connect to Navu's MCP server and share the same skills.

**This repo is public.** Never add credentials, customer names or data, internal addresses, staging details beyond those in `scripts/package.mjs`, or submission notes. Submission notes live in the navu-server repo, in `docs/llm-plugins`.

- Never commit, push or publish unless the user explicitly asks.
- Edit `shared/`, then run `npm run sync`. The skills, logo, license and README under `plugins/` are generated, and are committed because the directories read them from here.
- `shared/skill-basics.md` replaces the `<!-- skill-basics -->` line in every skill.
- Skills are shared by both plugins, so do not name a particular AI assistant in them.
- Raise the version in both `plugin.json` files together, and update the release notes in the OpenAI one.
- `scripts/tool-names.json` lists the tools Navu's server offers. Update it when navu-server's `ai-connector-tool-catalog.ts` changes.
- Run `npm run check` before reporting work as done.
