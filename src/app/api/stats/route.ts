import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - Dashboard statistics
export async function GET() {
  try {
    const [
      totalMotors,
      pendingReviews,
      activeEnquiries,
      generatedDatasheets,
      recentEnquiries,
    ] = await Promise.all([
      prisma.motorModel.count(),
      prisma.reviewQueueItem.count({
        where: { status: 'PENDING' },
      }),
      prisma.enquiry.count({
        where: {
          status: { in: ['DRAFT', 'IN_PROGRESS'] },
        },
      }),
      prisma.generatedDatasheet.count(),
      prisma.enquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          _count: { select: { specs: true, datasheets: true } },
          creator: { select: { id: true, name: true } },
        },
      }),
    ]);

    return NextResponse.json({
      totalMotors,
      pendingReviews,
      activeEnquiries,
      generatedDatasheets,
      recentEnquiries,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch stats';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
