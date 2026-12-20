import { memo } from 'react';
import { Link } from 'react-router-dom';
import { productPath } from '@/app/paths';
import { ProductImage } from '@/components/ProductImage';
import { AddToCart } from './AddToCart';
import { FavoriteButton } from './FavoriteButton';
import styles from './ProductCard.module.scss';
import { ProductMeta } from './ProductMeta';
import { ProductMenu } from './ProductMenu';
import { ProductPrice } from './ProductPrice';
import type { Product } from './types';

export interface ProductCardProps {
  product: Product;
  /** Kart bir h2 bölümünün içindeyse h3. */
  heading?: 'h2' | 'h3';
  /** Verilmezse düzenleme ve silme menüsü görünmez (favoriler ekranı). */
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

// memo: aramada ve sepet değişiminde kartların tamamı yeniden çizilmesin.
export const ProductCard = memo(function ProductCard({
  product,
  heading: Heading = 'h2',
  onEdit,
  onDelete,
}: ProductCardProps) {
  const { id, title } = product;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        {/* Başlıktaki bağlantının fare için tekrarı; klavye ve ekran okuyucu iki kez uğramasın. */}
        <Link to={productPath(id)} tabIndex={-1} aria-hidden>
          <ProductImage src={product.thumbnail} className={styles.image} />
        </Link>
        <FavoriteButton product={product} className={styles.favorite} />
      </div>

      <Heading className={styles.title}>
        <Link to={productPath(id)}>{title}</Link>
      </Heading>

      <div className={styles.meta}>
        <ProductMeta product={product} />
      </div>

      <div className={styles.price}>
        <ProductPrice product={product} />
      </div>
      {onEdit && onDelete && (
        <div className={styles.manage}>
          <ProductMenu
            title={title}
            onEdit={() => onEdit(product)}
            onDelete={() => onDelete(product)}
          />
        </div>
      )}

      <div className={styles.actions}>
        <AddToCart product={product} />
      </div>
    </article>
  );
});
