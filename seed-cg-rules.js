const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SOURCE_FILE = 'Crompton Greaves (CG Power) Electric Motor Price List - January 2021.pdf';

const rules = [
  // ── ELECTRICAL (Section 1.x) ──
  { category: 'ELECTRICAL', section: '1.1', ruleName: 'Dual Voltage (1:√3 ratio)', ruleType: 'PERCENTAGE', value: 5, unit: '%', description: '220Δ/380Υ or 380Δ/660Υ', applicability: 'All frames', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.1', ruleName: 'Dual Voltage (1:2 ratio)', ruleType: 'PERCENTAGE', value: 5, unit: '%', description: 'e.g. 220/440', applicability: 'On Enquiry', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.1', ruleName: 'Triple Voltage', ruleType: 'PERCENTAGE', value: 5, unit: '%', description: '220/380/440', applicability: 'On Enquiry', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.3', ruleName: 'VPI Treatment (63-250 Frame)', ruleType: 'PERCENTAGE', value: 5, unit: '%', description: 'Vacuum Pressure Impregnation for VFD motors', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.3', ruleName: 'VPI Treatment (280 & above)', ruleType: 'PERCENTAGE', value: 0, unit: '%', description: 'No Extras for 280 and above', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.3', ruleName: '690V motors (160-280 Frame)', ruleType: 'PERCENTAGE', value: 5, unit: '%', description: 'In addition to VPI charges', notes: 'For Variable Torque: speed range 10% to 100%', sourcePage: 3 },
  { category: 'ELECTRICAL', section: '1.4', ruleName: '9 Lead / 12 Leads', ruleType: 'PERCENTAGE', value: 5, unit: '%', applicability: 'Frame ND 90 to 250', sourcePage: 4 },
  { category: 'ELECTRICAL', section: '1.6', ruleName: 'Non Standard RV/RA for Slipring', ruleType: 'PERCENTAGE', value: 7.5, unit: '%', sourcePage: 4 },

  // ── MECHANICAL (Section 2.x) ──
  { category: 'MECHANICAL', section: '2.1', ruleName: 'Non-B3 Mounting (63-160 Frame)', ruleType: 'PERCENTAGE', value: 3, unit: '%', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.1', ruleName: 'Non-B3 Mounting (180-450 Frame)', ruleType: 'PERCENTAGE', value: 5, unit: '%', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND160/180', ruleType: 'FIXED_AMOUNT', value: 6000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND200/225', ruleType: 'FIXED_AMOUNT', value: 14500, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND250', ruleType: 'FIXED_AMOUNT', value: 22000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND280', ruleType: 'FIXED_AMOUNT', value: 27000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND315', ruleType: 'FIXED_AMOUNT', value: 30000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND355/NG355', ruleType: 'FIXED_AMOUNT', value: 37000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.2', ruleName: 'Forced Cooling ND400/NG400/ND450/ND500', ruleType: 'FIXED_AMOUNT', value: 50000, unit: 'INR', sourcePage: 5 },
  { category: 'MECHANICAL', section: '2.3', ruleName: 'Special Fixing Dimensions', ruleType: 'PERCENTAGE', value: 20, unit: '%', notes: 'Extra 4 weeks delivery', sourcePage: 6 },
  { category: 'MECHANICAL', section: '2.4', ruleName: 'Fabricated Stator Body', ruleType: 'PERCENTAGE', value: 20, unit: '%', notes: 'Delivery 4 weeks extra', sourcePage: 6 },
  { category: 'MECHANICAL', section: '2.6', ruleName: 'Flying Leads', ruleType: 'PERCENTAGE', value: 5, unit: '%', applicability: 'Frames ND 80 to ND 355', sourcePage: 6 },
  { category: 'MECHANICAL', section: '2.6', ruleName: 'Extra TB (Loose)', ruleType: 'PERCENTAGE', value: 3, unit: '%', sourcePage: 6 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'Standard Double Shaft Extension', ruleType: 'PERCENTAGE', value: 5, unit: '%', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'Non-std Shaft Extension', ruleType: 'PERCENTAGE', value: 10, unit: '%', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'Taper Single Shaft 1:10', ruleType: 'PERCENTAGE', value: 5, unit: '%', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'Taper Double Shaft 1:10', ruleType: 'PERCENTAGE', value: 10, unit: '%', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'EN24 Grade Shaft', ruleType: 'PERCENTAGE', value: 10, unit: '%', notes: 'Extra delivery 4 weeks', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.7', ruleName: 'Stainless Steel Shaft (up to 180)', ruleType: 'PERCENTAGE', value: 15, unit: '%', notes: 'Extra delivery 4 weeks', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.8', ruleName: 'IP66/IP65/IP56', ruleType: 'PERCENTAGE', value: 5, unit: '%', applicability: 'Frame 63-500', sourcePage: 7 },
  { category: 'MECHANICAL', section: '2.9', ruleName: 'One Size Higher Terminal Box', ruleType: 'PERCENTAGE', value: 3, unit: '%', sourcePage: 8 },
  { category: 'MECHANICAL', section: '2.9', ruleName: 'Two Size Higher Terminal Box', ruleType: 'PERCENTAGE', value: 5, unit: '%', sourcePage: 8 },
  { category: 'MECHANICAL', section: '2.9', ruleName: 'Three Size Higher Terminal Box', ruleType: 'PERCENTAGE', value: 8, unit: '%', sourcePage: 8 },
  { category: 'MECHANICAL', section: '2.10', ruleName: 'Fault Level 50kA Certificate', ruleType: 'FIXED_AMOUNT', value: 50000, unit: 'INR', sourcePage: 8 },
  { category: 'MECHANICAL', section: '2.15', ruleName: 'Noise Level Grade B', ruleType: 'PERCENTAGE', value: 3, unit: '%', sourcePage: 9 },
  { category: 'MECHANICAL', section: '2.16', ruleName: 'Tacho Mounting', ruleType: 'PERCENTAGE', value: 5, unit: '%', notes: 'Or Rs 7500 whichever is lower', sourcePage: 9 },
  { category: 'MECHANICAL', section: '2.17', ruleName: 'Brake Mounting Arrangement', ruleType: 'PERCENTAGE', value: 10, unit: '%', sourcePage: 9 },
  { category: 'MECHANICAL', section: '2.18', ruleName: 'Anti Corrosive Paint (non-std shade)', ruleType: 'PERCENTAGE', value: 3, unit: '%', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.18', ruleName: 'Additional Thickness up to 130 microns', ruleType: 'PERCENTAGE', value: 5, unit: '%', notes: 'Subject to max Rs 15000', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.18', ruleName: 'C3-M/C4-M/C5-M Painting (std shade)', ruleType: 'PERCENTAGE', value: 12.5, unit: '%', notes: 'Min order 30 Lakhs', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.18', ruleName: 'C3-M/C4-M/C5-M Painting (non-std shade)', ruleType: 'PERCENTAGE', value: 20, unit: '%', notes: 'Min order 50 Lakhs', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.19', ruleName: 'Jacking Out Holes (225-280 Frame)', ruleType: 'PERCENTAGE', value: 2, unit: '%', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.19', ruleName: 'Soft Foot (up to 200 Microns)', ruleType: 'PERCENTAGE', value: 5, unit: '%', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.20', ruleName: 'Vibration Grade B', ruleType: 'PERCENTAGE', value: 20, unit: '%', sourcePage: 10 },
  { category: 'MECHANICAL', section: '2.21', ruleName: 'SS Hardware (up to 225)', ruleType: 'FIXED_AMOUNT', value: 1350, unit: 'INR', sourcePage: 11 },
  { category: 'MECHANICAL', section: '2.21', ruleName: 'SS Hardware (250 and above)', ruleType: 'FIXED_AMOUNT', value: 2200, unit: 'INR', sourcePage: 11 },
  { category: 'MECHANICAL', section: '2.25', ruleName: 'Increased Safety Ex e', ruleType: 'PERCENTAGE', value: 15, unit: '%', sourcePage: 11 },
  { category: 'MECHANICAL', section: '2.25', ruleName: 'Non Sparking Ex n', ruleType: 'PERCENTAGE', value: 7.5, unit: '%', sourcePage: 11 },

  // ── ACCESSORIES (Section 5.x) ──
  { category: 'ACCESSORIES', section: '5.1', ruleName: 'Space Heater 160-180 TEFC', ruleType: 'FIXED_AMOUNT', value: 2000, unit: 'INR', sourcePage: 11 },
  { category: 'ACCESSORIES', section: '5.1', ruleName: 'Space Heater 200-250 TEFC', ruleType: 'FIXED_AMOUNT', value: 4000, unit: 'INR', sourcePage: 11 },
  { category: 'ACCESSORIES', section: '5.1', ruleName: 'Space Heater 160-180 FLP', ruleType: 'FIXED_AMOUNT', value: 8200, unit: 'INR', sourcePage: 11 },
  { category: 'ACCESSORIES', section: '5.1', ruleName: 'Space Heater 200-250 FLP', ruleType: 'FIXED_AMOUNT', value: 9000, unit: 'INR', sourcePage: 11 },
  { category: 'ACCESSORIES', section: '5.1', ruleName: 'Space Heater 280-315 FLP', ruleType: 'FIXED_AMOUNT', value: 12000, unit: 'INR', sourcePage: 11 },
  { category: 'ACCESSORIES', section: '5.2', ruleName: 'Thermistors PTC 3 nos', ruleType: 'FIXED_AMOUNT', value: 2100, unit: 'INR', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.2', ruleName: 'Thermistors PTC 6 nos', ruleType: 'FIXED_AMOUNT', value: 4200, unit: 'INR', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.3', ruleName: 'RTD PT100 3nos Simplex', ruleType: 'FIXED_AMOUNT', value: 7000, unit: 'INR', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.3', ruleName: 'RTD PT100 6nos Simplex', ruleType: 'FIXED_AMOUNT', value: 12000, unit: 'INR', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.3', ruleName: 'RTD PT100 3nos Duplex', ruleType: 'FIXED_AMOUNT', value: 12000, unit: 'INR', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.3', ruleName: 'RTD PT100 6nos Duplex', ruleType: 'FIXED_AMOUNT', value: 24000, unit: 'INR', applicability: '315 frame & above', sourcePage: 12 },
  { category: 'ACCESSORIES', section: '5.3', ruleName: 'RTD TB Extra (160-200)', ruleType: 'PERCENTAGE', value: 6, unit: '%', sourcePage: 12 },

  // ── SPECIAL (Section 6.x + 4.2) ──
  { category: 'SPECIAL', section: '6.1', ruleName: 'Class H Insulation', ruleType: 'PERCENTAGE', value: 10, unit: '%', applicability: 'Frame 63-500', sourcePage: 12 },
  { category: 'SPECIAL', section: '6.2', ruleName: 'Multi Speed - Single Tapped Winding', ruleType: 'PERCENTAGE', value: 10, unit: '%', description: 'Additional price for higher polarity', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.2', ruleName: 'Dual Speed Separate Winding', ruleType: 'PERCENTAGE', value: 17.5, unit: '%', description: 'Of higher price among polarity', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.3', ruleName: '10 Pole Motor', ruleType: 'PERCENTAGE', value: 10, unit: '%', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.3', ruleName: '12 Pole Motor', ruleType: 'PERCENTAGE', value: 15, unit: '%', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.3', ruleName: '16 Pole Motor', ruleType: 'PERCENTAGE', value: 20, unit: '%', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.4', ruleName: 'Crane Duty Non-S1', ruleType: 'PERCENTAGE', value: 7.5, unit: '%', sourcePage: 13 },
  { category: 'SPECIAL', section: '6.5', ruleName: 'Epoxy Gel Coat', ruleType: 'PERCENTAGE', value: 2, unit: '%', applicability: 'Frame 63-500', sourcePage: 13 },
  { category: 'SPECIAL', section: '4.2', ruleName: 'Dust Proof Motor', ruleType: 'MULTIPLIER', value: 1.4, description: '1.4 times of ALP (No discount)', sourcePage: 9 },

  // ── TESTING (Section 7.x) ──
  { category: 'TESTING', section: '7.1', ruleName: 'Routine Test 63-160', ruleType: 'FIXED_AMOUNT', value: 2500, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.1', ruleName: 'Routine Test 180-250', ruleType: 'FIXED_AMOUNT', value: 3500, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.1', ruleName: 'Routine Test 280-500', ruleType: 'FIXED_AMOUNT', value: 4500, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.1', ruleName: 'Customer QAP Inspection', ruleType: 'PERCENTAGE', value: 5, unit: '%', notes: 'Plus net charges', sourcePage: 13 },
  { category: 'TESTING', section: '7.2', ruleName: 'Type Test 63-160', ruleType: 'FIXED_AMOUNT', value: 5500, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.2', ruleName: 'Type Test 180-250', ruleType: 'FIXED_AMOUNT', value: 8250, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.2', ruleName: 'Type Test 280-315', ruleType: 'FIXED_AMOUNT', value: 12650, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.2', ruleName: 'Type Test 355', ruleType: 'FIXED_AMOUNT', value: 15400, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.2', ruleName: 'Type Test 400/500', ruleType: 'FIXED_AMOUNT', value: 27500, unit: 'INR', sourcePage: 13 },
  { category: 'TESTING', section: '7.6', ruleName: 'Document Charges', ruleType: 'FIXED_AMOUNT', value: 1500, unit: 'INR', description: 'Per rating', sourcePage: 13 },
];

async function main() {
  console.log('Waiting 5 seconds before starting...');
  await new Promise(r => setTimeout(r, 5000));

  console.log(`Inserting ${rules.length} CG Power pricing rules...`);

  let insertedCount = 0;

  for (const rule of rules) {
    await prisma.pricingRule.create({
      data: {
        category: rule.category,
        section: rule.section,
        ruleName: rule.ruleName,
        ruleType: rule.ruleType,
        value: rule.value,
        unit: rule.unit || null,
        applicability: rule.applicability || null,
        description: rule.description || null,
        notes: rule.notes || null,
        sourceFile: SOURCE_FILE,
        sourcePage: rule.sourcePage,
      },
    });
    insertedCount++;
  }

  console.log(`\nDone! Successfully inserted ${insertedCount} pricing rules.`);

  // Summary by category
  const categories = {};
  for (const rule of rules) {
    categories[rule.category] = (categories[rule.category] || 0) + 1;
  }
  console.log('\nBreakdown by category:');
  for (const [cat, count] of Object.entries(categories)) {
    console.log(`  ${cat}: ${count} rules`);
  }
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
