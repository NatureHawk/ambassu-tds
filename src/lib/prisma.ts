import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const basePrisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = basePrisma;
}

// ─── JSON Field Auto-Parsing Extension ─────────────────────────────────────────
// SQLite stores JSON as text. This extension auto-parses known JSON fields
// on read so the rest of the app doesn't need to change.

const JSON_FIELDS: Record<string, string[]> = {
  enquirySpec: ['selectedData', 'reviewedData'],
  drawingDimension: ['dimensions'],
  pdfEditSession: ['annotations'],
};

function parseJsonFields(modelName: string, data: any): any {
  if (!data) return data;
  const fields = JSON_FIELDS[modelName];
  if (!fields) return data;

  if (Array.isArray(data)) {
    return data.map(item => parseJsonFields(modelName, item));
  }

  for (const field of fields) {
    if (data[field] && typeof data[field] === 'string') {
      try {
        data[field] = JSON.parse(data[field]);
      } catch {
        // Leave as string if not valid JSON
      }
    }
  }
  return data;
}

// Extend with $allOperations middleware
const prisma = basePrisma.$extends({
  query: {
    enquirySpec: {
      async findMany({ args, query }) {
        const result = await query(args);
        return parseJsonFields('enquirySpec', result);
      },
      async findUnique({ args, query }) {
        const result = await query(args);
        return parseJsonFields('enquirySpec', result);
      },
      async findFirst({ args, query }) {
        const result = await query(args);
        return parseJsonFields('enquirySpec', result);
      },
      async update({ args, query }) {
        const result = await query(args);
        return parseJsonFields('enquirySpec', result);
      },
      async create({ args, query }) {
        const result = await query(args);
        return parseJsonFields('enquirySpec', result);
      },
    },
    drawingDimension: {
      async findMany({ args, query }) {
        const result = await query(args);
        return parseJsonFields('drawingDimension', result);
      },
      async findUnique({ args, query }) {
        const result = await query(args);
        return parseJsonFields('drawingDimension', result);
      },
      async findFirst({ args, query }) {
        const result = await query(args);
        return parseJsonFields('drawingDimension', result);
      },
      async update({ args, query }) {
        const result = await query(args);
        return parseJsonFields('drawingDimension', result);
      },
      async create({ args, query }) {
        const result = await query(args);
        return parseJsonFields('drawingDimension', result);
      },
    },
    pdfEditSession: {
      async findMany({ args, query }) {
        const result = await query(args);
        return parseJsonFields('pdfEditSession', result);
      },
      async findUnique({ args, query }) {
        const result = await query(args);
        return parseJsonFields('pdfEditSession', result);
      },
      async findFirst({ args, query }) {
        const result = await query(args);
        return parseJsonFields('pdfEditSession', result);
      },
    },
  },
}) as unknown as PrismaClient;

export { prisma };
export default prisma;
