import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import hi from './locales/hi.json';
import te from './locales/te.json';

i18n
  // Detect user language from local storage, session storage, or browser
  .use(LanguageDetector)
  // Pass i18n instance to react-i18next
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      te: { translation: te }
    },
    // if LanguageDetector doesn't find a stored language, use 'en'
    fallbackLng: 'en',
    
    // Enable debug mode in development to see missing keys
    debug: false,
    
    interpolation: {
      escapeValue: false // React already escapes by default to prevent XSS
    }
  });

export default i18n;
