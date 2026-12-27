import { shareImage, sections } from "@/lib/share";
import { galleryPath } from "@/lib/gallery-path";
import { Metadata } from 'next';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JsonLd from '@/components/JsonLd';
import GalleryGrid from '@/components/GalleryGrid';
import { getGalleryImages, getGalleryCategories, dnsUrl } from '@/lib/content';

const galleryDescription = 'Photos, screenshots, and diagrams from my projects and experiments.';

export const metadata: Metadata = {
  title: 'Gallery',
  description: galleryDescription,
  alternates: { canonical: 'https://bitz.is-a.dev/gallery' },
  keywords: [
    'Dev Borah', 'Bitupan Borah', 'bitzzdev', 'photography',
    'gallery', 'portfolio', 'visual work', 'screenshots', 'diagrams',
  ],
  openGraph: {
    images: shareImage("/gallery", sections["gallery"][0]),
    type: 'website',
    url: 'https://bitz.is-a.dev/gallery',
    siteName: 'Bitz: Dev Borah',
    title: 'Gallery | Dev Borah',
    description: galleryDescription,
  },
  twitter: {
    images: shareImage("/gallery", sections["gallery"][0]),
    card: 'summary_large_image',
    title: 'Gallery | Dev Borah',
    description: galleryDescription,
  },
};

export default async function GalleryPage() {
  const images = await getGalleryImages();
  const categories = await getGalleryCategories();

  const visibleImages = images
    .filter(img => !img.hidden && !img.filename.startsWith('.'))
    .map(img => ({ ...img, src: dnsUrl(img.url) || `/gallery/${img.filename}` }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageGallery',
        '@id': 'https://bitz.is-a.dev/gallery#gallery',
        name: 'Gallery',
        description: galleryDescription,
        image: visibleImages.filter(img => img.indexable !== false).map(img => dnsUrl(img.url) || `https://bitz.is-a.dev/gallery/${img.filename}`),
        publisher: { '@id': 'https://bitz.is-a.dev/#person' },
      },
      ...visibleImages
        .filter(img => img.indexable !== false)
        .map((img, index) => ({
          '@type': 'ImageObject',
          '@id': `https://bitz.is-a.dev${galleryPath(img.filename)}#image`,
          name: img.title,
          description: img.description || `${img.title} — photography by Dev Borah`,
          contentUrl: dnsUrl(img.url) || `https://bitz.is-a.dev/gallery/${img.filename}`,
          url: `https://bitz.is-a.dev${galleryPath(img.filename)}`,
          thumbnailUrl: dnsUrl(img.url) || img.url,
          datePublished: img.date,
          author: { '@id': 'https://bitz.is-a.dev/#person' },
          copyrightHolder: { '@id': 'https://bitz.is-a.dev/#person' },
          keywords: ['Dev Borah', 'Bitupan Borah', 'bitzzdev', 'photography', ...(img.tags || [])],
          caption: `${img.title} — photography by Dev Borah`,
        })),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bitz.is-a.dev' },
          { '@type': 'ListItem', position: 2, name: 'Gallery', item: 'https://bitz.is-a.dev/gallery' },
        ],
      },
    ],
  };

  return (
    <>
      <div className="rails" aria-hidden="true" />
      <SiteHeader base="/" />

      <main>
        <JsonLd data={jsonLd} />
        <section className="am-section gallery-page" aria-labelledby="gallery-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/VISUAL</span>
              <h1 className="am-h2" id="gallery-heading">Gallery</h1>
              <p className="am-desc">
                {galleryDescription}{' '}
                {visibleImages.length} images across {categories.length} categories.
              </p>
              <span className="am-section-updated">Last updated {new Date().toLocaleDateString()}</span>
            </div>

            <GalleryGrid images={visibleImages} categories={categories} />
          </div>
        </section>
      </main>

      <SiteFooter />

    </>
  );
}
