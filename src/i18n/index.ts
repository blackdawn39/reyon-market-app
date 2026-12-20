import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en';
import { tr } from './locales/tr';

void i18n.use(initReactI18next).init({
  resources: { tr: { translation: tr }, en: { translation: en } },
  lng: 'tr',
  fallbackLng: 'tr',
  // React çıktıyı zaten kaçışlıyor; ürün adlarındaki & ve ' iki kez kaçışlanmasın.
  interpolation: { escapeValue: false },
});

export { i18n };
