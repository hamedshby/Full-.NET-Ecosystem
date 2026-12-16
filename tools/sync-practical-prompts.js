// Run with node tools/sync-practical-prompts.js after changing a title or a chapter list.
// Keep links in the HTML so direct navigation also works without JavaScript.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../courses/practical-prompts');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
const index = read('index.html');
const groups = [...index.matchAll(/<a href="([a-z-]+)\.html"><span aria-hidden="true">(.+?)<\/span><span>(.*?)<\/span><\/a>/g)]
  .map(([, slug, number, title]) => {
    const source = read(slug + '.html');
    const items = [...source.matchAll(/<a id="prompt-\d+" href="([a-z-]+\/[a-z0-9-]+\.html)">/g)].map(([, file], index) => {
      const html = read(file);
      const label = html.match(/<span class="prompt-title">(.*?)<small/)[1];
      return { file, label, html, position: (index + 1).toLocaleString('fa-IR') };
    });
    const updated = source.replace(/(<a id="prompt-\d+" href="([^"]+)">).*?<\/a>/g,
      (_, start, file) => start + items.find(item => item.file === file).label + '</a>');
    if (updated !== source) fs.writeFileSync(path.join(root, slug + '.html'), updated);
    return { number, title, items };
  });

function navigation(current) {
  const chapters = groups.map(group => {
    const open = group.items.includes(current) ? ' open' : '';
    const links = group.items.map(item => {
      const active = item === current ? ' aria-current="page"' : '';
      return `              <a href="../${item.file}"${active}>${item.label}</a>`;
    }).join('\n');
    return `          <details${open}>
            <summary><span aria-hidden="true">${group.number}</span>${group.title}</summary>
            <div class="topic-items">
${links}
            </div>
          </details>`;
  }).join('\n');
  return `<nav id="chapters" aria-label="فهرست سرفصل‌ها">
        <p class="contents">سرفصل‌ها <span>${prompts.length.toLocaleString('fa-IR')} پرامپت</span></p>
        <button id="chapters-toggle" type="button" aria-controls="chapter-links" aria-expanded="false">
          سرفصل‌ها <span></span>
        </button>
        <div id="chapter-links">
${chapters}
        </div>
      </nav>`;
}

function pagerLink(target, rel, label) {
  if (!target) return `<button type="button" disabled>${label}</button>`;
  return `<a href="../${target.file}" rel="${rel}">${label}<span>${target.label}</span></a>`;
}

const prompts = groups.flatMap(group => group.items);
for (const [i, item] of prompts.entries()) {
  const pager = `          <nav class="prompt-pager" aria-label="پیمایش بین پرامپت‌ها">
            ${pagerLink(prompts[i - 1], 'prev', 'پرامپت قبلی')}
            ${pagerLink(prompts[i + 1], 'next', 'پرامپت بعدی')}
          </nav>`;
  const updated = item.html
    .replace(/<h2><span aria-hidden="true">[^<]+<\/span>/, `<h2><span aria-hidden="true">${item.position}</span>`)
    .replace(/<nav id="chapters"[\s\S]*?<\/nav>/, () => navigation(item))
    .replace(/(?:          <nav class="prompt-pager"[\s\S]*?<\/nav>\n)?        <\/article>/,
      () => pager + '\n        </article>');
  if (updated !== item.html) fs.writeFileSync(path.join(root, item.file), updated);
}
