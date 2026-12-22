import clsx from 'clsx';
import {
  Heart,
  MapPin,
  Moon,
  ReceiptText,
  ShoppingCart,
  Store,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { paths } from '@/app/paths';
import { selectCartCount } from '@/features/cart/cartSlice';
import { selectFavorites } from '@/features/favorites/favoritesSlice';
import { languageChanged, themeToggled, type Language } from '@/features/settings/settingsSlice';
import { CLEAR_FILTERS } from '@/features/products/useFiltersInUrl';
import styles from './Header.module.scss';
import { IconButton } from './IconButton';

const LANGUAGES: Language[] = ['tr', 'en'];

/** Sayı artınca kısa bir zıplama yapar; sayfa açılırken ve azalırken durağandır. */
function CartCount({ count }: { count: number }) {
  const [last, setLast] = useState({ count, grew: false });
  if (last.count !== count) setLast({ count, grew: count > last.count });
  if (count < 1) return null;
  return (
    // key: art arda eklemede animasyon baştan başlasın.
    <span key={count} className={clsx(styles.count, last.grew && styles.bump)}>
      {count}
    </span>
  );
}

interface NavItemProps {
  to: string;
  icon: LucideIcon;
  label: string;
  badge?: ReactNode;
}

function NavItem({ to, icon: Icon, label, badge }: NavItemProps) {
  const isHere = useLocation().pathname === to;
  return (
    <NavLink
      to={to}
      end
      // Filtreli listedeyken "Ürünler" aynı listede kalır; geçmişe kopyası eklenirse
      // geri tuşu ilk basışta bir şey yapmaz.
      replace={isHere || undefined}
      className={({ isActive }) => clsx(styles.link, isActive && styles.active)}
    >
      <Icon size={20} aria-hidden />
      {label}
      {badge}
    </NavLink>
  );
}

export function Header() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { theme, language } = useAppSelector((state) => state.settings);
  const cartCount = useAppSelector(selectCartCount);
  const favoriteCount = useAppSelector(selectFavorites).length;

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        {/* Logo temiz bir başlangıçtır; menüdeki "Ürünler" ise kalınan filtrelere döner. */}
        <Link to={paths.products} state={CLEAR_FILTERS} className={styles.brand}>
          {t('common.appName')}
        </Link>

        {/* Mobilde ekranın altına sabitlenir. */}
        <nav className={styles.nav} aria-label={t('nav.label')}>
          <NavItem to={paths.products} icon={Store} label={t('nav.products')} />
          <NavItem
            to={paths.favorites}
            icon={Heart}
            label={t('nav.favorites')}
            badge={favoriteCount > 0 && <span className={styles.count}>{favoriteCount}</span>}
          />
          <NavItem
            to={paths.cart}
            icon={ShoppingCart}
            label={t('nav.cart')}
            badge={<CartCount count={cartCount} />}
          />
          <NavItem to={paths.addresses} icon={MapPin} label={t('nav.addresses')} />
          <NavItem to={paths.orders} icon={ReceiptText} label={t('nav.orders')} />
        </nav>

        <div className={styles.settings}>
          <div className={styles.languages} role="group" aria-label={t('settings.language')}>
            {LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                // Görünen kısaltma da adda geçer; sesle "TR'ye tıkla" diyen kullanıcı bulabilsin.
                aria-label={code === 'tr' ? 'TR – Türkçe' : 'EN – English'}
                aria-pressed={language === code}
                onClick={() => dispatch(languageChanged(code))}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <IconButton
            label={theme === 'light' ? t('settings.toDark') : t('settings.toLight')}
            onClick={() => dispatch(themeToggled())}
          >
            {theme === 'light' ? <Moon size={20} aria-hidden /> : <Sun size={20} aria-hidden />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}
