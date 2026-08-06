import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding SQLite database from exported PostgreSQL data...');
  
  const dataDir = path.join(__dirname, 'exported-data');
  
  const readJson = (filename: string) => {
    const filePath = path.join(dataDir, filename);
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  };

  // 1. Users
  const users = readJson('users.json');
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: u
    });
  }
  console.log(`  ✓ Users seeded: ${users.length}`);

  // 2. Motor Series
  const series = readJson('motor-series.json');
  for (const s of series) {
    await prisma.motorSeries.upsert({
      where: { id: s.id },
      update: {},
      create: s
    });
  }
  console.log(`  ✓ Motor series seeded: ${series.length}`);

  // 3. Motor Models
  const models = readJson('motor-models.json');
  if (models.length > 0) {
    await prisma.motorModel.deleteMany();
    for (let i = 0; i < models.length; i += 100) {
      const chunk = models.slice(i, i + 100);
      await prisma.motorModel.createMany({ data: chunk });
    }
  }
  console.log(`  ✓ Motor models seeded: ${models.length}`);

  // 4. Pricing Rules
  const rules = readJson('pricing-rules.json');
  if (rules.length > 0) {
    await prisma.pricingRule.deleteMany();
    for (let i = 0; i < rules.length; i += 100) {
      await prisma.pricingRule.createMany({ data: rules.slice(i, i + 100) });
    }
  }
  console.log(`  ✓ Pricing rules seeded: ${rules.length}`);

  // 5. Drawing Catalogs
  const catalogs = readJson('drawing-catalogs.json');
  for (const c of catalogs) {
    await prisma.drawingCatalog.upsert({
      where: { id: c.id },
      update: {},
      create: c
    });
  }
  console.log(`  ✓ Drawing catalogs seeded: ${catalogs.length}`);

  // 6. Drawing Dimensions
  const dims = readJson('drawing-dimensions.json');
  if (dims.length > 0) {
    await prisma.drawingDimension.deleteMany();
    const dimsToInsert = dims.map((d: any) => ({
      ...d,
      dimensions: typeof d.dimensions === 'object' ? JSON.stringify(d.dimensions) : d.dimensions
    }));
    for (let i = 0; i < dimsToInsert.length; i += 100) {
      await prisma.drawingDimension.createMany({ data: dimsToInsert.slice(i, i + 100) });
    }
  }
  console.log(`  ✓ Drawing dimensions seeded: ${dims.length}`);

  console.log('\n✅ SQLite database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
