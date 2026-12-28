# Navu plugins for AI assistants

Plugins that let people who run a website with [Navu](https://navu.co) ask about it from their AI assistant: how it is performing, what visitors ask, which requests are waiting, and whether anything needs fixing. They only read; they cannot change a site.

**These plugins are not available yet.** They are being prepared for release, and the server address they use is not in service.

| Plugin | For |
|---|---|
| [plugins/claude](plugins/claude) | Claude and Claude Code |
| [plugins/openai](plugins/openai) | ChatGPT and Codex |

Both use the same skills and the same Navu server. [What the plugin does, needs and sends](shared/plugin-readme.md) is the same for both.

## Working on this repo

Needs Node.js 22 or later. There is nothing to install.

- Edit skills, the logo and the plugin README in `shared/`, then run `npm run sync`. Do not edit the copies under `plugins/`.
- `npm run check` checks that the copies are current and the manifests are within the directories' limits.
- `npm run package` writes the OpenAI upload to `dist/`.

## License

[MIT](LICENSE)
