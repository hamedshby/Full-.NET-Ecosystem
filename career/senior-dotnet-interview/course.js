(() => {
  const menu = document.querySelector('.syllabus');
  const active = menu.querySelector('[aria-current="page"]');
  const toggle = menu.querySelector('button');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Keep bookmarks from the original single-page syllabus working.
  if (active.getAttribute('href') === 'index.html') {
    function followBookmark() {
      const id = location.hash.slice(1);
      if (/^week-\d{2}$/.test(id)) {
        const week = menu.querySelector(`a[href="${id}.html"]`);
        if (week) location.replace(week.href);
      } else if (/^phase-\d+$/.test(id)) {
        const group = menu.querySelectorAll('details')[Number(id.slice(6)) - 1];
        if (group) location.replace(group.querySelector('a').href);
      }
    }
    followBookmark();
    window.addEventListener('hashchange', followBookmark);
  } else if (active.offsetTop + active.offsetHeight > menu.clientHeight) {
    menu.scrollTop = active.offsetTop - menu.clientHeight / 2;
  }
})();
