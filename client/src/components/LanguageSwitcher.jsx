import { useTranslation } from 'react-i18next';
import { supportedLanguages } from '../i18n';
import './LanguageSwitcher.css';

function LanguageSwitcher({ className = '' }) {
  const { i18n, t } = useTranslation();

  return (
    <select
      className={`language-switcher ${className}`.trim()}
      value={i18n.language}
      onChange={(event) => i18n.changeLanguage(event.target.value)}
      aria-label={t('common.languageLabel')}
    >
      {supportedLanguages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.label}
        </option>
      ))}
    </select>
  );
}

export default LanguageSwitcher;
