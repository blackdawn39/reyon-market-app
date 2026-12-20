import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { paths } from '@/app/paths';
import { toSearchParams } from './filterParams';
import { ProductGrid } from './ProductGrid';
import { useGetProductsQuery } from './productsApi';
import styles from './SimilarProducts.module.scss';
import type { Product } from './types';

const MAX_PRODUCTS = 4;

/** Aynı reyonun stokta olan, en yüksek puanlı ürünleri. */
export function SimilarProducts({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { data: products = [] } = useGetProductsQuery();
  const { id, category } = product;

  const similar = products
    .filter((item) => item.category === category && item.id !== id && item.stock > 0)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, MAX_PRODUCTS);
  if (similar.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="similar-products">
      <div className={styles.header}>
        <h2 id="similar-products">{t('productDetail.similar')}</h2>
        <Link
          to={{
            pathname: paths.products,
            search: toSearchParams({ category, search: '', sort: 'default' }),
          }}
        >
          {t('productDetail.seeCategory')}
        </Link>
      </div>
      <ProductGrid products={similar} heading="h3" />
    </section>
  );
}
