import { shareImage } from "@/lib/share";
import { galleryPath, gallerySlug } from "@/lib/gallery-path";
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JsonLd from '@/components/JsonLd';
import GalleryImageZoom from '@/components/GalleryImageZoom';
import LastFetchedTag from '@/components/LastFetchedTag';
import { getGalleryImage, getGalleryImages, dnsUrl } from '@/lib/content';

interface GalleryImagePageProps {
  params: Promise<{ filename: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const images = (await getGalleryImages()).filter(img => !img.hidden && !img.filename.startsWith('.'));
  return images.map((img) => ({ filename: gallerySlug(img.filename) }));
}

export async function generateMetadata({ params }: GalleryImagePageProps): Promise<Metadata> {
  const { filename } = await params;
  const images = (await getGalleryImages()).filter(img => !img.hidden && !img.filename.startsWith('.'));
  const image = images.find(img => gallerySlug(img.filename) === filename) ?? await getGalleryImage(filename);

  if (!image || image.hidden || image.filename.startsWith('.')) {
    return { title: 'Not Found' };
  }


  return {
    ...(image.indexable === false ? { robots: { index: false, follow: true } } : {}),
    title: `${image.title} | Gallery`,
    description: image.description || `View ${image.title} in the gallery.`,
    alternates: { canonical: `https://bitz.is-a.dev/gallery/${filename}` },
    openGraph: {
      images: shareImage(galleryPath(image.filename), image.title),
      type: 'website',
      url: `https://bitz.is-a.dev/gallery/${filename}`,
      siteName: 'Bitz: Dev Borah',
      title: image.title,
      description: image.description || `View ${image.title} in the gallery.`,
    },
    twitter: {
      images: shareImage(galleryPath(image.filename), image.title),
      card: 'summary_large_image',
      title: image.title,
      description: image.description || `View ${image.title} in the gallery.`,
    },
  };
}

export default async function GalleryImagePage({ params }: GalleryImagePageProps) {
  const { filename } = await params;
  const images = (await getGalleryImages()).filter(img => !img.hidden && !img.filename.startsWith('.'));
  const image = images.find(img => gallerySlug(img.filename) === filename) ?? await getGalleryImage(filename);

  if (!image || image.hidden || image.filename.startsWith('.')) {
    notFound();
  }

  const currentIndex = images.findIndex(img => gallerySlug(img.filename) === filename);
  const prevImage = currentIndex > 0 ? images[currentIndex - 1] : null;
  const nextImage = currentIndex < images.length - 1 ? images[currentIndex + 1] : null;

  const imageUrl = dnsUrl(image.url) || `https://bitz.is-a.dev/gallery/${image.filename}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ImageObject',
        '@id': `https://bitz.is-a.dev/gallery/${filename}#image`,
        name: image.title,
        description: image.description,
        contentUrl: imageUrl,
        datePublished: image.date,
        keywords: image.tags.join(', '),
        category: image.category,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bitz.is-a.dev' },
          { '@type': 'ListItem', position: 2, name: 'Gallery', item: 'https://bitz.is-a.dev/gallery' },
          { '@type': 'ListItem', position: 3, name: image.title, item: `https://bitz.is-a.dev/gallery/${filename}` },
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
        <section className="am-section gallery-image-page" aria-labelledby="image-title">
          <div className="am-inner">
            <nav className="gallery-nav" aria-label="Gallery navigation">
              <Link href="/gallery" className="gallery-back">
                ← Back to Gallery
              </Link>
              <div className="gallery-pager">
                {prevImage && (
                  <Link href={galleryPath(prevImage.filename)} className="gallery-prev" aria-label={`Previous: ${prevImage.title}`} prefetch>
                    ← Prev
                  </Link>
                )}
                {nextImage && (
                  <Link href={galleryPath(nextImage.filename)} className="gallery-next" aria-label={`Next: ${nextImage.title}`} prefetch>
                    Next →
                  </Link>
                )}
              </div>
            </nav>

            <article className="gallery-image-article">
              <LastFetchedTag />
              <header className="gallery-image-header">
                <span className="gallery-image-category">{image.category}</span>
                <h1 id="image-title" className="gallery-image-title">{image.title}</h1>
                {image.description && <p className="gallery-image-desc">{image.description}</p>}
                <div className="gallery-image-meta">
                  <time dateTime={image.date}>{new Date(image.date).toLocaleDateString()}</time>
                  {image.tags.length > 0 && (
                    <div className="gallery-image-tags">
                      {image.tags.map(tag => (
                        <span key={tag} className="repo-tag">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </header>

              <GalleryImageZoom imageUrl={imageUrl} alt={image.title} variants={image.variants} width={image.width} height={image.height} />
            </article>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
