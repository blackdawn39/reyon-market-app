import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { selectFavorites } from '@/features/favorites/favoritesSlice';
import { ProductGrid } from '@/features/products/ProductGrid';

export function FavoritesPage() {
  const { t } = useTranslation();
  const favorites = useAppSelector(selectFavorites);

  return (
    <>
      <PageHeader
        title={t('favorites.title')}
        note={favorites.length > 0 ? t('products.count', { count: favorites.length }) : undefined}
      />
      {favorites.length > 0 ? (
        <ProductGrid products={favorites} />
      ) : (
        <EmptyState
          icon={Heart}
          title={t('favorites.emptyTitle')}
          text={t('favorites.emptyText')}
          action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
        />
      )}
    </>
  );
}
