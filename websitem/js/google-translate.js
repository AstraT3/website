(function () {
  const supportedLanguages = ['tr', 'en', 'de', 'fr', 'es', 'it', 'ru', 'ar'];
  const storageKey = 'astraLanguage';
  let activeLanguage = 'tr';
  let retryTimer = null;

  function readSavedLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && supportedLanguages.includes(saved)) return saved;
    } catch (error) {
      // Storage can be unavailable in private or restricted browsing contexts.
    }

    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/tr\/([a-z-]+)/i);
    return match && supportedLanguages.includes(match[1]) ? match[1] : 'tr';
  }

  function writeTranslateCookie(language) {
    const expires = 'expires=' + new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = 'googtrans=/tr/' + language + '; path=/; ' + expires;
    if (location.hostname && location.hostname.includes('.')) {
      document.cookie = 'googtrans=/tr/' + language + '; path=/; domain=' + location.hostname + '; ' + expires;
    }
  }

  function clearTranslateCookie() {
    const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;';
    document.cookie = 'googtrans=; ' + expired;
    if (location.hostname && location.hostname.includes('.')) {
      document.cookie = 'googtrans=; ' + expired + ' domain=' + location.hostname + ';';
    }
  }

  function rememberCurrentView() {
    try {
      const visible = id => {
        const element = document.getElementById(id);
        return !!element && window.getComputedStyle(element).display !== 'none';
      };
      let view = 'home';
      if (visible('equipmentView')) view = 'equipment';
      else if (visible('modelsView')) view = 'models';
      const activeTab = document.querySelector('.equipment-tab.active');
      const category = view === 'equipment' && activeTab ? activeTab.dataset.category : 'Kasklar';
      sessionStorage.setItem('astraRestoreView', JSON.stringify({ view, category }));
    } catch (error) {
      // The page still returns to Turkish even if session storage is unavailable.
    }
  }

  function applyToGoogleCombo(language) {
    activeLanguage = supportedLanguages.includes(language) ? language : 'tr';
    document.documentElement.lang = activeLanguage;
    writeTranslateCookie(activeLanguage);

    const combo = document.querySelector('.goog-te-combo');
    if (!combo) return false;

    combo.value = activeLanguage;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function applyWithRetry(language, attemptsLeft = 32) {
    if (retryTimer) clearTimeout(retryTimer);
    if (applyToGoogleCombo(language) || attemptsLeft <= 0) return;
    retryTimer = setTimeout(() => applyWithRetry(language, attemptsLeft - 1), 250);
  }

  window.setGoogleTranslateLanguage = function (language) {
    if (!supportedLanguages.includes(language)) return;
    try {
      localStorage.setItem(storageKey, language);
    } catch (error) {
      // The Google Translate cookie still keeps the choice for this browser session.
    }

    // Turkish is the source language, so restore the original DOM instead of
    // selecting a source-language option that Google may omit from its menu.
    if (language === 'tr') {
      const wasTranslated = activeLanguage !== 'tr' ||
        document.documentElement.classList.contains('translated-ltr') ||
        document.documentElement.classList.contains('translated-rtl');
      activeLanguage = 'tr';
      document.documentElement.lang = 'tr';
      clearTranslateCookie();
      if (wasTranslated) {
        rememberCurrentView();
        window.location.reload();
      }
      return;
    }

    activeLanguage = language;
    applyWithRetry(language);
  };

  window.reapplyGoogleTranslation = function () {
    if (activeLanguage !== 'tr') {
      setTimeout(() => applyWithRetry(activeLanguage, 8), 180);
    }
  };

  window.googleTranslateElementInit = function () {
    if (!window.google || !window.google.translate) return;

    new google.translate.TranslateElement({
      pageLanguage: 'tr',
      includedLanguages: supportedLanguages.join(','),
      autoDisplay: false,
      multilanguagePage: true
    }, 'google_translate_element');

    applyWithRetry(readSavedLanguage());
  };

  activeLanguage = readSavedLanguage();
  window.astraInitialLanguage = activeLanguage;
})();
