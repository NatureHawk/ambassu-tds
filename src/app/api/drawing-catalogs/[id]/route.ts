import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { unlink } from 'fs/promises';
import { parseJsonField, toJsonField } from '@/lib/json-helpers';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get drawing catalog with all dimensions
export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.drawingCatalog.findUnique({
      where: { id },
      include: {
        dimensions: { orderBy: { frameSize: 'asc' } },
      },
    });

    if (!catalog) {
      return NextResponse.json({ error: 'Drawing catalog not found' }, { status: 404 });
    }

    return NextResponse.json(catalog);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch drawing catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE - Delete a drawing catalog and its template file
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const catalog = await prisma.drawingCatalog.findUnique({ where: { id } });

    if (!catalog) {
      return NextResponse.json({ error: 'Drawing catalog not found' }, { status: 404 });
    }

    // Delete template file
    try {
      await unlink(catalog.templateFilePath);
    } catch {
      // File may not exist, continue
    }

    // Delete record (cascade deletes dimensions)
    await prisma.drawingCatalog.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete drawing catalog';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH - Update dimension rows (batch cell edits)
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { edits } = body as {
      edits: Array<{ dimensionId: string; frameSize?: string; dimKey?: string; dimValue?: number | null }>;
    };

    if (!edits || !Array.isArray(edits) || edits.length === 0) {
      return NextResponse.json({ error: 'No edits provided' }, { status: 400 });
    }

    const updates = [];
    for (const edit of edits) {
      if (edit.frameSize !== undefined) {
        // Update frame size
        updates.push(
          prisma.drawingDimension.update({
            where: { id: edit.dimensionId },
            data: { frameSize: edit.frameSize },
          })
        );
      }
      if (edit.dimKey !== undefined) {
        // Update a single dimension value within the JSON
        const existing = await prisma.drawingDimension.findUnique({
          where: { id: edit.dimensionId },
        });
        if (existing) {
          const dims = parseJsonField<Record<string, number>>(existing.dimensions as string, {}) || {};
          if (edit.dimValue === null || edit.dimValue === undefined) {
            delete dims[edit.dimKey];
          } else {
            dims[edit.dimKey] = edit.dimValue;
          }
          updates.push(
            prisma.drawingDimension.update({
              where: { id: edit.dimensionId },
              data: { dimensions: toJsonField(dims) || '{}' },
            })
          );
        }
      }
    }

    if (updates.length > 0) {
      await prisma.$transaction(updates);
    }

    return NextResponse.json({ success: true, editCount: updates.length });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save edits';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST - Actions: add-row, delete-row, verify, unverify, bulk-update-dimensions
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action } = body;

    if (action === 'verify') {
      await prisma.drawingCatalog.update({
        where: { id },
        data: { verified: true, verifiedBy: 'Demo Admin', verifiedAt: new Date() },
      });
      return NextResponse.json({ success: true });

    } else if (action === 'unverify') {
      await prisma.drawingCatalog.update({
        where: { id },
        data: { verified: false, verifiedBy: null, verifiedAt: null },
      });
      return NextResponse.json({ success: true });

    } else if (action === 'add-row') {
      // Get existing dimension column keys from siblings
      const existingDims = await prisma.drawingDimension.findMany({
        where: { drawingCatalogId: id },
        take: 1,
      });

      // Default columns if no existing rows
      const defaultKeys = ['A', 'B', 'C', 'D', 'E', 'F', 'H', 'K', 'L', 'AA', 'AB', 'AC', 'BA'];
      let dimKeys = defaultKeys;
      if (existingDims.length > 0) {
        const sample = parseJsonField<Record<string, number>>(existingDims[0].dimensions as string, {}) || {};
        dimKeys = Object.keys(sample);
      }

      // Create empty dimension row
      const emptyDims: Record<string, number> = {};
      for (const key of dimKeys) {
        emptyDims[key] = 0;
      }

      await prisma.drawingDimension.create({
        data: {
          drawingCatalogId: id,
          frameSize: '',
          dimensions: toJsonField(emptyDims) || '{}',
        },
      });

      return NextResponse.json({ success: true });

    } else if (action === 'delete-row') {
      const { dimensionId } = body;
      if (!dimensionId) {
        return NextResponse.json({ error: 'dimensionId is required' }, { status: 400 });
      }
      await prisma.drawingDimension.delete({ where: { id: dimensionId } });
      return NextResponse.json({ success: true });

    } else if (action === 'add-column') {
      const { columnName } = body;
      if (!columnName) {
        return NextResponse.json({ error: 'columnName is required' }, { status: 400 });
      }

      // Add column to all existing dimension rows
      const allDims = await prisma.drawingDimension.findMany({
        where: { drawingCatalogId: id },
      });

      const updates = allDims.map(dim => {
        const dims = parseJsonField<Record<string, number>>(dim.dimensions as string, {}) || {};
        dims[columnName] = 0;
        return prisma.drawingDimension.update({
          where: { id: dim.id },
          data: { dimensions: toJsonField(dims) || '{}' },
        });
      });

      if (updates.length > 0) {
        await prisma.$transaction(updates);
      }

      return NextResponse.json({ success: true });

    } else if (action === 'delete-column') {
      const { columnName } = body;
      if (!columnName) {
        return NextResponse.json({ error: 'columnName is required' }, { status: 400 });
      }

      const allDims = await prisma.drawingDimension.findMany({
        where: { drawingCatalogId: id },
      });

      const updates = allDims.map(dim => {
        const dims = parseJsonField<Record<string, number>>(dim.dimensions as string, {}) || {};
        delete dims[columnName];
        return prisma.drawingDimension.update({
          where: { id: dim.id },
          data: { dimensions: toJsonField(dims) || '{}' },
        });
      });

      if (updates.length > 0) {
        await prisma.$transaction(updates);
      }

      return NextResponse.json({ success: true });

    } else if (action === 'bulk-update') {
      // Bulk update: array of { id, frameSize, dimensions }
      const { rows } = body as {
        rows: Array<{ id: string; frameSize: string; dimensions: Record<string, number> }>;
      };

      if (!rows || !Array.isArray(rows)) {
        return NextResponse.json({ error: 'rows array is required' }, { status: 400 });
      }

      const updates = rows.map(row =>
        prisma.drawingDimension.update({
          where: { id: row.id },
          data: { frameSize: row.frameSize, dimensions: toJsonField(row.dimensions) || '{}' },
        })
      );

      await prisma.$transaction(updates);
      return NextResponse.json({ success: true, editCount: updates.length });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to perform action';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
