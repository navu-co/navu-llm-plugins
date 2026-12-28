---
name: site-health-check
description: Checks whether Navu is working properly on a website, covering detected issues, content indexing, catalogs, integrations, answer-quality checks and the custom domain. Use when someone asks whether anything is wrong with their Navu site, why the chat is not showing or not finding content, whether an integration is working, or wants a routine check.
---

# Site health check

Tell the person whether their site is healthy, and what to fix first.

<!-- skill-basics -->

## Steps

For a general check, read all of these. For one specific problem, start with the matching part.

1. **Known problems:** `get_site_issues`. These are what Navu has already detected, with severity, who can fix each one and the suggested action.
2. **Installation:** `get_site_summary` gives the installation status, whether the chat is enabled, and quota warnings.
3. **Content:** `get_site_content_summary` gives what is indexed, waiting, failed or held back by the plan's limit. Use `get_site_content_page` for one page the person asks about.
4. **Integrations:** `get_site_integrations` gives connected services and any failures. A service that was never connected is not a problem.
5. **Catalogs:** `get_site_catalogs` says whether each one is ready and how many items it holds. An empty list only means that the site has no catalogs.
6. **Answer quality:** `get_reference_questions` with `show` `failing`. Put published ones first: a draft is often unfinished or a test, so give drafts only as a count. Use `get_reference_question` to see why one failed.
7. **Custom domain:** `get_vanity_domain_status`. `not-configured` is normal for a site that does not use one.

If something broke recently, `get_site_audit_log` may show the change that came just before. Say that the timing matches. Do not claim that the change caused the problem unless the data shows it.

If a setting may be the reason, read it with `get_site_configuration` and the right `area`. Call it without `area` to list the areas.

## The answer

Start with the verdict: healthy, or how many things need attention and which is most urgent. Then list the problems, most serious first. For each one give:

- what is wrong and what it affects;
- who can fix it: an owner, an editor, Navu, or the company's own web or IT team;
- what to do, with the issue's own `portalUrl`. If it has none, write the page's name as plain text, not as a link.

Finish with one line naming the areas that are fine and any you could not check. Do not present optional features that are turned off as problems.
