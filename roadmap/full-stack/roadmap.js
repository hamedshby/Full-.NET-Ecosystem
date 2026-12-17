(() => {
  // Keep the original table readable without scripting. On phones, label
  // each value so that all six fields of a week can stack vertically.
  for (const table of document.querySelectorAll('.weekly')) {
    const headings = table.tHead.rows[0].cells;
    for (const row of table.tBodies[0].rows) {
      for (const cell of row.cells) {
        const label = document.createElement('span');
        label.className = 'field-name';
        label.setAttribute('aria-hidden', 'true');
        label.textContent = headings[cell.cellIndex].textContent;
        cell.prepend(label);
      }
    }
    table.classList.add('labeled');
  }

  const tracker = document.querySelector('.tracker');
  if (!tracker) return;

  const key = 'dotnet-academy-full-stack-skills-v1';
  const skills = [...document.querySelectorAll('input[type="checkbox"]')];
  const progress = tracker.querySelector('progress');
  const output = tracker.querySelector('output');
  const status = tracker.querySelector('small');
  const format = new Intl.NumberFormat('fa-IR');
  const unavailable = 'ذخیره در مرورگر در دسترس نیست. تغییرات فقط تا زمان بازخوانی صفحه باقی می‌مانند.';
  status.textContent = 'تغییرات در همین مرورگر ذخیره می‌شوند.';
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) {
      for (const skill of skills) skill.checked = saved.includes(skill.id);
    }
  } catch {
    status.textContent = unavailable;
  }

  function updateProgress() {
    const completed = skills.filter(skill => skill.checked);
    progress.max = skills.length;
    progress.value = completed.length;
    output.value = format.format(completed.length) + ' از ' + format.format(skills.length) + ' مهارت';
    return completed;
  }
  updateProgress();
  tracker.hidden = false;
  for (const skill of skills) {
    skill.addEventListener('change', () => {
      const completed = updateProgress();
      try {
        localStorage.setItem(key, JSON.stringify(completed.map(item => item.id)));
      } catch {
        status.textContent = unavailable;
      }
    });
  }
})();
