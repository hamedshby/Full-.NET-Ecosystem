(function (globalScope) {
  const availableIds = new Set([
    'linux-and-ubuntu',
    'practice-environment',
    'terminal-and-bash',
    'commands-and-help',
    'filesystem-structure',
    'paths-and-navigation',
    'file-operations',
    'file-naming'
  ]);

  const linuxChapters = [
    ['۱. آشنایی و آماده‌سازی محیط', [
      ['linux-and-ubuntu', 'آشنایی با Linux، توزیع‌ها و Ubuntu'],
      ['practice-environment', 'محیط تمرین: WSL، ماشین مجازی یا Linux'],
      ['terminal-and-bash', 'تفاوت Terminal، خط فرمان و Bash'],
      ['commands-and-help', 'ساختار دستور، راهنما، تکمیل خودکار و تاریخچه']
    ]],
    ['۲. فایل‌ها و مسیرها', [
      ['filesystem-structure', 'ساختار پوشه‌های Linux'],
      ['paths-and-navigation', 'مسیرها و حرکت بین پوشه‌ها'],
      ['file-operations', 'ساخت، کپی، جابه‌جایی و حذف'],
      ['file-naming', 'فایل‌های مخفی و قواعد نام‌گذاری']
    ]],
    ['۳. خواندن متن و جست‌وجو', [
      ['reading-files', 'خواندن فایل و دنبال‌کردن Logها'],
      ['finding-files-and-text', 'پیداکردن فایل و جست‌وجوی متن'],
      ['streams-and-pipes', 'خروجی‌ها، Redirection و Pipe'],
      ['editing-with-nano', 'ویرایش فایل با nano']
    ]],
    ['۴. کاربران و مجوزها', [
      ['users-groups-ownership', 'کاربر، گروه و مالکیت فایل'],
      ['file-permissions', 'خواندن و تغییر مجوزها'],
      ['root-and-sudo', 'کاربر root و دستور sudo']
    ]],
    ['۵. ابزارها و تنظیمات توسعه', [
      ['packages-with-apt', 'نصب و به‌روزرسانی بسته‌ها با apt'],
      ['environment-and-path', 'متغیرهای محیطی و PATH'],
      ['bash-configuration', 'تنظیمات Bash و فایل .bashrc'],
      ['git-from-terminal', 'کار با Git از Terminal']
    ]],
    ['۶. پردازه‌ها و شبکهٔ محلی', [
      ['linux-processes', 'پیداکردن و متوقف‌کردن Processها'],
      ['ip-port-localhost', 'IP، Port و localhost'],
      ['curl-local-app', 'آزمایش برنامهٔ محلی با curl'],
      ['basic-troubleshooting', 'عیب‌یابی اولیهٔ برنامه']
    ]],
    ['۷. توسعهٔ .NET در Linux', [
      ['dotnet-sdk-and-runtime', 'تفاوت .NET SDK و Runtime'],
      ['build-run-test-dotnet', 'ساخت، اجرا و Test پروژهٔ .NET'],
      ['windows-linux-differences', 'تفاوت‌های Windows و Linux'],
      ['aspnet-core-final-practice', 'تمرین پایانی ASP.NET Core Web API']
    ]]
  ].map(([title, lessons]) => ({
    title,
    lessons: lessons.map(([id, lessonTitle]) => ({
      id,
      title: lessonTitle,
      available: availableIds.has(id)
    }))
  }));

  const availableLessons = linuxChapters
    .flatMap(chapter => chapter.lessons)
    .filter(lesson => lesson.available);

  const escapeHtml = value => value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function renderLinuxNavigation(currentLessonId, lessonBase = '') {
    return `
      <h2>سرفصل‌های آموزش <bdi lang="en">Linux</bdi></h2>
      <p>${availableLessons.length} درس در دسترس است؛ سایر درس‌ها به‌تدریج افزوده می‌شوند.</p>
      ${linuxChapters.map((chapter, chapterIndex) => {
        const containsCurrent = chapter.lessons.some(lesson => lesson.id === currentLessonId);
        const isOpen = containsCurrent || (!currentLessonId && chapterIndex === 0);
        return `<details class="course-chapter"${isOpen ? ' open' : ''}>
          <summary>${escapeHtml(chapter.title)}</summary>
          <ol>${chapter.lessons.map(lesson => {
            const title = `<bdi>${escapeHtml(lesson.title)}</bdi>`;
            if (lesson.available) {
              const current = lesson.id === currentLessonId ? ' aria-current="page"' : '';
              return `<li><a href="${lessonBase}${lesson.id}.html"${current}>${title}</a></li>`;
            }
            return `<li><span class="lesson-soon" data-lesson-id="${lesson.id}">${title}<span class="soon-badge">به‌زودی</span></span></li>`;
          }).join('')}</ol>
        </details>`;
      }).join('')}`;
  }

  const api = { linuxChapters, availableLessons, renderLinuxNavigation };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  globalScope.linuxCourse = api;
})(typeof window !== 'undefined' ? window : globalThis);
