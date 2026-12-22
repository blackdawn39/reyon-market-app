const FOCUSABLE = 'a[href]:not([tabindex="-1"]), button:not(:disabled), input:not(:disabled)';

/** Odağı sayfa içeriğinin başına taşır; kaydırma konumuna dokunmaz. */
export const focusMain = () => document.getElementById('main')?.focus({ preventScroll: true });

/**
 * Odaktaki öğe ekrandan kalkınca odak belgenin başına düşer ve klavye kullanıcısı yerini
 * kaybeder. Silmeden önce çağrılır; dönen işlev, silme bitince odak gerçekten kaybolduysa
 * onu komşu satıra, satır kalmadıysa sayfa içeriğine verir.
 */
export function keepFocus() {
  const row = document.activeElement?.closest('li');
  const neighbors = [row?.nextElementSibling, row?.previousElementSibling];
  return () =>
    // React değişikliği ekrana yazdıktan sonra bakılır.
    requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      const neighbor = neighbors.find((item) => item?.isConnected);
      const target = neighbor?.querySelector<HTMLElement>(FOCUSABLE);
      if (target) target.focus();
      else focusMain();
    });
}
