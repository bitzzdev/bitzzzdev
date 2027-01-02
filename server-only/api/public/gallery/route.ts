import { NextResponse } from 'next/server';
import { getGalleryImages } from '@/lib/content';

export async function GET() {
  try {
    const images = await getGalleryImages();
    return NextResponse.json({ images });
  } catch (error) {
    console.error('Public gallery GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
