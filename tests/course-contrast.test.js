const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const css=fs.readFileSync(path.join(__dirname,'../career/dotnet-senior/course.css'),'utf8');
function rgb(hex){return hex.match(/[a-f\d]{2}/gi).map(x=>parseInt(x,16)/255)}
function lum(hex){const v=rgb(hex).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function ratio(a,b){const [hi,lo]=[lum(a),lum(b)].sort((x,y)=>y-x);return (hi+.05)/(lo+.05)}
test('course text and focus roles have accessible contrast in both themes',()=>{
  // The badge gradients are checked separately in course-level-badges.test.js.
  for (const selector of [':root', '[data-theme=dark]']) {
    const colors = {};
    for (const [, rule, declarations] of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
      if (rule.trim() !== selector) continue;
      for (const [, name, value] of declarations.matchAll(/--([\w-]+):\s*#([\da-f]{6}|[\da-f]{3})(?=;|$)/gi)) {
        colors[name] = value.length === 3 ? value.replace(/./g, '$&$&') : value;
      }
    }
    for (const role of ['text', 'muted', 'brand', 'focus']) {
      for (const surface of ['bg', 'panel']) {
        const label = [selector, role, 'on', surface].join(' ');
        assert.ok(colors[role] && colors[surface], label);
        const contrast = ratio(colors[role], colors[surface]);
        assert.ok(contrast >= (role === 'focus' ? 3 : 4.5), label + ' = ' + contrast);
      }
    }
  }
});
