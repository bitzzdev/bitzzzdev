import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { tag } = body;

    if (!tag || typeof tag !== 'string') {
      return NextResponse.json({ error: 'Missing tag' }, { status: 400 });
    }

    const allowedTags = ['gallery', 'writings', 'substack', 'substack-post'];
    if (!allowedTags.includes(tag)) {
      return NextResponse.json({ error: `Invalid tag: ${tag}` }, { status: 400 });
    }

    revalidateTag(tag, { onlyOnError: false });
    return NextResponse.json({ revalidated: tag });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
