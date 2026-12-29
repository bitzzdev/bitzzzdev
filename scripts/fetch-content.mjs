/**
 * Build-time content fetcher.
 *
 * Clones the bitzzdev/dns asset repository at build time and reads
 * gallery.json from it. Copies gallery images into the portfolio's
 * public/gallery/ directory so they are served statically — no runtime
 * fetch calls, no serverless CPU fluid for content loading.
 *
 * Writings are still fetched from Substack at build time.
 * Safe to run in CI and locally. Network failures are warned, not fatal —
 * pages fall back to empty arrays so the build never breaks.
 */
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import os from 'os';

const DNS_REPO = 'https://github.com/bitzzdev/dns.git';
const DNS_REPO_BRANCH = 'prod';
const OUT_DIR = path.join(process.cwd(), 'public', 'content');
const GALLERY_PUBLIC_DIR = path.join(process.cwd(), 'public', 'gallery');

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

function titleCase(s) {
  return s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/** Extract the real publish date from Substack content. */
function extractPublishDate(text) {
  if (!text) return undefined;
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}/);
  if (isoMatch) return isoMatch[1];
  const gmtMatch = text.match(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT/);
  if (gmtMatch) return new Date(gmtMatch[0]).toISOString().slice(0, 10);
  return undefined;
}

/** Fetch the Substack feed (via r.jina.ai reader proxy) and return post metadata. */
async function fetchSubstackPosts() {
  const SUBSTACK_BASE = 'https://bitzzdev.substack.com';
  const res = await fetch(`https://r.jina.ai/${SUBSTACK_BASE}/feed`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return [];
  const text = await res.text();
  const posts = [];
  const postBlocks = text.split(/\n(?=### \[)/);
  for (const block of postBlocks) {
    if (!block.trim()) continue;
    const titleMatch = block.match(/### \[([^\]]+)\]\(([^)]+)\)/);
    if (!titleMatch) continue;
    const title = titleMatch[1].trim();
    const url = titleMatch[2].trim();
    const descMatch = block.match(/\]\([^)]+\)\n\n([\s\S]*?)\n\n\[https?/);
    const description = descMatch ? descMatch[1].trim() : undefined;
    const date = extractPublishDate(description) || extractPublishDate(block) || new Date().toISOString().slice(0, 10);
    const id = url.replace(/^https?:\/\/[^/]+\//, '').replace(/^p\//, '').replace(/\/$/, '') || url;
    posts.push({ id, title, description, date, url });
  }
  return posts;
}

/** Fetch the full content of a single Substack post via the reader proxy. */
async function fetchSubstackPost(slug) {
  const postUrl = `https://bitzzdev.substack.com/p/${slug}`;
  const res = await fetch(`https://r.jina.ai/${postUrl}`, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)' },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const text = await res.text();
  const titleFromHeader = text.match(/^Title:\s*(.+)$/m);
  const titleMatch = text.match(/^# (.+)$/m);
  const title = titleFromHeader ? titleFromHeader[1].trim() : titleMatch ? titleMatch[1].trim() : titleCase(slug);
  const date = extractPublishDate(text) || new Date().toISOString().slice(0, 10);
  const lines = text.split('\n');
  const contentLines = lines.filter(line =>
    !line.startsWith('URL Source:') &&
    !line.startsWith('Warning:') &&
    !line.startsWith('Markdown Content:') &&
    !line.startsWith('Title:')
  );
  let content = contentLines.join('\n').trim();
  const descMatch = content.match(/^([^\n]{10,300})$/m);
  const description = descMatch ? descMatch[1].trim() : undefined;
  return { title, content, description, date };
}

/**
 * Clone the bitzzdev/dns repo into a temp directory and return the path.
 * Uses GITHUB_TOKEN if available (needed once the dns repo is private).
 */
function isLocalDnsUrl(url) {
  return url && !url.includes('vercel.app') && !url.includes('github.com') && !url.includes('gitlab.com');
}

function cloneDnsRepo() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitz-dns-'));
  const auth = process.env.GH_TOKEN || process.env.GITHUB_TOKEN
    ? `https://x-access-token:${process.env.GH_TOKEN || process.env.GITHUB_TOKEN}@github.com/bitzzdev/dns.git`
    : DNS_REPO;
  try {
    execSync(`git clone --depth 1 --branch ${DNS_REPO_BRANCH} ${auth} ${tmpDir}`, {
      stdio: 'pipe',
      timeout: 120000,
    });
    console.log(`✓ cloned bitzzdev/dns (branch ${DNS_REPO_BRANCH}) to ${tmpDir}`);
    return tmpDir;
  } catch (e) {
    console.warn('✗ failed to clone bitzzdev/dns:', e.message);
    return null;
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(GALLERY_PUBLIC_DIR, { recursive: true });

  // --- Gallery ---
  // Use DNS_DEPLOYMENT_URL when it points to a local/test server (not production Vercel)
  const dnsUrl = process.env.DNS_DEPLOYMENT_URL || '';
  const useLocalDns = isLocalDnsUrl(dnsUrl);

  let dnsDir = null;
  if (!useLocalDns) {
    dnsDir = cloneDnsRepo();
  }

  if (useLocalDns) {
    try {
      const gallery = await fetchJSON(dnsUrl.replace(/\/$/, '') + '/gallery.json');
      const images = (gallery.images || []).map(img => {
        if (img.url && img.url.includes('/public/images/')) {
          const name = img.url.split('/public/images/').pop();
          img.url = `/gallery/${name}`;
        }
        return img;
      });
      fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images }, null, 2));
      console.log(`✓ gallery.json saved from local DNS (${images.length} images)`);
    } catch (e) {
      console.warn('✗ gallery from local DNS failed:', e.message);
      fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images: [] }, null, 2));
    }
  } else if (dnsDir) {
    try {
      const galleryPath = path.join(dnsDir, 'gallery.json');
      const gallery = JSON.parse(fs.readFileSync(galleryPath, 'utf-8'));

      // Rewrite DNS URLs to local /gallery/ paths and copy images
      const images = (gallery.images || []).map(img => {
        const filename = img.filename;
        // Rewrite url from https://dns-umber.vercel.app/public/images/X to /gallery/X
        if (img.url && img.url.includes('/public/images/')) {
          const name = img.url.split('/public/images/').pop();
          img.url = `/gallery/${name}`;
        }
        return img;
      });

      // Copy image files from dns repo to portfolio public/gallery/
      const dnsImagesDir = path.join(dnsDir, 'public', 'images');
      if (fs.existsSync(dnsImagesDir)) {
        const files = fs.readdirSync(dnsImagesDir);
        for (const file of files) {
          const src = path.join(dnsImagesDir, file);
          const dest = path.join(GALLERY_PUBLIC_DIR, file);
          try {
            fs.copyFileSync(src, dest);
          } catch {
            // ignore individual copy failures
          }
        }
        console.log(`✓ copied ${files.length} gallery images to public/gallery/`);
      }

      fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images }, null, 2));
      console.log(`✓ gallery.json saved from dns repo (${images.length} images)`);
    } catch (e) {
      console.warn('✗ gallery from dns repo failed:', e.message);
      fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images: [] }, null, 2));
    }
  } else {
    console.warn('✗ dns repo not available, writing empty gallery');
    fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images: [] }, null, 2));
  }

  // --- Notifications ---
  if (useLocalDns) {
    try {
      const notifications = await fetchJSON(dnsUrl.replace(/\/$/, '') + '/notifications.json');
      fs.writeFileSync(path.join(OUT_DIR, 'notifications.json'), JSON.stringify(notifications, null, 2));
      const count = notifications.notifications ? notifications.notifications.length : 0;
      console.log(`✓ notifications.json saved from local DNS (${count} notices)`);
    } catch (e) {
      console.warn('✗ notifications from local DNS failed:', e.message);
    }
  } else if (dnsDir) {
    try {
      const notifPath = path.join(dnsDir, "notifications.json");
      if (fs.existsSync(notifPath)) {
        const notifications = JSON.parse(fs.readFileSync(notifPath, "utf-8"));
        fs.writeFileSync(path.join(OUT_DIR, "notifications.json"), JSON.stringify(notifications, null, 2));
        const count = notifications.notifications ? notifications.notifications.length : 0;
        console.log(`✓ notifications.json saved from dns repo (${count} notices)`);
      }
    } catch {
      console.warn("✗ notifications fetch failed");
    }
  }

  // Clean up temp dns repo
  if (dnsDir) {
    try { fs.rmSync(dnsDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }

  // --- Writings ---
  let writings;
  if (useLocalDns) {
    try {
      writings = await fetchJSON(dnsUrl.replace(/\/$/, '') + '/writings.json');
      console.log(`✓ writings.json saved from local DNS (${writings.posts?.length || 0} posts)`);
    } catch (e) {
      console.warn('✗ writings from local DNS failed:', e.message);
      writings = null;
    }
  }

  if (!writings) {
    // --- Writings from Substack ---
    try {
      const posts = await fetchSubstackPosts();
      const enriched = [];
      for (const p of posts) {
        let post = {
          slug: p.id,
          title: p.title,
          description: p.description,
          category: 'substack',
          tags: ['substack'],
          date: p.date,
          published: true,
          content: p.description ?? '',
          url: p.url,
        };
        if (p.url && p.url.includes('substack.com')) {
          try {
            const full = await fetchSubstackPost(p.id);
            if (full) {
              post = { ...post, title: full.title, content: full.content, description: full.description ?? post.description, date: full.date };
            }
          } catch { /* keep feed data */ }
        }
        enriched.push(post);
      }
      writings = { posts: enriched };
      console.log(`✓ writings.json from Substack (${enriched.length} posts)`);
    } catch (e) {
      console.warn('✗ writings fetch failed:', e.message);
      writings = { posts: [] };
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, 'writings.json'), JSON.stringify(writings, null, 2));
  console.log('✓ content fetch complete');
}

main().catch(e => { console.error('fetch-content fatal:', e); process.exit(1); });
