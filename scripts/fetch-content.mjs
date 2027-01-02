import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import os from 'os';
import matter from 'gray-matter';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { unified } from 'unified';
import remarkParse from 'remark-parse';

const DNS_REPO = 'https://github.com/bitzzdev/dns.git';
const DNS_REPO_BRANCH = process.env.DNS_REPO_BRANCH || 'prod';
const OUT_DIR = path.join(process.cwd(), 'public', 'content');
const GALLERY_PUBLIC_DIR = path.join(process.cwd(), 'public', 'gallery-assets');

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

function cloneDnsRepo(destination) {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  // The repository is public. Use authenticated retry if its visibility changes.
  const args = ['clone', '--quiet', '--depth', '1', '--branch', DNS_REPO_BRANCH, DNS_REPO, destination];
  const options = { stdio: 'ignore', timeout: 120000 };
  try {
    execFileSync('git', args, options);
  } catch {
    if (!token) throw new Error(`Unable to clone bitzzdev/dns (${DNS_REPO_BRANCH})`);
    try {
      execFileSync('git', args, {
        ...options,
        env: {
          ...process.env,
          GIT_CONFIG_COUNT: '1',
          GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
          GIT_CONFIG_VALUE_0: `Authorization: Basic ${Buffer.from(`x-access-token:${token}`).toString('base64')}`,
        },
      });
    } catch {
      throw new Error(`Unable to clone bitzzdev/dns (${DNS_REPO_BRANCH}) with configured credentials`);
    }
  }
  const sha = execFileSync('git', ['-C', destination, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  console.log(`Cloned bitzzdev/dns ${DNS_REPO_BRANCH} at ${sha}`);
}

function installPortfolioAssets(checkout) {
  const source = path.join(checkout, 'public', 'portfolio');
  const ref = process.env.DNS_PORTFOLIO_ASSETS_REF;
  if (ref || !fs.existsSync(source)) {
    // Pin the initial migration until the asset bundle reaches the DNS prod branch.
    const revision = ref || '92f62faeea210c0fb784604e0fd4cb5f9870e424';
    if (!fs.existsSync(path.join(checkout, '.git'))) {
      execFileSync('git', ['init', '--quiet', checkout], { stdio: 'ignore' });
    }
    execFileSync('git', ['-C', checkout, 'fetch', '--quiet', '--depth', '1', DNS_REPO, revision], {
      stdio: 'ignore',
      timeout: 120000,
    });
    const archive = execFileSync('git', ['-C', checkout, 'archive', 'FETCH_HEAD', 'public/portfolio'], {
      maxBuffer: 64 * 1024 * 1024,
    });
    execFileSync('tar', ['-xf', '-', '-C', checkout], { input: archive });
  }
  fs.cpSync(source, path.join(process.cwd(), 'public'), { recursive: true });
  console.log('Installed portfolio asset sources from bitzzdev/dns');
}

function readFeed(dir, name, key) {
  const feed = JSON.parse(fs.readFileSync(path.join(dir, `${name}.json`), 'utf8'));
  if (!Array.isArray(feed[key])) throw new Error(`Invalid ${name}.json in DNS checkout`);
  return feed;
}

function writeFeed(name, feed) {
  fs.writeFileSync(path.join(OUT_DIR, `${name}.json`), JSON.stringify(feed, null, 2));
}

async function optimizeImage(image, filename, input) {
  fs.mkdirSync(GALLERY_PUBLIC_DIR, { recursive: true });
  const metadata = await sharp(input, { animated: true }).metadata();
  const maxWidth = Math.min(metadata.autoOrient.width, 1600);
  const widths = [320, 640, 1024].filter(width => width < maxWidth).concat(maxWidth);
  const outputs = await Promise.all(widths.map(async width => {
    const name = `${filename}-${width}.webp`;
    const info = await sharp(input, { animated: true }).autoOrient().resize({ width, height: 1800, fit: 'inside' })
      .webp({ quality: width <= 640 ? 68 : 76 })
      .toFile(path.join(GALLERY_PUBLIC_DIR, name));
    return { url: `/gallery-assets/${encodeURIComponent(name)}`, width: info.width, height: info.pageHeight ?? info.height };
  }));
  const largest = outputs.at(-1);
  const variants = [...new Map(outputs.map(({ url, width }) => [width, { url, width }])).values()];
  return { ...image, ...largest, variants };
}

async function downloadImage(url, fixtureOrigin) {
  if (url.protocol !== 'https:' && url.origin !== fixtureOrigin) {
    throw new Error(`Unsupported gallery or writing image URL: ${url.origin}`);
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Image download returned HTTP ${response.status} from ${url.origin}`);
  return Buffer.from(await response.arrayBuffer());
}

async function convertWritingImages(writings, fixtureOrigin) {
  const parser = unified().use(remarkParse);
  const optimized = new Map();

  for (const post of writings.posts) {
    if (!post.published || post.hidden || !post.content) continue;
    const tree = parser.parse(post.content);
    const definitions = new Map();
    const images = [];
    function visit(node) {
      if (node.type === 'definition' && !definitions.has(node.identifier)) {
        definitions.set(node.identifier, node.url);
      }
      if (node.type === 'image' || node.type === 'imageReference') images.push(node);
      node.children?.forEach(visit);
    }
    visit(tree);

    for (const node of images.reverse()) {
      const source = node.url ?? definitions.get(node.identifier);
      if (!source) continue;
      const url = new URL(source, post.url || 'https://bitz.is-a.dev');
      if (!optimized.has(url.href)) {
        const filename = `writing-${createHash('sha256').update(url.href).digest('hex').slice(0, 24)}`;
        const input = url.origin === 'https://bitz.is-a.dev'
          ? path.join(process.cwd(), 'public', decodeURIComponent(url.pathname))
          : await downloadImage(url, fixtureOrigin);
        if (typeof input === 'string' && !path.resolve(input).startsWith(path.resolve('public') + path.sep)) {
          throw new Error('Writing image path is outside the public directory');
        }
        optimized.set(url.href, (await optimizeImage({}, filename, input)).url);
      }

      const alt = (node.alt ?? '').replaceAll('\\', '\\\\').replaceAll('[', '\\[').replaceAll(']', '\\]');
      const start = node.position.start.offset;
      const end = node.position.end.offset;
      post.content = post.content.slice(0, start) + `![${alt}](<${optimized.get(url.href)}>)` + post.content.slice(end);
    }
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.rmSync(GALLERY_PUBLIC_DIR, { recursive: true, force: true });
  const fixture = process.env.DNS_CONTENT_FIXTURE_URL;
  let writings;

  if (fixture) {
    const checkout = fs.mkdtempSync(path.join(os.tmpdir(), 'bitz-dns-assets-'));
    try {
      installPortfolioAssets(checkout);
    } finally {
      fs.rmSync(checkout, { recursive: true, force: true });
    }
    const base = new URL(fixture);
    if (base.protocol !== 'http:' || base.hostname !== '127.0.0.1') {
      throw new Error('The DNS content fixture must be a loopback HTTP URL');
    }
    for (const name of ['gallery', 'notifications', 'writings']) {
      const feed = await fetchJSON(new URL(`/${name}.json`, base));
      if (name === 'writings') writings = feed;
      else if (name === 'gallery') {
        const images = await Promise.all(feed.images.map(async image => {
          const source = new URL(image.url);
          return optimizeImage(image, path.basename(image.filename), await downloadImage(source, base.origin));
        }));
        writeFeed(name, { images });
      } else writeFeed(name, feed);
    }
  } else {
    const dnsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bitz-dns-'));
    try {
      cloneDnsRepo(dnsDir);
      installPortfolioAssets(dnsDir);
      const gallery = readFeed(dnsDir, 'gallery', 'images');
      const notifications = readFeed(dnsDir, 'notifications', 'notifications');
      if (fs.existsSync(path.join(dnsDir, 'writings.json'))) {
        writings = readFeed(dnsDir, 'writings', 'posts');
      }

      const images = await Promise.all(gallery.images.filter(image => !image.hidden).map(async image => {
        // Images stored in DNS use its /public/images/ URL or their filename.
        const resource = image.url?.match(/\/public\/images\/([^/?#]+)$/)?.[1];
        const filename = image.filename;
        if (!filename || filename !== path.basename(filename) || filename === '.' || filename === '..') {
          throw new Error('Invalid gallery image filename in DNS checkout');
        }
        const localName = resource ? decodeURIComponent(resource) : filename;
        const local = path.join(dnsDir, 'public', 'images', localName);
        const input = localName === path.basename(localName) && fs.existsSync(local)
          ? local
          : await downloadImage(new URL(image.url));
        return optimizeImage(image, filename, input);
      }));
      writeFeed('gallery', { ...gallery, images });
      writeFeed('notifications', notifications);
      const repos = readFeed(dnsDir, 'repos', 'repos');
      writeFeed('repos', repos);
      console.log(`Prepared ${images.length} gallery entries, ${notifications.notifications.length} notifications and ${repos.repos.length} curated projects from DNS`);
    } finally {
      fs.rmSync(dnsDir, { recursive: true, force: true });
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
  if (!fixture && !writings.posts.length) {
    const dir = path.join(process.cwd(), 'content', 'writings');
    const posts = fs.readdirSync(dir)
      .filter(name => name.endsWith('.md') && !name.startsWith('.'))
      .map(name => {
        const { data, content } = matter(fs.readFileSync(path.join(dir, name), 'utf8'));
        return { ...data, slug: name.slice(0, -3), content };
      });
    writings = { posts };
  }
  await convertWritingImages(writings, fixture ? new URL(fixture).origin : undefined);
  writeFeed('writings', writings);
  console.log('✓ content fetch complete');
}

main().catch(e => { console.error('fetch-content fatal:', e); process.exit(1); });
