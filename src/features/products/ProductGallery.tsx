import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductImage } from '@/components/ProductImage';
import styles from './ProductGallery.module.scss';
import { useGetProductDetailsQuery } from './productsApi';
import type { Product } from './types';

/** Büyük görsel ve varsa küçük resimler. Görseller gelene kadar liste görseli durur. */
export function ProductGallery({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { data } = useGetProductDetailsQuery(product.id, { skip: product.isLocal });
  const [index, setIndex] = useState(0);

  // Görseli uygulamada değiştirilen üründe API'nin eski fotoğrafları gösterilmez.
  const images =
    data && data.thumbnail === product.thumbnail && data.images.length > 0
      ? data.images
      : [product.thumbnail];

  return (
    <div className={styles.gallery}>
      <ProductImage src={images[index] ?? images[0]!} className={styles.main} />
      {images.length > 1 && (
        <ul className={styles.thumbs}>
          {images.map((src, position) => (
            <li key={src}>
              <button
                type="button"
                aria-label={t('productDetail.image', { number: position + 1 })}
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
              >
                <ProductImage src={src} className={styles.thumb} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
