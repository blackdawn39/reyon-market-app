import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { useGetProductsQuery } from '@/features/products/productsApi';
import { Header } from './Header';
import styles from './Layout.module.scss';
import { Toaster } from './Toaster';

export function Layout() {
  const { t } = useTranslation();
  // Doğrudan sepetle açılan sayfada da kayıtlı fiyat ve stoklar güncellensin.
  useGetProductsQuery(undefined, { selectFromResult: () => ({}) });
  return (
    <>
      <a className={styles.skipLink} href="#main">
        {t('common.skipToContent')}
      </a>
      <Header />
      <main id="main" className={styles.main} tabIndex={-1}>
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
      <footer className={styles.footer}>{t('common.developedBy', { name: 'Fırat Ayer' })}</footer>
      <Toaster />
      {/* Sekmedeki her ilk açılışın anahtarı "default"tur; ayrılmazsa adresi elle yazılan
          sayfa, önceki sayfanın kaydırma konumundan başlar. */}
      <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
    </>
  );
}
