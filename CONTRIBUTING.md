# Contributing

This repo is a knowledge base about prediction-market and agentic trading. Sources live in `raw/`, and a wiki compiled from them lives in `wiki/`. Anyone can open a pull request. The repo is public, so never commit API keys, `.env` files, private keys or personal data.

## Layout

- `raw/`: one file per source, saved as fetched. Images are in `raw/images/`.
- `wiki/`: one article per topic, in a single flat folder. `wiki/_index.md` is generated, so don't edit it by hand.
- `outputs/`: reports and answers generated from the wiki.
- `scripts/`: `ingest.js` fetches sources. `compile.js` rebuilds the index and runs the health check.
- `log.md`: one line per ingest or compile.

## Adding a source

- Fetch it with `node scripts/ingest.js <url>`. The script reads API keys (`X_BEARER_TOKEN`, `SCRAPECREATORS_API_KEY`, `XAI_API_KEY`) from a local `.env`, which is gitignored.
- If you can't run the script, add the URL to the end of `raw_source_list.txt` and say so in the PR. The maintainer then runs `node scripts/ingest.js raw_source_list.txt`, which fetches only the new URLs. Write X posts as `https://x.com/<handle>/status/<id>`, without `a=`, `t=` or other share parameters, and leave out posts whose ID is already in `ingest_manifest.json`.
- If you have your own X API access, you can fetch X posts yourself:
  1. Save one JSON file per post, in the format described above `ingestFromJson` in `scripts/ingest.js`. It must hold X's responses exactly as returned, requested with the fields in `X_POST_FIELDS` and `X_SEARCH_FIELDS`.
  2. Check the files with `node scripts/ingest.js --from-json --dry-run <folder>`.
  3. Build them with `node scripts/ingest.js --from-json <folder>`.
  4. Commit the new `raw/` files, their images, the copies in `raw/json/`, `ingest_manifest.json` and `log.md`.

  The maintainer rebuilds each file from `raw/json/` to check it, so the files must come from the script, not be edited afterwards.
- Never write a source from memory. If a model rewrites or recalls a post, that copy is not a source. This repo has already had to replace several such copies.
- Never edit an existing file in `raw/`. The only exception is the compile fields in its frontmatter: `status`, `compiled_to` and `compiled_date`.

## Editing the wiki

- Read `wiki/_index.md` first. If an article on the topic exists, update it instead of starting a new one.
- Give every factual claim a source, for example `[Source: runes_leo-2026824251165258235.md]`. List the same files under `sources:` in the frontmatter and in the article's `## Sources` section.
- When sources disagree, give both claims and say who made each. Never quietly pick one. Report what a reply or a reader's reading of a screenshot says as their claim, not as fact.
- Link related articles to each other in both articles' `## Related` sections. Put unresolved points under `## Open Questions`.
- Mark text that a model wrote, rather than drew from a source, with `origin: generated` in the frontmatter.
- After editing, run `node scripts/compile.js index` and `node scripts/compile.js health`, then add a line to `log.md`.

## Pull requests

- Keep each PR to one topic. In the description, list the sources you added and the articles you changed.
- Don't reformat files you aren't otherwise changing.
- Keep LF line endings. `compile.js` can't read frontmatter in files with CRLF endings, and `.gitattributes` enforces LF on checkout.

`CLAUDE.md` holds the full rules for the agents that maintain this repo.
