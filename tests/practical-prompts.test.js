const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const catalog = fs.readFileSync(path.join(root, 'ai/index.html'), 'utf8');
const courseRoot = path.join(root, 'courses/practical-prompts');
const index = fs.readFileSync(path.join(courseRoot, 'index.html'), 'utf8');
const files = [...index.matchAll(/<a href="([a-z-]+\.html)"/g)].map(match => match[1]);
const read = file => fs.readFileSync(path.join(courseRoot, file), 'utf8');
const groups = files.map(file => [...read(file).matchAll(/<a id="prompt-(\d+)" href="([^"]+)">([^<]+)<\/a>/g)]
  .map(([, number, href, title]) => ({ number, href, title })));
const prompts = groups.flat();

test('previous and next links follow the entire sidebar order without wrapping at the ends', () => {
  prompts.forEach(({ href }, i) => {
    const page = read(href);
    const pagers = [...page.matchAll(/<nav class="prompt-pager"[^>]*>([\s\S]*?)<\/nav>/g)];
    assert.equal(pagers.length, 1, href);
    const controls = pagers[0][1].trim().split('\n').map(line => line.trim());
    const expected = [prompts[i - 1], prompts[i + 1]].map((target, side) => {
      const label = side ? 'پرامپت بعدی' : 'پرامپت قبلی';
      if (!target) return `<button type="button" disabled>${label}</button>`;
      return `<a href="../${target.href}" rel="${side ? 'next' : 'prev'}">${label}<span>${target.title}</span></a>`;
    });
    assert.deepEqual(controls, expected, href);
  });
});

test('AI card and legacy chapter links lead to 101 standalone prompt files', () => {
  const card = catalog.split('<article').find(part => part.includes('<h2>پرامپت‌های کاربردی</h2>'));
  assert.ok(card.includes('href="../courses/practical-prompts/' + prompts[0].href + '"'));
  assert.equal(groups.length, 10);
  assert.equal(new Set(prompts.map(item => item.href)).size, 101);
  assert.equal(new Set(prompts.map(item => item.title)).size, 101);
  groups.forEach((group, i) => {
    const coding = files[i] === 'coding.html';
    assert.equal(group.length, coding ? 11 : 10);
    if (coding) assert.equal(group[0].href, 'coding/wallet-transfer.html');
    assert.equal(new Set(group.map(item => item.number)).size, group.length);
    group.forEach(({ number, href }, j) => {
      assert.ok(href.startsWith(files[i].replace('.html', '/')));
      const page = read(href);
      assert.ok(page.includes(`<h2><span aria-hidden="true">${(j + 1).toLocaleString('fa-IR')}</span>`));
      assert.ok(page.includes(`id="prompt-${number}"`));
    });
  });
});

test('each sidebar has all 10 groups with the correct titles, links and expanded parent', () => {
  const topics = [
    'تحلیل نیازمندی‌ها',
    'معماری و طراحی سیستم',
    'تولید و توسعه کد',
    'پایگاه داده و SQL',
    'بازآرایی و بهبود کد',
    'اشکال‌زدایی و تحلیل خطا',
    'تست نرم‌افزار',
    'امنیت و بازبینی کد',
    'عملکرد و مقیاس‌پذیری',
    'استقرار، عملیات و مستندسازی',
  ];
  for (const prompt of prompts) {
    const page = read(prompt.href);
    const sidebar = page.match(/<nav id="chapters"[\s\S]*?<\/nav>/)[0];
    assert.match(sidebar, /aria-controls="chapter-links" aria-expanded="false"/);
    const tree = [...sidebar.matchAll(/<details( open)?>([\s\S]*?)<\/details>/g)];
    assert.equal(tree.length, groups.length);
    tree.forEach(([, open, body], i) => {
      const summary = body.match(/<summary>(.*?)<\/summary>/)[1].replace(/<[^>]+>/g, '');
      assert.ok(summary.endsWith(topics[i]));
      assert.equal(Boolean(open), groups[i].includes(prompt));
      const links = [...body.matchAll(/<a href="([^"]+)"( aria-current="page")?>([^<]+)<\/a>/g)];
      assert.equal(links.length, groups[i].length);
      links.forEach(([, href, active, title], j) => {
        const item = groups[i][j];
        assert.equal(href, '../' + item.href);
        assert.equal(title, item.title);
        assert.equal(Boolean(active), item === prompt);
      });
    });
  }
});

test('each page displays just its own nine sections and two distinct copyable texts', () => {
  const sections = [
    'عنوان و کاربرد پرامپت',
    'شرح مسئله',
    'نمونه پرامپت ضعیف',
    'نمونه پرامپت حرفه‌ای',
    'نسخه عمومی و قابل استفاده مجدد',
    'مثال واقعی',
    'نمونه خروجی',
    'روش ارزیابی صحت خروجی',
    'اشتباهات رایج',
  ];

  const professional = new Set();
  const templates = new Set();
  for (const { href, title } of prompts) {
    const page = read(href);
    assert.ok(page.includes('<title>' + title + ' | '));
    assert.equal(page.match(/<article\b/g).length, 1);
    const html = page.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)[1];
    assert.ok(html.includes('<strong>' + title + '</strong>'), href);
    assert.doesNotMatch(html, /<details|&<bdi/);
    const parts = html.split('<h3>').slice(1).map(part => part.split('</h3>'));
    assert.deepEqual(parts.map(([heading]) => heading), sections, href);
    for (const [heading, content] of parts) {
      assert.ok(content.replace(/<[^>]+>/g, '').trim(), href + ' ' + heading);
    }
    assert.match(parts[3][1], /class="prompt professional"/);
    assert.match(parts[4][1], /class="prompt template"[\s\S]*?\[[^\]]+\]/);
    professional.add(parts[3][1].trim());
    templates.add(parts[4][1].trim());
  }
  assert.equal(professional.size, 101);
  assert.equal(templates.size, 101);
});
