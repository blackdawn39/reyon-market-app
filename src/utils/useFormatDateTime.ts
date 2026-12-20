import { useTranslation } from 'react-i18next';

/** ISO tarihi seçili dilde gün ve saat olarak yazar. */
export function useFormatDateTime() {
  const { i18n } = useTranslation();
  const format = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long', timeStyle: 'short' });
  return (iso: string) => format.format(new Date(iso));
}
