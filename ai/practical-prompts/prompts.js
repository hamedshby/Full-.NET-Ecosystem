const statusMessage = document.getElementById('toast');
let messageTimeout;

function announce(message) {
  clearTimeout(messageTimeout);
  statusMessage.textContent = message;
  messageTimeout = setTimeout(() => { statusMessage.textContent = ''; }, 3500);
}

document.querySelectorAll('.prompt').forEach(box => {
  const promptText = box.querySelector('p');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button-link';
  button.textContent = box.classList.contains('template') ? 'کپی قالب عمومی' : 'کپی پرامپت حرفه‌ای';
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(promptText.textContent);
      announce('متن کپی شد.');
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(promptText);
      announce('کپی خودکار ممکن نبود. متن انتخاب‌شده را کپی کنید.');
    }
  });
  box.append(button);
});

const sidebar = document.getElementById('chapters');
const toggle = document.getElementById('chapters-toggle');
const active = sidebar.querySelector('[aria-current="page"]');
toggle.querySelector('span').textContent = active.textContent;
sidebar.classList.add('enhanced');

function showActivePrompt() {
  const group = active.closest('details');
  group.open = true;
  const panel = toggle.offsetWidth ? document.getElementById('chapter-links') : sidebar;
  const bounds = panel.getBoundingClientRect();
  const link = active.getBoundingClientRect();
  if (link.bottom > bounds.bottom || link.top < bounds.top) {
    panel.scrollTop += link.top - bounds.top - panel.clientHeight / 2;
  }
}
showActivePrompt();

toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'false';
  toggle.setAttribute('aria-expanded', String(open));
  if (open) {
    showActivePrompt();
    sidebar.scrollIntoView({ block: 'nearest' });
  }
});

sidebar.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }
});

sidebar.addEventListener('click', event => {
  if (event.target.closest('a')) toggle.setAttribute('aria-expanded', 'false');
});

sidebar.addEventListener('focusout', event => {
  if (!sidebar.contains(event.relatedTarget)) toggle.setAttribute('aria-expanded', 'false');
});

document.querySelectorAll('a[href="#chapters"]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    showActivePrompt();
    const target = toggle.offsetWidth ? toggle : active;
    target.focus();
    target.scrollIntoView({ block: 'nearest' });
  });
});

