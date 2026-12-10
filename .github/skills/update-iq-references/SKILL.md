---
name: update-iq-references
description: >-
  Maintain the Awesome Microsoft IQ catalog, highlights, interactive experiences,
  generated README, and GitHub Pages website. Use this skill whenever the user
  asks to add more references, add a link, highlight a resource, update the
  collection, or publish changes to awesome-microsoft-iq, even if they do not
  mention the skill name. Do not use for sharing-copy-only requests.
---

# Update Microsoft IQ references

Maintain the collection in `microsoftgbb/awesome-microsoft-iq` without duplicating
resources, publishing private content, or editing generated files by hand.

## Prerequisites

- Work from the repository root; inspect applicable contributor instructions and
  `git status --short` before editing. Preserve unrelated work.
- Node.js 20 or later, Git, and a public URL reader. No package install is needed.
- Publishing additionally requires authenticated `gh`, push permission, and
  GitHub Actions access. No MCP server is required.
- Work IQ is optional and only needed when the user requests workplace-source
  research. Follow its installed skill, permissions, and source restrictions.

## Workflow

1. **Identify the requested change.** Read `catalog.json`, `build.mjs`,
   `site.test.mjs`, and `.github/workflows/pages.yml`. For presentation changes,
   also inspect `site.css` and `site.js`. Distinguish adding a catalog entry,
   recommending it, highlighting it, and listing an interactive experience.
   Do not change the website for a request that only asks for draft share text.
2. **Verify the reference.** Resolve redirects and inspect public source content
   where available. Confirm the title, purpose, source, and access requirements.
   Prefer stable public canonical HTTPS URLs. Never publish credentials, tenant
   identifiers, private correspondence, or workplace excerpts. Do not bypass
   sign-in or claim that restricted contents were reviewed.
3. **Apply the IQ Central precedent carefully.** The curator explicitly confirmed
   that `https://aka.ms/IQcentral` comes from the IQ GBB team and approved its
   inclusion. Keep that short link, not its tenant-specific Power Apps redirect.
   Label its sign-in and organizational-access requirements. This approval does
   not authorize arbitrary internal links, disclosure of app contents, or access
   changes. For other access-restricted destinations, establish publication
   permission and provide an accurate access note.
4. **Edit the source of truth.** Add each distinct resource once in the best
   existing category in `catalog.json`. Check URL duplicates, redirects to
   existing destinations, and overlapping descriptions. Required fields are
   `title`, `url`, `type`, and `description`; reuse existing resource types when
   suitable. Keep descriptions short, factual, and clear about preview status,
   costs, licenses, and access boundaries when relevant.
5. **Set optional placement intentionally.** `featured: true` adds the resource
   to recommended results and README "Start here". A numeric `spotlight` adds
   it to the top highlights in both formats; ranks must be unique and consecutive
   from 1. Append the next rank unless reordering is requested. For a genuinely
   interactive experience, add `interactive` with `access`, `description`, and
   an optional direct `url`. Explain what users can actually do. A browser
   reference, invitation-only showcase, authenticated API, and local playground
   are different experiences. Do not infer interactivity from a name alone.
6. **Keep the surrounding content consistent.** Update `reviewed` only after
   checking the changed source; do not imply a complete catalog re-review.
   Edit shared copy and templates in `build.mjs`, never directly in `README.md`
   or `index.html`. Preserve the title, Awesome badge, IQ Showcases-inspired
   styling, and the sole attribution: `A curated list by the IQ GBB team.`
   Do not add a second maintenance attribution. Keep prose friendly, with no
   emojis or em dashes. If adding a highlight, check the spotlight grid and
   update the expected highlight count in its existing test.
7. **Generate and validate.** Run `node build.mjs`, `node --test`, and
   `git diff --check`. Inspect the diff for correct placement, link encoding,
   generated counts, and unintended edits. Run `node build.mjs` again and check
   that generation is deterministic. If layout changed, inspect desktop and
   mobile rendering using available approved browser tools.
8. **Publish only when requested.** A request to add a reference to the live
   GitHub Pages collection includes publishing the update. A draft or local-only
   request does not. Stage only task files, commit with the configured co-author
   trailer, and push the intended branch without force. Main-branch pushes
   trigger `.github/workflows/pages.yml`; pull requests validate without deploying.
   Find the workflow run for the exact pushed commit, wait for its result, and
   verify that the live HTML and catalog contain the change. Do not mistake an
   earlier successful run for this deployment. Never claim publication based
   on a successful push alone.

## Error handling

| Condition | Action |
|-----------|--------|
| Duplicate destination | Update the existing entry rather than adding a second one. |
| Restricted destination | Keep approved public-facing links and label access; do not expose redirected tenant URLs. |
| Unverifiable description | Use only established facts and disclose the verification limit. |
| Build or test failure | Fix task-caused failures before committing; do not publish stale generated files. |
| Authentication or push denied | Report the blocker; do not change accounts or permissions to bypass it. |
| New workflow run not visible yet | Allow a bounded scheduling delay, then query by the pushed commit again. |
| Deployment or live verification fails | Report committed/pushed versus published status separately. |

## Output format

Keep the handoff brief and link the live collection only after verification.
Example: "Added the reference to the highlights and published the updated site."
If blocked, name the failed stage instead of claiming completion.

## Post-Run Reflection

Check whether this run exposed a reusable maintenance gap. Update this skill only
when the repository workflow or an established curation rule actually changed.
Do not record private evidence, temporary run IDs, or task status in the skill.
This standalone repository has no plugin manifest or shared core skill; keep
these instructions self-contained rather than linking to an unavailable plugin.

## References

Paths are relative to the repository root. Read only as needed.

| Path | Purpose |
|------|---------|
| `catalog.json` | Categories, resources, recommendations, highlights, and interactive metadata. |
| `build.mjs` | Validation and generated README/HTML templates. |
| `site.test.mjs` | Filtering, anchors, highlight ordering, and interactive-access checks. |
| `site.css`, `site.js` | Responsive styling and directory behavior. |
| `.github/workflows/pages.yml` | Build validation and GitHub Pages publishing. |
