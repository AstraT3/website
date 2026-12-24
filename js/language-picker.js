(function () {
  const labels = {
    tr: { name: 'Türkçe' },
    en: { name: 'English' },
    de: { name: 'Deutsch' },
    fr: { name: 'Français' },
    es: { name: 'Español' },
    it: { name: 'Italiano' },
    ru: { name: 'Русский' },
    ar: { name: 'العربية' }
  };

  const flagPaths = {
    tr: 'tr', en: 'gb', de: 'de', fr: 'fr', es: 'es', it: 'it', ru: 'ru', ar: 'sa'
  };

  function flagMarkup(language) {
    const country = flagPaths[language] || 'tr';
    return '<img class="language-flag-img" src="https://flagcdn.com/w20/' + country + '.png" ' +
      'srcset="https://flagcdn.com/w40/' + country + '.png 2x" width="20" height="15" ' +
      'alt="' + language.toUpperCase() + ' flag">';
  }

  function updateTriggers(language) {
    document.querySelectorAll('.language-trigger').forEach(trigger => {
      trigger.innerHTML = flagMarkup(language) + '<span>' + labels[language].name +
        '</span><span aria-hidden="true">⌄</span>';
      trigger.setAttribute('aria-label', 'Language: ' + labels[language].name);
    });
  }

  function closeMenus() {
    document.querySelectorAll('.language-menu').forEach(menu => menu.classList.remove('open'));
    document.querySelectorAll('.language-trigger').forEach(trigger => trigger.setAttribute('aria-expanded', 'false'));
  }

  function selectLanguage(language) {
    if (!labels[language]) return;

    try {
      localStorage.setItem('astraLanguage', language);
    } catch (error) {
      // Translation can still be applied for the current session.
    }

    updateTriggers(language);
    closeMenus();

    if (typeof window.setAstraLanguage === 'function') {
      window.setAstraLanguage(language);
    }
    if (typeof window.setGoogleTranslateLanguage === 'function') {
      window.setGoogleTranslateLanguage(language);
    }
  }

  document.querySelectorAll('.language-trigger').forEach(trigger => {
    trigger.addEventListener('click', event => {
      event.stopPropagation();
      const picker = trigger.closest('.language-picker');
      const menu = picker && picker.querySelector('.language-menu');
      if (!menu) return;
      const willOpen = !menu.classList.contains('open');
      closeMenus();
      if (willOpen) {
        menu.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  document.querySelectorAll('.language-menu [data-lang]').forEach(button => {
    button.addEventListener('click', () => selectLanguage(button.dataset.lang));
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.language-picker')) closeMenus();
  });

  const initialLanguage = window.astraInitialLanguage || (() => {
    try { return localStorage.getItem('astraLanguage') || 'tr'; }
    catch (error) { return 'tr'; }
  })();
  if (labels[initialLanguage]) {
    updateTriggers(initialLanguage);
    if (typeof window.setAstraLanguage === 'function' && initialLanguage !== 'tr') {
      window.setAstraLanguage(initialLanguage);
    }
  }
})();
