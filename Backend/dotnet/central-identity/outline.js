(() => {
  const menu = document.querySelector('.identity-menu');
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!expanded));
  });
  menu.hidden = false;

  async function copyCode(text, button) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Try the selection-based copy path if clipboard access is denied.
    }

    const field = document.createElement('textarea');
    field.className = 'identity-copy-buffer';
    field.value = text;
    field.readOnly = true;
    field.tabIndex = -1;
    document.body.append(field);

    try {
      field.focus({ preventScroll: true });
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      button.focus({ preventScroll: true });
    }
  }

  for (const code of document.querySelectorAll('.identity-chapter pre > code')) {
    const block = code.parentElement;
    block.classList.add('identity-code');

    const actions = document.createElement('div');
    actions.className = 'identity-code-actions';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'identity-copy-button';
    button.textContent = 'کپی کد';

    const status = document.createElement('span');
    status.setAttribute('role', 'status');

    button.addEventListener('click', async () => {
      status.textContent = '';
      const copied = await copyCode(code.textContent, button);
      status.textContent = copied ? 'کپی شد' : 'کپی نشد. کد را دستی انتخاب و کپی کن.';
    });

    actions.append(button, status);
    block.before(actions);
  }
})();
