import { shareImage } from "@/lib/share";
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JsonLd from '@/components/JsonLd';
import LicenseHeader from '@/components/LicenseHeader';
import LicenseReturnLink from '@/components/LicenseReturnLink';
import LastFetchedTag from '@/components/LastFetchedTag';
import { getWritingPost, getWritingPosts } from '@/lib/content';

interface WritingPostPageProps {
  params: Promise<{ slug: string }>;
}

function titleCase(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function formatPublished(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getWritingPosts();
  return posts.map(post => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: WritingPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getWritingPost(slug);

  if (!post || !post.published || post.hidden || post.slug.startsWith('.')) {
    return { title: 'Not Found' };
  }

  const displayTitle = post.title || titleCase(slug);
  const canonicalUrl = `https://bitz.is-a.dev/writings/${slug}`;

  return {
    title: `${displayTitle} | Writings`,
    description: post.description || `Read "${displayTitle}" in Dev Borah’s engineering notebook.`,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      images: shareImage(`/writings/${encodeURIComponent(slug)}`, displayTitle),
      type: 'article',
      url: canonicalUrl,
      siteName: 'Bitz: Dev Borah',
      title: displayTitle,
      description: post.description || `Read "${displayTitle}" in Dev Borah’s engineering notebook.`,
      publishedTime: post.date,
      authors: ['Dev Borah'],
      section: post.category,
      tags: post.tags,
    },
    twitter: {
      images: shareImage(`/writings/${encodeURIComponent(slug)}`, displayTitle),
      card: 'summary_large_image',
      title: displayTitle,
      description: post.description || `Read "${displayTitle}" in Dev Borah’s engineering notebook.`,
    },
    other: {
      'article:published_time': post.date,
      'article:author': 'Dev Borah',
      'article:section': post.category,
      'article:tag': post.tags.join(','),
    },
  };
}

export default async function WritingPostPage({ params }: WritingPostPageProps) {
  const { slug } = await params;
  const post = await getWritingPost(slug);

  if (!post || !post.published || post.hidden || post.slug.startsWith('.')) {
    notFound();
  }

  const allPosts = await getWritingPosts();
  const currentIndex = allPosts.findIndex(p => p.slug === slug);
  const prevPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;
  const nextPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;

  const displayTitle = post.title || titleCase(slug);
  const canonicalUrl = post.url || `https://bitz.is-a.dev/writings/${slug}`;
  const isSubstack = post.url && post.url.includes('substack.com');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `https://bitz.is-a.dev/writings/${slug}#post`,
        headline: displayTitle,
        description: post.description,
        datePublished: post.date,
        dateModified: post.date,
        author: {
          '@type': 'Person',
          name: 'Dev Borah',
          url: 'https://bitz.is-a.dev/',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Bitz',
          logo: {
            '@type': 'ImageObject',
            url: 'https://bitz.is-a.dev/favicon.webp',
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `https://bitz.is-a.dev/writings/${slug}`,
        },
        image: `https://bitz.is-a.dev/favicon.webp`,
        keywords: post.tags.join(', '),
        articleSection: post.category,
        ...(isSubstack && { url: post.url }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bitz.is-a.dev' },
          { '@type': 'ListItem', position: 2, name: 'Writings', item: 'https://bitz.is-a.dev/writings' },
          { '@type': 'ListItem', position: 3, name: displayTitle, item: `https://bitz.is-a.dev/writings/${slug}` },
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
        <section className="am-section writing-post-page" aria-labelledby="post-title">
          <div className="am-inner">
            <article className="writing-article">
              <LastFetchedTag />
              <LicenseHeader
                category="/WRITINGS"
                title={displayTitle}
                version={`Published ${formatPublished(post.date)}`}
              />

              <div className="writing-content" style={{ overflowWrap: "break-word" }}>
                {isSubstack && post.url && (
                  <p className="substack-source">
                    Originally published on <a href={post.url} target="_blank" rel="noreferrer">Substack →</a>
                  </p>
                )}
                {post.description && <p className="writing-desc">{post.description}</p>}
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {post.content}
                </ReactMarkdown>
              </div>
            </article>
            <LicenseReturnLink />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
