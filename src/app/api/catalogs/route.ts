import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { processCatalogPDF } from '@/lib/services/pdf-parser';

// GET - List all uploaded catalogs
export async function GET() {
  try {
    const catalogs = await prisma.uploadedCatalog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { reviewItems: true } } },
    });
    return NextResponse.json(catalogs);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch catalogs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Upload and process PDF
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are accepted' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save to uploads directory
    const uploadsDir = path.join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadsDir, fileName);
    await writeFile(filePath, buffer);

    // Create catalog record
    const catalog = await prisma.uploadedCatalog.create({
      data: {
        fileName,
        originalName: file.name,
        filePath,
        fileSize: buffer.length,
        catalogType: formData.get('catalogType')?.toString() || 'technical',
        status: 'UPLOADING',
      },
    });

    // Process in background (don't await - let it run)
    processCatalogPDF(filePath, file.name, catalog.id, prisma).catch(console.error);

    return NextResponse.json(catalog, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to upload catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
