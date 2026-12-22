import { Suspense, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { useGetProductsQuery } from '@/features/products/productsApi';
import { focusMain } from '@/utils/keepFocus';
import { Header } from './Header';
import styles from './Layout.module.scss';
import { Toaster } from './Toaster';

export function Layout() {
  const { t } = useTranslation();
  // Doğrudan sepetle açılan sayfada da kayıtlı fiyat ve stoklar güncellensin.
  useGetProductsQuery(undefined, { selectFromResult: () => ({}) });

  // Tam yenilemede tarayıcının yaptığını yapar: sayfa değişince klavye ve ekran okuyucu yeni
  // içerikten başlar. Sayfa odağı kendi içinde bir yere verdiyse (sipariş onayı) dokunulmaz.
  const { pathname } = useLocation();
  const shownPath = useRef(pathname);
  useEffect(() => {
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (!document.getElementById('main')?.contains(document.activeElement)) focusMain();
  }, [pathname]);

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
