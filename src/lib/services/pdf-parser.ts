const pdfParse = require('pdf-parse');
import fs from 'fs';
import path from 'path';

export interface ExtractedMotorRow {
  model: string;
  poleCount?: number;
  powerKw?: number;
  rpm?: number;
  efficiency?: number;
  powerFactor?: number;
  current?: number;
  weight?: number;
  frameSize?: string;
  voltage?: string;
  frequency?: string;
  sourcePage?: number;
  rawText?: string;
}

export interface ExtractionResult {
  success: boolean;
  totalPages: number;
  extractedRows: ExtractedMotorRow[];
  errors: string[];
  rawText?: string;
}

/**
 * Detect motor series from filename
 */
function detectSeriesFromFilename(filename: string): { series: string; motorType: string } {
  const upper = filename.toUpperCase();
  if (upper.includes('BM-B') || upper.includes('BRAKE')) {
    return { series: 'BM-B', motorType: 'BRAKE_MOTOR' };
  }
  if (upper.includes('BM-S') || upper.includes('SINGLE PHASE')) {
    return { series: 'BM-S', motorType: 'SINGLE_PHASE' };
  }
  if (upper.includes('BM') || upper.includes('3PHASE') || upper.includes('THREE PHASE')) {
    return { series: 'BM', motorType: 'THREE_PHASE' };
  }
  return { series: 'UNKNOWN', motorType: 'THREE_PHASE' };
}

/**
 * Parse a line of text that might be a motor spec row.
 * Motor catalog tables typically have columns like:
 * MODEL | POWER(kW) | POLES | RPM | EFFICIENCY | POWER FACTOR | CURRENT | WEIGHT
 */
function parseMotorRow(line: string, headers: string[]): ExtractedMotorRow | null {
  // Skip empty lines and header lines
  if (!line.trim() || line.trim().length < 5) return null;
  
  // Split by multiple spaces (table columns are typically space-separated)
  const parts = line.trim().split(/\s{2,}/).filter(p => p.trim());
  
  if (parts.length < 3) return null;
  
  // Try to identify if this is a data row (should contain numbers)
  const hasNumbers = parts.some(p => /\d+\.?\d*/.test(p));
  if (!hasNumbers) return null;
  
  // Try to identify model number pattern (usually starts with letters + numbers)
  const modelPattern = /^[A-Z]{1,5}[-\s]?\d{2,4}/i;
  const hasModel = parts.some(p => modelPattern.test(p.trim()));
  
  if (!hasModel && parts.length < 5) return null;
  
  const row: ExtractedMotorRow = {
    model: '',
    rawText: line.trim(),
  };

  // Attempt column mapping based on header positions or heuristics
  for (let i = 0; i < parts.length; i++) {
    const val = parts[i].trim();
    const header = headers[i]?.toUpperCase() || '';
    
    // Model detection
    if (i === 0 || header.includes('MODEL') || header.includes('TYPE') || header.includes('FRAME')) {
      if (modelPattern.test(val) || (i === 0 && /[A-Z]/i.test(val))) {
        row.model = val;
        continue;
      }
    }
    
    const num = parseFloat(val.replace(/[,\s]/g, ''));
    if (isNaN(num)) {
      // Could be frame size or other string field
      if (val.match(/^\d{2,3}[A-Z]?$/i)) {
        row.frameSize = val;
      } else if (!row.model && /[A-Z]/i.test(val)) {
        row.model = val;
      }
      continue;
    }
    
    // Heuristic-based column assignment
    if (header.includes('POWER') || header.includes('KW') || header.includes('OUTPUT')) {
      row.powerKw = num;
    } else if (header.includes('POLE')) {
      row.poleCount = num;
    } else if (header.includes('RPM') || header.includes('SPEED') || header.includes('REV')) {
      row.rpm = num;
    } else if (header.includes('EFF')) {
      row.efficiency = num;
    } else if (header.includes('PF') || header.includes('POWER FACTOR') || header.includes('COS')) {
      row.powerFactor = num;
    } else if (header.includes('CURRENT') || header.includes('AMP') || header.includes('FLC')) {
      row.current = num;
    } else if (header.includes('WEIGHT') || header.includes('MASS') || header.includes('KG')) {
      row.weight = num;
    } else {
      // Position-based heuristic when headers aren't clear
      if (num >= 0.1 && num <= 500 && !row.powerKw) {
        row.powerKw = num;
      } else if ((num === 2 || num === 4 || num === 6 || num === 8) && !row.poleCount) {
        row.poleCount = num;
      } else if (num >= 500 && num <= 3600 && !row.rpm) {
        row.rpm = num;
      } else if (num >= 50 && num <= 99.9 && !row.efficiency) {
        row.efficiency = num;
      } else if (num >= 0.5 && num <= 1.0 && !row.powerFactor) {
        row.powerFactor = num;
      } else if (num >= 0.1 && num <= 1000 && !row.current) {
        row.current = num;
      } else if (num >= 1 && num <= 5000 && !row.weight) {
        row.weight = num;
      }
    }
  }
  
  // Must have at least a model and one numeric value
  if (!row.model || (!row.powerKw && !row.rpm && !row.current)) {
    return null;
  }
  
  return row;
}

/**
 * Detect header row in text lines.
 * Headers typically contain words like MODEL, POWER, RPM, EFFICIENCY, etc.
 */
function detectHeaders(lines: string[]): { headerIndex: number; headers: string[] } {
  const headerKeywords = [
    'MODEL', 'TYPE', 'FRAME', 'POWER', 'KW', 'HP',
    'POLE', 'RPM', 'SPEED', 'EFFICIENCY', 'EFF',
    'POWER FACTOR', 'PF', 'COS', 'CURRENT', 'AMP', 'FLC',
    'WEIGHT', 'MASS', 'KG', 'OUTPUT', 'TORQUE'
  ];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].toUpperCase();
    const matchCount = headerKeywords.filter(kw => line.includes(kw)).length;
    
    if (matchCount >= 3) {
      const headers = lines[i].trim().split(/\s{2,}/).filter(h => h.trim());
      return { headerIndex: i, headers };
    }
  }
  
  return { headerIndex: -1, headers: [] };
}

/**
 * Extract text from PDF page by page using custom page render
 */
async function extractPageTexts(buffer: Buffer): Promise<{ pageTexts: string[]; totalPages: number }> {
  const pageTexts: string[] = [];
  
  // Extract all text first
  const data = await pdfParse(buffer, {
    pagerender: function(pageData: any) {
      return pageData.getTextContent().then(function(textContent: any) {
        let lastY: number | null = null;
        let text = '';
        for (const item of textContent.items) {
          if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
            text += '\n';
          }
          text += item.str;
          if (item.str && !item.str.endsWith(' ')) {
            text += ' ';
          }
          lastY = item.transform[5];
        }
        return text;
      });
    }
  });
  
  // Split by page markers or just use the full text
  const fullText = data.text;
  const pages = fullText.split(/\f/); // Form feed character splits pages
  
  if (pages.length > 1) {
    pageTexts.push(...pages);
  } else {
    // If no form feed, treat as single page
    pageTexts.push(fullText);
  }
  
  return { pageTexts, totalPages: data.numpages };
}

/**
 * Main PDF extraction function
 */
export async function extractMotorDataFromPDF(
  filePath: string,
  originalName: string
): Promise<ExtractionResult> {
  const errors: string[] = [];
  const extractedRows: ExtractedMotorRow[] = [];
  
  try {
    const buffer = fs.readFileSync(filePath);
    const { pageTexts, totalPages } = await extractPageTexts(buffer);
    
    const seriesInfo = detectSeriesFromFilename(originalName);
    
    for (let pageIdx = 0; pageIdx < pageTexts.length; pageIdx++) {
      const pageText = pageTexts[pageIdx];
      if (!pageText || pageText.trim().length < 10) continue;
      
      const lines = pageText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      const { headerIndex, headers } = detectHeaders(lines);
      
      // Start parsing from after the header
      const startLine = headerIndex >= 0 ? headerIndex + 1 : 0;
      
      for (let lineIdx = startLine; lineIdx < lines.length; lineIdx++) {
        try {
          const row = parseMotorRow(lines[lineIdx], headers);
          if (row) {
            row.sourcePage = pageIdx + 1;
            extractedRows.push(row);
          }
        } catch (err) {
          errors.push(`Page ${pageIdx + 1}, Line ${lineIdx}: ${err}`);
        }
      }
    }
    
    return {
      success: true,
      totalPages,
      extractedRows,
      errors,
      rawText: pageTexts.join('\n\n--- PAGE BREAK ---\n\n'),
    };
  } catch (error: any) {
    return {
      success: false,
      totalPages: 0,
      extractedRows: [],
      errors: [`Failed to parse PDF: ${error.message}`],
    };
  }
}

/**
 * Process an uploaded catalog file
 */
export async function processCatalogPDF(
  filePath: string,
  originalName: string,
  catalogId: string,
  prisma: any
): Promise<ExtractionResult> {
  // Update status to PROCESSING
  await prisma.uploadedCatalog.update({
    where: { id: catalogId },
    data: { status: 'PROCESSING' },
  });
  
  try {
    const result = await extractMotorDataFromPDF(filePath, originalName);
    
    if (result.success && result.extractedRows.length > 0) {
      // Create review queue items for each extracted row
      const reviewItems = result.extractedRows.map(row => ({
        catalogId,
        sourceFile: originalName,
        sourcePage: row.sourcePage || null,
        extractedData: JSON.parse(JSON.stringify(row)),
        status: 'PENDING' as const,
      }));
      
      await prisma.reviewQueueItem.createMany({
        data: reviewItems,
      });
      
      // Update catalog status
      await prisma.uploadedCatalog.update({
        where: { id: catalogId },
        data: {
          status: 'COMPLETED',
          pageCount: result.totalPages,
          extractedRows: result.extractedRows.length,
        },
      });
    } else {
      await prisma.uploadedCatalog.update({
        where: { id: catalogId },
        data: {
          status: result.extractedRows.length === 0 ? 'COMPLETED' : 'FAILED',
          pageCount: result.totalPages,
          extractedRows: 0,
          errorMessage: result.errors.join('; ') || 'No data rows found in PDF',
        },
      });
    }
    
    return result;
  } catch (error: any) {
    await prisma.uploadedCatalog.update({
      where: { id: catalogId },
      data: {
        status: 'FAILED',
        errorMessage: error.message,
      },
    });
    
    return {
      success: false,
      totalPages: 0,
      extractedRows: [],
      errors: [error.message],
    };
  }
}
