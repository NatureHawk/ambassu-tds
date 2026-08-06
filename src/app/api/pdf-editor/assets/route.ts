import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mkdir, writeFile, unlink } from 'fs/promises';
import path from 'path';

// GET - List all PDF assets
export async function GET() {
  try {
    const assets = await prisma.pdfAsset.findMany({
      orderBy: { createdAt: 'desc' },
    });

    const assetsWithUrls = assets.map((a) => ({
      ...a,
      url: `/api/pdf-editor/assets/${a.id}`,
    }));

    return NextResponse.json(assetsWithUrls);
  } catch (error) {
    console.error('Failed to list PDF assets:', error);
    return NextResponse.json({ error: 'Failed to list assets' }, { status: 500 });
  }
}

// POST - Upload a new PDF asset (signature, logo, stamp, etc.)
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const label = formData.get('label') as string | null;
    const assetType = formData.get('assetType') as string | null;

    if (!file || !label || !assetType) {
      return NextResponse.json(
        { error: 'file, label, and assetType are required' },
        { status: 400 }
      );
    }

    const validTypes = ['SIGNATURE', 'LOGO', 'STAMP', 'CUSTOM'];
    if (!validTypes.includes(assetType)) {
      return NextResponse.json(
        { error: `assetType must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    const validMimes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!validMimes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only PNG, JPEG, and WebP images are accepted' },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be under 5MB' },
        { status: 400 }
      );
    }

    // Save file
    const uploadDir = path.join(process.cwd(), 'uploads', 'pdf-assets');
    await mkdir(uploadDir, { recursive: true });

    const ext = file.name.split('.').pop() || 'png';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = path.join(uploadDir, fileName);

    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    // Create DB record
    const asset = await prisma.pdfAsset.create({
      data: {
        label,
        assetType,
        fileName: file.name,
        filePath,
        mimeType: file.type,
        fileSize: file.size,
      },
    });

    return NextResponse.json(
      { ...asset, url: `/api/pdf-editor/assets/${asset.id}` },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to upload PDF asset:', error);
    return NextResponse.json({ error: 'Failed to upload asset' }, { status: 500 });
  }
}

// DELETE - Delete a PDF asset by id (passed as query param)
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'id query parameter is required' }, { status: 400 });
    }

    const asset = await prisma.pdfAsset.findUnique({ where: { id } });
    if (!asset) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    // Delete file from disk
    try {
      await unlink(asset.filePath);
    } catch {
      // File may already be deleted, that's okay
    }

    await prisma.pdfAsset.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete PDF asset:', error);
    return NextResponse.json({ error: 'Failed to delete asset' }, { status: 500 });
  }
}
