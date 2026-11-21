import i18n from './index.js';

const localeMap = {
  en: 'en-GB',
  de: 'de-DE',
  uk: 'uk-UA',
};

function getLocale() {
  return localeMap[i18n.language] || 'en-GB';
}

export function formatDate(value, options) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(getLocale(), options).format(date);
}

export function formatDateTime(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(getLocale(), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
