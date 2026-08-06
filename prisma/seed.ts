import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Users ───────────────────────────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('password', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@ambassu.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@ambassu.com',
      passwordHash,
      role: 'ADMIN',
    },
  });
  console.log(`  ✓ Admin user: ${admin.email}`);

  const engineer = await prisma.user.upsert({
    where: { email: 'engineer@ambassu.com' },
    update: {},
    create: {
      name: 'Engineer User',
      email: 'engineer@ambassu.com',
      passwordHash,
      role: 'ENGINEER',
    },
  });
  console.log(`  ✓ Engineer user: ${engineer.email}`);

  const viewer = await prisma.user.upsert({
    where: { email: 'viewer@ambassu.com' },
    update: {},
    create: {
      name: 'Viewer User',
      email: 'viewer@ambassu.com',
      passwordHash,
      role: 'VIEWER',
    },
  });
  console.log(`  ✓ Viewer user: ${viewer.email}`);

  // ─── Motor Series ────────────────────────────────────────────────────────────
  const bmSeries = await prisma.motorSeries.upsert({
    where: { name: 'BM' },
    update: {},
    create: {
      name: 'BM',
      motorType: 'THREE_PHASE',
      phase: '3-Phase',
      description: 'BM Series 3-Phase Induction Motors - Standard efficiency range for industrial applications',
    },
  });
  console.log(`  ✓ Motor series: ${bmSeries.name}`);

  const bmbSeries = await prisma.motorSeries.upsert({
    where: { name: 'BM-B' },
    update: {},
    create: {
      name: 'BM-B',
      motorType: 'BRAKE_MOTOR',
      phase: '3-Phase',
      description: 'BM-B Series Brake Motors - Motors with integrated electromagnetic brake for precise stopping',
    },
  });
  console.log(`  ✓ Motor series: ${bmbSeries.name}`);

  const bmsSeries = await prisma.motorSeries.upsert({
    where: { name: 'BM-S' },
    update: {},
    create: {
      name: 'BM-S',
      motorType: 'SINGLE_PHASE',
      phase: 'Single Phase',
      description: 'BM-S Series Single Phase Motors - For applications with single-phase power supply',
    },
  });
  console.log(`  ✓ Motor series: ${bmsSeries.name}`);

  // ─── Pricing Rules (Phase 2 preparation) ──────────────────────────────────
  const pricingRules = [
    { ruleName: 'VFD Compatible', ruleType: 'addon', value: 15.0, description: 'Additional cost percentage for VFD-compatible winding', category: 'ELECTRICAL', section: '1.1' },
    { ruleName: 'Special Voltage', ruleType: 'addon', value: 10.0, description: 'Additional cost percentage for non-standard voltage', category: 'ELECTRICAL', section: '1.2' },
    { ruleName: 'Class H Insulation', ruleType: 'addon', value: 12.0, description: 'Additional cost percentage for Class H insulation upgrade', category: 'ELECTRICAL', section: '1.3' },
    { ruleName: 'IP66 Protection', ruleType: 'addon', value: 20.0, description: 'Additional cost percentage for IP66 protection rating', category: 'MECHANICAL', section: '2.1' },
    { ruleName: 'Special Mounting', ruleType: 'addon', value: 8.0, description: 'Additional cost percentage for non-standard mounting arrangement', category: 'MECHANICAL', section: '2.2' },
    { ruleName: 'Tropical Climate', ruleType: 'addon', value: 5.0, description: 'Additional cost percentage for tropical climate protection', category: 'SPECIAL', section: '5.1' },
    { ruleName: 'Anti-Condensation Heater', ruleType: 'addon', value: 7.0, description: 'Additional cost for anti-condensation space heater', category: 'ACCESSORIES', section: '4.1' },
  ];

  for (const rule of pricingRules) {
    await prisma.pricingRule.create({
      data: rule,
    }).catch(() => {
      // Ignore duplicate errors on re-seed
    });
  }
  console.log(`  ✓ Pricing rules: ${pricingRules.length} rules`);

  // ─── Sample Motor Data (for testing without PDF import) ───────────────────
  const sampleMotors = [
    { model: 'BM 80-2', poleCount: 2, powerKw: 0.75, rpm: 2830, efficiency: 77.4, powerFactor: 0.83, current: 1.78, weight: 12, frameSize: '80', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 90S-2', poleCount: 2, powerKw: 1.5, rpm: 2840, efficiency: 82.7, powerFactor: 0.85, current: 3.2, weight: 18, frameSize: '90S', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 90L-2', poleCount: 2, powerKw: 2.2, rpm: 2850, efficiency: 84.2, powerFactor: 0.86, current: 4.5, weight: 22, frameSize: '90L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 100L-2', poleCount: 2, powerKw: 3.0, rpm: 2870, efficiency: 85.6, powerFactor: 0.87, current: 5.9, weight: 30, frameSize: '100L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 112M-2', poleCount: 2, powerKw: 4.0, rpm: 2880, efficiency: 86.6, powerFactor: 0.88, current: 7.7, weight: 38, frameSize: '112M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132S-2', poleCount: 2, powerKw: 5.5, rpm: 2900, efficiency: 87.7, powerFactor: 0.88, current: 10.4, weight: 52, frameSize: '132S', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132M-2', poleCount: 2, powerKw: 7.5, rpm: 2910, efficiency: 88.7, powerFactor: 0.89, current: 13.9, weight: 62, frameSize: '132M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160M-2', poleCount: 2, powerKw: 11.0, rpm: 2920, efficiency: 89.8, powerFactor: 0.89, current: 20.2, weight: 95, frameSize: '160M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160L-2', poleCount: 2, powerKw: 15.0, rpm: 2930, efficiency: 90.6, powerFactor: 0.90, current: 27.1, weight: 115, frameSize: '160L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 180M-2', poleCount: 2, powerKw: 18.5, rpm: 2935, efficiency: 91.2, powerFactor: 0.90, current: 33.3, weight: 140, frameSize: '180M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 200L-2', poleCount: 2, powerKw: 22.0, rpm: 2940, efficiency: 91.6, powerFactor: 0.90, current: 39.5, weight: 175, frameSize: '200L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 200L-2A', poleCount: 2, powerKw: 30.0, rpm: 2945, efficiency: 92.3, powerFactor: 0.91, current: 53.1, weight: 210, frameSize: '200L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 225M-2', poleCount: 2, powerKw: 37.0, rpm: 2950, efficiency: 92.7, powerFactor: 0.91, current: 65.2, weight: 260, frameSize: '225M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 250M-2', poleCount: 2, powerKw: 45.0, rpm: 2955, efficiency: 93.1, powerFactor: 0.91, current: 79.0, weight: 310, frameSize: '250M', voltage: '415V', frequency: '50Hz' },
    // 4-pole motors
    { model: 'BM 80-4', poleCount: 4, powerKw: 0.55, rpm: 1390, efficiency: 74.2, powerFactor: 0.73, current: 1.65, weight: 12, frameSize: '80', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 90S-4', poleCount: 4, powerKw: 0.75, rpm: 1400, efficiency: 79.6, powerFactor: 0.74, current: 2.1, weight: 16, frameSize: '90S', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 90L-4', poleCount: 4, powerKw: 1.5, rpm: 1410, efficiency: 82.8, powerFactor: 0.76, current: 3.8, weight: 20, frameSize: '90L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 100L-4', poleCount: 4, powerKw: 2.2, rpm: 1420, efficiency: 84.3, powerFactor: 0.78, current: 5.2, weight: 28, frameSize: '100L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 112M-4', poleCount: 4, powerKw: 3.0, rpm: 1430, efficiency: 85.5, powerFactor: 0.80, current: 6.7, weight: 35, frameSize: '112M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132S-4', poleCount: 4, powerKw: 5.5, rpm: 1440, efficiency: 87.7, powerFactor: 0.82, current: 11.5, weight: 50, frameSize: '132S', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132M-4', poleCount: 4, powerKw: 7.5, rpm: 1445, efficiency: 88.7, powerFactor: 0.83, current: 15.2, weight: 60, frameSize: '132M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160M-4', poleCount: 4, powerKw: 11.0, rpm: 1455, efficiency: 89.8, powerFactor: 0.84, current: 21.8, weight: 92, frameSize: '160M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160L-4', poleCount: 4, powerKw: 15.0, rpm: 1460, efficiency: 90.6, powerFactor: 0.85, current: 29.1, weight: 110, frameSize: '160L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 180M-4', poleCount: 4, powerKw: 18.5, rpm: 1465, efficiency: 91.2, powerFactor: 0.86, current: 35.2, weight: 135, frameSize: '180M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 180L-4', poleCount: 4, powerKw: 22.0, rpm: 1470, efficiency: 91.6, powerFactor: 0.86, current: 41.5, weight: 160, frameSize: '180L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 200L-4', poleCount: 4, powerKw: 30.0, rpm: 1475, efficiency: 92.3, powerFactor: 0.87, current: 55.5, weight: 200, frameSize: '200L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 225M-4', poleCount: 4, powerKw: 37.0, rpm: 1478, efficiency: 92.7, powerFactor: 0.87, current: 68.2, weight: 255, frameSize: '225M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 250M-4', poleCount: 4, powerKw: 45.0, rpm: 1480, efficiency: 93.1, powerFactor: 0.88, current: 81.8, weight: 305, frameSize: '250M', voltage: '415V', frequency: '50Hz' },
    // 6-pole motors
    { model: 'BM 100L-6', poleCount: 6, powerKw: 1.5, rpm: 930, efficiency: 79.8, powerFactor: 0.70, current: 4.5, weight: 28, frameSize: '100L', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 112M-6', poleCount: 6, powerKw: 2.2, rpm: 940, efficiency: 81.8, powerFactor: 0.72, current: 6.2, weight: 36, frameSize: '112M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132S-6', poleCount: 6, powerKw: 3.0, rpm: 950, efficiency: 83.5, powerFactor: 0.73, current: 8.0, weight: 48, frameSize: '132S', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 132M-6', poleCount: 6, powerKw: 5.5, rpm: 955, efficiency: 86.0, powerFactor: 0.75, current: 13.5, weight: 58, frameSize: '132M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160M-6', poleCount: 6, powerKw: 7.5, rpm: 960, efficiency: 87.2, powerFactor: 0.76, current: 17.8, weight: 88, frameSize: '160M', voltage: '415V', frequency: '50Hz' },
    { model: 'BM 160L-6', poleCount: 6, powerKw: 11.0, rpm: 965, efficiency: 88.7, powerFactor: 0.78, current: 25.0, weight: 108, frameSize: '160L', voltage: '415V', frequency: '50Hz' },
  ];

  for (const motor of sampleMotors) {
    await prisma.motorModel.upsert({
      where: { id: `seed-${motor.model.replace(/\s/g, '-')}` },
      update: {},
      create: {
        id: `seed-${motor.model.replace(/\s/g, '-')}`,
        seriesId: bmSeries.id,
        ...motor,
        efficiencyClass: 'IE2',
        duty: 'S1',
        mounting: 'B3',
        cooling: 'IC411',
        protection: 'IP55',
        sourceFile: 'seed-data',
        sourcePage: 0,
      },
    });
  }
  console.log(`  ✓ Sample motors: ${sampleMotors.length} models`);

  console.log('\n✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
