/**
 * Seed script to hardcode Squirrel Cage drawing catalog + dimension data.
 * 
 * Run: npx tsx prisma/seed-drawings.ts
 * 
 * This creates the DrawingCatalog for SQUIRREL_CAGE pointing to the existing
 * SQ_CAGE_DES.pdf template, and populates DrawingDimension rows with standard
 * IEC frame dimensions.
 */

import { PrismaClient } from '@prisma/client';
import path from 'path';
import { copyFileSync, existsSync, mkdirSync } from 'fs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Seeding Squirrel Cage drawing data...\n');

  // ── Ensure template PDF is in uploads/drawings/ ────────────────────────────
  const drawingsDir = path.join(process.cwd(), 'uploads', 'drawings');
  if (!existsSync(drawingsDir)) {
    mkdirSync(drawingsDir, { recursive: true });
  }

  // Source files (original location)
  const srcDesPath = path.join(process.cwd(), '..', 'SQ_CAGE_DES.pdf');
  const altDesPath = path.join(process.cwd(), 'uploads', '1780910829784-SQ_CAGE_DES.pdf');

  // Destination
  const destDesPath = path.join(drawingsDir, 'SQ_CAGE_DES.pdf');

  // Copy if not already there
  if (!existsSync(destDesPath)) {
    if (existsSync(srcDesPath)) {
      copyFileSync(srcDesPath, destDesPath);
      console.log(`  ✓ Copied SQ_CAGE_DES.pdf from parent directory`);
    } else if (existsSync(altDesPath)) {
      copyFileSync(altDesPath, destDesPath);
      console.log(`  ✓ Copied SQ_CAGE_DES.pdf from uploads`);
    } else {
      console.log(`  ⚠ SQ_CAGE_DES.pdf not found, creating catalog without file`);
    }
  } else {
    console.log(`  ✓ SQ_CAGE_DES.pdf already in place`);
  }

  // ── Upsert DrawingCatalog ──────────────────────────────────────────────────
  const catalog = await prisma.drawingCatalog.upsert({
    where: { motorType: 'SQUIRREL_CAGE' },
    update: {
      motorTypeLabel: 'Squirrel Cage Motor',
      templateFileName: 'SQ_CAGE_DES.pdf',
      templateFilePath: destDesPath,
    },
    create: {
      motorType: 'SQUIRREL_CAGE',
      motorTypeLabel: 'Squirrel Cage Motor',
      templateFileName: 'SQ_CAGE_DES.pdf',
      templateFilePath: destDesPath,
      verified: false,
    },
  });
  console.log(`  ✓ DrawingCatalog: ${catalog.motorType} (${catalog.id})`);

  // ── Delete existing dimensions for a clean re-seed ─────────────────────────
  await prisma.drawingDimension.deleteMany({
    where: { drawingCatalogId: catalog.id },
  });

  // ── Standard IEC Frame Dimensions for Squirrel Cage Motors ─────────────────
  // Dimensions in mm. Columns: A, B, C, D, E, F, H, K, L, AA, AB, AC, BA
  // These are standard IEC 60072 dimensions for TEFC squirrel cage motors
  const dimensionData: Array<{
    frameSize: string;
    dims: Record<string, number>;
  }> = [
    { frameSize: '63',   dims: { A: 100, B: 80, C: 40, D: 11, E: 23, F: 4, H: 63, K: 7, L: 215, AA: 27, AB: 120, AC: 125, BA: 25, BB: 100, CA: 72, GA: 12.5, GD: 4, GE: 4, HA: 7, HD: 165 } },
    { frameSize: '71',   dims: { A: 112, B: 90, C: 45, D: 14, E: 30, F: 5, H: 71, K: 7, L: 245, AA: 30, AB: 135, AC: 140, BA: 25, BB: 106, CA: 80, GA: 16, GD: 5, GE: 5, HA: 8, HD: 185 } },
    { frameSize: '80',   dims: { A: 125, B: 100, C: 50, D: 19, E: 40, F: 6, H: 80, K: 10, L: 275, AA: 35, AB: 155, AC: 160, BA: 30, BB: 125, CA: 85, GA: 21.5, GD: 6, GE: 6, HA: 9, HD: 210 } },
    { frameSize: '90S',  dims: { A: 140, B: 100, C: 56, D: 24, E: 50, F: 8, H: 90, K: 10, L: 315, AA: 38, AB: 175, AC: 180, BA: 30, BB: 125, CA: 109, GA: 27, GD: 7, GE: 7, HA: 10, HD: 230 } },
    { frameSize: '90L',  dims: { A: 140, B: 125, C: 56, D: 24, E: 50, F: 8, H: 90, K: 10, L: 340, AA: 38, AB: 175, AC: 180, BA: 30, BB: 150, CA: 109, GA: 27, GD: 7, GE: 7, HA: 10, HD: 230 } },
    { frameSize: '100L', dims: { A: 160, B: 140, C: 63, D: 28, E: 60, F: 8, H: 100, K: 12, L: 385, AA: 42, AB: 200, AC: 200, BA: 35, BB: 172, CA: 122, GA: 31, GD: 7, GE: 7, HA: 12, HD: 255 } },
    { frameSize: '112M', dims: { A: 190, B: 140, C: 70, D: 28, E: 60, F: 8, H: 112, K: 12, L: 400, AA: 45, AB: 230, AC: 225, BA: 35, BB: 172, CA: 130, GA: 31, GD: 7, GE: 7, HA: 12, HD: 280 } },
    { frameSize: '132S', dims: { A: 216, B: 140, C: 89, D: 38, E: 80, F: 10, H: 132, K: 12, L: 460, AA: 52, AB: 260, AC: 265, BA: 40, BB: 178, CA: 151, GA: 41, GD: 8, GE: 8, HA: 15, HD: 325 } },
    { frameSize: '132M', dims: { A: 216, B: 178, C: 89, D: 38, E: 80, F: 10, H: 132, K: 12, L: 500, AA: 52, AB: 260, AC: 265, BA: 40, BB: 216, CA: 153, GA: 41, GD: 8, GE: 8, HA: 15, HD: 325 } },
    { frameSize: '160M', dims: { A: 254, B: 210, C: 108, D: 42, E: 110, F: 12, H: 160, K: 15, L: 615, AA: 65, AB: 315, AC: 315, BA: 50, BB: 254, CA: 187, GA: 45, GD: 8, GE: 8, HA: 18, HD: 400 } },
    { frameSize: '160L', dims: { A: 254, B: 254, C: 108, D: 42, E: 110, F: 12, H: 160, K: 15, L: 660, AA: 65, AB: 315, AC: 315, BA: 50, BB: 300, CA: 188, GA: 45, GD: 8, GE: 8, HA: 18, HD: 400 } },
    { frameSize: '180M', dims: { A: 279, B: 241, C: 121, D: 48, E: 110, F: 14, H: 180, K: 15, L: 700, AA: 70, AB: 350, AC: 355, BA: 55, BB: 311, CA: 228, GA: 51.5, GD: 9, GE: 9, HA: 20, HD: 440 } },
    { frameSize: '180L', dims: { A: 279, B: 279, C: 121, D: 48, E: 110, F: 14, H: 180, K: 15, L: 740, AA: 70, AB: 350, AC: 355, BA: 55, BB: 349, CA: 230, GA: 51.5, GD: 9, GE: 9, HA: 20, HD: 440 } },
    { frameSize: '200L', dims: { A: 318, B: 305, C: 133, D: 55, E: 110, F: 16, H: 200, K: 19, L: 770, AA: 80, AB: 390, AC: 395, BA: 65, BB: 368, CA: 222, GA: 59, GD: 10, GE: 10, HA: 25, HD: 495 } },
    { frameSize: '225S', dims: { A: 356, B: 286, C: 149, D: 60, E: 140, F: 18, H: 225, K: 19, L: 820, AA: 85, AB: 435, AC: 445, BA: 75, BB: 356, CA: 245, GA: 64, GD: 11, GE: 11, HA: 28, HD: 545 } },
    { frameSize: '225M', dims: { A: 356, B: 311, C: 149, D: 60, E: 140, F: 18, H: 225, K: 19, L: 845, AA: 85, AB: 435, AC: 445, BA: 75, BB: 381, CA: 245, GA: 64, GD: 11, GE: 11, HA: 28, HD: 545 } },
    { frameSize: '250M', dims: { A: 406, B: 349, C: 168, D: 65, E: 140, F: 18, H: 250, K: 24, L: 930, AA: 90, AB: 490, AC: 495, BA: 80, BB: 419, CA: 273, GA: 69, GD: 11, GE: 11, HA: 30, HD: 610 } },
    { frameSize: '280S', dims: { A: 457, B: 368, C: 190, D: 75, E: 140, F: 20, H: 280, K: 24, L: 1000, AA: 100, AB: 550, AC: 555, BA: 90, BB: 457, CA: 302, GA: 79.5, GD: 12, GE: 12, HA: 35, HD: 670 } },
    { frameSize: '280M', dims: { A: 457, B: 419, C: 190, D: 75, E: 140, F: 20, H: 280, K: 24, L: 1050, AA: 100, AB: 550, AC: 555, BA: 90, BB: 508, CA: 301, GA: 79.5, GD: 12, GE: 12, HA: 35, HD: 670 } },
    { frameSize: '315S', dims: { A: 508, B: 406, C: 216, D: 80, E: 170, F: 22, H: 315, K: 28, L: 1170, AA: 110, AB: 610, AC: 625, BA: 100, BB: 508, CA: 378, GA: 85, GD: 14, GE: 14, HA: 40, HD: 830 } },
    { frameSize: '315M', dims: { A: 508, B: 457, C: 216, D: 80, E: 170, F: 22, H: 315, K: 28, L: 1220, AA: 110, AB: 610, AC: 625, BA: 100, BB: 559, CA: 377, GA: 85, GD: 14, GE: 14, HA: 40, HD: 830 } },
    { frameSize: '315L', dims: { A: 508, B: 508, C: 216, D: 80, E: 170, F: 22, H: 315, K: 28, L: 1270, AA: 110, AB: 610, AC: 625, BA: 100, BB: 610, CA: 376, GA: 85, GD: 14, GE: 14, HA: 40, HD: 830 } },
    { frameSize: '355S', dims: { A: 610, B: 500, C: 254, D: 100, E: 210, F: 28, H: 355, K: 28, L: 1420, AA: 120, AB: 730, AC: 710, BA: 120, BB: 630, CA: 456, GA: 106, GD: 16, GE: 16, HA: 45, HD: 980 } },
    { frameSize: '355M', dims: { A: 610, B: 560, C: 254, D: 100, E: 210, F: 28, H: 355, K: 28, L: 1480, AA: 120, AB: 730, AC: 710, BA: 120, BB: 700, CA: 456, GA: 106, GD: 16, GE: 16, HA: 45, HD: 980 } },
    { frameSize: '355L', dims: { A: 610, B: 630, C: 254, D: 100, E: 210, F: 28, H: 355, K: 28, L: 1550, AA: 120, AB: 730, AC: 710, BA: 120, BB: 770, CA: 456, GA: 106, GD: 16, GE: 16, HA: 45, HD: 980 } },
  ];

  const createData = dimensionData.map((row) => ({
    drawingCatalogId: catalog.id,
    frameSize: row.frameSize,
    dimensions: JSON.stringify(row.dims),
  }));

  await prisma.drawingDimension.createMany({ data: createData });
  console.log(`  ✓ Seeded ${createData.length} frame dimension rows`);

  console.log('\n✅ Squirrel Cage drawing data seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
