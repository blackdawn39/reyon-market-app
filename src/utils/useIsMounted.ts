import { useCallback, useEffect, useRef } from 'react';

/** İstek sürerken pencere kapatıldıysa sonucun başka bir pencereyi etkilememesi için. */
export function useIsMounted() {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return useCallback(() => mounted.current, []);
}
