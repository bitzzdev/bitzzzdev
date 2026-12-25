
import { galleryPath } from "@/lib/gallery-path";
import { getPublicRepos } from "@/lib/github";
import { getGalleryImages, getWritingPosts, dnsUrl } from "@/lib/content";
import Link from "next/link";
import AsciiWorkGrid from "@/components/AsciiWorkGrid";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ContactForm from "@/components/ContactForm";
import CpuAsciiArt from "@/components/CpuAsciiArt";
import AboutHalftoneImage from "@/components/AboutHalftoneImage";
import GalleryImage from "@/components/GalleryImage";
import MinimalSkillsList from "@/components/MinimalSkillsList";
import { ContributionGraph } from "@/components/devgraph/ContributionGraph";
import { getContributionGraphData } from "@/lib/contributions";
import type { Metadata } from "next";

import JsonLd from "@/components/JsonLd";

const CANONICAL_URL = "https://bitz.is-a.dev";
const PORTRAIT_URL = "https://ipfhkjeedqyo2rxr.public.blob.vercel-storage.com/me.jpg";
const homeTitle = "Dev Borah (Bitupan Borah) | Software Developer in Assam";
const homeDescription = "Explore open-source projects, Linux tools and writing by Dev Borah (Bitupan Borah), a software developer from Lakhimpur, Assam, India.";

// Structured Data (JSON-LD) graph conforming to Schema.org standards
const personJsonLd = {
  "@type": "Person",
  "@id": `${CANONICAL_URL}/#person`,
  "name": "Dev Borah",
  "givenName": "Dev",
  "familyName": "Borah",
  "alternateName": [
    "Bitupan Borah",
    "Bitz",
    "bitzzdev",
    "bitzzzdev"
  ],
  "birthDate": "2008-08-25",
  "gender": "Male",
  "nationality": {
    "@type": "Country",
    "name": "India"
  },
  "homeLocation": {
    "@type": "Place",
    "name": "Lakhimpur, Assam, India"
  },
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Lakhimpur",
    "addressRegion": "Assam",
    "addressCountry": "India"
  },
  "url": CANONICAL_URL,
  "alumniOf": [
    {
      "@type": "EducationalOrganization",
      "name": "High School (Lakhimpur, Assam)",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Lakhimpur",
        "addressRegion": "Assam",
        "addressCountry": "India"
      }
    }
  ],
  "hasCredential": [
    {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "High School Diploma / Secondary Education",
      "name": "High School Completion (Completed Feb 2026)",
      "dateCreated": "2026-02",
      "recognizedBy": {
        "@type": "EducationalOrganization",
        "name": "Secondary Education Board, Lakhimpur, Assam, India"
      }
    }
  ],
  "affiliation": [
    {
      "@type": "EducationalOrganization",
      "name": "Higher Secondary (Computer Science)",
      "description": "Currently pursuing Higher Secondary education with Computer Science in Lakhimpur, Assam, India",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Lakhimpur",
        "addressRegion": "Assam",
        "addressCountry": "India"
      }
    }
  ],
  "image": {
    "@type": "ImageObject",
    "@id": `${CANONICAL_URL}/#primaryimage`,
    "url": PORTRAIT_URL,
    "contentUrl": PORTRAIT_URL,
    "caption": "Dev Borah (Bitupan Borah), Software Developer",
    "width": 1215,
    "height": 1295
  },
  "email": "bitzzdev@gmail.com",
  "jobTitle": "Software Developer",
  "worksFor": {
    "@type": "Organization",
    "@id": `${CANONICAL_URL}/xeh#org`,
    "name": "XEH",
    "alternateName": "XEHhq",
    "url": "https://xeh.devs.surf"
  },
  "description": "Dev Borah (legal name Bitupan Borah, online as Bitz and @bitzzdev) is a software developer and systems creator from Lakhimpur, Assam, India.",
  "sameAs": [
    "https://github.com/bitzzzdev",
    "https://github.com/bitzzdev",
    "https://modrinth.com/user/bitzzdev",
    "https://www.threads.com/@bitzzdev",
    "https://gitlab.com/bitzzdev",
    "https://ko-fi.com/bitzzdev",
    "https://www.reddit.com/user/bitzzdev/",
    "https://x.com/bitzzdev",
    "https://www.linkedin.com/in/bitzzdev/",
    "https://orcid.org/0009-0004-2013-2999",
    "https://instagram.com/bitzzdev",
    "https://www.youtube.com/@bitzzzdev"
  ],
  "@reverse": { "creator": [
    {
      "@type": "SoftwareSourceCode",
      "name": "DEVos",
      "codeRepository": "https://gitlab.com/bitzzdev/devOs",
      "programmingLanguage": "Python",
      "description": "Early native Linux project for the Realme C11 2021 (RMX3231): research, kernel/firmware analysis, boot/initramfs work, and custom Linux userspace."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "quickShelf",
      "codeRepository": "https://gitlab.com/bitzzdev/quickShelf",
      "programmingLanguage": "Rust",
      "description": "Rust-based Wayland desktop widget and Waybar popover for pinned app shortcuts, image drop previews, and quick access to media and launcher actions."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "devSubstrate",
      "codeRepository": "https://gitlab.com/bitzzdev/devSubstrate",
      "programmingLanguage": "Shell",
      "description": "A research substrate for modern engineering: AI API architectures, terminal-native agents, and OS repair notes."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "devLauncher",
      "codeRepository": "https://gitlab.com/bitzzdev/devLauncher",
      "programmingLanguage": "Kotlin",
      "description": "Minimal Launcher for Android designed to reduce screen time with keyboard-driven access."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "bitzdots",
      "codeRepository": "https://gitlab.com/bitzzdev/bitzdots",
      "programmingLanguage": "Shell",
      "description": "Lean Arch Linux Hyprland dotfiles with automatic wallust theming and low-end optimization."
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "oha",
      "codeRepository": "https://gitlab.com/bitzzdev/oha",
      "programmingLanguage": "C",
      "description": "Terminal-based fullscreen text editor written in C with syntax highlighting and file manager."
    }
  ] },
  "knowsAbout": [
    "Rust",
    "Rust (Programming Language)",
    "TypeScript",
    "Next.js",
    "React",
    "C++",
    "C (Programming Language)",
    "Python",
    "JavaScript",
    "Java",
    "Arch Linux",
    "Linux",
    "Hyprland",
    "Fish Shell",
    "Bash Scripting",
    "Azure VPS",
    "Microsoft Azure",
    "Firebase",
    "Cloud Infrastructure",
    "Google Cloud Shell",
    "Zed Editor",
    "Neovim",
    "Git",
    "GitHub",
    "Systems Programming",
    "Command Line Interface (CLI)",
    "Web Performance Optimization"
  ],
  "mainEntityOfPage": {
    "@type": "ProfilePage",
    "@id": `${CANONICAL_URL}/#profilepage`
  }
};

const brandJsonLd = {
  "@type": "Brand",
  "@id": `${CANONICAL_URL}/#brand`,
  "name": "Bitz",
  "alternateName": ["bitzzdev", "Dev Borah"],
  "url": CANONICAL_URL,
  "logo": `${CANONICAL_URL}/favicon.png`,
  "founder": {
    "@id": `${CANONICAL_URL}/#person`
  }
};

const websiteJsonLd = {
  "@type": "WebSite",
  "@id": `${CANONICAL_URL}/#website`,
  "url": CANONICAL_URL,
  "name": "Bitz: Dev Borah",
  "alternateName": [
    "bitz.is-a.dev",
    "Dev Borah Portfolio",
    "Bitupan Borah Portfolio",
    "bitzzdev"
  ],
  "description": "Official personal website and developer portfolio of Dev Borah (Bitupan Borah), software developer and open source creator.",
  "publisher": {
    "@id": `${CANONICAL_URL}/#person`
  },
  "inLanguage": "en"
};

const profilePageJsonLd = {
  "@type": "ProfilePage",
  "@id": `${CANONICAL_URL}/#profilepage`,
  "url": CANONICAL_URL,
  "name": "Dev Borah (Bitupan Borah) | Software Developer in Assam",
  "isPartOf": {
    "@id": `${CANONICAL_URL}/#website`
  },
  "about": {
    "@id": `${CANONICAL_URL}/#person`
  },
  "mainEntity": {
    "@id": `${CANONICAL_URL}/#person`
  },
  "primaryImageOfPage": {
    "@id": `${CANONICAL_URL}/#primaryimage`
  }
};

const schemaGraph = {
  "@context": "https://schema.org",
  "@graph": [personJsonLd, brandJsonLd, websiteJsonLd, profilePageJsonLd]
};

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: {
    canonical: "https://bitz.is-a.dev",
  },
  openGraph: {
    images: [{ url: PORTRAIT_URL, width: 1215, height: 1295, alt: "Dev Borah (Bitupan Borah), Software Developer" }],
    type: "profile",
    locale: "en_US",
    url: "https://bitz.is-a.dev",
    siteName: "Bitz: Dev Borah",
    title: homeTitle,
    description: homeDescription,
    firstName: "Dev",
    lastName: "Borah",
    username: "bitzzdev",
    gender: "male",
  },
  twitter: {
    images: [{ url: PORTRAIT_URL, width: 1215, height: 1295, alt: "Dev Borah (Bitupan Borah), Software Developer" }],
    card: "summary_large_image",
    site: "@bitzzdev",
    creator: "@bitzzdev",
    title: homeTitle,
    description: homeDescription,
  },
};

export default async function Home() {
  const repos = await getPublicRepos();
  const galleryImages = (await getGalleryImages()).filter((img) => !img.hidden && !img.filename.startsWith("."));
  const writingPosts = (await getWritingPosts(true)).filter((post) => !post.hidden && !post.slug.startsWith("."));
  const contributionData = await getContributionGraphData();

  return (
    <>
      <JsonLd data={schemaGraph} />
      {/* Structural side rails (faint vertical lines that run the full page height) */}
      <div className="rails" aria-hidden="true" />

      <SiteHeader base="" />

      <main>
        {/* Hero section */}
        <section className="hero" id="top">
          <div className="hero__wrap">
            <div className="hero__slider-wrap">
              <CpuAsciiArt />
            </div>

            <div className="hero__textblock">
              <div className="hero__textrow">
                <div>
                  <h1 className="hero__title">
                    Dev Borah (Bitupan Borah)
                  </h1>
                  <p className="hero__subtitle">
                    I’m a software developer from Lakhimpur, Assam, India. I build
                    open-source Linux tools, web platforms and systems software.
                  </p>
                  <p className="hero__subtitle">
                    <Link
                      href="/xeh"
                      className="hero__xeh-link"
                      aria-label="Joined Forces with XEH - view full dossier"
                    >
                      <span className="hero__xeh-shine">Joined Forces with XEH</span>
                    </Link>
                  </p>
                </div>

                <div className="hero__ctas">
                  <a className="hero__cta-primary" href="#contact">
                    <span className="hero__cta-primary-label">Transmit terminal</span>
                  </a>
                  <a className="hero__cta-secondary" href="#work">
                    Explore work
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Selected work section */}
        <section className="am-section" id="work" aria-labelledby="work-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/PORTFOLIO</span>
              <h2 className="am-h2" id="work-heading">Selected projects ({repos.length})</h2>
              <p className="am-desc">Featured open-source repositories and production web platforms.</p>
            </div>
            <AsciiWorkGrid initialRepos={repos} />
          </div>
        </section>

        {/* Gallery section */}
        {galleryImages.length > 0 && (
          <section className="am-section" id="gallery" aria-labelledby="gallery-heading">
            <div className="am-inner">
              <div className="am-section-head">
                <span className="am-eyebrow">/VISUAL ARCHIVE</span>
                <h2 className="am-h2" id="gallery-heading">Gallery ({galleryImages.length})</h2>
                <p className="am-desc">Photos, screenshots, and diagrams from my projects and experiments.</p>
              </div>
              <div className="am-gallery-preview">
                {galleryImages.slice(0, 4).map((image) => (
                  <Link key={image.filename} href={galleryPath(image.filename)} className="am-gallery-item">
                    <GalleryImage
                      src={dnsUrl(image.url) || `/gallery/${image.filename}`}
                      alt={image.title}
                      placement="home"
                    />
                    <div className="am-gallery-overlay">
                      <span className="am-gallery-title">{image.title}</span>
                      {image.category && <span className="am-gallery-category">{image.category}</span>}
                    </div>
                  </Link>
                ))}
              </div>
              <Link href="/gallery" className="am-section-link">
                View all gallery images &rarr;
              </Link>
            </div>
          </section>
        )}

        {/* Writings section */}
        {writingPosts.length > 0 && (
          <section className="am-section" id="writings" aria-labelledby="writings-heading">
            <div className="am-inner">
              <div className="am-section-head">
                <span className="am-eyebrow">/WRITINGS</span>
                <h2 className="am-h2" id="writings-heading">Writings ({writingPosts.length})</h2>
                <p className="am-desc">I write on health, mental health, computer science, and whatever else I find worth writing about.</p>
              </div>
              <div className="am-writings-preview">
                {writingPosts.slice(0, 3).map((post) => (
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
                          {post.tags.slice(0, 3).map(tag => <span key={tag} className="am-tag">{tag}</span>)}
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
        )}

        {/* About section */}
        <section className="am-section" id="about" aria-labelledby="about-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/IDENTITY</span>
              <h2 className="am-h2" id="about-heading">About the developer</h2>
              <p className="am-desc">Origin, technical philosophy, and verifiable creator dossier.</p>
            </div>

            <div className="about-grid">
              <div className="about-bio">
                <p>
                  Hey, I&apos;m Dev Borah (legally Bitupan Borah, known online as @bitzzdev). Honestly, I became a developer because I just really love computer stuff.
                  Ever since I first touched a computer, tinkering with software, understanding how systems work under the hood,
                  and building open-source projects from scratch has been what excites me every day. That&apos;s the simple truth.
                </p>
                <p>
                  I love clean code, lightning-fast interfaces, and getting rid of unnecessary bloat. Whether it&apos;s
                  crafting responsive web applications, configuring cloud infrastructure with Azure VPS and Firebase,
                  designing developer tools, or optimizing performance so things load instantly,
                  I treat every project as something to build with genuine care, technical discipline, and craft.
                </p>
                <p style={{ color: "var(--text-50)", fontSize: "14px", marginTop: "24px" }}>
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
                    <a href="https://github.com/bitzzzdev" target="_blank" rel="me noreferrer">@bitzzzdev</a>{" "}
                    <span className="dossier-val--muted">/</span>{" "}
                    <a href="https://github.com/bitzzdev" target="_blank" rel="me noreferrer">@bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">GitLab</span>
                  <span className="dossier-val">
                    <a href="https://gitlab.com/bitzzdev" target="_blank" rel="me noreferrer">@bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">Ko-fi</span>
                  <span className="dossier-val">
                    <a href="https://ko-fi.com/bitzzdev" target="_blank" rel="me noreferrer">bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">Modrinth</span>
                  <span className="dossier-val">
                    <a href="https://modrinth.com/user/bitzzdev" target="_blank" rel="me noreferrer">bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">Reddit</span>
                  <span className="dossier-val">
                    <a href="https://www.reddit.com/user/bitzzdev/" target="_blank" rel="me noreferrer">u/bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">X / Twitter</span>
                  <span className="dossier-val">
                    <a href="https://x.com/bitzzdev" target="_blank" rel="me noreferrer">@bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">LinkedIn</span>
                  <span className="dossier-val">
                    <a href="https://www.linkedin.com/in/bitzzdev/" target="_blank" rel="me noreferrer">bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">ORCID</span>
                  <span className="dossier-val">
                    <a href="https://orcid.org/0009-0004-2013-2999" target="_blank" rel="me noreferrer">0009-0004-2013-2999</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">Instagram</span>
                  <span className="dossier-val">
                    <a href="https://instagram.com/bitzzdev" target="_blank" rel="me noreferrer">@bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">Threads</span>
                  <span className="dossier-val">
                    <a href="https://www.threads.com/@bitzzdev" target="_blank" rel="me noreferrer">@bitzzdev</a>
                  </span>
                </div>
                <div className="dossier-item">
                  <span className="dossier-label">YouTube</span>
                  <span className="dossier-val">
                    <a href="https://www.youtube.com/@bitzzzdev" target="_blank" rel="me noreferrer">@bitzzzdev</a>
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

              <MinimalSkillsList />
            </div>
          </div>
        </section>

        <ContributionGraph {...contributionData} />

        {/* Services section */}
        <section className="am-section" id="services" aria-labelledby="services-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/CAPABILITIES</span>
              <h2 className="am-h2" id="services-heading">Services &amp; capabilities</h2>
              <p className="am-desc">Direct technical offerings engineered for fast turnarounds and durability.</p>
            </div>

            <div className="am-flow">
              <div className="am-flow-row">
                <span className="am-flow-num">01</span>
                <span className="am-flow-title">Custom Web Applications</span>
                <p className="am-flow-desc">
                  Interactive Single Page Applications &amp; fullstack platforms tailored with modern JavaScript ecosystems,
                  Firebase backends, and cloud infrastructure. Engineered for speed, durability, and fault tolerance.
                </p>
              </div>

              <div className="am-flow-row">
                <span className="am-flow-num">02</span>
                <span className="am-flow-title">UI/UX Systems &amp; Interfaces</span>
                <p className="am-flow-desc">
                  Responsive architectures with fluid ergonomics, cohesive color systems, and optimal conversion journeys.
                  Crafted with attention to micro-interactions and accessibility.
                </p>
              </div>

              <div className="am-flow-row">
                <span className="am-flow-num">03</span>
                <span className="am-flow-title">Performance &amp; SEO Auditing</span>
                <p className="am-flow-desc">
                  Eliminating script bloat and optimizing network waterfalls. Thorough Core Web Vital compliance
                  to rank your services at the top of search indexes and guarantee sub-second load times.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Process section */}
        <section className="am-section" id="process" aria-labelledby="process-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/METHODOLOGY</span>
              <h2 className="am-h2" id="process-heading">How we build together</h2>
              <p className="am-desc">Three structured phases to go from blueprint to deployment.</p>
            </div>

            <div className="am-flow">
              <div className="am-flow-row">
                <span className="am-flow-num">01</span>
                <span className="am-flow-title">Discovery</span>
                <p className="am-flow-desc">
                  We review your brand, audience, and architectural goals to understand what makes your solution unique
                  and how to position you for lasting defensibility.
                </p>
              </div>

              <div className="am-flow-row">
                <span className="am-flow-num">02</span>
                <span className="am-flow-title">Strategy</span>
                <p className="am-flow-desc">
                  We craft a concise technical roadmap aligning your digital interface with business targets,
                  ensuring every engineering decision directly compounds revenue and performance.
                </p>
              </div>

              <div className="am-flow-row">
                <span className="am-flow-num">03</span>
                <span className="am-flow-title">Execution</span>
                <p className="am-flow-desc">
                  We build with absolute precision, combining clean and tested code with thoughtful design
                  to deploy experiences that impress and convert.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Benchmarks section */}
        <section className="am-section" id="metrics" aria-labelledby="metrics-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/VERIFICATION</span>
              <h2 className="am-h2" id="metrics-heading">Performance benchmarks</h2>
              <p className="am-desc">Empirical standards upheld across production deployments.</p>
            </div>

            <div className="am-table-wrap">
              <table className="am-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>Benchmark</th>
                    <th>Engineering Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Satisfaction</td>
                    <td>100%</td>
                    <td>Dedicated high-end support and precise engineering.</td>
                  </tr>
                  <tr>
                    <td>Deployments</td>
                    <td>40+</td>
                    <td>From high-performance SaaS platforms to custom commerce architectures and Azure VPS environments.</td>
                  </tr>
                  <tr>
                    <td>Load Speed</td>
                    <td>3x Boost</td>
                    <td>Lightweight build tooling, code splitting, zero excess dependency trees.</td>
                  </tr>
                  <tr>
                    <td>Uptime &amp; Support</td>
                    <td>24/7</td>
                    <td>Direct communication channels, rapid iteration cycles.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Contact transmission terminal */}
        <section className="am-section" id="contact" aria-labelledby="contact-heading">
          <div className="am-inner">
            <div className="am-section-head">
              <span className="am-eyebrow">/DISPATCH</span>
              <h2 className="am-h2" id="contact-heading">Transmission terminal</h2>
              <p className="am-desc">Direct line for contracts, audits, and engineering partnerships.</p>
            </div>

            <div className="am-contact-box">
              <p className="am-contact-intro">
                Have a project in mind, an existing codebase in need of optimization, or a contract to discuss?
                Transmit your briefing below or ping directly at <a href="mailto:bitzzdev@gmail.com">bitzzdev@gmail.com</a>.
              </p>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
