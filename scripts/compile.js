#!/usr/bin/env node
/**
 * compile.js — Delta computation and deterministic index generation for wiki compilation.
 *
 * This script handles the DETERMINISTIC parts of compilation:
 * - Scans raw/ for uncompiled files (status: raw in frontmatter)
 * - Generates wiki/_index.md from wiki file frontmatter
 * - Validates internal links
 * - Reports health check results
 *
 * The CREATIVE parts (writing wiki articles) are handled by the /kb-compile skill.
 *
 * Usage:
 *   node scripts/compile.js delta      # Show uncompiled raw files
 *   node scripts/compile.js index      # Regenerate wiki/_index.md from frontmatter
 *   node scripts/compile.js health     # Run health checks on wiki
 *   node scripts/compile.js status     # Show KB status summary
 */

const fs = require('fs');
const path = require('path');

const RAW_DIR = path.join(__dirname, '..', 'raw');
const WIKI_DIR = path.join(__dirname, '..', 'wiki');
const OUTPUTS_DIR = path.join(__dirname, '..', 'outputs');
const MANIFEST_PATH = path.join(__dirname, '..', 'ingest_manifest.json');

// ── Frontmatter Parser ──────────────────────────────────────

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const fm = {};
  match[1].split('\n').forEach(line => {
    const colon = line.indexOf(':');
    if (colon > 0) {
      const key = line.slice(0, colon).trim();
      let val = line.slice(colon + 1).trim();
      // Strip quotes
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      // Parse arrays
      if (val.startsWith('[') && val.endsWith(']')) {
        val = val.slice(1, -1).split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
      }
      fm[key] = val;
    }
  });
  return fm;
}

function getBodyText(content) {
  const match = content.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
  return match ? match[1].trim() : content.trim();
}

// ── Commands ─────────────────────────────────────────────────

function cmdDelta() {
  const rawFiles = fs.readdirSync(RAW_DIR).filter(f => f.endsWith('.md'));
  const uncompiled = [];
  const compiled = [];

  for (const file of rawFiles) {
    const content = fs.readFileSync(path.join(RAW_DIR, file), 'utf8');
    const fm = parseFrontmatter(content);
    const body = getBodyText(content);
    if (fm.status === 'compiled') {
      compiled.push(file);
    } else {
      uncompiled.push({ file, title: fm.title || file, type: fm.type || 'unknown', chars: body.length });
    }
  }

  console.log(`\n📊 Compilation Delta`);
  console.log(`  Raw files: ${rawFiles.length} total`);
  console.log(`  Compiled: ${compiled.length}`);
  console.log(`  Uncompiled: ${uncompiled.length}\n`);

  if (uncompiled.length === 0) {
    console.log('  All raw files are compiled. Nothing to do.');
    return;
  }

  console.log('  Uncompiled files:');
  uncompiled.forEach(u => {
    console.log(`    - ${u.file} (${u.type}, ${u.chars} chars)`);
  });
  return uncompiled;
}

function cmdIndex() {
  fs.mkdirSync(WIKI_DIR, { recursive: true });
  const wikiFiles = fs.readdirSync(WIKI_DIR).filter(f => f.endsWith('.md') && f !== '_index.md');

  if (wikiFiles.length === 0) {
    console.log('No wiki articles found. Run /kb-compile first.');
    return;
  }

  const articles = [];
  for (const file of wikiFiles) {
    const content = fs.readFileSync(path.join(WIKI_DIR, file), 'utf8');
    const fm = parseFrontmatter(content);
    const body = getBodyText(content);
    // Extract first paragraph as summary
    const firstPara = body.split('\n\n').find(p => p.trim() && !p.startsWith('#'));
    articles.push({
      file,
      title: fm.title || file.replace('.md', ''),
      tags: Array.isArray(fm.tags) ? fm.tags : (fm.tags ? [fm.tags] : []),
      sources: Array.isArray(fm.sources) ? fm.sources : [],
      last_compiled: fm.last_compiled || 'unknown',
      summary: (firstPara || '').slice(0, 150).trim(),
      wordCount: body.split(/\s+/).length,
    });
  }

  // Build index
  let index = `---\ntitle: "Knowledge Base Index"\ntype: index\ngenerated: ${new Date().toISOString().slice(0, 10)}\n---\n\n`;
  index += `# Knowledge Base Index\n\n`;
  index += `**${articles.length} articles** | Last generated: ${new Date().toISOString().slice(0, 10)}\n\n`;

  // Group by tags
  const tagMap = {};
  articles.forEach(a => {
    if (a.tags.length === 0) {
      (tagMap['uncategorized'] = tagMap['uncategorized'] || []).push(a);
    } else {
      a.tags.forEach(t => {
        (tagMap[t] = tagMap[t] || []).push(a);
      });
    }
  });

  index += `## Articles\n\n`;
  articles.sort((a, b) => a.title.localeCompare(b.title));
  articles.forEach(a => {
    index += `- **[${a.title}](${a.file})** — ${a.summary}${a.summary.length >= 150 ? '...' : ''}\n`;
  });

  if (Object.keys(tagMap).length > 0) {
    index += `\n## By Tag\n\n`;
    Object.keys(tagMap).sort().forEach(tag => {
      index += `### ${tag}\n`;
      tagMap[tag].forEach(a => {
        index += `- [${a.title}](${a.file})\n`;
      });
      index += '\n';
    });
  }

  // Coverage gaps from raw sources
  const manifest = loadManifest();
  const rawFiles = fs.readdirSync(RAW_DIR).filter(f => f.endsWith('.md'));
  const uncompiledRaw = rawFiles.filter(f => {
    const content = fs.readFileSync(path.join(RAW_DIR, f), 'utf8');
    return parseFrontmatter(content).status !== 'compiled';
  });

  if (uncompiledRaw.length > 0) {
    index += `## Coverage Gaps\n\n`;
    index += `${uncompiledRaw.length} raw source(s) not yet compiled:\n`;
    uncompiledRaw.forEach(f => { index += `- ${f}\n`; });
  }

  fs.writeFileSync(path.join(WIKI_DIR, '_index.md'), index);
  console.log(`✓ Generated wiki/_index.md (${articles.length} articles, ${Object.keys(tagMap).length} tags)`);
}

function cmdHealth() {
  const wikiFiles = fs.readdirSync(WIKI_DIR).filter(f => f.endsWith('.md') && f !== '_index.md');

  if (wikiFiles.length === 0) {
    console.log('No wiki articles to check. Run /kb-compile first.');
    return;
  }

  console.log(`\n🏥 Wiki Health Check\n`);
  let issues = 0;

  // Check for broken internal links
  const existingFiles = new Set(wikiFiles);
  for (const file of wikiFiles) {
    const content = fs.readFileSync(path.join(WIKI_DIR, file), 'utf8');
    const linkMatches = content.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g);
    for (const match of linkMatches) {
      const target = match[2];
      if (!target.startsWith('http') && !target.startsWith('#') && !target.startsWith('raw/')) {
        if (!existingFiles.has(target) && !fs.existsSync(path.join(WIKI_DIR, target))) {
          console.log(`  ⚠ Broken link in ${file}: [${match[1]}](${target})`);
          issues++;
        }
      }
    }
  }

  // Check for missing sources references
  for (const file of wikiFiles) {
    const content = fs.readFileSync(path.join(WIKI_DIR, file), 'utf8');
    const fm = parseFrontmatter(content);
    if (fm.sources && Array.isArray(fm.sources)) {
      for (const src of fm.sources) {
        if (!fs.existsSync(path.join(__dirname, '..', src))) {
          console.log(`  ⚠ Missing source in ${file}: ${src}`);
          issues++;
        }
      }
    }
  }

  // Check for articles without sources
  for (const file of wikiFiles) {
    const content = fs.readFileSync(path.join(WIKI_DIR, file), 'utf8');
    if (!content.includes('## Sources')) {
      console.log(`  ⚠ No Sources section in ${file}`);
      issues++;
    }
  }

  if (issues === 0) {
    console.log('  ✓ No issues found. Wiki is healthy.');
  } else {
    console.log(`\n  Found ${issues} issue(s).`);
  }

  return issues;
}

function cmdStatus() {
  const rawFiles = fs.readdirSync(RAW_DIR).filter(f => f.endsWith('.md'));
  const wikiFiles = fs.existsSync(WIKI_DIR) ? fs.readdirSync(WIKI_DIR).filter(f => f.endsWith('.md') && f !== '_index.md') : [];
  const outputFiles = fs.existsSync(OUTPUTS_DIR) ? fs.readdirSync(OUTPUTS_DIR).filter(f => f.endsWith('.md')) : [];

  const uncompiled = rawFiles.filter(f => {
    const content = fs.readFileSync(path.join(RAW_DIR, f), 'utf8');
    return parseFrontmatter(content).status !== 'compiled';
  });

  console.log(`\n📦 Knowledge Base Status`);
  console.log(`  Raw sources:      ${rawFiles.length} (${uncompiled.length} uncompiled)`);
  console.log(`  Wiki articles:    ${wikiFiles.length}`);
  console.log(`  Outputs:          ${outputFiles.length}`);

  const manifest = loadManifest();
  const totalCredits = Object.values(manifest).reduce((sum, v) => sum + (v.credits_used || 0), 0);
  console.log(`  Credits used:     ${totalCredits}`);
  console.log(`  Last ingest:      ${Object.values(manifest).map(v => v.fetched_at).sort().pop() || 'never'}`);
}

function loadManifest() {
  try { return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')); }
  catch { return {}; }
}

// ── Main ─────────────────────────────────────────────────────

const cmd = process.argv[2] || 'status';
switch (cmd) {
  case 'delta': cmdDelta(); break;
  case 'index': cmdIndex(); break;
  case 'health': cmdHealth(); break;
  case 'status': cmdStatus(); break;
  default:
    console.error(`Unknown command: ${cmd}`);
    console.error('Usage: node scripts/compile.js [delta|index|health|status]');
    process.exit(1);
}
