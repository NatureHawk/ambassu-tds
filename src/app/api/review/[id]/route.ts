import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get single review item
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const item = await prisma.reviewQueueItem.findUnique({
      where: { id },
      include: {
        catalog: {
          select: {
            id: true,
            originalName: true,
            catalogType: true,
          },
        },
      },
    });

    if (!item) {
      return NextResponse.json({ error: 'Review item not found' }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch review item';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH - Update extractedData fields (inline editing)
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { extractedData } = body as { extractedData: Record<string, unknown> };

    if (!extractedData || typeof extractedData !== 'object') {
      return NextResponse.json(
        { error: 'extractedData object is required' },
        { status: 400 }
      );
    }

    const existing = await prisma.reviewQueueItem.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Review item not found' }, { status: 404 });
    }

    // Merge new fields into existing extractedData
    const currentData = (existing.extractedData as Record<string, unknown>) || {};
    const mergedData = { ...currentData, ...extractedData };

    const updated = await prisma.reviewQueueItem.update({
      where: { id },
      data: {
        extractedData: mergedData as any,
        status: existing.status === 'PENDING' ? 'EDITED' : existing.status,
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update review item';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Detect motor series info from the source filename.
 */
function detectSeriesFromFilename(filename: string): {
  series: string;
  motorType: 'THREE_PHASE' | 'SINGLE_PHASE' | 'BRAKE_MOTOR';
} {
  const upper = filename.toUpperCase();
  if (upper.includes('BM-B') || upper.includes('BRAKE')) {
    return { series: 'BM-B', motorType: 'BRAKE_MOTOR' };
  }
  if (upper.includes('BM-S') || upper.includes('SINGLE PHASE')) {
    return { series: 'BM-S', motorType: 'SINGLE_PHASE' };
  }
  if (upper.includes('BM') || upper.includes('3PHASE') || upper.includes('THREE PHASE')) {
    return { series: 'BM', motorType: 'THREE_PHASE' };
  }
  return { series: 'GENERAL', motorType: 'THREE_PHASE' };
}

// POST - Approve or reject single item
export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { action, notes } = body as { action: 'approve' | 'reject'; notes?: string };

    if (!action || (action !== 'approve' && action !== 'reject')) {
      return NextResponse.json(
        { error: 'Action must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    const item = await prisma.reviewQueueItem.findUnique({
      where: { id },
    });

    if (!item) {
      return NextResponse.json({ error: 'Review item not found' }, { status: 404 });
    }

    if (item.status === 'APPROVED') {
      return NextResponse.json(
        { error: 'Item has already been approved' },
        { status: 409 }
      );
    }

    if (action === 'reject') {
      const updated = await prisma.reviewQueueItem.update({
        where: { id },
        data: {
          status: 'REJECTED',
          reviewNotes: notes || null,
        },
      });
      return NextResponse.json(updated);
    }

    // Approve: create motor model from extracted data
    const data = item.extractedData as Record<string, unknown>;
    const seriesInfo = detectSeriesFromFilename(item.sourceFile);

    // Upsert the motor series
    const series = await prisma.motorSeries.upsert({
      where: { name: seriesInfo.series },
      update: {},
      create: {
        name: seriesInfo.series,
        motorType: seriesInfo.motorType,
        description: `Auto-created from catalog: ${item.sourceFile}`,
      },
    });

    // Create motor model from extracted data
    await prisma.motorModel.create({
      data: {
        seriesId: series.id,
        model: (data.model as string) || 'UNKNOWN',
        poleCount: data.poleCount != null ? Number(data.poleCount) : null,
        powerKw: data.powerKw != null ? Number(data.powerKw) : null,
        rpm: data.rpm != null ? Number(data.rpm) : null,
        efficiency: data.efficiency != null ? Number(data.efficiency) : null,
        powerFactor: data.powerFactor != null ? Number(data.powerFactor) : null,
        current: data.current != null ? Number(data.current) : null,
        weight: data.weight != null ? Number(data.weight) : null,
        frameSize: (data.frameSize as string) || null,
        voltage: (data.voltage as string) || null,
        frequency: (data.frequency as string) || null,
        sourceFile: item.sourceFile,
        sourcePage: item.sourcePage,
      },
    });

    // Mark as approved
    const updated = await prisma.reviewQueueItem.update({
      where: { id },
      data: {
        status: 'APPROVED',
        reviewNotes: notes || null,
      },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to process review action';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
