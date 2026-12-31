import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILL_ROOT = path.join(REPO_ROOT, 'skills/java-guidance');
const REFS_ROOT = path.join(SKILL_ROOT, 'references');
const files = walkFiles(REFS_ROOT);
const domainGuides = files.filter(file => file.endsWith('.md'));

function walkFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

/**
 * Lightweight YAML frontmatter parser for SKILL.md / SKILL_CN.skill supporting multiline > / | scalars.
 */
function parseFrontmatter(content, label) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  assert.ok(m, `Missing or malformed YAML frontmatter in ${label}`);
  const lines = m[1].split(/\r?\n/);
  const meta = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const match = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    assert.ok(match, `Invalid frontmatter line in ${label}: "${line}"`);
    const [, key, rawVal] = match;
    if (rawVal === '>' || rawVal === '>-' || rawVal === '|' || rawVal === '|-') {
      const isFolded = rawVal.startsWith('>');
      const block = [];
      while (i + 1 < lines.length && /^[ \t]+/.test(lines[i + 1])) {
        block.push(lines[++i].trim());
      }
      meta[key] = block.join(isFolded ? ' ' : '\n').trim();
    } else {
      meta[key] = rawVal.trim();
    }
  }
  return meta;
}

test('entry SKILL.md has valid frontmatter aligned with directory/plugin.json, and SKILL_CN.skill has no duplicate frontmatter', () => {
  const plugin = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'plugin.json'), 'utf8'));
  const skillDirName = path.basename(SKILL_ROOT);

  const enContent = fs.readFileSync(path.join(SKILL_ROOT, 'SKILL.md'), 'utf8');
  const cnContent = fs.readFileSync(path.join(SKILL_ROOT, 'SKILL_CN.skill'), 'utf8');

  const enMeta = parseFrontmatter(enContent, 'SKILL.md');

  assert.equal(enMeta.name, skillDirName);
  assert.equal(enMeta.name, plugin.name);
  assert.ok(enMeta.description && enMeta.description.length > 40, 'SKILL.md description is too short or empty');
  assert.ok(!cnContent.startsWith('---\n') && !cnContent.startsWith('---\r\n'), 'SKILL_CN.skill must not carry duplicate YAML frontmatter');
  assert.match(cnContent, /^# .+/m);
});

test('all domain guides are directly routed from SKILL.md, YAML-free, structurally valid, and paired with *_CN.skill', () => {
  const skillEn = fs.readFileSync(path.join(SKILL_ROOT, 'SKILL.md'), 'utf8');
  const skillCn = fs.readFileSync(path.join(SKILL_ROOT, 'SKILL_CN.skill'), 'utf8');
  for (const file of files.filter(file => file.endsWith('_CN.skill'))) {
    assert.ok(domainGuides.includes(file.replace(/_CN\.skill$/, '.md')), 'Missing original for ' + file);
  }

  assert.ok(domainGuides.length > 0);

  for (const guidePath of domainGuides) {
    const relFromSkill = './' + path.relative(SKILL_ROOT, guidePath).replace(/\\/g, '/');
    const relFromRefs = path.relative(REFS_ROOT, guidePath).replace(/\\/g, '/');
    const enContent = fs.readFileSync(guidePath, 'utf8');

    // Domain guides should be lean Markdown without redundant YAML frontmatter
    assert.ok(!enContent.startsWith('---\n') && !enContent.startsWith('---\r\n'), `Unexpected YAML frontmatter in ${relFromRefs}`);
    assert.match(enContent, /^# .+/m, `Missing H1 title in ${relFromRefs}`);

    for (const entry of [skillEn, skillCn]) {
      const routes = entry.split('\n').filter(line => line.includes('(' + relFromSkill + ')'));
      assert.equal(routes.length, 1, relFromRefs);
      assert.ok(routes[0].split('(' + relFromSkill + ')')[1].trim(), relFromRefs);
    }

    // Matching Chinese companion exists and mirrors structure
    const cnPath = guidePath.replace(/\.md$/, '_CN.skill');
    assert.ok(fs.existsSync(cnPath), `Missing Chinese companion for ${relFromRefs}`);
    const cnContent = fs.readFileSync(cnPath, 'utf8');
    assert.ok(!cnContent.startsWith('---\n') && !cnContent.startsWith('---\r\n'), `Unexpected YAML frontmatter in ${path.basename(cnPath)}`);
    assert.match(cnContent, /^# .+/m, `Missing H1 title in ${path.basename(cnPath)}`);
  }
});

function topicCounts(file) {
  const topics = fs.readFileSync(file, 'utf8').split(/^## +\S.*$/m).slice(1);
  assert.ok(topics.length, 'Missing topics in ' + file);
  return topics.map((topic, index) => {
    const count = (topic.match(/^- +\S/gm) || []).length;
    assert.ok(count, 'Empty topic ' + (index + 1) + ' in ' + file);
    return count;
  });
}

for (const guide of domainGuides) {
  test(path.basename(guide) + ' and Chinese companion match in topic and reminder counts', () => {
    assert.deepEqual(topicCounts(guide.replace(/\.md$/, '_CN.skill')), topicCounts(guide));
  });
}

test('all relative markdown links in SKILL.md and SKILL_CN.skill resolve on disk', () => {
  const filesToCheck = [
    path.join(SKILL_ROOT, 'SKILL.md'),
    path.join(SKILL_ROOT, 'SKILL_CN.skill')
  ];

  const linkRe = /\[[^\]]+\]\((\.[^)#]+)(?:#[^)]+)?\)/g;
  for (const file of filesToCheck) {
    const content = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = linkRe.exec(content)) !== null) {
      const target = path.resolve(path.dirname(file), match[1]);
      assert.ok(fs.existsSync(target), `Broken relative link in ${file}: ${match[1]}`);
    }
  }
});

test('behavior-cases.json has valid structured eval definitions pointing to existing guides', () => {
  const evalDoc = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'tests/evals/behavior-cases.json'), 'utf8')
  );
  assert.ok(Array.isArray(evalDoc.cases) && evalDoc.cases.length > 0);
  const ids = new Set();
  for (const c of evalDoc.cases) {
    assert.ok(c.id && !ids.has(c.id), `Duplicate or missing eval id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.category && c.prompt && c.expect, `Incomplete eval case: ${c.id}`);
    assert.equal(typeof c.expect.trigger, 'boolean', `Missing expect.trigger boolean on ${c.id}`);
    assert.ok(Array.isArray(c.expect.requiredGuides), c.id);
    if (!c.expect.trigger) assert.deepEqual(c.expect.requiredGuides, [], c.id);
    for (const g of c.expect.requiredGuides) {
      const gPath = path.join(REFS_ROOT, `${g}.md`);
      assert.ok(domainGuides.includes(gPath), `Broken requiredGuide "${g}" in eval case "${c.id}"`);
    }
  }
});
