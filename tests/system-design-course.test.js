const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const architecture = fs.readFileSync(path.join(root, 'architecture', 'index.html'), 'utf8');
const coursePath = path.join(root, 'architecture', 'system-design', 'index.html');
const course = fs.readFileSync(coursePath, 'utf8').replace(/\s+/g, ' ');
const syllabus = course.match(/<section class="learning-path".*?<\/section>/)?.[0] || '';
const entries = [...syllabus.matchAll(/<li class="course-topic"><a href="lessons\/(ch(\d+-\d+)(?:-\d+)?\.html)"><bdi>([^<]+)<\/bdi><\/a><small>([^<]+)<\/small>/g)];
const files = entries.map(([, file]) => file);
const lessonsRoot = path.join(path.dirname(coursePath), 'lessons');

test('the System Design card opens the syllabus page', () => {
  assert.match(architecture, /href="system-design\/"[^>]*>مشاهدهٔ سرفصل‌ها<\/a>/);
  assert.ok(fs.existsSync(coursePath));
});

test('the System Design syllabus has ten numbered chapters and 66 topics', () => {
  assert.equal((course.match(/<details class="chapter(?: chapter-practice)?"/g) || []).length, 10);
  assert.equal(new Set(entries.map(([, , topic]) => topic)).size, 66);
  assert.deepEqual(entries.filter(([, , topic]) => topic === '1-6').map(([, , , title]) => title),
    ['Vertical vs Horizontal Scaling (GPT)', 'Vertical vs Horizontal Scaling (Claude)']);

  for (let chapter = 1; chapter <= 10; chapter += 1) {
    assert.match(course, new RegExp(`<span class="chapter-number">${String(chapter).padStart(2, '0')}<\\/span>`));
  }
});

test('the syllabus preserves every requested area and practical design', () => {
  for (const heading of [
    'Fundamentals',
    'Networking &amp; Request Flow',
    'Database',
    'Caching',
    'Messaging',
    'Distributed Systems',
    'Reliability',
    'Microservices Design',
    'Observability',
    'تمرین‌های واقعی'
  ]) {
    assert.match(course, new RegExp(heading));
  }

  for (const design of [
    'URL Shortener',
    'Notification System',
    'Order Management',
    'Wallet',
    'Payment Gateway',
    'Banking Transaction System'
  ]) {
    assert.match(course, new RegExp(design));
  }
});

test('the syllabus links to every lesson file exactly once, in sidebar order', () => {
  const sidebar = fs.readFileSync(path.join(path.dirname(coursePath), 'course-navigation.js'), 'utf8');
  const links = [...sidebar.matchAll(/"href":\s*"lessons\/([^"]+\.html)"/g)].map(match => match[1]);
  assert.equal(files.length, 67);
  assert.equal((syllabus.match(/<li class="course-topic">/g) || []).length, files.length);
  assert.deepEqual(files, links);
  assert.deepEqual([...files].sort(), fs.readdirSync(lessonsRoot).filter(file => file.endsWith('.html')).sort());
});

test('unpublished lesson pages have an empty content container and every lesson has navigation', () => {
  const published = [];
  for (const [, file, , , status] of entries) {
    const html = fs.readFileSync(path.join(lessonsRoot, file), 'utf8');
    assert.match(html, /<aside\b[^>]*\bid="course-sidebar"/, file);
    assert.match(html, /<script\b(?=[^>]*\bdefer\b)[^>]*src="\.\.\/course-navigation\.js"[^>]*><\/script>/, file);
    if (status === 'محتوا به‌زودی') {
      assert.match(html, /<div id="lesson-body" class="lesson-empty" data-content-status="empty" aria-label="محتوای آموزشی درس"><\/div>/, file);
    } else {
      assert.equal(status, 'آمادهٔ مطالعه', file);
      assert.doesNotMatch(html, /data-content-status="empty"/, file);
      assert.match(html, /<section\b[^>]*class="lesson-section\b[^"]*"[^>]*>[\s\S]*?<h2\b/, file);
      published.push(file);
    }
    assert.match(html, /<nav\b(?=[^>]*aria-label="درس قبلی و بعدی")[^>]*class="lesson-pager"/, file);
  }
  assert.deepEqual(published, ['ch1-1', 'ch1-2', 'ch1-3', 'ch1-4', 'ch1-5', 'ch1-6-1', 'ch1-6-2', 'ch1-7',
    'ch2-1', 'ch2-2', 'ch2-3', 'ch2-4', 'ch9-1'].map(id => id + '.html'));
});

test('the Scalability lesson is published with measurable concepts and a learning check', () => {
  const lesson = fs.readFileSync(
    path.join(root, 'architecture', 'system-design', 'lessons', 'ch1-1.html'),
    'utf8'
  );

  assert.doesNotMatch(lesson, /data-content-status="empty"/);
  assert.match(lesson, /<main\b(?=[^>]*\bid="lesson-content")[^>]*class="lesson-page lesson-article"/);
  assert.match(lesson, /<h1><bdi>Scalability<\/bdi><\/h1>/);
  assert.match(lesson, /<bdi>Workload<\/bdi>/);
  assert.match(lesson, /<bdi>SLO<\/bdi>/);
  assert.match(lesson, /<bdi>Bottleneck<\/bdi>/);
  assert.match(lesson, /<bdi>Vertical Scaling<\/bdi>/);
  assert.match(lesson, /<bdi>Horizontal Scaling<\/bdi>/);
  assert.match(lesson, /<details class="lesson-answer">/);
  assert.match(lesson, /class="lesson-section lesson-summary"/);
});

test('the generator preserves lesson files that already exist', () => {
  const generator = fs.readFileSync(path.join(root, 'tools', 'generate-system-design-placeholders.js'), 'utf8');
  assert.match(generator, /if \(fs\.existsSync\(outputPath\)\)/);
  assert.match(generator, /preserved \+= 1/);
});
