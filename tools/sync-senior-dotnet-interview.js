// After editing the syllabus in index.html, run node tools/sync-senior-dotnet-interview.js.
// Keep direct links and navigation available even when scripts are disabled.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../courses/senior-dotnet-interview');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
const syllabus = /<nav class="syllabus"[^>]*>[\s\S]*?<\/nav>/;
const pager = /<nav class="program-pager"[^>]*>[\s\S]*?<\/nav>/;
const menu = read('index.html').match(syllabus)[0]
  .replaceAll(' aria-current="page"', '')
  .replaceAll('<details open>', '<details>');
const pages = Array.from(menu.matchAll(/<a href="([\w-]+\.html)">(.*?)<\/a>/g),
  ([, file, title]) => ({ file, title }));

function navigation(file) {
  const active = menu.replace(`href="${file}"`, `href="${file}" aria-current="page"`);
  if (file === 'index.html') return active.replace('<details>', '<details open>');
  return active.replace(/<details>[\s\S]*?<\/details>/g, group =>
    group.includes('aria-current') ? group.replace('<details>', '<details open>') : group);
}

function link(page, rel, label) {
  if (!page) return `<span aria-disabled="true">${label}</span>`;
  return `<a href="${page.file}" rel="${rel}"><small>${label}</small>${page.title}</a>`;
}

pages.forEach(({ file }, i) => {
  const source = read(file);
  if (!syllabus.test(source) || !pager.test(source)) throw new Error(`Missing navigation in ${file}`);
  const updated = source.replace(syllabus, navigation(file)).replace(pager,
    `<nav class="program-pager" aria-label="پیمایش مطالب دوره">
        ${link(pages[i - 1], 'prev', 'مطلب قبلی')}
        ${link(pages[i + 1], 'next', 'مطلب بعدی')}
      </nav>`);
  if (updated !== source) fs.writeFileSync(path.join(root, file), updated);
});
