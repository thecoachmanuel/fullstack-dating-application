import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import MediaFile from '@/models/MediaFile';
import { getAuthUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const auth = await getAuthUser(req);
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    await connectToDatabase();

    const mediaDoc = await MediaFile.create({
      filename: file.name || `upload_${Date.now()}`,
      contentType: file.type || 'application/octet-stream',
      data: buffer,
      size: buffer.length,
      uploaderId: auth ? auth.userId : null,
    });

    const fileUrl = `/api/media/${mediaDoc._id}`;

    return NextResponse.json({
      url: fileUrl,
      id: mediaDoc._id,
      size: mediaDoc.size,
      contentType: mediaDoc.contentType,
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json({ error: error.message || 'File upload failed' }, { status: 500 });
  }
}
