const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const courseRoot = path.join(root, 'courses', 'linux-for-dotnet');
const {
  linuxChapters,
  availableLessons,
  renderLinuxNavigation
} = require('../courses/linux-for-dotnet/course-navigation.js');

test('Linux course catalog renders all chapters and marks the selected lesson', () => {
  const html = renderLinuxNavigation('linux-and-ubuntu');

  assert.equal(linuxChapters.length, 7);
  assert.equal(availableLessons.length, 8);
  assert.equal((html.match(/class="course-chapter"/g) || []).length, 7);
  assert.match(html, /href="linux-and-ubuntu\.html" aria-current="page"/);
  assert.match(renderLinuxNavigation('filesystem-structure'), /href="filesystem-structure\.html" aria-current="page"/);
  assert.match(html, /data-lesson-id="reading-files"[\s\S]*به‌زودی/);
  assert.doesNotMatch(html, /href="reading-files\.html"/);
});

test('Linux course overview and lessons use the right-hand course shell', () => {
  const pages = [
    ['index.html', ''],
    ...availableLessons.map(lesson => [`lessons/${lesson.id}.html`, lesson.id])
  ];

  for (const [relativePath, currentLessonId] of pages) {
    const html = fs.readFileSync(path.join(courseRoot, relativePath), 'utf8');
    assert.match(html, /class="course-shell"/, relativePath);
    assert.match(html, /id="course-sidebar" class="course-sidebar"/, relativePath);
    assert.match(html, /id="lesson-content" class="lesson-content"/, relativePath);
    assert.match(html, /course-navigation\.js/, relativePath);
    assert.match(html, /course\.js/, relativePath);
    if (currentLessonId) {
      assert.match(html, new RegExp(`data-current-lesson="${currentLessonId}"`), relativePath);
    }
  }
});

test('Linux overview navigation prefixes lesson links with the lessons directory', () => {
  const html = renderLinuxNavigation('', 'lessons/');
  assert.match(html, /href="lessons\/linux-and-ubuntu\.html"/);
  const overview = fs.readFileSync(path.join(courseRoot, 'index.html'), 'utf8');
  for (const id of ['filesystem-structure', 'paths-and-navigation', 'file-operations', 'file-naming']) {
    const lessonLink = new RegExp(`href="lessons/${id}\\.html"`);
    assert.match(html, lessonLink);
    assert.match(overview, lessonLink);
  }
  assert.match(html, /<details class="course-chapter" open>/);
});

test('Linux course header can shrink without causing horizontal overflow on mobile', () => {
  const css = fs.readFileSync(path.join(courseRoot, 'course.css'), 'utf8');
  assert.match(css, /@media\s*\(max-width:\s*800px\)/);
  assert.match(css, /\.course-header\s*>\s*a\s*\{[^}]*min-width:\s*0/);
  assert.match(css, /text-overflow:\s*ellipsis/);
});
