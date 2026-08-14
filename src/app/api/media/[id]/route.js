import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import MediaFile from '@/models/MediaFile';

export async function GET(req, { params }) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const media = await MediaFile.findById(id);
    if (!media) {
      return NextResponse.json({ error: 'Media file not found' }, { status: 404 });
    }

    return new NextResponse(media.data, {
      headers: {
        'Content-Type': media.contentType || 'application/octet-stream',
        'Content-Length': media.size.toString(),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Media fetch error:', error);
    return NextResponse.json({ error: 'Failed to retrieve media' }, { status: 500 });
  }
}
