import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useGetProductDetailsQuery } from './productsApi';
import styles from './ProductReviews.module.scss';
import type { Product } from './types';
import { useApiText } from './useApiText';

const STARS = [1, 2, 3, 4, 5];

export function ProductReviews({ product }: { product: Product }) {
  const { t, i18n } = useTranslation();
  const apiText = useApiText();
  const { data } = useGetProductDetailsQuery(product.id, { skip: product.isLocal });
  const reviews = data?.reviews ?? [];
  if (reviews.length === 0) return null;

  const dateFormat = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' });

  return (
    <section className={styles.section} aria-labelledby="product-reviews">
      <h2 id="product-reviews">{t('productDetail.reviews', { count: reviews.length })}</h2>
      <ul className={styles.list}>
        {reviews.map(({ rating, comment, date, reviewerName }, index) => (
          <li key={index}>
            <p className={styles.stars}>
              <span className={styles.srOnly}>{t('products.rating', { rating })}</span>
              {STARS.map((star) => (
                <Star
                  key={star}
                  size={16}
                  fill={star <= rating ? 'currentColor' : 'none'}
                  aria-hidden
                />
              ))}
            </p>
            <p className={styles.comment}>{apiText(comment)}</p>
            <p className={styles.author}>
              {reviewerName} · <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
