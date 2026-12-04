const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
test('all local course links resolve and the career group opens the first question', () => {
  const career = fs.readFileSync(path.join(root, 'career', 'index.html'), 'utf8');
  assert.ok(career.includes('../courses/dotnet-senior/csharp/types/value-vs-reference.html'));
  const base = path.join(root, 'courses', 'dotnet-senior', 'csharp');
  const files = fs.readdirSync(base, {recursive:true}).filter(x=>x.endsWith('.html')).map(x=>path.join(base,x));
  for (const file of files) {
    const html=fs.readFileSync(file,'utf8');
    const hrefs=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).filter(h=>!h.startsWith('#'));
    for(const href of hrefs){ const target=path.resolve(path.dirname(file),href.split('#')[0]); assert.ok(fs.existsSync(target),`${file} -> ${href}`); }
    assert.equal((html.match(/data-question-link/g)||[]).length,0,`${file}: question navigation must not be duplicated in content pages`);
    assert.match(html, /<aside[^>]+data-current-question="[^"]+"[^>]*><\/aside>/, `${file}: navigation mount point`);
  }
  const {courseQuestions,formatQuestionTitle}=require(path.join(root,'courses','dotnet-senior','course-navigation.js'));
  assert.equal(courseQuestions.length,30,'shared navigation question count');
  for(const question of courseQuestions){
    const target=path.join(root,'courses','dotnet-senior','csharp',question.group,`${question.slug}.html`);
    assert.ok(fs.existsSync(target),`shared navigation target: ${question.slug}`);
  }
  assert.equal(formatQuestionTitle('تفاوت Array، List<T> و LinkedList<T> چیست؟'),'تفاوت <bdi dir="ltr">Array</bdi>، <bdi dir="ltr">List&lt;T&gt;</bdi> و <bdi dir="ltr">LinkedList&lt;T&gt;</bdi> چیست؟');
});
