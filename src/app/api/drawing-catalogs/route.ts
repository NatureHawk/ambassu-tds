import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// GET - List all drawing catalogs
export async function GET() {
  try {
    const catalogs = await prisma.drawingCatalog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { dimensions: true } } },
    });
    return NextResponse.json(catalogs);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch drawing catalogs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Create a new drawing catalog with template PDF
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const motorType = formData.get('motorType')?.toString();
    const motorTypeLabel = formData.get('motorTypeLabel')?.toString();
    const file = formData.get('templateFile') as File | null;

    if (!motorType || !motorTypeLabel) {
      return NextResponse.json({ error: 'Motor type and label are required' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: 'Template PDF file is required' }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Only PDF files are accepted' }, { status: 400 });
    }

    // Check if motor type already exists
    const existing = await prisma.drawingCatalog.findUnique({ where: { motorType } });
    if (existing) {
      return NextResponse.json({ error: `Drawing catalog for ${motorType} already exists` }, { status: 409 });
    }

    // Save template PDF to uploads/drawings/
    const drawingsDir = path.join(process.cwd(), 'uploads', 'drawings');
    await mkdir(drawingsDir, { recursive: true });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(drawingsDir, fileName);
    await writeFile(filePath, buffer);

    // Create catalog record
    const catalog = await prisma.drawingCatalog.create({
      data: {
        motorType,
        motorTypeLabel,
        templateFileName: file.name,
        templateFilePath: filePath,
      },
      include: { _count: { select: { dimensions: true } } },
    });

    return NextResponse.json(catalog, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create drawing catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
