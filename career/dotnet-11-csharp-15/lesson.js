(() => {
  const keywords = new Set('using var new class record sealed enum static string int bool union if else foreach in out private public const return throw switch null is dotnet'.split(' '));

  function highlight(code) {
    const tokens = code.textContent.split(/(\$?"[^"\n]*"|\b\w+\b)/g);
    const fragment = document.createDocumentFragment();
    for (const token of tokens) {
      let style;
      if (keywords.has(token)) style = 'kw';
      else if (token.includes('"')) style = 'str';
      else if (/^\d+$/.test(token)) style = 'num';
      else if (/^[A-Z]/.test(token)) style = 'type';
      if (!style) {
        fragment.append(token);
        continue;
      }
      const span = document.createElement('span');
      span.className = style;
      span.textContent = token;
      fragment.append(span);
    }
    code.replaceChildren(fragment);
  }

  document.querySelectorAll('.lesson figure').forEach(figure => {
    const code = figure.querySelector('code');
    if (!code.classList.contains('language-text')) highlight(code);
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'کپی';
    copy.setAttribute('aria-live', 'polite');
    let reset;
    copy.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(code.textContent);
        copy.textContent = 'کپی شد';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copy.textContent = 'برای کپی Ctrl+C بزن';
      }
      reset = setTimeout(() => { copy.textContent = 'کپی'; }, 2500);
    });
    figure.querySelector('figcaption').append(copy);
  });

  const lab = document.querySelector('.lab');
  const form = lab.querySelector('form');
  const output = lab.querySelector('output');
  const initial = output.textContent;
  let stock = 3;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const count = form.querySelector('input').valueAsNumber;
    const result = document.createElement('code');
    if (count <= 0) result.textContent = 'InvalidQuantity(' + count + ')';
    else if (count > stock) result.textContent = 'Shortage(' + count + ', ' + stock + ')';
    else {
      stock -= count;
      result.textContent = 'Reserved(' + count + ')';
    }
    output.replaceChildren(result, ' · موجودی: ' + stock.toLocaleString('fa-IR') + ' جلد');
  });
  form.addEventListener('reset', () => {
    stock = 3;
    output.textContent = initial;
  });
  lab.hidden = false;
})();
