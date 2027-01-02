import GalleryImage from '@/components/GalleryImage';

interface GalleryImageZoomProps {
  imageUrl: string;
  alt: string;
  variants?: { url: string; width: number }[];
  width?: number;
  height?: number;
}

export default function GalleryImageZoom({ imageUrl, alt, width, height, variants }: GalleryImageZoomProps) {
  return (
    <figure className="gallery-image-figure">
      <a href={imageUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size image: ${alt}`}>
        <GalleryImage src={imageUrl} alt={alt} placement="detail" className="gallery-image-main" variants={variants} width={width} height={height} />
      </a>
    </figure>
  );
}
