import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { IconButton } from '@/components/IconButton';
import { ProductImage } from '@/components/ProductImage';
import styles from './CategoryStrip.module.scss';
import { filtersChanged } from './filtersSlice';
import type { Product } from './types';
import { useCategoryName } from './useCategoryName';

interface CategoryStripProps {
  categories: string[];
  products: Product[];
}

/**
 * Görselli kategori şeridi. Radyo düğmeleri sayesinde klavyede tek duraktır;
 * ürünlere ulaşmak için 24 kategoriyi tek tek geçmek gerekmez.
 */
export function CategoryStrip({ categories, products }: CategoryStripProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const categoryName = useCategoryName();
  const selected = useAppSelector((state) => state.filters.category);
  const strip = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  // Adresten gelen ya da klavyeyle seçilen kategori görünür alana gelsin.
  useEffect(() => {
    const element = strip.current;
    const tile = element?.querySelector('input:checked')?.parentElement;
    if (!element || !tile) return;
    element.scrollLeft = tile.offsetLeft - (element.clientWidth - tile.offsetWidth) / 2;
  }, [selected]);

  const scrollByPage = (direction: 1 | -1) => {
    const element = strip.current;
    if (element) element.scrollLeft += direction * element.clientWidth * 0.8;
  };

  // Son ürünü silinen ya da adresten gelen bilinmeyen reyon da seçili görünsün;
  // yoksa listenin neden boş olduğu anlaşılmaz.
  const shown = selected && !categories.includes(selected) ? [selected, ...categories] : categories;

  const tiles = [
    { slug: '', name: t('products.allCategories'), image: <LayoutGrid size={24} aria-hidden /> },
    ...shown.map((slug) => ({
      slug,
      name: categoryName(slug),
      image: (
        <ProductImage
          src={products.find((product) => product.category === slug)?.thumbnail ?? ''}
          className={styles.image}
        />
      ),
    })),
  ];

  return (
    <div className={styles.wrapper}>
      {/* Oklar yalnızca fare için; klavyede ok tuşları zaten kategori değiştirir. */}
      <IconButton
        className={styles.arrow}
        label={t('products.previousCategories')}
        disabled={edges.start}
        tabIndex={-1}
        aria-hidden
        onClick={() => scrollByPage(-1)}
      >
        <ChevronLeft size={20} aria-hidden />
      </IconButton>
      <div
        ref={strip}
        className={styles.strip}
        role="radiogroup"
        aria-label={t('products.category')}
        onScroll={({ currentTarget: { scrollLeft, clientWidth, scrollWidth } }) => {
          const start = scrollLeft < 1;
          const end = scrollLeft + clientWidth > scrollWidth - 1;
          if (start !== edges.start || end !== edges.end) setEdges({ start, end });
        }}
      >
        {tiles.map(({ slug, name, image }) => (
          <label key={slug} className={styles.tile}>
            <input
              type="radio"
              name="category"
              value={slug}
              checked={selected === slug}
              onChange={() => dispatch(filtersChanged({ category: slug }))}
            />
            <span className={styles.picture}>{image}</span>
            {name}
          </label>
        ))}
      </div>
      <IconButton
        className={styles.arrow}
        label={t('products.nextCategories')}
        disabled={edges.end}
        tabIndex={-1}
        aria-hidden
        onClick={() => scrollByPage(1)}
      >
        <ChevronRight size={20} aria-hidden />
      </IconButton>
    </div>
  );
}

/** Ürünler gelene kadar şeridin yerini tutar. */
export function CategoryStripSkeleton() {
  return <div className={styles.skeleton} aria-hidden />;
}
