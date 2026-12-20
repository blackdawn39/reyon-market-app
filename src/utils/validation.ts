import type { tr } from '@/i18n/locales/tr';

export type ValidationKey = `validation.${keyof (typeof tr)['validation']}`;

/** Yup mesajı olarak verilen çeviri anahtarını tip denetiminden geçirir. */
export const message = (key: ValidationKey) => key;
