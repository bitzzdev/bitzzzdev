import { shareImage, sections } from "@/lib/share";
import { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import JsonLd from '@/components/JsonLd';
import { getWritingPosts, getWritingCategories } from '@/lib/content';
import { relTime, nowMs } from '@/lib/repos';

function titleCase(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export const metadata: Metadata = {
  title: 'Writings',
  description: 'Writings on health, mental health, computer science, and whatever else I find worth writing about.',
  alternates: { canonical: 'https://bitz.is-a.dev/writings' },
  openGraph: {
    images: shareImage("/writings", sections["writings"][0]),
    type: 'website',
    url: 'https://bitz.is-a.dev/writings',
    siteName: 'Bitz: Dev Borah',
    title: 'Writings | Dev Borah',
    description: 'Writings on health, mental health, computer science, and whatever else I find worth writing about.',
  },
  twitter: {
    images: shareImage("/writings", sections["writings"][0]),
    card: 'summary_large_image',
    title: 'Writings | Dev Borah',
    description: 'Writings on health, mental health, computer science, and whatever else I find worth writing about.',
  },
}

export default async function WritingsPage() {
  const posts = await getWritingPosts();
  const categories = await getWritingCategories();

  const visiblePosts = posts.filter(p => !p.hidden && !p.slug.startsWith('.'));
  const now = nowMs();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': 'https://bitz.is-a.dev/writings#blog',
        name: 'Writings',
        description: 'Writings on health, mental health, computer science, and whatever else I find worth writing about.',
        blogPosts: visiblePosts.map(post => ({
          '@type': 'BlogPosting',
          '@id': `https://bitz.is-a.dev/writings/${post.slug}#post`,
          headline: post.title || titleCase(post.slug),
          description: post.description,
          datePublished: post.date,
          keywords: post.tags.join(', '),
          articleSection: post.category,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bitz.is-a.dev' },
          { '@type': 'ListItem', position: 2, name: 'Writings', item: 'https://bitz.is-a.dev/writings' },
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
        <section className="am-section writings-page" aria-labelledby="writings-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/WRITINGS</span>
              <h1 className="am-h2" id="writings-heading">Writings</h1>
              <p className="am-desc">
                Writings on health, mental health, computer science, and whatever else I find worth writing about.
                {visiblePosts.length} posts across {categories.length} categories.
              </p>
            </div>

            {categories.length > 0 && (
              <div className="writings-categories" aria-label="Filter by category">
                <button
                  className="writings-category active"
                  data-category="all"
                >
                  All ({visiblePosts.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    className="writings-category"
                    data-category={cat.name}
                  >
                    {cat.name} ({cat.count})
                  </button>
                ))}
              </div>
            )}

            {visiblePosts.length === 0 ? (
              <div className="writings-empty">
                <p>No writings yet.</p>
              </div>
            ) : (
              <div className="writings-grid">
                {visiblePosts.map((post) => (
                  <article
                    key={post.slug}
                    className="writing-card"
                    data-category={post.category.toLowerCase()}
                  >
                    <div className="writing-card__meta">
                      <time dateTime={post.date}>{new Date(post.date).toLocaleDateString()}</time>
                      <span className="writing-card__updated">Updated {relTime(post.date, now)}</span>
                      <span className="writing-card__category">{post.category}</span>
                      {post.readingTime && <span className="writing-card__read-time">{post.readingTime}</span>}
                    </div>
                    <h2 className="writing-card__title">
                      <Link href={`/writings/${post.slug}`}>{post.title || titleCase(post.slug)}</Link>
                    </h2>
                    {post.description && <p className="writing-card__desc">{post.description}</p>}
                    {post.tags.length > 0 && (
                      <div className="writing-card__tags">
                        {post.tags.slice(0, 4).map(tag => (
                          <span key={tag} className="repo-tag">{tag}</span>
                        ))}
                        {post.tags.length > 4 && <span className="repo-tag repo-tag--more">+{post.tags.length - 4}</span>}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />

      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const buttons = document.querySelectorAll('.writings-category');
              const items = document.querySelectorAll('.writing-card');
              function filterCategory(activeCategory) {
                buttons.forEach(btn => btn.classList.toggle('active', btn.dataset.category === activeCategory));
                items.forEach(item => {
                  const cat = item.dataset.category;
                  item.style.display = (activeCategory === 'all' || cat === activeCategory) ? 'block' : 'none';
                });
              }
              buttons.forEach(btn => {
                btn.addEventListener('click', () => filterCategory(btn.dataset.category));
              });
            })();
          `,
        }}
      />
    </>
  );
}