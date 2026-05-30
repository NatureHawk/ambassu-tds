import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

// GET - List review items with filtering and pagination
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const catalogId = searchParams.get('catalogId');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20', 10)));

    const where: Prisma.ReviewQueueItemWhereInput = {};
    if (status) {
      where.status = status as Prisma.EnumReviewStatusFilter;
    }
    if (catalogId) {
      where.catalogId = catalogId;
    }

    const [items, total] = await Promise.all([
      prisma.reviewQueueItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          catalog: {
            select: {
              id: true,
              originalName: true,
              catalogType: true,
              status: true,
            },
          },
        },
      }),
      prisma.reviewQueueItem.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch review items';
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

/**
 * Approve a single review item: create a MotorModel record from the extractedData.
 */
async function approveItem(
  item: { id: string; sourceFile: string; sourcePage: number | null; extractedData: unknown },
  notes?: string
) {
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

  // Mark review item as approved
  await prisma.reviewQueueItem.update({
    where: { id: item.id },
    data: {
      status: 'APPROVED',
      reviewNotes: notes || null,
    },
  });
}

// POST - Bulk action on review items (approve or reject)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, ids, notes } = body as {
      action: 'approve' | 'reject';
      ids: string[];
      notes?: string;
    };

    if (!action || !ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request. Provide action (approve|reject) and ids array.' },
        { status: 400 }
      );
    }

    if (action !== 'approve' && action !== 'reject') {
      return NextResponse.json(
        { error: 'Action must be "approve" or "reject"' },
        { status: 400 }
      );
    }

    if (action === 'reject') {
      // Bulk reject is straightforward
      await prisma.reviewQueueItem.updateMany({
        where: { id: { in: ids } },
        data: {
          status: 'REJECTED',
          reviewNotes: notes || null,
        },
      });

      return NextResponse.json({
        success: true,
        message: `${ids.length} item(s) rejected`,
      });
    }

    // Approve: need to create motor models for each item
    const items = await prisma.reviewQueueItem.findMany({
      where: { id: { in: ids }, status: { not: 'APPROVED' } },
    });

    let approved = 0;
    const errors: string[] = [];

    for (const item of items) {
      try {
        await approveItem(item, notes);
        approved++;
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        errors.push(`Item ${item.id}: ${errMsg}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: `${approved} item(s) approved`,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to process review action';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
