import { NextResponse } from 'next/server';
import { getWritingPosts } from '@/lib/content';

export async function GET() {
  try {
    const posts = await getWritingPosts(true);
    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Public writings GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
