(() => {
  const reader = document.querySelector('.observability-reader');
  const menu = document.querySelector('.observability-sidebar');
  const lessons = [...reader.querySelectorAll('.observability-lesson')];
  const lessonLinks = [...menu.querySelectorAll('a[href^="#"]')];

  function showLesson(lesson, moveFocus) {
    for (const section of lessons) {
      section.hidden = section !== lesson;
    }

    for (const link of lessonLinks) {
      if (link.hash === '#' + lesson.id) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }

    if (moveFocus) {
      const heading = lesson.querySelector('h2');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    }
  }

  function lessonFromHash() {
    return lessons.find(lesson => '#' + lesson.id === location.hash);
  }

  const initialLesson = lessonFromHash();
  showLesson(initialLesson || lessons[0], Boolean(initialLesson));

  window.addEventListener('hashchange', () => {
    const lesson = lessonFromHash();
    if (lesson || !location.hash) showLesson(lesson || lessons[0], true);
  });

  menu.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    const lesson = lessonFromHash();
    if (link && lesson && link.hash === location.hash) {
      event.preventDefault();
      showLesson(lesson, true);
    }
  });

  document.querySelector('.skip-link').addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.shiftKey || event.altKey) return;
    event.preventDefault();
    const lesson = lessonFromHash() || lessons.find(section => !section.hidden);
    showLesson(lesson, true);
  });
})();
