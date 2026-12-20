import clsx from 'clsx';
import { ImageOff } from 'lucide-react';
import { useState } from 'react';
import styles from './ProductImage.module.scss';

interface ProductImageProps {
  src: string;
  className?: string;
}

/** Ürün adı hep yanında yazdığı için görsel dekoratiftir (alt=""). */
export function ProductImage({ src, className }: ProductImageProps) {
  // Bayrak yerine adresi saklamak, görsel değişince yeniden denenmesini sağlar.
  const [failedSrc, setFailedSrc] = useState<string>();
  const unavailable = !src || failedSrc === src;

  return (
    <div className={clsx(styles.frame, className)}>
      {unavailable ? (
        <ImageOff size={28} aria-hidden />
      ) : (
        <img
          src={src}
          alt=""
          width={300}
          height={300}
          loading="lazy"
          onError={() => setFailedSrc(src)}
        />
      )}
    </div>
  );
}
