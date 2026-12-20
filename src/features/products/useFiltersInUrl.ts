import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fromSearchParams, toSearchParams } from './filterParams';
import { filtersChanged } from './filtersSlice';

// Safari 30 saniyede 100'den fazla adres değişikliğine hata verir; yazarken seyreltilir.
const MIN_WRITE_GAP_MS = 350;

/**
 * Filtreleri adres çubuğuyla eşler. Sayfa açılışında ve geri/ileri gidildiğinde
 * (POP) adres, diğer durumlarda store esas alınır.
 */
export function useFiltersInUrl() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { key, search: query } = useLocation();
  const filters = useAppSelector((state) => state.filters);
  const current = toSearchParams(filters);
  const readKey = useRef<string>(undefined);
  const lastWrite = useRef(0);

  useEffect(() => {
    if (navigationType === 'POP' && readKey.current !== key) {
      readKey.current = key;
      const fromUrl = fromSearchParams(query);
      if (toSearchParams(fromUrl) !== current) {
        dispatch(filtersChanged(fromUrl));
        return;
      }
    }
    if (new URLSearchParams(query).toString() === current) return;
    const write = () => {
      lastWrite.current = Date.now();
      void navigate({ search: current }, { replace: true, preventScrollReset: true });
    };
    // Tek seçim hemen yazılır; beklenseydi hemen ürüne geçen kişi geri dönünce filtreyi kaybederdi.
    const wait = lastWrite.current + MIN_WRITE_GAP_MS - Date.now();
    if (wait <= 0) {
      write();
      return;
    }
    const timer = setTimeout(write, wait);
    return () => clearTimeout(timer);
  }, [navigationType, key, query, current, dispatch, navigate]);
}
