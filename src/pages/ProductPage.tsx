import clsx from 'clsx';
import { ArrowLeft, PackageX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { ButtonLink } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { selectCartItems } from '@/features/cart/cartSlice';
import { selectFavorites } from '@/features/favorites/favoritesSlice';
import { AddToCart } from '@/features/products/AddToCart';
import { DeliveryInfo } from '@/features/products/DeliveryInfo';
import { FavoriteButton } from '@/features/products/FavoriteButton';
import { ProductGallery } from '@/features/products/ProductGallery';
import { ProductMeta } from '@/features/products/ProductMeta';
import { ProductPrice } from '@/features/products/ProductPrice';
import { useGetProductDetailsQuery, useGetProductsQuery } from '@/features/products/productsApi';
import { ProductReviews } from '@/features/products/ProductReviews';
import { ProductsLoadError } from '@/features/products/ProductsLoadError';
import { SimilarProducts } from '@/features/products/SimilarProducts';
import type { Product } from '@/features/products/types';
import { useCategoryName } from '@/features/products/useCategoryName';
import styles from './ProductPage.module.scss';

const LOW_STOCK = 5;

function ProductDetail({ product }: { product: Product }) {
  const { t } = useTranslation();
  const categoryName = useCategoryName();
  const { data: details } = useGetProductDetailsQuery(product.id, { skip: product.isLocal });
  const { title, stock } = product;

  let stockText = t('productDetail.inStock');
  if (stock < 1) stockText = t('products.outOfStock');
  else if (stock <= LOW_STOCK) stockText = t('productDetail.lowStock', { count: stock });

  return (
    <>
      <article className={styles.layout}>
        <title>{`${title} · ${t('common.appName')}`}</title>
        <ProductGallery product={product} />
        <div className={styles.info}>
          <p className={styles.category}>
            {details?.brand && <strong>{details.brand} · </strong>}
            {categoryName(product.category)}
          </p>
          <div className={styles.heading}>
            <h1>{title}</h1>
            <FavoriteButton product={product} />
          </div>
          <ProductMeta product={product} />
          <ProductPrice product={product} large />
          <p className={clsx(styles.stock, stock <= LOW_STOCK && styles.low)}>{stockText}</p>
          <div className={styles.buy}>
            <AddToCart product={product} />
          </div>
          <DeliveryInfo product={product} />
          {product.description && (
            <section aria-labelledby="product-description">
              <h2 id="product-description">{t('productForm.description')}</h2>
              <p className={styles.description}>{product.description}</p>
            </section>
          )}
        </div>
      </article>
      <ProductReviews product={product} />
      <SimilarProducts product={product} />
    </>
  );
}

export function ProductPage() {
  const { t } = useTranslation();
  const id = Number(useParams().id);
  const { data: products, isSuccess, isFetching, refetch } = useGetProductsQuery();
  const favorites = useAppSelector(selectFavorites);
  const cartItems = useAppSelector(selectCartItems);

  // Oturumda eklenen ürün yenilemede listeden düşer, ama sepette ya da favoride kopyası kalır.
  const product =
    products?.find((item) => item.id === id) ??
    favorites.find((item) => item.id === id) ??
    cartItems.find((item) => item.product.id === id)?.product;

  let content = (
    <div className={styles.skeleton} role="status" aria-label={t('products.loading')} />
  );
  if (product) {
    content = <ProductDetail key={product.id} product={product} />;
  } else if (isSuccess) {
    content = (
      <>
        <title>{`${t('productDetail.notFoundTitle')} · ${t('common.appName')}`}</title>
        <EmptyState
          heading="h1"
          icon={PackageX}
          title={t('productDetail.notFoundTitle')}
          text={t('productDetail.notFoundText')}
          action={<ButtonLink to={paths.products}>{t('common.browseProducts')}</ButtonLink>}
        />
      </>
    );
  } else if (!isFetching) {
    content = <ProductsLoadError heading="h1" onRetry={refetch} />;
  }

  return (
    <>
      <Link to={paths.products} className={styles.back}>
        <ArrowLeft size={18} aria-hidden />
        {t('productDetail.back')}
      </Link>
      {content}
    </>
  );
}
