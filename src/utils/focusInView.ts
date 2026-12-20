/** Odağı öğeye taşır ve öğeyi ekrana getirir; Safari odaklanan öğeye kendisi kaymayabilir. */
export function focusInView(element?: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView({ block: 'center' });
}
