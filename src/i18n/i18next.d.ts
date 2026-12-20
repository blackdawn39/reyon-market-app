import 'i18next';
import type { tr } from './locales/tr';

// t() anahtarlarını tip denetimine sokar.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof tr };
  }
}
