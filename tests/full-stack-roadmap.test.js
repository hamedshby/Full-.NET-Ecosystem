const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = path.join(__dirname, '../roadmap/full-stack');
const page = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');

test('the full-stack roadmap is a single reachable page without a side menu', () => {
  assert.match(fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), /href="roadmap\/full-stack\/index.html">نقشه راه فول‌استک/);
  assert.deepEqual(fs.readdirSync(dir).filter(name => name.endsWith('.html')), ['index.html']);
  assert.match(page, /<title>نقشه راه فول‌استک \|/);
  assert.equal(page.match(/<h1>/g).length, 1);
  assert.doesNotMatch(page, /<aside|class="pager"/);
  assert.equal(page.match(/<article id="[\w-]+">/g).length, 30);
  for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(page.includes('id="' + id + '"'), '#' + id);
  }
  for (const [link] of page.matchAll(/<a href="https:\/\/[^>]*>/g)) {
    assert.ok(link.includes('target="_blank" rel="noopener noreferrer"'), link);
  }
  for (const [, href] of page.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (!href.startsWith('https://')) assert.ok(fs.existsSync(path.resolve(dir, href)), href);
  }
});

test('the original tables, resources, weekly plan and skills are available as static content', () => {
  const articles = [...page.matchAll(/<article id="([\w-]+)">([\s\S]*?)<\/article>/g)];
  const text = articles.map(match => match[2]).join('\n');
  const section = id => articles.find(match => match[1] === id)[2];
  assert.equal(text.match(/<table\b/g).length, 39);
  assert.equal(text.match(/<tr>/g).length, 39 + 346);
  assert.equal(text.match(/href="https:\/\/(?!chatgpt\.com)/g).length, 44);
  const phases = [...text.matchAll(/<table class="weekly">[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/g)];
  assert.equal(phases.length, 4);
  const weeks = phases.flatMap(match => [...match[1].matchAll(/<th scope="row">(\d+|[۰-۹]+)<\/th>/g)].map(row => row[1]));
  assert.deepEqual(weeks, Array.from({ length: 16 }, (_, i) => (i + 1).toLocaleString('fa-IR')));
  assert.equal(section('checklist').match(/type="checkbox"/g).length, 42);
  for (const name of ['JobApplicationTracker', 'InvoiceManagementSystem', 'PaymentOperationsDashboard']) {
    assert.ok(text.includes(name), name);
  }
  assert.equal(section('prompt').match(/<h3>/g).length, 8);
});
