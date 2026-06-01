import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const rules = await prisma.pricingRule.findMany({
      orderBy: [
        { category: 'asc' },
        { section: 'asc' },
      ],
    });

    // Group rules by category for easier frontend rendering
    const grouped = rules.reduce((acc, rule) => {
      if (!acc[rule.category]) {
        acc[rule.category] = [];
      }
      acc[rule.category].push(rule);
      return acc;
    }, {} as Record<string, typeof rules>);

    return NextResponse.json(grouped);
  } catch (error) {
    console.error('Failed to fetch pricing rules:', error);
    return NextResponse.json({ error: 'Failed to fetch pricing rules' }, { status: 500 });
  }
}
