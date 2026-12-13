import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { agentOneLiner, agentPrompt, agentPromptFacts } from './agent-prompt.ts';

const docsDir = new URL('../content/docs/', import.meta.url);
const slugs = readdirSync(docsDir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));
const corpus = slugs.map((s) => readFileSync(new URL(`${s}.md`, docsDir), 'utf8')).join('\n');
const ORIGIN = 'https://wsrv.test';
const prompt = agentPrompt(ORIGIN);

test('every fact the prompt relies on appears in the prompt and, verbatim, in the synced docs', () => {
  assert.ok(agentPromptFacts.length >= 20, 'the prompt should lean on many documented literals');
  for (const f of agentPromptFacts) {
    assert.ok(prompt.includes(f), `prompt is missing: ${f}`);
    assert.ok(corpus.includes(f), `docs do not contain (the prompt would be inventing it): ${f}`);
  }
});

test('every link in the prompt points at a page this site really has', () => {
  const known = new Set([
    ...slugs.map((s) => `/docs/${s}`),
    '/docs', '/docs/ai-agents', '/llms.txt', '/llms-full.txt', '/agent-prompt.txt', '/benchmarks', '/evidence', '/why', '/community/security',
  ]);
  const links = [...prompt.matchAll(/https:\/\/wsrv\.test(\/[A-Za-z0-9._\-/]*)/g)].map((m) => m[1].replace(/[.,;:)]+$/, '').replace(/\/$/, ''));
  assert.ok(links.length >= 8, 'the prompt should point at the docs it summarises');
  for (const l of links) assert.ok(known.has(l), `unknown route in the prompt: ${l}`);
});

test('URLs come from the origin it is given and never from the placeholder', () => {
  const other = agentPrompt('https://docs.example.org');
  assert.ok(other.includes('https://docs.example.org/llms-full.txt'));
  assert.ok(!other.includes('wsrv.test') && !other.includes('wsrv.example'));
});

test('it states what wsrv cannot do, so an agent can stop early', () => {
  for (const must of ['Linux only', 'at most once', 'no built-in message backplane', 'not on npm', 'one daemon serves one']) {
    assert.ok(prompt.toLowerCase().includes(must.toLowerCase()), `missing limit: ${must}`);
  }
});

test('it asks the agent to check with its user before risky steps and to verify with evidence', () => {
  assert.match(prompt, /ask your user/i);
  assert.match(prompt, /replac/i);
  assert.match(prompt, /evidence/i);
  assert.match(prompt, /never (?:commit|print)/i);
});

test('it contains no performance claim, no email address and no invented version promise', () => {
  assert.ok(!/\d\s?(?:x|×)\s+faster|%|req\/s|msg\/s|messages per second/i.test(prompt), 'no benchmark numbers in the prompt');
  assert.ok(!/[\w.+-]+@[\w-]+\.[\w.]+/.test(prompt), 'no email address');
  assert.ok(!/coming soon|roadmap|will be released/i.test(prompt));
});

test('it is a real brief, not a stub, and not a wall: between 4 and 14 KB', () => {
  assert.ok(prompt.length > 4000 && prompt.length < 14000, `length ${prompt.length}`);
});

test('the one-liner names the prompt URL and tells the agent to follow it', () => {
  const one = agentOneLiner(ORIGIN);
  assert.ok(one.includes(`${ORIGIN}/agent-prompt.txt`));
  assert.match(one, /follow/i);
  assert.ok(one.length < 400);
});
