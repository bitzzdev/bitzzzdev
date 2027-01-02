"use client";

import { galleryPath } from "@/lib/gallery-path";
import Link from 'next/link';
import { useMemo, useState } from 'react';
import GalleryImage from '@/components/GalleryImage';

interface GalleryImageProps {
  filename: string;
  title: string;
  description?: string;
  date: string;
  category: string;
  tags: string[];
  src: string;
  variants?: { url: string; width: number }[];
  width?: number;
  height?: number;
}

interface GalleryGridProps {
  images: GalleryImageProps[];
  categories: Array<{ name: string; count: number }>;
}

export default function GalleryGrid({ images, categories }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredImages = useMemo(() => {
    if (activeCategory === 'all') return images;
    return images.filter((img) => img.category.toLowerCase() === activeCategory);
  }, [images, activeCategory]);

  return (
    <>
      {categories.length > 0 && (
        <div className="gallery-categories" aria-label="Filter by category">
          <button
            className={`gallery-category ${activeCategory === 'all' ? 'active' : ''}`}
            data-category="all"
            onClick={() => setActiveCategory('all')}
          >
            All ({images.length})
          </button>
          {categories.map((cat) => {
            const key = cat.name.toLowerCase();
            return (
              <button
                key={cat.name}
                className={`gallery-category ${activeCategory === key ? 'active' : ''}`}
                data-category={key}
                onClick={() => setActiveCategory(key)}
              >
                {cat.name} ({cat.count})
              </button>
            );
          })}
        </div>
      )}

      {filteredImages.length === 0 ? (
        <div className="gallery-empty">
          <p>No images yet.</p>
        </div>
      ) : (
        <div className="gallery-grid" role="list">
          {filteredImages.map((img) => (
            <figure
              key={img.filename}
              className="gallery-item"
              data-category={img.category.toLowerCase()}
              role="listitem"
            >
              <Link
                href={galleryPath(img.filename)}
                className="gallery-link"
                aria-label={`View ${img.title}`}
                prefetch={false}
              >
                <GalleryImage
                  src={img.src}
                  variants={img.variants}
                  width={img.width}
                  height={img.height}
                  alt=""
                  placement="grid"
                  className="gallery-image"
                />
              </Link>
              <figcaption className="gallery-caption">
                <span className="gallery-title">{img.title}</span>
                {img.description?.trim() && <span className="gallery-desc">{img.description.trim()}</span>}
                <span className="gallery-meta">
                  <span className="gallery-category-tag">{img.category}</span>
                  <time dateTime={img.date}>{new Date(img.date).toLocaleDateString()}</time>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </>
  );
}
