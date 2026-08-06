import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import fs from 'fs';

// GET - Serve the asset image file
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const asset = await prisma.pdfAsset.findUnique({ where: { id } });
    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    if (!fs.existsSync(asset.filePath)) {
      return NextResponse.json({ error: 'Asset file not found on disk' }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(asset.filePath);

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': asset.mimeType,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    console.error('Failed to serve asset:', error);
    return NextResponse.json({ error: 'Failed to serve asset' }, { status: 500 });
  }
}
