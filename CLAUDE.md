## Knowledge Base: Agentic Trading

This is a Karpathy-style LLM knowledge base about agentic trading
(AI trading agents, market making, autoresearch for finance).

### Directory Structure
- `raw/` — unprocessed source material. NEVER edit these files manually.
- `raw/images/` — locally downloaded media from tweets (URLs expire).
- `wiki/` — organized articles compiled by the LLM. One .md per topic. FLAT.
- `outputs/` — answers and reports generated from the wiki.
- `scripts/` — Node.js automation scripts (ingest.js, compile.js, query.js).

### Frontmatter Schema
All .md files use YAML frontmatter with at minimum:
- `title`: descriptive title
- `source`: URL or "manual"
- `date`: content creation date (YYYY-MM-DD)
- `type`: tweet | article | note | wiki | answer | report

Optional fields:
- `tags`: array of topic tags for taxonomy/filtering
- `author`: source author name
- `handle`: X/Twitter handle
- `fetched`: date this was ingested (YYYY-MM-DD)
- `origin`: REQUIRED if LLM-generated content filed into wiki. Value: "generated"
- `sources`: array of raw/ file paths that contributed (for wiki articles)
- `last_compiled`: date of last compilation (for wiki articles)

The schema is a minimum, not a maximum. Users can add arbitrary fields.

### Compilation Rules
When compiling wiki/:
1. Read all raw/ files (or delta for incremental — check ingest_manifest.json).
2. For each raw source, search existing wiki/_index.md FIRST to find related articles.
3. UPDATE existing articles with new information, or CREATE new if no match.
4. Add bidirectional links between related articles.
5. Maintain wiki/_index.md as master directory with grouped list, tags, and coverage gaps.
6. Create one .md per major topic. Summarize sources, note contradictions.
7. Cite raw/ files in ## Sources section.
8. Link related articles in ## Related section.
9. Flag open questions in ## Open Questions section.
10. NEVER silently resolve contradictions — present both with attribution.
11. After compilation, scan for broken links and missing backlinks.
12. Append operation summary to log.md.

### Query Rules
When answering questions:
1. Read wiki/_index.md for context.
2. Read relevant wiki articles.
3. Ground answers in sources — cite wiki articles.
4. Save output to outputs/<date>-<slug>.md.
5. If filing output back to wiki: MUST add `origin: generated` to frontmatter.
6. Promotion to wiki requires explicit user confirmation.

### Error Messages
Every error must include three parts:
1. **What failed** — the specific operation
2. **Why** — the root cause
3. **Fix** — the exact command or action to resolve it

### Success Summaries
Every skill prints a one-line summary on completion:
- /kb-ingest: "Ingested 1 tweet by @handle into raw/file.md (N words)."
- /kb-compile: "Compiled N new sources into M wiki articles. X contradictions. Y coverage gaps."
- /kb-query: "Answer saved to outputs/file.md (N words, M sources cited)."

### Known Limitations
- **"Lost in the middle" effect**: Even 128K context windows (~96K words) have blind spots. LLMs deprioritize information in the middle of long inputs. The _index.md-first approach mitigates this by letting the LLM selectively read relevant articles, but query results may still miss things. For high-stakes decisions, cross-check critical claims manually.
- **Error compounding**: When outputs are filed back into the wiki, mistakes can reinforce. Monthly health checks and the `origin: generated` tag help catch this.
- **Single-model interpretation**: The entire wiki is one model's interpretation of sources. For critical decisions, consider running queries through multiple models and comparing.
- **Scale ceiling**: The index-file approach works without RAG up to ~100 articles. Beyond that, consider adding tag-index.md or hybrid search.

### Technical Notes
- Scripts are Node.js (not Bash) for Windows compatibility.
- API keys in .env (never committed). Protected via icacls on Windows.
- Single-user, single-session. No concurrent access to manifest files.
- Incremental compilation uses append-then-rewrite model. Full recompile at 5+ revisions.
