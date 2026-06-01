import { prisma } from '@/lib/prisma';

export interface MotorRecommendation {
  id: string;
  model: string;
  seriesName: string;
  powerKw: number | null;
  powerHp: number | null;
  poleCount: number | null;
  rpm: number | null;
  efficiency: number | null;
  powerFactor: number | null;
  current: number | null;
  weight: number | null;
  frameSize: string | null;
  voltage: string | null;
  frequency: string | null;
  efficiencyClass: string | null;
  duty: string | null;
  mounting: string | null;
  cooling: string | null;
  protection: string | null;
  listPrice: number | null;
  motorCategory: string | null;
  matchScore: number;
  matchReasons: string[];
}

export interface RecommendationQuery {
  motorType?: string;
  powerKw?: number;
  voltage?: string;
  frequency?: string;
  poleCount?: number;
  efficiencyClass?: string;
  duty?: string;
  mounting?: string;
  cooling?: string;
  protection?: string;
}

/**
 * Calculate match score between a motor model and the query specs.
 * Higher score = better match. Max score = 100.
 */
function calculateMatchScore(
  motor: any,
  query: RecommendationQuery
): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const maxScore = 100;

  // Power match (most important: 30 points)
  if (query.powerKw && motor.powerKw) {
    const diff = Math.abs(motor.powerKw - query.powerKw) / query.powerKw;
    if (diff === 0) {
      score += 30;
      reasons.push('Exact power match');
    } else if (diff <= 0.05) {
      score += 25;
      reasons.push('Power within 5%');
    } else if (diff <= 0.1) {
      score += 20;
      reasons.push('Power within 10%');
    } else if (diff <= 0.2) {
      score += 10;
      reasons.push('Power within 20%');
    }
  }

  // Pole count (exact match required: 25 points)
  if (query.poleCount && motor.poleCount) {
    if (motor.poleCount === query.poleCount) {
      score += 25;
      reasons.push('Exact pole count match');
    }
  } else if (!query.poleCount) {
    score += 10; // Not specified, partial credit
  }

  // Voltage (15 points)
  if (query.voltage && motor.voltage) {
    const queryV = query.voltage.toLowerCase().replace(/\s/g, '');
    const motorV = motor.voltage.toLowerCase().replace(/\s/g, '');
    if (motorV.includes(queryV) || queryV.includes(motorV)) {
      score += 15;
      reasons.push('Voltage compatible');
    }
  } else if (!query.voltage) {
    score += 7;
  }

  // Frequency (10 points)
  if (query.frequency && motor.frequency) {
    const queryF = query.frequency.replace(/\s/g, '');
    const motorF = motor.frequency.replace(/\s/g, '');
    if (motorF.includes(queryF) || queryF.includes(motorF)) {
      score += 10;
      reasons.push('Frequency match');
    }
  } else if (!query.frequency) {
    score += 5;
  }

  // Efficiency class (10 points)
  if (query.efficiencyClass && motor.efficiencyClass) {
    if (motor.efficiencyClass.toUpperCase() === query.efficiencyClass.toUpperCase()) {
      score += 10;
      reasons.push('Efficiency class match');
    }
  } else if (!query.efficiencyClass) {
    score += 5;
  }

  // Mounting (5 points)
  if (query.mounting && motor.mounting) {
    if (motor.mounting.toUpperCase().includes(query.mounting.toUpperCase())) {
      score += 5;
      reasons.push('Mounting match');
    }
  } else if (!query.mounting) {
    score += 2;
  }

  // Protection (5 points)
  if (query.protection && motor.protection) {
    if (motor.protection.toUpperCase().includes(query.protection.toUpperCase())) {
      score += 5;
      reasons.push('Protection match');
    }
  } else if (!query.protection) {
    score += 2;
  }

  return { score: Math.round((score / maxScore) * 100), reasons };
}

/**
 * Map motor type string to MotorType enum
 */
function mapMotorType(motorType: string): string | undefined {
  const type = motorType?.toUpperCase().replace(/[\s-]/g, '_');
  switch (type) {
    case '3_PHASE':
    case 'THREE_PHASE':
    case '3PHASE':
      return 'THREE_PHASE';
    case 'SINGLE_PHASE':
    case '1_PHASE':
      return 'SINGLE_PHASE';
    case 'BRAKE':
    case 'BRAKE_MOTOR':
      return 'BRAKE_MOTOR';
    default:
      return undefined;
  }
}

/**
 * Find matching motors from the catalog database based on enquiry specs.
 * Returns ranked list of recommendations.
 */
export async function findRecommendations(
  query: RecommendationQuery,
  limit: number = 10
): Promise<MotorRecommendation[]> {
  // Build Prisma where clause
  const where: any = {};

  // Filter by motor type through series
  if (query.motorType) {
    const mappedType = mapMotorType(query.motorType);
    if (mappedType) {
      where.series = { motorType: mappedType };
    }
  }

  // Pre-filter by power range (±30% to catch nearby options)
  if (query.powerKw) {
    where.powerKw = {
      gte: query.powerKw * 0.7,
      lte: query.powerKw * 1.3,
    };
  }

  // Pre-filter by pole count if specified
  if (query.poleCount) {
    where.poleCount = query.poleCount;
  }

  // Fetch matching motors with their series
  const motors = await prisma.motorModel.findMany({
    where,
    include: {
      series: true,
    },
    take: 50, // Get more than needed for scoring
  });

  // Score and rank
  const scored: MotorRecommendation[] = motors
    .map((motor) => {
      const { score, reasons } = calculateMatchScore(motor, query);
      return {
        id: motor.id,
        model: motor.model,
        seriesName: motor.series.name,
        powerKw: motor.powerKw,
        powerHp: motor.powerHp,
        poleCount: motor.poleCount,
        rpm: motor.rpm,
        efficiency: motor.efficiency,
        powerFactor: motor.powerFactor,
        current: motor.current,
        weight: motor.weight,
        frameSize: motor.frameSize,
        voltage: motor.voltage,
        frequency: motor.frequency,
        efficiencyClass: motor.efficiencyClass,
        duty: motor.duty,
        mounting: motor.mounting,
        cooling: motor.cooling,
        protection: motor.protection,
        listPrice: motor.listPrice,
        motorCategory: motor.motorCategory,
        matchScore: score,
        matchReasons: reasons,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);

  return scored;
}
