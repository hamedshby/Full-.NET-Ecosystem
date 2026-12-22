(() => {
  const menu = document.querySelector('.identity-menu');
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', String(!expanded));
  });
  menu.hidden = false;
})();
