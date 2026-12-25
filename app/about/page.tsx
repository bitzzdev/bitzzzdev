import { shareImage, sections } from "@/lib/share";
import { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import AboutHalftoneImage from '@/components/AboutHalftoneImage';
import JsonLd from '@/components/JsonLd';
import { getWritingPosts } from '@/lib/content';

export const metadata: Metadata = {
  title: 'About Dev Borah | Software Developer & Open-Source Creator',
  description: 'Dev Borah (Bitupan Borah) is a software developer and open-source creator from Lakhimpur, Assam, India. Building low-latency web platforms, Linux tooling, and systems software.',
  alternates: {
    canonical: 'https://bitz.is-a.dev/about',
  },
  openGraph: {
    images: shareImage("/about", sections["about"][0]),
    type: 'profile',
    locale: 'en_US',
    url: 'https://bitz.is-a.dev/about',
    siteName: 'Bitz: Dev Borah',
    title: 'About Dev Borah | Software Developer & Open-Source Creator',
    description: 'Dev Borah (Bitupan Borah) is a software developer and open-source creator from Lakhimpur, Assam, India. Building low-latency web platforms, Linux tooling, and systems software.',
    firstName: 'Dev',
    lastName: 'Borah',
    username: 'bitzzdev',
    gender: 'male',
  },
  twitter: {
    images: shareImage("/about", sections["about"][0]),
    card: 'summary_large_image',
    site: '@bitzzdev',
    creator: '@bitzzdev',
    title: 'About Dev Borah | Software Developer & Open-Source Creator',
    description: 'Dev Borah (Bitupan Borah) is a software developer and open-source creator from Lakhimpur, Assam, India.',
  },
};

export default async function AboutPage() {
  const writingPosts = await getWritingPosts(true);
  const featuredPosts = writingPosts.slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://bitz.is-a.dev/#person',
        name: 'Dev Borah',
        givenName: 'Dev',
        familyName: 'Borah',
        additionalName: 'Bitupan',
        alternateName: ['Bitupan Borah', 'Bitz', 'bitzzdev'],
        birthDate: '2008-08-25',
        gender: 'Male',
        nationality: {
          '@type': 'Country',
          name: 'India',
        },
        homeLocation: {
          '@type': 'Place',
          name: 'Assam, India',
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Lakhimpur',
          addressRegion: 'Assam',
          addressCountry: 'India',
        },
        url: 'https://bitz.is-a.dev',
        email: 'bitzzdev@gmail.com',
        jobTitle: 'Software Developer & Web Developer',
        worksFor: {
          '@type': 'Organization',
          '@id': 'https://bitz.is-a.dev/xeh#org',
          name: 'XEH',
          alternateName: 'XEHhq',
          url: 'https://xeh.devs.surf',
        },
        description: 'Dev Borah (legal name Bitupan Borah, online as Bitz and @bitzzdev) is a software developer and systems creator from Lakhimpur, Assam, India.',
        sameAs: [
          'https://github.com/bitzzdev',
          'https://gitlab.com/bitzzdev',
          'https://ko-fi.com/bitzzdev',
          'https://www.reddit.com/user/bitzzdev/',
          'https://x.com/bitzzdev',
          'https://twitter.com/bitzzdev',
          'https://www.linkedin.com/in/bitzzdev/',
          'https://orcid.org/0009-0004-2013-2999',
          'https://instagram.com/bitzzdev',
          'https://www.youtube.com/@bitzzzdev',
          'https://www.threads.com/@bitzzdev',
        ],
      },
      {
        '@type': 'ProfilePage',
        '@id': 'https://bitz.is-a.dev/about#profilepage',
        url: 'https://bitz.is-a.dev/about',
        name: 'About Dev Borah | Software Developer & Open-Source Creator',
        isPartOf: {
          '@id': 'https://bitz.is-a.dev/#website',
        },
        about: {
          '@id': 'https://bitz.is-a.dev/#person',
        },
        mainEntity: {
          '@id': 'https://bitz.is-a.dev/#person',
        },
        primaryImageOfPage: {
          '@id': 'https://bitz.is-a.dev/#primaryimage',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://bitz.is-a.dev' },
          { '@type': 'ListItem', position: 2, name: 'About', item: 'https://bitz.is-a.dev/about' },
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

        <section className="am-section" id="about" aria-labelledby="about-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/IDENTITY</span>
              <h1 className="am-h2" id="about-heading">About the developer</h1>
              <p className="am-desc">Origin, technical philosophy, and verifiable creator dossier.</p>
            </div>

            <div className="about-grid">
              <div className="about-bio">
                <p>
                  Hey, I&apos;m Dev Borah (legally Bitupan Borah, known online as @bitzzdev). Honestly, I became a developer because I just really love computer stuff. Ever since I first touched a computer, tinkering with software, understanding how systems work under the hood, and building open-source projects from scratch has been what excites me every day. That&apos;s the simple truth.
                </p>
                <p>
                  I love clean code, lightning-fast interfaces, and getting rid of unnecessary bloat. Whether it&apos;s crafting responsive web applications, configuring cloud infrastructure with Azure VPS and Firebase, designing developer tools, or optimizing performance so things load instantly, I treat every project as something to build with genuine care, technical discipline, and craft.
                </p>
                <p style={{ color: 'var(--text-50)', fontSize: '14px', marginTop: '24px' }}>
                  Based in Assam, India. Open for collaboration, open-source work, freelance contracts, and software engineering worldwide.
                </p>
              </div>

              <div>
                <AboutHalftoneImage />
              </div>
            </div>

            <div className="dossier-wrap">
              <p className="dossier-lead">
                    <strong>Dev Borah</strong> (legal identity: <em>Bitupan Borah</em>) is a software developer and open-source creator from Lakhimpur, Assam, India. Dedicated to low-latency web platforms, Linux tooling, and systems programming.
                  </p>

                  <div className="dossier-grid">
                    <div className="dossier-item">
                      <span className="dossier-label">Primary Name</span>
                      <span className="dossier-val">Dev Borah</span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Legal Name</span>
                      <span className="dossier-val">Bitupan Borah</span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Location</span>
                      <span className="dossier-val">Lakhimpur, Assam, India</span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Date of Birth</span>
                      <span className="dossier-val">Aug 25, 2008 (25/08/2008)</span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">GitHub</span>
                      <span className="dossier-val">
                        <a href="https://github.com/bitzzzdev" target="_blank" rel="noreferrer">@bitzzzdev</a>{' '}
                        <span className="dossier-val--muted">/</span>{' '}
                        <a href="https://github.com/bitzzdev" target="_blank" rel="noreferrer">@bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">GitLab</span>
                      <span className="dossier-val">
                        <a href="https://gitlab.com/bitzzdev" target="_blank" rel="noreferrer">@bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Modrinth</span>
                      <span className="dossier-val">
                        <a href="https://modrinth.com/user/bitzzdev" target="_blank" rel="noreferrer">bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Ko-fi</span>
                      <span className="dossier-val">
                        <a href="https://ko-fi.com/bitzzdev" target="_blank" rel="noreferrer">bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Reddit</span>
                      <span className="dossier-val">
                        <a href="https://www.reddit.com/user/bitzzdev/" target="_blank" rel="noreferrer">u/bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">X / Twitter</span>
                      <span className="dossier-val">
                        <a href="https://x.com/bitzzdev" target="_blank" rel="noreferrer">@bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">LinkedIn</span>
                      <span className="dossier-val">
                        <a href="https://www.linkedin.com/in/bitzzdev/" target="_blank" rel="noreferrer">bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">ORCID</span>
                      <span className="dossier-val">
                        <a href="https://orcid.org/0009-0004-2013-2999" target="_blank" rel="noreferrer">0009-0004-2013-2999</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Instagram</span>
                      <span className="dossier-val">
                        <a href="https://instagram.com/bitzzdev" target="_blank" rel="noreferrer">@bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Threads</span>
                      <span className="dossier-val">
                        <a href="https://www.threads.com/@bitzzdev" target="_blank" rel="noreferrer">@bitzzdev</a>
                      </span>
                    </div>
                    <div className="dossier-item">
                      <span className="dossier-label">Canonical Web</span>
                      <span className="dossier-val">
                        <a href="https://bitz.is-a.dev">bitz.is-a.dev</a>
                      </span>
                    </div>
                  </div>

                  <div className="dossier-edu">
                    <span className="dossier-label">Academic Path</span>
                    <div className="edu-entry">
                      <span className="edu-badge">Completed Feb 2026</span>
                      <span>High School: Lakhimpur, Assam, India</span>
                    </div>
                    <div className="edu-entry">
                      <span className="edu-badge">Current Status</span>
                      <span>Higher Secondary with Computer Science (CS): Lakhimpur, Assam</span>
                    </div>
                  </div>
                </div>
          </div>
        </section>

        {/* Selected writings section */}
        <section className="am-section" id="writings" aria-labelledby="writings-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/WRITINGS</span>
              <h2 className="am-h2" id="writings-heading">Selected writings ({writingPosts.length})</h2>
              <p className="am-desc">I write on health, mental health, computer science, and whatever else I find worth writing about.</p>
            </div>
            <div className="am-writings-preview">
              {featuredPosts.map((post) => (
                <Link key={post.slug} href={`/writings/${post.slug}`} className="am-writing-card">
                  <div className="am-writing-card-header">
                    <span className="am-writing-category">{post.category}</span>
                    <time className="am-writing-date" dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </time>
                  </div>
                  <h3 className="am-writing-title">{post.title}</h3>
                  {post.description && <p className="am-writing-desc">{post.description}</p>}
                  <div className="am-writing-meta">
                    {post.readingTime && <span className="am-writing-read-time">{post.readingTime}</span>}
                    {post.tags.length > 0 && (
                      <span className="am-writing-tags">
                        {post.tags.slice(0, 3).map((tag) => <span key={tag} className="am-tag">{tag}</span>)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            <Link href="/writings" className="am-section-link">
              View all writings &rarr;
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}