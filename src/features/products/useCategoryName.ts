import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { tr } from '@/i18n/locales/tr';

const isKnown = (slug: string): slug is keyof typeof tr.categories =>
  Object.hasOwn(tr.categories, slug);

/** API'deki kategori kodunun çevirisi; bilinmeyen kod okunur hale getirilir. */
export function useCategoryName() {
  const { t } = useTranslation();
  return useCallback(
    (slug: string) =>
      isKnown(slug)
        ? t(`categories.${slug}`)
        : slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll('-', ' '),
    [t],
  );
}
