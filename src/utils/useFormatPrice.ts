import { useCallback } from 'react';
import { useAppSelector } from '@/app/hooks';

/** API fiyatları USD; yalnızca yazım biçimi dile göre değişir. */
const formatters = {
  tr: new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'USD' }),
  en: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }),
};

export function useFormatPrice() {
  const language = useAppSelector((state) => state.settings.language);
  return useCallback((price: number) => formatters[language].format(price), [language]);
}
