/**
 * Scheduled content change detection.
 *
 * Compares current content (Substack feed, DNS gallery/writings, DNS repo commits)
 * against the last known state stored in content-state.json.
 *
 * Outputs (via $GITHUB_OUTPUT):
 *   status=unchanged   -> all fetches OK, no content changed
 *   status=changed     -> all fetches OK, content changed (new state written to
 *                         content-state.new.json; persisted by the workflow only
 *                         after a successful deployment)
 *   status=failed      -> one or more content fetches failed; state NOT updated so
 *                         the next scheduled run retries
 *
 * Exit code is always 0 from this script; the workflow maps status to a red job
 * on failure. content-state.json is intentionally NOT written here so a failed
 * deployment or failed fetch leaves the old state intact for the next retry.
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const STATE_FILE = path.join(process.cwd(), 'content-state.json');
const NEW_STATE_FILE = path.join(process.cwd(), 'content-state.new.json');
const DNS_URL = process.env.DNS_DEPLOYMENT_URL || 'https://dns-umber.vercel.app';
const SUBSTACK_FEED = 'https://r.jina.ai/https://bitzzdev.substack.com/feed';
const DNS_REPO_API = 'https://api.github.com/repos/bitzzdev/dns/commits?per_page=1';

function readState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
  } catch {
    return {
      lastCheck: null,
      writings: { latestSlug: null, latestDate: null, postCount: 0 },
      gallery: { imageCount: 0, checksum: null },
      dnsRepo: { latestCommitSha: null },
    };
  }
}

function writeNewState(state) {
  state.lastCheck = new Date().toISOString();
  fs.writeFileSync(NEW_STATE_FILE, JSON.stringify(state, null, 2) + '\n');
}

function clearNewState() {
  try {
    fs.unlinkSync(NEW_STATE_FILE);
  } catch {
    // no stale temp file to clean
  }
}

function setOutput(name, value) {
  const out = process.env.GITHUB_OUTPUT;
  if (out) {
    fs.appendFileSync(out, `${name}=${value}\n`);
  } else {
    console.log(`::set-output name=${name}::${value}`);
  }
}

async function fetchJSON(url, headers = {}) {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function fetchText(url, headers = {}) {
  const res = await fetch(url, {
    headers: { ...headers },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
}

function checksum(obj) {
  return crypto.createHash('sha256').update(JSON.stringify(obj)).digest('hex');
}

function parseSubstackFeed(text) {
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
    const dateMatch = block.match(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT/);
    const date = dateMatch ? new Date(dateMatch[0]).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
    const id = url.replace(/^https?:\/\/[^/]+\//, '').replace(/^p\//, '').replace(/\/$/, '') || url;
    posts.push({ id, title, description, date, url });
  }
  return posts;
}

async function main() {
  const state = readState();
  let changed = false;
  let fetchFailed = false;
  const reasons = [];
  clearNewState();

  // --- 1. Check Substack writings ---
  try {
    const feedText = await fetchText(SUBSTACK_FEED, {
      'User-Agent': 'Mozilla/5.0 (compatible; bitz-portfolio/1.0; +https://bitz.is-a.dev)',
    });
    const posts = parseSubstackFeed(feedText);
    const latest = posts[0];
    const prev = state.writings;

    if (latest && (prev.latestSlug !== latest.id || prev.latestDate !== latest.date || prev.postCount !== posts.length)) {
      changed = true;
      reasons.push(`writings: new post "${latest.title}" (${latest.id})`);
      state.writings = {
        latestSlug: latest.id,
        latestDate: latest.date,
        postCount: posts.length,
      };
    } else {
      console.log(`writings: no change (${posts.length} posts, latest: ${prev.latestSlug || 'none'})`);
    }
  } catch (e) {
    fetchFailed = true;
    console.warn('writings check failed:', e.message);
  }

  // --- 2. Check DNS gallery + writings ---
  try {
    const gallery = await fetchJSON(`${DNS_URL}/gallery.json`);
    const galleryChecksum = checksum(gallery);
    const imageCount = gallery.images ? gallery.images.length : 0;

    if (state.gallery.checksum !== galleryChecksum || state.gallery.imageCount !== imageCount) {
      changed = true;
      reasons.push(`gallery: ${imageCount} images (checksum changed)`);
      state.gallery = { imageCount, checksum: galleryChecksum };
    } else {
      console.log(`gallery: no change (${imageCount} images)`);
    }

    const writings = await fetchJSON(`${DNS_URL}/writings.json`);
    const writingsChecksum = checksum(writings);
    const postCount = writings.posts ? writings.posts.length : 0;

    if (state.dnsRepo.latestCommitSha === null) {
      // First run - just record
      console.log(`dns writings: initial state (${postCount} posts)`);
    } else if (writingsChecksum !== checksum({ posts: state.writings })) {
      // Compare via writings state already captured from Substack
      console.log(`dns writings: ${postCount} posts`);
    }
  } catch (e) {
    fetchFailed = true;
    console.warn('DNS content check failed:', e.message);
  }

  // --- 3. Check DNS repo commits ---
  try {
    const commits = await fetchJSON(DNS_REPO_API, {
      'User-Agent': 'bitz-portfolio-scheduled-check',
    });
    const latestSha = commits[0]?.sha;

    if (latestSha && state.dnsRepo.latestCommitSha !== latestSha) {
      changed = true;
      reasons.push(`dns repo: new commit ${latestSha.slice(0, 7)}`);
      state.dnsRepo.latestCommitSha = latestSha;
    } else {
      console.log(`dns repo: no change (${latestSha?.slice(0, 7) || 'none'})`);
    }
  } catch (e) {
    fetchFailed = true;
    console.warn('dns repo commit check failed:', e.message);
  }

  // A fetch failure means we cannot trust the comparison, so do not persist
  // any state. The workflow will mark the run red and the next run retries.
  if (fetchFailed) {
    setOutput('status', 'failed');
    console.log('FETCH_FAILED: one or more content fetches failed; state not updated.');
    process.exit(0);
  }

  if (changed) {
    setOutput('status', 'changed');
    setOutput('reasons', reasons.join('; '));
    writeNewState(state);
    console.log(`CHANGES DETECTED: ${reasons.join('; ')}`);
    process.exit(0);
  } else {
    setOutput('status', 'unchanged');
    console.log('No changes detected.');
    process.exit(0);
  }
}

main().catch(e => {
  console.error('Fatal:', e.message);
  setOutput('status', 'failed');
  process.exit(0);
});
