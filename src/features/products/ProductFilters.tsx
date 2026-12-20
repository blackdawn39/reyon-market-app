import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { filtersChanged } from './filtersSlice';
import styles from './ProductFilters.module.scss';
import { SORT_OPTIONS, type SortOption } from './types';

export function ProductFilters() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { search, sort } = useAppSelector((state) => state.filters);

  return (
    <search className={styles.filters}>
      <div className={styles.search}>
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label={t('products.search')}
          placeholder={t('products.search')}
          value={search}
          onChange={(event) => dispatch(filtersChanged({ search: event.target.value }))}
        />
      </div>
      <select
        aria-label={t('products.sort')}
        value={sort}
        onChange={(event) => dispatch(filtersChanged({ sort: event.target.value as SortOption }))}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {t(`products.sortOptions.${option}`)}
          </option>
        ))}
      </select>
    </search>
  );
}
