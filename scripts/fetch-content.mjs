/**
 * Build-time content fetcher.
 *
 * Fetches gallery.json and writings.json from the DNS deployment (or Substack
 * fallback for writings) and writes them to public/content/ so that pages can
 * read from static files at runtime instead of making serverless fetch calls.
 * This eliminates all runtime CPU fluid usage for content loading.
 *
 * Safe to run in CI and locally. Network failures are warned, not fatal —
 * pages fall back to empty arrays so the build never breaks on a DNS outage.
 */
import fs from 'fs';
import path from 'path';

const DNS_URL = process.env.DNS_DEPLOYMENT_URL || 'https://dns-umber.vercel.app';
const OUT_DIR = path.join(process.cwd(), 'public', 'content');

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

function titleCase(s) {
  return s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/**
 * Extract the real publish date from Substack content.
 * Tries ISO format (Published Time: 2026-12-26T09:16:35+00:00),
 * then "Day, DD Mon YYYY" GMT format, falls back to undefined.
 */
function extractPublishDate(text) {
  if (!text) return undefined;
  // ISO format: Published Time: 2026-12-26T09:16:35+00:00
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}:\d{2}/);
  if (isoMatch) return isoMatch[1];
  // GMT format: Mon, 26 Dec 2026 09:16:35 GMT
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
    // Prefer the real publish date from the description, fall back to GMT, then today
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
  // Prefer real publish date from content, fall back to GMT regex, then today
  const date = extractPublishDate(text) || extractPublishDateFromGMT(text) || new Date().toISOString().slice(0, 10);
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

function extractPublishDateFromGMT(text) {
  const gmtMatch = text.match(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT/);
  if (gmtMatch) return new Date(gmtMatch[0]).toISOString().slice(0, 10);
  return undefined;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  // --- Gallery ---
  try {
    const gallery = await fetchJSON(`${DNS_URL}/gallery.json`);
    fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify(gallery, null, 2));
    const count = gallery.images ? gallery.images.length : 0;
    console.log(`✓ gallery.json saved (${count} images)`);
  } catch (e) {
    console.warn('✗ gallery fetch failed:', e.message);
    fs.writeFileSync(path.join(OUT_DIR, 'gallery.json'), JSON.stringify({ images: [] }, null, 2));
  }

  // --- Writings ---
  let writings;
  try {
    writings = await fetchJSON(`${DNS_URL}/writings.json`);
    console.log(`✓ writings.json from DNS`);
  } catch {
    console.log('DNS writings.json not available, fetching from Substack...');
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
  }
  fs.writeFileSync(path.join(OUT_DIR, 'writings.json'), JSON.stringify(writings, null, 2));
  console.log('✓ content fetch complete');
}

main().catch(e => { console.error('fetch-content fatal:', e); process.exit(1); });
