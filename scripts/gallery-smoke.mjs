import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const original = '/gallery-assets/test-0.jpg-1280.webp';
const secondImage = '/gallery-assets/test-1.jpg-320.webp';
const site = 'http://127.0.0.1:3091';
const description = 'A long caption with the full text available on the detail page.';
const images = [original, secondImage].map((url, index) => ({
  filename: `test-${index}.jpg`,
  title: `Test image ${index}`,
  description,
  category: 'photography',
  date: '2026-01-01',
  tags: [],
  url,
}));

const posts = ['first-note', 'second-note'].map(slug => ({
  slug, title: 'Same title', category: 'Engineering', date: '2026-01-01',
  published: true, tags: [], content: 'Example post.',
}));

const notifications = [
  { id: 'expired', name: 'Expired test notice', description: 'Hidden.', active: true, expiresOn: '2000-01-01' },
  { id: 'new-post', name: 'New post', description: 'Read the latest update.', active: true },
  { id: 'inactive', name: 'Inactive test notice', description: 'Hidden.', active: false },
];

const fixture = createServer(async (req, res) => {
  if (req.url === '/source.jpg') {
    res.setHeader('Content-Type', 'image/jpeg');
    res.end(await readFile('public/me.jpg'));
    return;
  }
  res.setHeader('Content-Type', 'application/json');
  const source = `http://127.0.0.1:${fixture.address().port}/source.jpg`;
  const gallery = { images: images.map(image => ({ ...image, url: source })) };
  const writings = { posts: posts.map(post => ({ ...post, content: `${post.content}\n\n![Example photograph](${source})` })) };
  res.end(JSON.stringify(req.url === '/gallery.json' ? gallery : req.url === '/notifications.json' ? { notifications } : writings));
});
let next;

before(async () => {
  fixture.listen(0, '127.0.0.1');
  await once(fixture, 'listening');
  const options = {
    env: {
      ...process.env,
      GITHUB_CONTRIBUTIONS_TOKEN: '',
      GITHUB_TOKEN: '',
      DNS_CONTENT_FIXTURE_URL: `http://127.0.0.1:${fixture.address().port}`,
    },
    stdio: 'inherit',
  };
  const build = spawn('npm', ['run', 'build'], options);
  const [buildStatus] = await once(build, 'exit');
  assert.equal(buildStatus, 0, 'Next.js build failed');

  next = spawn(process.execPath, [
    'scripts/serve-export.mjs', '3091',
  ], options);

  for (let attempt = 0; attempt < 60 && next.exitCode === null; attempt++) {
    try {
      await fetch(`${site}/gallery`);
      return;
    } catch {
      await delay(250);
    }
  }
  assert.fail('Next.js did not start');
});

after(() => {
  next?.kill();
  fixture.close();
});

async function page(path) {
  const response = await fetch(`${site}${path}`, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200);
  return response.text();
}

test('gallery cards use responsive thumbnails and keep their captions', async () => {
  const html = await page('/gallery');
  const thumbnails = html.match(/<img\b[^>]*class="gallery-image"[^>]*>/g);
  assert.equal(thumbnails?.length, 2);
  assert.match(thumbnails[0], /loading="lazy"/);
  assert.match(thumbnails[0], /sizes="auto,/);
  assert.match(thumbnails[0], /srcSet="[^"]+320[.]webp 320w,[^"]+640[.]webp 640w/i);
  assert.ok(thumbnails[1].includes(`src="${secondImage}"`));
  assert.match(html, /<figcaption class="gallery-caption">/);
  assert.ok(html.includes(description));
});

test('gallery detail uses prebuilt WebP sizes and links to the largest image', async () => {
  const html = await page('/gallery/test-0.jpg');
  const figure = html.match(/<figure class="gallery-image-figure">.*?<\/figure>/)?.[0];
  assert.ok(figure);
  assert.ok(figure.includes(`href="${original}"`));
  assert.match(figure, /srcSet="[^"]+1280[.]webp 1280w/i);
  const image = await fetch(site + original);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get('content-type'), 'image/webp');
  assert.match(html, /<p class="gallery-image-desc">A long caption/);
});

test('the annual Wave uses 53 weekly buckets and covers the current UTC year', async () => {
  const html = await page('/');
  const graph = html.match(/<section [^>]*id="contribution-graph"[^>]*>(.*?)<\/section>/s)?.[1];
  assert.ok(graph);
  assert.match(graph, /Last fetched/);
  assert.equal((await fetch(site + '/api/contributions')).status, 404);
  for (const label of ['Category', 'Graph style', 'Art variant', 'Animation mode',
    'Color', 'Background', 'Date range', 'Theme', 'Appearance', 'Typeface']) {
    assert.ok(graph.includes(`aria-label="${label}"`), `Missing ${label} tree`);
  }
  assert.equal(graph.match(/role="tree"/g)?.length, 10);
  assert.match(graph, /data-theme-mode="auto"/);
  assert.match(graph, /aria-label="Background hex"/);
  assert.match(graph, /Single/);
  assert.match(graph, /Pixelated/);
  const wave = graph.match(/class="ripple" d="([^"]+)"/)?.[1];
  assert.ok(wave);
  assert.equal(wave.match(/C/g)?.length, 52);
  assert.doesNotMatch(wave, /NaN|Infinity/);
});

test('the static contribution graph renders and changes range without requesting APIs', async () => {
  const browser = await chromium.launch();
  try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      const tab = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      const errors = [];
      const apiRequests = [];
      tab.on('request', request => {
        if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
      });
      tab.on('pageerror', error => errors.push(error.message));
      const now = Date.now();
      await tab.clock.install({ time: now });
      const response = await tab.goto(site);
      assert.equal(response.status(), 200);
      const projects = tab.getByRole('list', { name: 'Selected projects' });
      const rows = projects.locator('.work-row');
      assert.deepEqual(await rows.evaluateAll(items => items.map(item => new URL(item.href).pathname)),
        ['/bitzzdev/mcRust', '/bitzzdev/DEVos', '/bitzzdev/oha']);
      const layout = await rows.evaluateAll(items => items.map(item => {
        const art = item.querySelector('.work-row__ascii').getBoundingClientRect();
        const details = item.querySelector('.work-row__body').getBoundingClientRect();
        return { top: art.top, right: art.right, width: art.width, height: art.height, detailsLeft: details.left };
      }));
      assert.ok(layout.every(row => row.width > row.height && row.right < row.detailsLeft));
      assert.ok(layout.every((row, index) => index === 0 || row.top > layout[index - 1].top));
      await mkdir('playwright-graph', { recursive: true });
      await projects.screenshot({ path: `playwright-graph/projects-${viewport.width}.png`, animations: 'disabled' });

      const graph = tab.locator('#contribution-graph');
      const plot = graph.locator('.devgraph');
      await plot.locator('svg .ripple').waitFor({ state: 'visible' });
      assert.equal(await plot.getAttribute('data-ui'), 'Square');
      assert.equal(await plot.getByRole('tree').count(), 10);
      assert.match(await plot.evaluate(element => getComputedStyle(element).fontFamily), /JetBrains Mono/i);
      const bounds = await plot.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= viewport.width + 1);
      await tab.evaluate(() => document.fonts.ready);
      await mkdir('playwright-graph', { recursive: true });
      await graph.screenshot({ path: `playwright-graph/${viewport.width}.png`, animations: 'disabled' });

      await plot.getByRole('tree', { name: 'Date range', exact: true })
        .getByRole('treeitem', { name: '7 days', exact: true }).click();
      await tab.clock.fastForward(61000);
      await graph.getByText(/Last fetched/).waitFor();
      assert.deepEqual(apiRequests, []);
      assert.deepEqual(errors, []);
      await tab.close();
    }
  } finally {
    await browser.close();
  }
});

test('the homepage identifies one local profile and links its social accounts', async () => {
  const html = await page('/');
  assert.ok(html.includes('<title>Dev Borah (Bitupan Borah) | Software Developer in Assam</title>'));
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/bitz\.is-a\.dev\/?"/);
  const nodes = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((match) => JSON.parse(match[1])['@graph'] ?? []);
  const person = nodes.find((node) => node['@type'] === 'Person');
  const profile = nodes.find((node) => node['@type'] === 'ProfilePage');
  assert.equal(profile.mainEntity['@id'], person['@id']);
  assert.equal(person.address.addressRegion, 'Assam');
  assert.ok(person.alternateName.includes('Bitupan Borah'));
  assert.equal(person.sameAs.length, 12);
  for (const url of person.sameAs) assert.ok(html.includes(`href="${url}"`), url);
  const gallery = await page('/gallery');
  assert.doesNotMatch(gallery, /"@type":"ProfilePage"/);
  assert.ok(gallery.includes('<title>Gallery | Dev Borah</title>'));
});

test('robots and the sitemap expose canonical pages and actual image assets', async () => {
  assert.ok((await page('/robots.txt')).includes('https://bitz.is-a.dev/sitemap.xml'));
  const xml = await page('/sitemap.xml');
  const locations = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(new Set(locations).size, locations.length);
  assert.ok(xml.includes('<loc>https://bitz.is-a.dev/</loc>'));
  assert.ok(xml.includes('<loc>https://bitz.is-a.dev/gallery/test-0.jpg</loc>'));
  assert.ok(xml.includes(`<image:loc>https://bitz.is-a.dev${original}</image:loc>`));
});

test('homepage social metadata, structured data and sitemap share the portrait', async () => {
  const portrait = 'https://bitz.is-a.dev/me.webp';
  const html = await page('/');
  assert.ok(html.includes(`property="og:image" content="${portrait}"`));
  assert.ok(html.includes(`name="twitter:image" content="${portrait}"`));
  assert.ok(html.includes(`"contentUrl":"${portrait}"`));
  assert.ok((await page('/sitemap.xml')).includes(`<image:loc>${portrait}</image:loc>`));
});

test('the shared footer and license notices show the current year', async () => {
  const year = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", year: "numeric" }).format();
  for (const path of ['/', '/license', '/licensepublic']) {
    const html = await page(path);
    const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer?.includes('href="/licensepublic"'));
    assert.ok(footer.includes('DPPL-1'));
    assert.ok(footer.includes(`<span>${year}</span>`));
    if (path !== '/') {
      assert.equal(html.split(`Copyright (c) <span>${year}</span>`).length - 1, 2);
    }
  }
});

test('writings pages use static OG image and unknown share paths return 404', async () => {
  for (const { slug } of posts) {
    const html = await page('/writings/' + slug);
    const image = '/images/previews/writings-' + slug + '.webp';
    assert.ok(html.includes(`property="og:image" content="https://bitz.is-a.dev${image}"`));
    const embedded = html.match(/<img[^>]+src="(\/gallery-assets\/writing-[^"]+[.]webp)"[^>]*>/)?.[1];
    assert.ok(embedded);
    assert.equal((await fetch(site + embedded)).headers.get('content-type'), 'image/webp');
    const response = await fetch(site + image);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^image\/webp/);
  }
  // Dynamic share-image routes are removed; any /share/ path returns 404.
  assert.equal((await fetch(site + '/share/writings/missing')).status, 404);
});


test('active notifications appear in the archive and the public feed', async () => {
  const html = await page('/notifications');
  assert.match(html, /aria-label="Notifications"[^>]*href="\/notifications"/);
  assert.match(html, /id="new-post"/);
  assert.doesNotMatch(html, /(?:Inactive|Expired) test notice/);
  assert.equal((await fetch(site + '/api/notifications')).status, 404);
  const home = await page('/');
  assert.ok(home.includes('New post'), 'the shared layout embeds the build-time notification');
});
