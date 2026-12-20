import { ProductCard, type ProductCardProps } from './ProductCard';
import styles from './ProductGrid.module.scss';
import type { Product } from './types';

interface ProductGridProps extends Omit<ProductCardProps, 'product'> {
  products: Product[];
}

export function ProductGrid({ products, ...cardProps }: ProductGridProps) {
  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} {...cardProps} />
        </li>
      ))}
    </ul>
  );
}

/** Yüklenirken ızgarayla aynı yeri kaplar, içerik gelince sayfa zıplamaz. */
export function ProductGridSkeleton({ label }: { label: string }) {
  return (
    <div className={styles.grid} role="status" aria-label={label}>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={styles.skeleton} />
      ))}
    </div>
  );
}
