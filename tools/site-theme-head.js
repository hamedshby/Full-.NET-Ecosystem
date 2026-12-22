const fs = require('node:fs');

const path = require('node:path');

const root = path.resolve(__dirname, '..');

function withSiteTheme(html, filePath) {

  if (!/<\/head\s*>/i.test(html) || /http-equiv=["']refresh["']/i.test(html)) return html;

  if (html.includes('site-theme.css"')) return html;

  const asset = (name) => path.relative(path.dirname(filePath), path.join(root, name)).split(path.sep).join('/');

  const newline = html.includes('\r\n') ? '\r\n' : '\n';

  const tags = [

    `  <link rel="stylesheet" href="${asset('site-theme.css')}">`,

    '',

    `  <script src="${asset('home-theme.js')}"></script>`,

    ''

  ].join(newline);

  return html

    .replace(/^[\t ]*<script src="[^"]*home-theme\.js" defer><\/script>\r?\n/gm, '')

    .replace(/<\/head\s*>/i, (close, offset, source) =>

      (source[offset - 1] === '\n' ? '' : newline) + tags + close);

}

function writeThemedPage(filePath, html) {

  fs.writeFileSync(filePath, withSiteTheme(html, filePath), 'utf8');

}

module.exports = { withSiteTheme, writeThemedPage };
