const HOME_THEME_STORAGE_KEY = 'dotnet-academy-home-theme';

const HOME_THEME_LABELS = {

  modern: 'پنل آبی',

  classic: 'نمای کلاسیک',

  copper: 'نمای مسی'

};

const HOME_THEME_ORDER = Object.keys(HOME_THEME_LABELS);

function normalizeHomeTheme(value) {

  return HOME_THEME_ORDER.includes(value) ? value : 'copper';

}

function nextHomeTheme(theme) {

  const index = HOME_THEME_ORDER.indexOf(normalizeHomeTheme(theme));

  return HOME_THEME_ORDER[(index + 1) % HOME_THEME_ORDER.length];

}

function homeThemeControlCopy(activeTheme) {

  const label = HOME_THEME_LABELS[nextHomeTheme(activeTheme)];

  return {

    label,

    assistiveLabel: `فعال‌کردن ${label} در صفحهٔ اصلی`

  };

}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { normalizeHomeTheme, nextHomeTheme, homeThemeControlCopy };
}

if (typeof document !== 'undefined') {

  const root = document.documentElement;

  const isHomepage = root.dataset.homeTheme === 'copper';

  const usesHomeLayout = root.hasAttribute('data-home-theme');

  function applySiteTheme(value) {

    const theme = normalizeHomeTheme(value);

    root.dataset.siteTheme = theme;

    if (isHomepage || (usesHomeLayout && theme !== 'copper')) {

      root.dataset.homeTheme = theme;

    } else if (usesHomeLayout) {

      delete root.dataset.homeTheme;

    }

  }

  let savedTheme = null;

  try {

    savedTheme = window.localStorage.getItem(HOME_THEME_STORAGE_KEY);

  } catch (_) {}

  applySiteTheme(savedTheme);

  document.addEventListener('DOMContentLoaded', () => {

    const control = document.getElementById('home-theme-toggle');

    if (!control) return;

    const label = control.querySelector('[data-home-theme-label]');

    function updateControl() {

      const copy = homeThemeControlCopy(root.dataset.siteTheme);

      control.setAttribute('aria-label', copy.assistiveLabel);

      control.title = copy.assistiveLabel;

      label.textContent = copy.label;

    }

    updateControl();

    control.addEventListener('click', () => {

      const theme = nextHomeTheme(root.dataset.siteTheme);

      applySiteTheme(theme);

      updateControl();

      try {

        window.localStorage.setItem(HOME_THEME_STORAGE_KEY, theme);

      } catch (_) {}

    });

  });

}
