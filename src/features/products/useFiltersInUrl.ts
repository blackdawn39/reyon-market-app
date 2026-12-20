import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { fromSearchParams, toSearchParams } from './filterParams';
import { filtersChanged } from './filtersSlice';

// Safari 30 saniyede 100'den fazla adres değişikliğine hata verir; yazarken seyreltilir.
const MIN_WRITE_GAP_MS = 350;

/** Bağlantının `state` değeri olarak verilirse liste filtresiz açılır. */
export const CLEAR_FILTERS = 'clear-filters';

/**
 * Filtreleri adres çubuğuyla eşler. Sayfa açılışında, geri/ileri gidildiğinde (POP) ve
 * filtre taşıyan bağlantılarda adres, diğer durumlarda store esas alınır; böylece
 * menüdeki "Ürünler" kalınan listeye döner.
 */
export function useFiltersInUrl() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { key, search: query, state } = useLocation();
  const filters = useAppSelector((state) => state.filters);
  const current = toSearchParams(filters);
  const readKey = useRef<string>(undefined);
  const lastWrite = useRef(0);

  useEffect(() => {
    const fromLink = navigationType === 'PUSH' && (query !== '' || state === CLEAR_FILTERS);
    if ((navigationType === 'POP' || fromLink) && readKey.current !== key) {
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
  }, [navigationType, key, query, state, current, dispatch, navigate]);
}
