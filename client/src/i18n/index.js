import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import de from './locales/de.json';
import uk from './locales/uk.json';

export const supportedLanguages = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'uk', label: 'Українська' },
];

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem('language');

    if (saved && supportedLanguages.some((lang) => lang.code === saved)) {
      return saved;
    }
  } catch {
    return 'en';
  }

  const browser = navigator.language || '';
  const prefix = browser.split('-')[0].toLowerCase();

  if (supportedLanguages.some((lang) => lang.code === prefix)) {
    return prefix;
  }

  return 'en';
}

function applyLanguage(language) {
  try {
    localStorage.setItem('language', language);
  } catch {
    return;
  }

  document.documentElement.lang = language;
}

applyLanguage(getInitialLanguage());

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    de: { translation: de },
    uk: { translation: uk },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  supportedLngs: ['en', 'de', 'uk'],
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (language) => {
  applyLanguage(language);
});

export default i18n;
