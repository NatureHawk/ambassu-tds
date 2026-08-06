const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const src = 'Crompton Greaves (CG Power) Electric Motor Price List - January 2021.pdf';

  // IE3-AL series
  const ie3al = await prisma.motorSeries.findFirst({ where: { name: 'CG-IE3-AL' } });
  if (!ie3al) { console.error('CG-IE3-AL not found'); return; }

  const ie3alMotors = [
    // 2P
    {poleCount:2,powerKw:0.37,powerHp:0.5,frameSize:'GD71',listPrice:8275},
    {poleCount:2,powerKw:0.55,powerHp:0.75,frameSize:'GD71',listPrice:10750},
    {poleCount:2,powerKw:0.75,powerHp:1,frameSize:'GD80',listPrice:11100},
    {poleCount:2,powerKw:1.1,powerHp:1.5,frameSize:'GD80',listPrice:12125},
    {poleCount:2,powerKw:1.5,powerHp:2,frameSize:'GD90S',listPrice:13875},
    {poleCount:2,powerKw:2.2,powerHp:3,frameSize:'GD90L',listPrice:17825},
    {poleCount:2,powerKw:3,powerHp:4,frameSize:'GD100L',listPrice:21050},
    {poleCount:2,powerKw:3.7,powerHp:5,frameSize:'GD100L',listPrice:22850},
    {poleCount:2,powerKw:4,powerHp:5.5,frameSize:'GD112M',listPrice:28275},
    {poleCount:2,powerKw:5.5,powerHp:7.5,frameSize:'GD132S',listPrice:36100},
    {poleCount:2,powerKw:7.5,powerHp:10,frameSize:'GD132S',listPrice:37350},
    {poleCount:2,powerKw:9.3,powerHp:12.5,frameSize:'GD132M',listPrice:56375},
    // 4P
    {poleCount:4,powerKw:0.37,powerHp:0.5,frameSize:'GD71',listPrice:8500},
    {poleCount:4,powerKw:0.55,powerHp:0.75,frameSize:'GD80',listPrice:11150},
    {poleCount:4,powerKw:0.75,powerHp:1,frameSize:'GD80',listPrice:11300},
    {poleCount:4,powerKw:1.1,powerHp:1.5,frameSize:'GD90S',listPrice:13925},
    {poleCount:4,powerKw:1.5,powerHp:2,frameSize:'GD90L',listPrice:16950},
    {poleCount:4,powerKw:2.2,powerHp:3,frameSize:'GD100L',listPrice:20175},
    {poleCount:4,powerKw:3,powerHp:4,frameSize:'GD112M',listPrice:23150},
    {poleCount:4,powerKw:3.7,powerHp:5,frameSize:'GD112M',listPrice:25575},
    {poleCount:4,powerKw:5.5,powerHp:7.5,frameSize:'GD132S',listPrice:35475},
    {poleCount:4,powerKw:7.5,powerHp:10,frameSize:'GD132M',listPrice:41925},
    {poleCount:4,powerKw:9.3,powerHp:12.5,frameSize:'GD132M',listPrice:58250},
    // 6P
    {poleCount:6,powerKw:0.37,powerHp:0.5,frameSize:'GD80',listPrice:12100},
    {poleCount:6,powerKw:0.55,powerHp:0.75,frameSize:'GD80',listPrice:12400},
    {poleCount:6,powerKw:0.75,powerHp:1,frameSize:'GD90S',listPrice:13975},
    {poleCount:6,powerKw:1.1,powerHp:1.5,frameSize:'GD90L',listPrice:15325},
    {poleCount:6,powerKw:1.5,powerHp:2,frameSize:'GD100L',listPrice:23550},
    {poleCount:6,powerKw:2.2,powerHp:3,frameSize:'GD112M',listPrice:24875},
    {poleCount:6,powerKw:3.7,powerHp:5,frameSize:'GD132S',listPrice:36625},
    {poleCount:6,powerKw:5.5,powerHp:7.5,frameSize:'GD132S',listPrice:36625},
    {poleCount:6,powerKw:7.5,powerHp:10,frameSize:'GD132S',listPrice:39300},
    {poleCount:6,powerKw:9.3,powerHp:12.5,frameSize:'GD132M',listPrice:45025},
  ];

  for (const m of ie3alMotors) {
    await prisma.motorModel.create({ data: { seriesId: ie3al.id, model: m.frameSize, ...m, efficiencyClass: 'IE3', motorCategory: 'TEFC Aluminium', paintShade: 'RAL5021 (Water Blue)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`IE3-AL: ${ie3alMotors.length} motors`);

  // IE2-CI series
  const ie2ci = await prisma.motorSeries.findFirst({ where: { name: 'CG-IE2-CI' } });
  if (!ie2ci) { console.error('CG-IE2-CI not found'); return; }

  const ie2ciMotors = [
    // 2P
    {poleCount:2,powerKw:0.75,powerHp:1,frameSize:'ND80',listPrice:10175},
    {poleCount:2,powerKw:1.1,powerHp:1.5,frameSize:'ND80',listPrice:11050},
    {poleCount:2,powerKw:1.5,powerHp:2,frameSize:'ND90S',listPrice:12700},
    {poleCount:2,powerKw:2.2,powerHp:3,frameSize:'ND90L',listPrice:16300},
    {poleCount:2,powerKw:3.7,powerHp:5,frameSize:'ND100L',listPrice:20225},
    {poleCount:2,powerKw:5.5,powerHp:7.5,frameSize:'ND132S',listPrice:34450},
    {poleCount:2,powerKw:7.5,powerHp:10,frameSize:'ND132S',listPrice:37425},
    {poleCount:2,powerKw:9.3,powerHp:12.5,frameSize:'ND132M',listPrice:54500},
    {poleCount:2,powerKw:9.3,powerHp:12.5,frameSize:'ND160M',listPrice:63025},
    {poleCount:2,powerKw:11,powerHp:15,frameSize:'ND160M',listPrice:66525},
    {poleCount:2,powerKw:15,powerHp:20,frameSize:'ND160M',listPrice:71500},
    {poleCount:2,powerKw:18.5,powerHp:25,frameSize:'ND160L',listPrice:91875},
    {poleCount:2,powerKw:22,powerHp:30,frameSize:'ND180M',listPrice:103200},
    {poleCount:2,powerKw:30,powerHp:40,frameSize:'ND200L',listPrice:151525},
    {poleCount:2,powerKw:37,powerHp:50,frameSize:'ND200L',listPrice:183975},
    {poleCount:2,powerKw:45,powerHp:60,frameSize:'ND225M',listPrice:236750},
    {poleCount:2,powerKw:55,powerHp:75,frameSize:'ND250MX',listPrice:318725},
    {poleCount:2,powerKw:75,powerHp:100,frameSize:'ND280S',listPrice:398025},
    {poleCount:2,powerKw:90,powerHp:120,frameSize:'ND280M',listPrice:459150},
    {poleCount:2,powerKw:110,powerHp:150,frameSize:'ND315S',listPrice:593400},
    {poleCount:2,powerKw:125,powerHp:170,frameSize:'ND315M',listPrice:696300},
    {poleCount:2,powerKw:132,powerHp:180,frameSize:'ND315M',listPrice:729325},
    {poleCount:2,powerKw:160,powerHp:215,frameSize:'ND315LX',listPrice:798900},
    {poleCount:2,powerKw:180,powerHp:240,frameSize:'ND315LX',listPrice:841050},
    {poleCount:2,powerKw:200,powerHp:270,frameSize:'ND315LX',listPrice:932725},
    {poleCount:2,powerKw:225,powerHp:300,frameSize:'ND355LX',listPrice:1050250},
    {poleCount:2,powerKw:250,powerHp:335,frameSize:'ND355LX',listPrice:1075675},
    {poleCount:2,powerKw:275,powerHp:370,frameSize:'ND355LX',listPrice:1106075},
    {poleCount:2,powerKw:315,powerHp:425,frameSize:'ND355LX',listPrice:1132650},
    // 4P
    {poleCount:4,powerKw:0.75,powerHp:1,frameSize:'ND80',listPrice:10325},
    {poleCount:4,powerKw:1.1,powerHp:1.5,frameSize:'ND90S',listPrice:12750},
    {poleCount:4,powerKw:1.5,powerHp:2,frameSize:'ND90L',listPrice:15475},
    {poleCount:4,powerKw:2.2,powerHp:3,frameSize:'ND100L',listPrice:18425},
    {poleCount:4,powerKw:3.7,powerHp:5,frameSize:'ND112M',listPrice:23350},
    {poleCount:4,powerKw:5.5,powerHp:7.5,frameSize:'ND132S',listPrice:32425},
    {poleCount:4,powerKw:7.5,powerHp:10,frameSize:'ND132M',listPrice:38300},
    {poleCount:4,powerKw:9.3,powerHp:12.5,frameSize:'NG132M',listPrice:50650},
    {poleCount:4,powerKw:11,powerHp:15,frameSize:'ND160M',listPrice:61900},
    {poleCount:4,powerKw:15,powerHp:20,frameSize:'ND160L',listPrice:77125},
    {poleCount:4,powerKw:18.5,powerHp:25,frameSize:'ND180M',listPrice:98675},
    {poleCount:4,powerKw:22,powerHp:30,frameSize:'ND180L',listPrice:108075},
    {poleCount:4,powerKw:30,powerHp:40,frameSize:'ND200L',listPrice:149125},
    {poleCount:4,powerKw:37,powerHp:50,frameSize:'ND225S',listPrice:174350},
    {poleCount:4,powerKw:45,powerHp:60,frameSize:'ND225M',listPrice:211325},
    {poleCount:4,powerKw:55,powerHp:75,frameSize:'ND250MX',listPrice:290400},
    {poleCount:4,powerKw:75,powerHp:100,frameSize:'ND280S',listPrice:353450},
    {poleCount:4,powerKw:90,powerHp:120,frameSize:'ND280M',listPrice:411675},
    {poleCount:4,powerKw:110,powerHp:150,frameSize:'ND315S',listPrice:510200},
    {poleCount:4,powerKw:125,powerHp:170,frameSize:'ND315M',listPrice:581200},
    {poleCount:4,powerKw:132,powerHp:180,frameSize:'ND315M',listPrice:597850},
    {poleCount:4,powerKw:160,powerHp:215,frameSize:'ND315LX',listPrice:701425},
    {poleCount:4,powerKw:180,powerHp:240,frameSize:'ND315LX',listPrice:746025},
    {poleCount:4,powerKw:200,powerHp:270,frameSize:'ND315LX',listPrice:851475},
    {poleCount:4,powerKw:225,powerHp:300,frameSize:'ND355LX',listPrice:979300},
    {poleCount:4,powerKw:250,powerHp:335,frameSize:'ND355LX',listPrice:1039075},
    {poleCount:4,powerKw:275,powerHp:370,frameSize:'ND355LX',listPrice:1135850},
    {poleCount:4,powerKw:315,powerHp:425,frameSize:'ND355LX',listPrice:1219175},
    {poleCount:4,powerKw:355,powerHp:473,frameSize:'ND355LX',listPrice:1481150},
    {poleCount:4,powerKw:375,powerHp:500,frameSize:'ND355LX',listPrice:1692475},
    // 6P
    {poleCount:6,powerKw:0.37,powerHp:0.5,frameSize:'ND80',listPrice:11050},
    {poleCount:6,powerKw:0.55,powerHp:0.75,frameSize:'ND80',listPrice:11350},
    {poleCount:6,powerKw:0.75,powerHp:1,frameSize:'ND90S',listPrice:12775},
    {poleCount:6,powerKw:1.1,powerHp:1.5,frameSize:'ND90L',listPrice:14025},
    {poleCount:6,powerKw:1.5,powerHp:2,frameSize:'ND100L',listPrice:20175},
    {poleCount:6,powerKw:2.2,powerHp:3,frameSize:'ND112M',listPrice:21475},
    {poleCount:6,powerKw:3.7,powerHp:5,frameSize:'ND132S',listPrice:33450},
    {poleCount:6,powerKw:5.5,powerHp:7.5,frameSize:'ND132M',listPrice:41125},
    {poleCount:6,powerKw:7.5,powerHp:10,frameSize:'ND160M',listPrice:62775},
    {poleCount:6,powerKw:9.3,powerHp:12.5,frameSize:'ND160L',listPrice:68400},
    {poleCount:6,powerKw:11,powerHp:15,frameSize:'ND160L',listPrice:77250},
    {poleCount:6,powerKw:15,powerHp:20,frameSize:'ND180L',listPrice:100900},
    {poleCount:6,powerKw:18.5,powerHp:25,frameSize:'ND200L',listPrice:144050},
    {poleCount:6,powerKw:22,powerHp:30,frameSize:'ND200L',listPrice:155125},
    {poleCount:6,powerKw:30,powerHp:40,frameSize:'ND225M',listPrice:221700},
    {poleCount:6,powerKw:37,powerHp:50,frameSize:'ND250M',listPrice:298100},
    {poleCount:6,powerKw:45,powerHp:60,frameSize:'ND280S',listPrice:357075},
    {poleCount:6,powerKw:55,powerHp:75,frameSize:'ND280M',listPrice:410075},
    {poleCount:6,powerKw:75,powerHp:100,frameSize:'ND315S',listPrice:500825},
    {poleCount:6,powerKw:90,powerHp:120,frameSize:'ND315M',listPrice:626650},
    {poleCount:6,powerKw:110,powerHp:150,frameSize:'ND315M',listPrice:698750},
    {poleCount:6,powerKw:132,powerHp:180,frameSize:'ND315LX',listPrice:761650},
    {poleCount:6,powerKw:160,powerHp:215,frameSize:'ND315LX',listPrice:815725},
    {poleCount:6,powerKw:180,powerHp:240,frameSize:'ND315LX',listPrice:849375},
    {poleCount:6,powerKw:200,powerHp:270,frameSize:'ND355LX',listPrice:983600},
    {poleCount:6,powerKw:225,powerHp:300,frameSize:'ND355LX',listPrice:1007275},
    {poleCount:6,powerKw:250,powerHp:335,frameSize:'ND355LX',listPrice:1037525},
    {poleCount:6,powerKw:275,powerHp:370,frameSize:'ND355LX',listPrice:1109325},
    {poleCount:6,powerKw:315,powerHp:425,frameSize:'ND355LX',listPrice:1348325},
    {poleCount:6,powerKw:355,powerHp:473,frameSize:'ND355LX',listPrice:1669100},
    // 8P
    {poleCount:8,powerKw:0.37,powerHp:0.5,frameSize:'ND90S',listPrice:13450},
    {poleCount:8,powerKw:0.55,powerHp:0.75,frameSize:'ND90L',listPrice:14725},
    {poleCount:8,powerKw:0.75,powerHp:1,frameSize:'ND100L',listPrice:18100},
    {poleCount:8,powerKw:1.1,powerHp:1.5,frameSize:'ND100L',listPrice:22025},
    {poleCount:8,powerKw:1.5,powerHp:2,frameSize:'ND112M',listPrice:25525},
    {poleCount:8,powerKw:2.2,powerHp:3,frameSize:'ND132S',listPrice:33775},
    {poleCount:8,powerKw:3.7,powerHp:5,frameSize:'ND160M',listPrice:52575},
    {poleCount:8,powerKw:5.5,powerHp:7.5,frameSize:'ND160M',listPrice:65700},
    {poleCount:8,powerKw:7.5,powerHp:10,frameSize:'ND160L',listPrice:83300},
    {poleCount:8,powerKw:9.3,powerHp:12.5,frameSize:'ND180M',listPrice:108325},
    {poleCount:8,powerKw:11,powerHp:15,frameSize:'ND180L',listPrice:114225},
    {poleCount:8,powerKw:15,powerHp:20,frameSize:'ND200L',listPrice:160800},
    {poleCount:8,powerKw:18.5,powerHp:25,frameSize:'ND225S',listPrice:206350},
    {poleCount:8,powerKw:22,powerHp:30,frameSize:'ND225M',listPrice:248100},
    {poleCount:8,powerKw:30,powerHp:40,frameSize:'ND250M',listPrice:334950},
    {poleCount:8,powerKw:37,powerHp:50,frameSize:'ND280S',listPrice:436800},
    {poleCount:8,powerKw:45,powerHp:60,frameSize:'ND280M',listPrice:469500},
    {poleCount:8,powerKw:55,powerHp:75,frameSize:'ND315S',listPrice:512010},
    {poleCount:8,powerKw:75,powerHp:100,frameSize:'ND315M',listPrice:635760},
    {poleCount:8,powerKw:90,powerHp:120,frameSize:'ND315L',listPrice:860925},
    {poleCount:8,powerKw:110,powerHp:150,frameSize:'ND315LX',listPrice:911400},
    {poleCount:8,powerKw:132,powerHp:180,frameSize:'ND315LX',listPrice:1001350},
    {poleCount:8,powerKw:160,powerHp:215,frameSize:'ND315LX',listPrice:1055925},
    {poleCount:8,powerKw:180,powerHp:240,frameSize:'ND355LX',listPrice:1226825},
    {poleCount:8,powerKw:200,powerHp:270,frameSize:'ND355LX',listPrice:1258700},
    {poleCount:8,powerKw:225,powerHp:300,frameSize:'ND355LX',listPrice:1348400},
    {poleCount:8,powerKw:250,powerHp:335,frameSize:'ND355LX',listPrice:1915825},
  ];

  for (const m of ie2ciMotors) {
    await prisma.motorModel.create({ data: { seriesId: ie2ci.id, model: m.frameSize, ...m, efficiencyClass: 'IE2', motorCategory: 'TEFC Cast Iron', paintShade: 'RAL7034 (Yellow Grey)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`IE2-CI: ${ie2ciMotors.length} motors`);

  // IE2-AL series
  const ie2al = await prisma.motorSeries.findFirst({ where: { name: 'CG-IE2-AL' } });
  const ie2alMotors = [
    // 2P
    {poleCount:2,powerKw:0.18,powerHp:0.25,frameSize:'GD63',listPrice:6175},
    {poleCount:2,powerKw:0.25,powerHp:0.33,frameSize:'GD63',listPrice:6350},
    {poleCount:2,powerKw:0.37,powerHp:0.5,frameSize:'GD71',listPrice:7225},
    {poleCount:2,powerKw:0.55,powerHp:0.75,frameSize:'GD71',listPrice:9375},
    {poleCount:2,powerKw:0.75,powerHp:1,frameSize:'GD80',listPrice:9650},
    {poleCount:2,powerKw:1.1,powerHp:1.5,frameSize:'GD80',listPrice:10525},
    {poleCount:2,powerKw:1.5,powerHp:2,frameSize:'GD90S',listPrice:12075},
    {poleCount:2,powerKw:2.2,powerHp:3,frameSize:'GD90L',listPrice:15500},
    {poleCount:2,powerKw:3.7,powerHp:5,frameSize:'GD100L',listPrice:19250},
    {poleCount:2,powerKw:4,powerHp:5.5,frameSize:'GD112M',listPrice:24575},
    {poleCount:2,powerKw:5.5,powerHp:7.5,frameSize:'GD132S',listPrice:32800},
    {poleCount:2,powerKw:7.5,powerHp:10,frameSize:'GD132S',listPrice:35625},
    {poleCount:2,powerKw:9.3,powerHp:12.5,frameSize:'GD132M',listPrice:49025},
    {poleCount:2,powerKw:11,powerHp:15,frameSize:'GD132M',listPrice:59875},
    // 4P
    {poleCount:4,powerKw:0.18,powerHp:0.25,frameSize:'GD63',listPrice:6600},
    {poleCount:4,powerKw:0.25,powerHp:0.33,frameSize:'GD71',listPrice:6700},
    {poleCount:4,powerKw:0.37,powerHp:0.5,frameSize:'GD71',listPrice:7400},
    {poleCount:4,powerKw:0.55,powerHp:0.75,frameSize:'GD80',listPrice:9675},
    {poleCount:4,powerKw:0.75,powerHp:1,frameSize:'GD80',listPrice:9825},
    {poleCount:4,powerKw:1.1,powerHp:1.5,frameSize:'GD90S',listPrice:12125},
    {poleCount:4,powerKw:1.5,powerHp:2,frameSize:'GD90L',listPrice:14725},
    {poleCount:4,powerKw:2.2,powerHp:3,frameSize:'GD100L',listPrice:17525},
    {poleCount:4,powerKw:3.7,powerHp:5,frameSize:'GD112M',listPrice:22200},
    {poleCount:4,powerKw:4,powerHp:5.5,frameSize:'GD112M',listPrice:25600},
    {poleCount:4,powerKw:5.5,powerHp:7.5,frameSize:'GD132S',listPrice:30875},
    {poleCount:4,powerKw:7.5,powerHp:10,frameSize:'GD132M',listPrice:36475},
    {poleCount:4,powerKw:9.3,powerHp:12.5,frameSize:'GD132M',listPrice:50650},
    {poleCount:4,powerKw:11,powerHp:15,frameSize:'GD132M',listPrice:57550},
    // 6P
    {poleCount:6,powerKw:0.37,powerHp:0.5,frameSize:'GD80',listPrice:10525},
    {poleCount:6,powerKw:0.55,powerHp:0.75,frameSize:'GD80',listPrice:10800},
    {poleCount:6,powerKw:0.75,powerHp:1,frameSize:'GD90S',listPrice:12150},
    {poleCount:6,powerKw:1.1,powerHp:1.5,frameSize:'GD90L',listPrice:13350},
    {poleCount:6,powerKw:1.5,powerHp:2,frameSize:'GD100L',listPrice:19175},
    {poleCount:6,powerKw:2.2,powerHp:3,frameSize:'GD112M',listPrice:20425},
    {poleCount:6,powerKw:3.7,powerHp:5,frameSize:'GD132S',listPrice:31850},
    {poleCount:6,powerKw:4,powerHp:5.5,frameSize:'GD132S',listPrice:34175},
    {poleCount:6,powerKw:5.5,powerHp:7.5,frameSize:'GD132M',listPrice:39175},
    {poleCount:6,powerKw:7.5,powerHp:10,frameSize:'GD132M',listPrice:62775},
  ];

  for (const m of ie2alMotors) {
    await prisma.motorModel.create({ data: { seriesId: ie2al.id, model: m.frameSize, ...m, efficiencyClass: 'IE2', motorCategory: 'TEFC Aluminium', paintShade: 'RAL7034 (Yellow Grey)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`IE2-AL: ${ie2alMotors.length} motors`);

  // FLP-IE3
  const flpIe3 = await prisma.motorSeries.upsert({ where: { name: 'CG-FLP-IE3' }, update: {}, create: { name: 'CG-FLP-IE3', motorType: 'THREE_PHASE', description: 'CG Power Flameproof Motors IE3 - Gas Group IIA/IIB, Temp Class T4' } });
  const flpMotors = [
    // 2P
    {poleCount:2,powerKw:0.37,powerHp:0.5,frameSize:'E80',listPrice:20850},{poleCount:2,powerKw:0.55,powerHp:0.75,frameSize:'E80',listPrice:23325},{poleCount:2,powerKw:0.75,powerHp:1,frameSize:'E80',listPrice:24025},{poleCount:2,powerKw:1.1,powerHp:1.5,frameSize:'E90L',listPrice:26875},{poleCount:2,powerKw:1.5,powerHp:2,frameSize:'E90L',listPrice:27475},{poleCount:2,powerKw:2.2,powerHp:3,frameSize:'E90L',listPrice:37550},{poleCount:2,powerKw:3.7,powerHp:5,frameSize:'E100L',listPrice:47700},{poleCount:2,powerKw:5.5,powerHp:7.5,frameSize:'E132M',listPrice:67675},{poleCount:2,powerKw:7.5,powerHp:10,frameSize:'E132M',listPrice:74725},{poleCount:2,powerKw:9.3,powerHp:12.5,frameSize:'E160L',listPrice:138575},{poleCount:2,powerKw:11,powerHp:15,frameSize:'E160L',listPrice:138575},{poleCount:2,powerKw:15,powerHp:20,frameSize:'E160L',listPrice:155675},{poleCount:2,powerKw:18.5,powerHp:25,frameSize:'E160L',listPrice:176800},{poleCount:2,powerKw:22,powerHp:30,frameSize:'E180L',listPrice:209725},{poleCount:2,powerKw:30,powerHp:40,frameSize:'E200L',listPrice:282325},{poleCount:2,powerKw:37,powerHp:50,frameSize:'E200L',listPrice:365675},{poleCount:2,powerKw:45,powerHp:60,frameSize:'E225M',listPrice:464150},{poleCount:2,powerKw:55,powerHp:75,frameSize:'E250M',listPrice:568300},{poleCount:2,powerKw:75,powerHp:100,frameSize:'E280M',listPrice:698575},{poleCount:2,powerKw:90,powerHp:120,frameSize:'E280M',listPrice:755400},{poleCount:2,powerKw:110,powerHp:150,frameSize:'E315M',listPrice:875200},{poleCount:2,powerKw:132,powerHp:180,frameSize:'E315M',listPrice:1037675},{poleCount:2,powerKw:160,powerHp:215,frameSize:'E315L',listPrice:1176450},{poleCount:2,powerKw:180,powerHp:240,frameSize:'E315L',listPrice:1410500},{poleCount:2,powerKw:200,powerHp:270,frameSize:'E315L',listPrice:1752500},{poleCount:2,powerKw:225,powerHp:300,frameSize:'E355LX',listPrice:2190650},{poleCount:2,powerKw:250,powerHp:335,frameSize:'E355LX',listPrice:2300175},
    // 4P
    {poleCount:4,powerKw:0.37,powerHp:0.5,frameSize:'E80',listPrice:20525},{poleCount:4,powerKw:0.55,powerHp:0.75,frameSize:'E80',listPrice:22625},{poleCount:4,powerKw:0.75,powerHp:1,frameSize:'E80',listPrice:23525},{poleCount:4,powerKw:1.1,powerHp:1.5,frameSize:'E90L',listPrice:26050},{poleCount:4,powerKw:1.5,powerHp:2,frameSize:'E90L',listPrice:29175},{poleCount:4,powerKw:2.2,powerHp:3,frameSize:'E100L',listPrice:37100},{poleCount:4,powerKw:3.7,powerHp:5,frameSize:'E112M',listPrice:47000},{poleCount:4,powerKw:5.5,powerHp:7.5,frameSize:'E132M',listPrice:64625},{poleCount:4,powerKw:7.5,powerHp:10,frameSize:'E132M',listPrice:73600},{poleCount:4,powerKw:9.3,powerHp:12.5,frameSize:'E160L',listPrice:116450},{poleCount:4,powerKw:11,powerHp:15,frameSize:'E160L',listPrice:116450},{poleCount:4,powerKw:15,powerHp:20,frameSize:'E160L',listPrice:141625},{poleCount:4,powerKw:18.5,powerHp:25,frameSize:'E180L',listPrice:160800},{poleCount:4,powerKw:22,powerHp:30,frameSize:'E180L',listPrice:191125},{poleCount:4,powerKw:30,powerHp:40,frameSize:'E200L',listPrice:256425},{poleCount:4,powerKw:37,powerHp:50,frameSize:'E225S',listPrice:334000},{poleCount:4,powerKw:45,powerHp:60,frameSize:'E225M',listPrice:422325},{poleCount:4,powerKw:55,powerHp:75,frameSize:'E250M',listPrice:517425},{poleCount:4,powerKw:75,powerHp:100,frameSize:'E280M',listPrice:634100},{poleCount:4,powerKw:90,powerHp:120,frameSize:'E280M',listPrice:646375},{poleCount:4,powerKw:110,powerHp:150,frameSize:'E315M',listPrice:771725},{poleCount:4,powerKw:132,powerHp:180,frameSize:'E315M',listPrice:933975},{poleCount:4,powerKw:160,powerHp:215,frameSize:'E315L',listPrice:980750},{poleCount:4,powerKw:180,powerHp:240,frameSize:'E315L',listPrice:1173975},{poleCount:4,powerKw:200,powerHp:270,frameSize:'E315L',listPrice:1399700},{poleCount:4,powerKw:225,powerHp:300,frameSize:'E355LX',listPrice:1850225},{poleCount:4,powerKw:250,powerHp:335,frameSize:'E355LX',listPrice:1906550},
    // 6P
    {poleCount:6,powerKw:0.37,powerHp:0.5,frameSize:'E80',listPrice:23800},{poleCount:6,powerKw:0.55,powerHp:0.75,frameSize:'E80',listPrice:24450},{poleCount:6,powerKw:0.75,powerHp:1,frameSize:'E90L',listPrice:28500},{poleCount:6,powerKw:1.1,powerHp:1.5,frameSize:'E90L',listPrice:29325},{poleCount:6,powerKw:1.5,powerHp:2,frameSize:'E100L',listPrice:42450},{poleCount:6,powerKw:2.2,powerHp:3,frameSize:'E112M',listPrice:49325},{poleCount:6,powerKw:3.7,powerHp:5,frameSize:'E132M',listPrice:65350},{poleCount:6,powerKw:5.5,powerHp:7.5,frameSize:'E132M',listPrice:79175},{poleCount:6,powerKw:7.5,powerHp:10,frameSize:'E160L',listPrice:125450},{poleCount:6,powerKw:9.3,powerHp:12.5,frameSize:'E160L',listPrice:146750},{poleCount:6,powerKw:11,powerHp:15,frameSize:'E160L',listPrice:153600},{poleCount:6,powerKw:15,powerHp:20,frameSize:'E180L',listPrice:196500},{poleCount:6,powerKw:18.5,powerHp:25,frameSize:'E200L',listPrice:244350},{poleCount:6,powerKw:22,powerHp:30,frameSize:'E200L',listPrice:265050},{poleCount:6,powerKw:30,powerHp:40,frameSize:'E225M',listPrice:434525},{poleCount:6,powerKw:37,powerHp:50,frameSize:'E250M',listPrice:533650},{poleCount:6,powerKw:45,powerHp:60,frameSize:'E280M',listPrice:619775},{poleCount:6,powerKw:55,powerHp:75,frameSize:'E280M',listPrice:668500},{poleCount:6,powerKw:75,powerHp:100,frameSize:'E315M',listPrice:783875},{poleCount:6,powerKw:90,powerHp:120,frameSize:'E315M',listPrice:919200},{poleCount:6,powerKw:110,powerHp:150,frameSize:'E315L',listPrice:1007775},{poleCount:6,powerKw:132,powerHp:180,frameSize:'E315L',listPrice:1221550},{poleCount:6,powerKw:160,powerHp:215,frameSize:'E315L',listPrice:1539025},{poleCount:6,powerKw:180,powerHp:240,frameSize:'E355LX',listPrice:1668800},{poleCount:6,powerKw:200,powerHp:270,frameSize:'E355LX',listPrice:1756650},
  ];
  for (const m of flpMotors) {
    await prisma.motorModel.create({ data: { seriesId: flpIe3.id, model: m.frameSize, ...m, efficiencyClass: 'IE3', motorCategory: 'Flameproof', paintShade: 'RAL5021 (Water Blue)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`FLP-IE3: ${flpMotors.length} motors`);

  // Fire Fighting
  const ff = await prisma.motorSeries.upsert({ where: { name: 'CG-FF' }, update: {}, create: { name: 'CG-FF', motorType: 'THREE_PHASE', description: 'CG Power Fire Fighting Motors' } });
  const ffMotors = [
    {poleCount:4,powerKw:5.5,frameSize:'ND112M',listPrice:21860},{poleCount:4,powerKw:9.3,frameSize:'ND132M',listPrice:54500},{poleCount:4,powerKw:11,frameSize:'ND132M',listPrice:53220},{poleCount:4,powerKw:15,frameSize:'ND160M',listPrice:71500},{poleCount:4,powerKw:22,frameSize:'ND160L',listPrice:92880},{poleCount:4,powerKw:30,frameSize:'ND180L',listPrice:136380},{poleCount:4,powerKw:45,frameSize:'ND200L',listPrice:213080},{poleCount:4,powerKw:55,frameSize:'ND225M',listPrice:254980},{poleCount:4,powerKw:60,frameSize:'ND225M',listPrice:267730},{poleCount:4,powerKw:75,frameSize:'ND250MX',listPrice:318420},{poleCount:4,powerKw:90,frameSize:'ND280M',listPrice:459150},
  ];
  for (const m of ffMotors) {
    await prisma.motorModel.create({ data: { seriesId: ff.id, model: m.frameSize, ...m, efficiencyClass: 'IE2', motorCategory: 'Fire Fighting', paintShade: 'RED', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`Fire Fighting: ${ffMotors.length} motors`);

  // Compressor
  const comp = await prisma.motorSeries.upsert({ where: { name: 'CG-COMP' }, update: {}, create: { name: 'CG-COMP', motorType: 'THREE_PHASE', description: 'CG Power Compressor Application Motors - Service Factor 1.2' } });
  const compMotors = [
    {poleCount:2,powerKw:7.5,frameSize:'NG132M',listPrice:61075},{poleCount:2,powerKw:11,frameSize:'PC132M',listPrice:73225},{poleCount:2,powerKw:15,frameSize:'ND160L',listPrice:85325},{poleCount:2,powerKw:22,frameSize:'ND160L',listPrice:109025},{poleCount:2,powerKw:30,frameSize:'ND200L',listPrice:212700},{poleCount:2,powerKw:37,frameSize:'ND200L',listPrice:223875},{poleCount:2,powerKw:45,frameSize:'ND200L',listPrice:248950},{poleCount:2,powerKw:55,frameSize:'ND250MX',listPrice:357425},{poleCount:2,powerKw:75,frameSize:'ND250MX',listPrice:376400},{poleCount:2,powerKw:150,frameSize:'ND315LX',listPrice:931225},
    {poleCount:4,powerKw:11,frameSize:'ND160M',listPrice:96025},{poleCount:4,powerKw:15,frameSize:'ND160L',listPrice:105625},{poleCount:4,powerKw:18.5,frameSize:'ND180L',listPrice:133525},{poleCount:4,powerKw:22,frameSize:'ND180L',listPrice:163125},{poleCount:4,powerKw:55,frameSize:'ND250MX',listPrice:415450},{poleCount:4,powerKw:75,frameSize:'PC250M',listPrice:466475},{poleCount:4,powerKw:90,frameSize:'ND280M',listPrice:549650},{poleCount:4,powerKw:132,frameSize:'ND315LX',listPrice:903000},{poleCount:4,powerKw:160,frameSize:'ND315LX',listPrice:1032000},{poleCount:4,powerKw:200,frameSize:'ND355LX',listPrice:1333000},
  ];
  for (const m of compMotors) {
    await prisma.motorModel.create({ data: { seriesId: comp.id, model: m.frameSize, ...m, motorCategory: 'Compressor', duty: 'S1', paintShade: 'RAL7034 (Yellow Grey)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`Compressor: ${compMotors.length} motors`);

  // Brake KIBOSH CI
  const brk = await prisma.motorSeries.upsert({ where: { name: 'CG-BRAKE-CI' }, update: {}, create: { name: 'CG-BRAKE-CI', motorType: 'BRAKE_MOTOR', description: 'CG Power DC Brake Motors - KIBOSH Cast Iron Series' } });
  const brkMotors = [
    // 4P
    {poleCount:4,powerKw:0.55,powerHp:0.75,frameSize:'NG80',brakeSize:8,listPrice:24075},{poleCount:4,powerKw:0.75,powerHp:1,frameSize:'NG80',brakeSize:8,listPrice:24150},{poleCount:4,powerKw:1.1,powerHp:1.5,frameSize:'NG90S',brakeSize:10,listPrice:31400},{poleCount:4,powerKw:1.5,powerHp:2,frameSize:'NG90L',brakeSize:10,listPrice:32450},{poleCount:4,powerKw:2.2,powerHp:3,frameSize:'NG100L',brakeSize:12,listPrice:38950},{poleCount:4,powerKw:3,powerHp:4,frameSize:'NG100L',brakeSize:12,listPrice:39800},{poleCount:4,powerKw:3.7,powerHp:5,frameSize:'NG112M',brakeSize:14,listPrice:44850},{poleCount:4,powerKw:5.5,powerHp:7.5,frameSize:'NG132S',brakeSize:16,listPrice:60925},{poleCount:4,powerKw:7.5,powerHp:10,frameSize:'NG132M',brakeSize:16,listPrice:65850},{poleCount:4,powerKw:9.3,powerHp:12.5,frameSize:'NG132M',brakeSize:16,listPrice:78875},{poleCount:4,powerKw:11,powerHp:15,frameSize:'ND160M',brakeSize:20,listPrice:105350},{poleCount:4,powerKw:15,powerHp:20,frameSize:'ND160L',brakeSize:20,listPrice:134200},{poleCount:4,powerKw:18.5,powerHp:25,frameSize:'ND180M',brakeSize:25,listPrice:198075},{poleCount:4,powerKw:22,powerHp:30,frameSize:'ND180L',brakeSize:25,listPrice:208675},{poleCount:4,powerKw:30,powerHp:40,frameSize:'ND200L',brakeSize:25,listPrice:259350},
    // 6P
    {poleCount:6,powerKw:0.37,powerHp:0.5,frameSize:'NG80',brakeSize:8,listPrice:24650},{poleCount:6,powerKw:0.55,powerHp:0.75,frameSize:'NG80',brakeSize:8,listPrice:24925},{poleCount:6,powerKw:0.75,powerHp:1,frameSize:'NG90S',brakeSize:10,listPrice:32150},{poleCount:6,powerKw:1.1,powerHp:1.5,frameSize:'NG90L',brakeSize:10,listPrice:33350},{poleCount:6,powerKw:1.5,powerHp:2,frameSize:'NG100L',brakeSize:12,listPrice:39475},{poleCount:6,powerKw:2.2,powerHp:3,frameSize:'NG112M',brakeSize:14,listPrice:44025},{poleCount:6,powerKw:3,powerHp:4,frameSize:'NG132S',brakeSize:16,listPrice:61525},{poleCount:6,powerKw:3.7,powerHp:5,frameSize:'NG132S',brakeSize:16,listPrice:62925},{poleCount:6,powerKw:5.5,powerHp:7.5,frameSize:'NG132M',brakeSize:16,listPrice:66575},{poleCount:6,powerKw:7.5,powerHp:10,frameSize:'ND160M',brakeSize:18,listPrice:107075},{poleCount:6,powerKw:9.3,powerHp:12.5,frameSize:'ND160L',brakeSize:20,listPrice:132900},{poleCount:6,powerKw:11,powerHp:15,frameSize:'ND160L',brakeSize:20,listPrice:136450},{poleCount:6,powerKw:15,powerHp:20,frameSize:'ND180L',brakeSize:25,listPrice:203100},{poleCount:6,powerKw:18.5,powerHp:25,frameSize:'ND200L',brakeSize:25,listPrice:245825},{poleCount:6,powerKw:22,powerHp:30,frameSize:'ND200L',brakeSize:25,listPrice:256550},
  ];
  for (const m of brkMotors) {
    await prisma.motorModel.create({ data: { seriesId: brk.id, model: m.frameSize, ...m, efficiencyClass: 'IE2', motorCategory: 'Brake Motor KIBOSH CI', paintShade: 'RAL7034 (Yellow Grey)', voltage: '415V', frequency: '50Hz', sourceFile: src } });
  }
  console.log(`Brake KIBOSH CI: ${brkMotors.length} motors`);

  const total = ie3alMotors.length + ie2ciMotors.length + ie2alMotors.length + flpMotors.length + ffMotors.length + compMotors.length + brkMotors.length;
  console.log(`\n=== TOTAL INSERTED THIS RUN: ${total} motors ===`);
  await prisma.$disconnect();
}
main().catch(e => { console.error(e); process.exit(1); });
