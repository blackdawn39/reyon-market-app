import clsx from 'clsx';
import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/app/hooks';
import { IconButton } from '@/components/IconButton';
import { selectIsFavorite } from '@/features/favorites/favoritesSlice';
import styles from './FavoriteButton.module.scss';
import type { Product } from './types';
import { useProductActions } from './useProductActions';

interface FavoriteButtonProps {
  product: Product;
  className?: string;
}

export function FavoriteButton({ product, className }: FavoriteButtonProps) {
  const { t } = useTranslation();
  const { setFavorite } = useProductActions(product);
  const isFavorite = useAppSelector((state) => selectIsFavorite(state, product.id));
  const { title } = product;

  return (
    <IconButton
      className={clsx(styles.favorite, isFavorite && styles.isFavorite, className)}
      label={
        isFavorite ? t('products.removeFavorite', { title }) : t('products.addFavorite', { title })
      }
      onClick={() => setFavorite(!isFavorite)}
    >
      <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden />
    </IconButton>
  );
}
