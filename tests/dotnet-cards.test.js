const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('the homepage exposes six learning groups and Backend opens .NET', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const cards = [...home.matchAll(/<article class="course-card[^"]*">([\s\S]*?)<\/article>/g)];
  const routes = cards.map(card => card[1].match(/class="button-link" href="([^"]+)"/)?.[1]);

  assert.deepEqual(routes, ['frontend/', 'Backend/', 'architecture/', 'devops/', 'ai/', 'career/']);
  for (const route of routes) assert.ok(fs.existsSync(path.join(root, route, 'index.html')), route);

  const backend = fs.readFileSync(path.join(root, 'Backend', 'index.html'), 'utf8');
  assert.match(backend, /href="dotnet\/"/);
  assert.match(backend, /href="java\/"/);
});

test('the professional .NET course and interview questions are in their respective groups', () => {
  const dotnet = fs.readFileSync(path.join(root, 'Backend', 'dotnet', 'index.html'), 'utf8');
  const career = fs.readFileSync(path.join(root, 'career', 'index.html'), 'utf8');
  const card = dotnet.match(/<article class="course-card course-card--dotnet-path">([\s\S]*?)<\/article>/);

  assert.ok(card);
  assert.match(card[1], /<h3>مسیر حرفه‌ای <bdi>\.NET<\/bdi><\/h3>/);
  assert.match(card[1], /<p class="status">در دسترس<\/p>/);
  assert.match(card[1], /<bdi>OOP<\/bdi>/);
  assert.match(career, /سوالات <bdi>\.NET<\/bdi>/);
  assert.match(career, /۸۷۹ پرسش/);

  const href = card[1].match(/<a class="button-link" href="([^"]+)">شروع مطالعه<\/a>/)?.[1];
  assert.equal(href, '../../courses/dotnet-path/oop/whatisoop.html');
  assert.ok(fs.existsSync(path.resolve(root, 'Backend', 'dotnet', href)));
});
