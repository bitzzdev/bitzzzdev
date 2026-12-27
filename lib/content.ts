import { GalleryImage, WritingPost, CONTENT_DIRS, GalleryCategory, WritingCategory, TagConfig, ALLOWED_IMAGE_EXTS, MAX_FILE_SIZE } from './content-types';
import { fetchSubstackPosts } from './substack';

// Re-export constants for API routes
export { ALLOWED_IMAGE_EXTS, MAX_FILE_SIZE, CONTENT_DIRS } from './content-types';

/**
 * Tag configuration file path (DNS-only - tags come from DNS deployment)
 */
const TAGS_CONFIG_FILE = path.join(CONTENT_DIRS.tags, 'tags.json');

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

/**
 * Read tag configuration (local only for dashboard)
 */
export function getTagConfig(): TagConfig[] {
  if (!fs.existsSync(TAGS_CONFIG_FILE)) {
    return [];
  }
  try {
    const content = fs.readFileSync(TAGS_CONFIG_FILE, 'utf-8');
    return JSON.parse(content) as TagConfig[];
  } catch {
    return [];
  }
}

/**
 * Save tag configuration (local only for dashboard)
 */
export function saveTagConfig(tags: TagConfig[]): void {
  fs.writeFileSync(TAGS_CONFIG_FILE, JSON.stringify(tags, null, 2));
}

/**
 * Get all tags sorted by order
 */
export function getSortedTags(): TagConfig[] {
  return getTagConfig().sort((a, b) => a.order - b.order);
}

/**
 * Get tag config by name
 */
export function getTagConfigByName(name: string): TagConfig | undefined {
  return getTagConfig().find(t => t.name === name);
}

/**
 * Create or update a tag
 */
export function upsertTagConfig(tag: TagConfig): void {
  const tags = getTagConfig();
  const existingIndex = tags.findIndex(t => t.name === tag.name);
  if (existingIndex >= 0) {
    tags[existingIndex] = tag;
  } else {
    tags.push(tag);
  }
  saveTagConfig(tags);
}

/**
 * Delete a tag
 */
export function deleteTagConfig(name: string): void {
  const tags = getTagConfig().filter(t => t.name !== name);
  saveTagConfig(tags);
}

/**
 * Reorder tags
 */
export function reorderTags(tagNames: string[]): void {
  const tags = getTagConfig();
  const tagMap = new Map(tags.map(t => [t.name, t]));
  const reordered = tagNames.map((name, index) => {
    const tag = tagMap.get(name);
    if (tag) {
      return { ...tag, order: index };
    }
    return null;
  }).filter(Boolean) as TagConfig[];
  
  const existingNames = new Set(tagNames);
  for (const tag of tags) {
    if (!existingNames.has(tag.name)) {
      reordered.push({ ...tag, order: reordered.length });
    }
  }
  saveTagConfig(reordered);
}

/**
 * Fetch gallery images from the DNS deployment.
 * Always fetches from DNS - no local fallback, no Google Drive.
 */
export async function getGalleryImages(): Promise<GalleryImage[]> {
  // Read from build-time cached file first (zero runtime fetch / CPU fluid)
  const localGalleryPath = path.join(process.cwd(), 'public', 'content', 'gallery.json');
  try {
    if (fs.existsSync(localGalleryPath)) {
      const data = JSON.parse(fs.readFileSync(localGalleryPath, 'utf-8'));
      if (data && Array.isArray(data.images)) return data.images as GalleryImage[];
    }
  } catch { /* fall through to DNS fetch below */ }

  if (!process.env.DNS_ENV || !process.env.DNS_DEPLOYMENT_URL) {
    console.warn('DNS_ENV or DNS_DEPLOYMENT_URL not set, returning empty gallery');
    return [];
  }
  try {
    const res = await fetch(`${process.env.DNS_DEPLOYMENT_URL}/gallery.json`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600, tags: ['gallery'] },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!data || !Array.isArray(data.images)) return [];
    return data.images as GalleryImage[];
  } catch {
    return [];
  }
}

/**
 * Get gallery images by tag
 */
export async function getGalleryImagesByTag(tag: string): Promise<GalleryImage[]> {
  if (tag === 'all') return getGalleryImages();
  return (await getGalleryImages()).filter(img => img.tags.map(t => t.toLowerCase()).includes(tag.toLowerCase()));
}

/**
 * Get gallery images by category
 */
export async function getGalleryImagesByCategory(category: string): Promise<GalleryImage[]> {
  if (category === 'all') return getGalleryImages();
  return (await getGalleryImages()).filter(img => img.category.toLowerCase() === category.toLowerCase());
}

/**
 * Get all gallery categories with counts
 */
export async function getGalleryCategories(): Promise<GalleryCategory[]> {
  const images = await getGalleryImages();
  const categoryMap = new Map<string, { count: number; order: number }>();

  for (const img of images) {
    const cat = img.category.toLowerCase();
    const existing = categoryMap.get(cat);
    categoryMap.set(cat, { 
      count: (existing?.count || 0) + 1, 
      order: existing?.order ?? 0 
    });
  }

  return Array.from(categoryMap.entries())
    .map(([name, { count, order }]) => ({ name, count, order }))
    .sort((a, b) => a.order - b.order || b.count - a.count);
}

/**
 * Get a single gallery image by filename (from DNS)
 */
export async function getGalleryImage(filename: string): Promise<GalleryImage | null> {
  const images = await getGalleryImages();
  return images.find(img => img.filename === filename) ?? null;
}

/**
 * Fetch writing posts from the DNS deployment.
 * Always fetches from DNS - no local fallback, no Google Drive.
 */
export async function getWritingPosts(publishedOnly = true): Promise<WritingPost[]> {
  // Read from build-time cached file first (zero runtime fetch / CPU fluid)
  const localWritingsPath = path.join(process.cwd(), 'public', 'content', 'writings.json');
  try {
    if (fs.existsSync(localWritingsPath)) {
      const data = JSON.parse(fs.readFileSync(localWritingsPath, 'utf-8'));
      if (data && Array.isArray(data.posts)) {
        let posts = data.posts as WritingPost[];
        if (publishedOnly) {
          posts = posts.filter(p => p.published);
        }
        if (posts.length > 0) return posts;
      }
    }
  } catch { /* fall through to DNS/Substack fetch below */ }

  // Try DNS deployment first (primary source)
  if (process.env.DNS_ENV && process.env.DNS_DEPLOYMENT_URL) {
    try {
      const res = await fetch(`${process.env.DNS_DEPLOYMENT_URL}/writings.json`, {
        headers: { Accept: 'application/json' },
        next: { revalidate: 3600, tags: ['writings'] },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.posts) && data.posts.length > 0) {
          let posts = data.posts as WritingPost[];
          if (publishedOnly) {
            posts = posts.filter(p => p.published);
          }
          if (posts.length > 0) return posts;
        }
      }
    } catch {
      // Fall through to Substack
    }
  }

  // Fall back to Substack (bitzzdev.substack.com) via reader proxy
  try {
    const substackPosts = await fetchSubstackPosts();
    if (substackPosts.length > 0) {
      const posts: WritingPost[] = substackPosts.map((p) => ({
        slug: p.id,
        title: p.title,
        description: p.description,
        category: 'substack',
        tags: ['substack'],
        date: p.date,
        published: true,
        content: p.description ?? '',
        url: p.url,
      }));
      return publishedOnly ? posts : posts;
    }
  } catch {
    // Substack unavailable
  }

  return [];
}

/**
 * Get writing posts by tag
 */
export async function getWritingPostsByTag(tag: string, publishedOnly = true): Promise<WritingPost[]> {
  if (tag === 'all') return getWritingPosts(publishedOnly);
  const posts = await getWritingPosts(publishedOnly);
  return posts.filter(p => p.tags.map(t => t.toLowerCase()).includes(tag.toLowerCase()));
}

/**
 * Get writing posts by category
 */
export async function getWritingPostsByCategory(category: string, publishedOnly = true): Promise<WritingPost[]> {
  if (category === 'all') return getWritingPosts(publishedOnly);
  const posts = await getWritingPosts(publishedOnly);
  return posts.filter(p => p.category.toLowerCase() === category.toLowerCase());
}

/**
 * Get all writing categories with counts
 */
export async function getWritingCategories(publishedOnly = true): Promise<WritingCategory[]> {
  const posts = await getWritingPosts(publishedOnly);
  const categoryMap = new Map<string, { count: number; order: number }>();

  for (const post of posts) {
    const cat = post.category.toLowerCase();
    const existing = categoryMap.get(cat);
    categoryMap.set(cat, { 
      count: (existing?.count || 0) + 1, 
      order: existing?.order ?? 0 
    });
  }

  return Array.from(categoryMap.entries())
    .map(([name, { count, order }]) => ({ name, count, order }))
    .sort((a, b) => a.order - b.order || b.count - a.count);
}

/**
 * Get a single writing post by slug.
 *
 * Fetches the writings index (cached) and finds the post by slug directly,
 * avoiding loading all posts into memory. For Substack posts, fetches the
 * full content from Substack (also cached).
 */
export async function getWritingPost(slug: string): Promise<WritingPost | null> {
  // Read from build-time cached file first (zero runtime fetch / CPU fluid)
  const localWritingsPath = path.join(process.cwd(), 'public', 'content', 'writings.json');
  try {
    if (fs.existsSync(localWritingsPath)) {
      const data = JSON.parse(fs.readFileSync(localWritingsPath, 'utf-8'));
      if (data && Array.isArray(data.posts)) {
        const post = (data.posts as WritingPost[]).find(p => p.slug === slug);
        if (post) return post;
        return null;
      }
    }
  } catch { /* fall through to DNS/Substack fetch below */ }

  // Try DNS deployment first (primary source, cached)
  if (process.env.DNS_ENV && process.env.DNS_DEPLOYMENT_URL) {
    try {
      const res = await fetch(`${process.env.DNS_DEPLOYMENT_URL}/writings.json`, {
        headers: { Accept: 'application/json' },
        next: { revalidate: 3600, tags: ['writings'] },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.posts)) {
          const post = (data.posts as WritingPost[]).find(p => p.slug === slug);
          if (post) {
            if (post.url && post.url.includes("substack.com")) {
              try {
                const full = await (await import('./substack-post')).fetchSubstackPost(slug);
                if (full) {
                  return { ...post, title: full.title, content: full.content, description: full.description ?? post.description, date: full.date };
                }
              } catch {
                // Fall back to feed data
              }
            }
            return post;
          }
          // Post not found in DNS - return null, don't fall through to Substack
          return null;
        }
      }
    } catch {
      // DNS unavailable, fall through to Substack below
    }
  }

  // DNS unavailable - try Substack directly by slug (no need to load all posts)
  try {
    const full = await (await import('./substack-post')).fetchSubstackPost(slug);
    if (full) {
      return {
        slug,
        title: full.title,
        description: full.description,
        category: 'substack',
        tags: ['substack'],
        date: full.date,
        published: true,
        content: full.content,
        url: `https://bitzzdev.substack.com/p/${slug}`,
      };
    }
  } catch {
    // Substack unavailable
  }

  return null;
}

/**
 * Normalize DNS gallery URL for serving from main portfolio public directory.
 * DNS serves static files at /public/images/, /public/json/, /public/mds/.
 * Prepends DNS deployment base URL to construct full absolute URLs.
 * Re-exported from ./dns-url so client components can import it without pulling in fs/path.
 */
export { dnsUrl } from './dns-url'

/**
 * Calculate reading time from markdown content
 */
export function calculateReadingTime(content: string): string {
  const wordsPerMinute = 200;
  const words = content.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
}

/**
 * Save gallery image metadata (local - dashboard only)
 */
export function saveGalleryImage(metadata: GalleryImage): void {
  const metadataPath = path.join(CONTENT_DIRS.gallery, `${path.parse(metadata.filename).name}.json`);
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
}

/**
 * Save writing post (local - dashboard only)
 */
export function saveWritingPost(post: WritingPost): void {
  const filePath = path.join(CONTENT_DIRS.writings, `${post.slug}.md`);
  const frontmatter = {
    title: post.title,
    description: post.description,
    category: post.category,
    tags: post.tags,
    date: post.date,
    published: post.published,
    featured: post.featured,
    readingTime: post.readingTime,
    order: post.order,
  };
  const content = matter.stringify(post.content, frontmatter);
  fs.writeFileSync(filePath, content);
}

/**
 * Delete gallery image and metadata (local - dashboard only)
 */
export function deleteGalleryImage(filename: string): void {
  const metadataPath = path.join(CONTENT_DIRS.gallery, `${path.parse(filename).name}.json`);
  const imagePath = path.join(CONTENT_DIRS.publicGallery, filename);

  if (fs.existsSync(metadataPath)) fs.unlinkSync(metadataPath);
  if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
}

/**
 * Delete writing post (local - dashboard only)
 */
export function deleteWritingPost(slug: string): void {
  const mdPath = path.join(CONTENT_DIRS.writings, `${slug}.md`);
  const mdxPath = path.join(CONTENT_DIRS.writings, `${slug}.mdx`);

  if (fs.existsSync(mdPath)) fs.unlinkSync(mdPath);
  if (fs.existsSync(mdxPath)) fs.unlinkSync(mdxPath);
}

/**
 * Update order for gallery images (local - dashboard only)
 */
export function updateGalleryImageOrder(filename: string, order: number): void {
  const metadata = getGalleryImageSync(filename);
  if (metadata) {
    metadata.order = order;
    saveGalleryImage(metadata);
  }
}

/**
 * Update order for writing posts (local - dashboard only)
 */
export function updateWritingPostOrder(slug: string, order: number): void {
  const post = getWritingPostSync(slug);
  if (post) {
    post.order = order;
    saveWritingPost(post);
  }
}

/**
 * Bulk update gallery image orders (local - dashboard only)
 */
export function bulkUpdateGalleryImageOrders(updates: { filename: string; order: number }[]): void {
  for (const { filename, order } of updates) {
    updateGalleryImageOrder(filename, order);
  }
}

/**
 * Bulk update writing post orders (local - dashboard only)
 */
export function bulkUpdateWritingPostOrders(updates: { slug: string; order: number }[]): void {
  for (const { slug, order } of updates) {
    updateWritingPostOrder(slug, order);
  }
}

/**
 * Get a single gallery image by filename (sync, local only)
 */
export function getGalleryImageSync(filename: string): GalleryImage | null {
  const metadataPath = path.join(CONTENT_DIRS.gallery, `${path.parse(filename).name}.json`);
  if (!fs.existsSync(metadataPath)) return null;

  try {
    const content = fs.readFileSync(metadataPath, 'utf-8');
    return JSON.parse(content) as GalleryImage;
  } catch {
    return null;
  }
}

/**
 * Hide or unhide a gallery image by prefixing the filename with '.'.
 * When hidden, the portfolio gallery page will not list it.
 */
export function hideGalleryImage(filename: string, hidden: boolean): void {
  const metadataPath = path.join(CONTENT_DIRS.gallery, `${path.parse(filename).name}.json`);
  const imagePath = path.join(CONTENT_DIRS.publicGallery, filename);

  if (!fs.existsSync(metadataPath)) return;

  try {
    const content = fs.readFileSync(metadataPath, 'utf-8');
    const metadata = JSON.parse(content) as GalleryImage;

    if (hidden === metadata.hidden) return; // no change needed

    metadata.hidden = hidden;

    const name = path.parse(filename).name;
    const ext = path.parse(filename).ext;
    const newName = hidden ? `.${name}` : name.startsWith('.') ? name.slice(1) : name;
    const newFilename = `${newName}${ext}`;

    const newMetadataPath = path.join(CONTENT_DIRS.gallery, `${newName}.json`);
    const newImagePath = path.join(CONTENT_DIRS.publicGallery, newFilename);

    // Rename metadata file
    fs.renameSync(metadataPath, newMetadataPath);

    // Rename image file if it exists
    if (fs.existsSync(imagePath)) {
      fs.renameSync(imagePath, newImagePath);
    }

    // Update filename in metadata and save
    metadata.filename = newFilename;
    fs.writeFileSync(newMetadataPath, JSON.stringify(metadata, null, 2));
  } catch {
    // ignore errors
  }
}

/**
 * Hide or unhide a writing post by prefixing the slug with '.'.
 * When hidden, the portfolio writings page will not list it.
 */
export function hideWritingPost(slug: string, hidden: boolean): void {
  const mdPath = path.join(CONTENT_DIRS.writings, `${slug}.md`);
  const mdxPath = path.join(CONTENT_DIRS.writings, `${slug}.mdx`);

  if (!fs.existsSync(mdPath) && !fs.existsSync(mdxPath)) return;

  try {
    const filePath = fs.existsSync(mdPath) ? mdPath : mdxPath;
    const content = fs.readFileSync(filePath, 'utf-8');
    const { data, content: markdownContent } = matter(content);

    if (hidden === data.hidden) return; // no change needed

    data.hidden = hidden;

    const newSlug = hidden ? `.${slug}` : slug.startsWith('.') ? slug.slice(1) : slug;
    const newExt = path.extname(filePath);
    const newFilePath = path.join(CONTENT_DIRS.writings, `${newSlug}${newExt}`);

    // Rename file
    fs.renameSync(filePath, newFilePath);

    // Update frontmatter and save
    data.slug = newSlug;
    const newContent = matter.stringify(markdownContent, data);
    fs.writeFileSync(newFilePath, newContent);
  } catch {
    // ignore errors
  }
}

/**
 * Get a single writing post by slug (sync, local only)
 */
export function getWritingPostSync(slug: string): WritingPost | null {
  const filePath = path.join(CONTENT_DIRS.writings, `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    const mdxPath = path.join(CONTENT_DIRS.writings, `${slug}.mdx`);
    if (!fs.existsSync(mdxPath)) return null;
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const { data, content: markdownContent } = matter(content);

    return {
      slug,
      title: data.title || slug,
      description: data.description,
      category: data.category || 'general',
      tags: data.tags || [],
      date: data.date || new Date().toISOString(),
      published: data.published !== false,
      featured: data.featured,
      readingTime: data.readingTime,
      content: markdownContent,
      order: data.order,
    };
  } catch {
    return null;
  }
}
