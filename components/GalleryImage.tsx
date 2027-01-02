/* eslint-disable @next/next/no-img-element -- srcset contains prebuilt WebP files. */
const sizes = {
  home: 'auto, (max-width: 360px) 100vw, (max-width: 520px) 50vw, (max-width: 768px) 33vw, 250px',
  grid: 'auto, (max-width: 631px) 100vw, (max-width: 975px) 50vw, (max-width: 1200px) 33vw, (max-width: 1223px) 50vw, (max-width: 1519px) 33vw, 350px',
  detail: '(max-width: 480px) calc(100vw - 42px), (max-width: 768px) calc(100vw - 58px), (max-width: 1200px) calc(100vw - 106px), (max-width: 1728px) calc(100vw - 354px), 1374px',
};

interface GalleryImageProps {
  src: string;
  alt: string;
  placement: keyof typeof sizes;
  className?: string;
  variants?: { url: string; width: number }[];
  width?: number;
  height?: number;
}

export default function GalleryImage({
  src, alt, placement, className, width, height, variants,
}: GalleryImageProps) {
  const detail = placement === 'detail';
  const smaller = variants?.filter(variant => variant.width <= 1024);
  const candidates = detail ? variants : smaller?.length ? smaller : variants;
  const srcSet = candidates?.map(variant => `${variant.url} ${variant.width}w`).join(', ');

  return (
    <img
      src={detail ? src : candidates?.at(0)?.url ?? src}
      srcSet={srcSet}
      sizes={srcSet ? sizes[placement] : undefined}
      alt={alt}
      className={className}
      loading={detail ? 'eager' : 'lazy'}
      decoding="async"
      width={width}
      height={height}
    />
  );
}
