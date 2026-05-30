import { NextRequest, NextResponse } from 'next/server';
import { findRecommendations, type RecommendationQuery } from '@/lib/services/recommendation-engine';

// POST - Find matching motors based on specifications
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      motorType,
      powerKw,
      voltage,
      frequency,
      poleCount,
      efficiencyClass,
      duty,
      mounting,
      cooling,
      protection,
      limit,
    } = body as RecommendationQuery & { limit?: number };

    // At least one spec must be provided
    if (!motorType && !powerKw && !voltage && !poleCount) {
      return NextResponse.json(
        { error: 'At least one specification (motorType, powerKw, voltage, or poleCount) is required' },
        { status: 400 }
      );
    }

    const query: RecommendationQuery = {
      motorType,
      powerKw: powerKw != null ? Number(powerKw) : undefined,
      voltage,
      frequency,
      poleCount: poleCount != null ? Number(poleCount) : undefined,
      efficiencyClass,
      duty,
      mounting,
      cooling,
      protection,
    };

    const recommendations = await findRecommendations(
      query,
      limit ? Math.min(Number(limit), 50) : 10
    );

    return NextResponse.json({
      success: true,
      data: recommendations,
      total: recommendations.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to find recommendations';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
