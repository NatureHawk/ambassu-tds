import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unlink } from 'fs/promises';
import { processCatalogPDF } from '@/lib/services/pdf-parser';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single catalog by ID
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.uploadedCatalog.findUnique({
      where: { id },
      include: {
        _count: { select: { reviewItems: true } },
        reviewItems: {
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });

    if (!catalog) {
      return NextResponse.json({ error: 'Catalog not found' }, { status: 404 });
    }

    return NextResponse.json(catalog);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE - Delete catalog and its review items, remove file from disk
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.uploadedCatalog.findUnique({
      where: { id },
    });

    if (!catalog) {
      return NextResponse.json({ error: 'Catalog not found' }, { status: 404 });
    }

    // Delete from database (cascades to review items via schema)
    await prisma.uploadedCatalog.delete({
      where: { id },
    });

    // Remove file from disk (best-effort, don't fail if file is missing)
    try {
      await unlink(catalog.filePath);
    } catch {
      // File may have already been removed
    }

    return NextResponse.json({ message: 'Catalog deleted successfully' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Reprocess catalog (delete existing review items, re-extract)
export async function POST(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.uploadedCatalog.findUnique({
      where: { id },
    });

    if (!catalog) {
      return NextResponse.json({ error: 'Catalog not found' }, { status: 404 });
    }

    // Delete existing review items for this catalog
    await prisma.reviewQueueItem.deleteMany({
      where: { catalogId: id },
    });

    // Reset catalog status
    await prisma.uploadedCatalog.update({
      where: { id },
      data: {
        status: 'UPLOADING',
        extractedRows: null,
        errorMessage: null,
      },
    });

    // Reprocess in background
    processCatalogPDF(catalog.filePath, catalog.originalName, id, prisma).catch(
      console.error
    );

    return NextResponse.json({ message: 'Catalog reprocessing started' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to reprocess catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
