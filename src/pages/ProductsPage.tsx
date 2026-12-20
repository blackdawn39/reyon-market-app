import { Plus, SearchX } from 'lucide-react';
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { CategoryStrip, CategoryStripSkeleton } from '@/features/products/CategoryStrip';
import { DeleteProductDialog } from '@/features/products/DeleteProductDialog';
import { filterProducts } from '@/features/products/filterProducts';
import { filtersChanged, moreShown } from '@/features/products/filtersSlice';
import { ProductFilters } from '@/features/products/ProductFilters';
import { ProductGrid, ProductGridSkeleton } from '@/features/products/ProductGrid';
import { useGetProductsQuery } from '@/features/products/productsApi';
import { ProductsLoadError } from '@/features/products/ProductsLoadError';
import type { Product } from '@/features/products/types';
import { useCategoryName } from '@/features/products/useCategoryName';
import { useFiltersInUrl } from '@/features/products/useFiltersInUrl';
import styles from './ProductsPage.module.scss';

const loadProductForm = () => import('@/features/products/ProductFormDialog');

const ProductFormDialog = lazy(() =>
  loadProductForm().then((module) => ({ default: module.ProductFormDialog })),
);

/** Yavaş bağlantıda ürün görselleriyle yarışmasın. */
const FORM_PRELOAD_DELAY_MS = 5000;

const NO_PRODUCTS: Product[] = [];

export function ProductsPage() {
  const { t, i18n } = useTranslation();
  const categoryName = useCategoryName();
  const dispatch = useAppDispatch();
  const { data: products = NO_PRODUCTS, isSuccess, isFetching, refetch } = useGetProductsQuery();
  const { search, category, sort, limit } = useAppSelector((state) => state.filters);
  useFiltersInUrl();

  // Liste geriden gelebilir, arama kutusu her tuşta anında tepki verir.
  const deferredSearch = useDeferredValue(search);
  const visible = useMemo(
    () => filterProducts(products, { search: deferredSearch, category, sort }),
    [products, deferredSearch, category, sort],
  );
  const categories = useMemo(
    () =>
      [...new Set(products.map((product) => product.category))].sort((a, b) =>
        categoryName(a).localeCompare(categoryName(b), i18n.language),
      ),
    [products, categoryName, i18n.language],
  );

  // Liste geldikten sonra arkadan iner; form hemen açılır ve o sırada bağlantı
  // koparsa bütün sayfa hata ekranına dönmez.
  useEffect(() => {
    if (!isSuccess) return;
    const timer = setTimeout(() => loadProductForm().catch(() => {}), FORM_PRELOAD_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isSuccess]);

  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  let content = <ProductGridSkeleton label={t('products.loading')} />;
  if (isSuccess && visible.length > 0) {
    content = (
      <>
        <ProductGrid
          products={visible.slice(0, limit)}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
        {visible.length > limit && (
          <Button variant="secondary" className={styles.more} onClick={() => dispatch(moreShown())}>
            {t('products.showMore', { shown: limit, total: visible.length })}
          </Button>
        )}
      </>
    );
  } else if (isSuccess) {
    content = (
      <EmptyState
        icon={SearchX}
        title={t('products.noResultsTitle')}
        text={t('products.noResultsText')}
        action={
          <Button onClick={() => dispatch(filtersChanged({ search: '', category: '' }))}>
            {t('products.clearFilters')}
          </Button>
        }
      />
    );
  } else if (!isFetching) {
    content = <ProductsLoadError onRetry={refetch} />;
  }

  return (
    <>
      <PageHeader
        title={t('products.title')}
        note={isSuccess ? t('products.count', { count: visible.length }) : undefined}
        action={
          <Button variant="secondary" disabled={!isSuccess} onClick={() => setIsAdding(true)}>
            <Plus size={18} aria-hidden />
            {t('products.add')}
          </Button>
        }
      />
      {isSuccess && <CategoryStrip categories={categories} products={products} />}
      {!isSuccess && isFetching && <CategoryStripSkeleton />}
      <ProductFilters />
      {content}

      <Suspense>
        {isAdding && (
          <ProductFormDialog categories={categories} onClose={() => setIsAdding(false)} />
        )}
        {editing && (
          <ProductFormDialog
            product={editing}
            categories={categories}
            onClose={() => setEditing(null)}
          />
        )}
      </Suspense>
      {deleting && <DeleteProductDialog product={deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}
