// ─── Ambassu TDS Type Definitions ─────────────────────────────────────────────

// ─── Auth & Session ───────────────────────────────────────────────────────────

export type UserRole = 'ADMIN' | 'ENGINEER' | 'VIEWER';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// ─── Motor Types ──────────────────────────────────────────────────────────────

export type MotorTypeEnum = 'THREE_PHASE' | 'SINGLE_PHASE' | 'BRAKE_MOTOR';

export interface MotorSeries {
  id: string;
  name: string;
  motorType: MotorTypeEnum;
  phase: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  models?: MotorModel[];
}

export interface MotorModel {
  id: string;
  seriesId: string;
  model: string;
  poleCount: number | null;
  powerKw: number | null;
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
  sourceFile: string | null;
  sourcePage: number | null;
  createdAt: string;
  updatedAt: string;
  series?: MotorSeries;
  brakeData?: BrakeData[];
}

export interface BrakeData {
  id: string;
  motorModelId: string;
  brakeType: string | null;
  brakeTorque: number | null;
  brakePower: number | null;
  cutInTime: number | null;
  cutOutTime: number | null;
  createdAt: string;
}

// ─── Catalog Types ────────────────────────────────────────────────────────────

export type CatalogStatus = 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface UploadedCatalog {
  id: string;
  fileName: string;
  originalName: string;
  filePath: string;
  fileSize: number;
  catalogType: string;
  status: CatalogStatus;
  pageCount: number | null;
  extractedRows: number | null;
  errorMessage: string | null;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Review Queue Types ───────────────────────────────────────────────────────

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'EDITED';

export interface ReviewQueueItem {
  id: string;
  catalogId: string;
  sourceFile: string;
  sourcePage: number | null;
  extractedData: Record<string, unknown>;
  status: ReviewStatus;
  reviewedBy: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Enquiry Types ────────────────────────────────────────────────────────────

export type EnquiryStatus = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';

export interface Enquiry {
  id: string;
  customerName: string;
  projectName: string;
  enquiryReference: string | null;
  status: EnquiryStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  specs?: EnquirySpec[];
  datasheets?: GeneratedDatasheet[];
}

export interface EnquirySpec {
  id: string;
  enquiryId: string;
  motorType: string | null;
  powerKw: number | null;
  voltage: string | null;
  frequency: string | null;
  poleCount: number | null;
  efficiencyClass: string | null;
  duty: string | null;
  mounting: string | null;
  cooling: string | null;
  protection: string | null;
  remarks: string | null;
  selectedModel: string | null;
  selectedData: Record<string, unknown> | null;
  reviewedData: Record<string, unknown> | null;
  reviewStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDatasheet {
  id: string;
  enquiryId: string;
  pdfUrl: string;
  pdfPath: string | null;
  generatedAt: string;
}

// ─── Pricing Types ────────────────────────────────────────────────────────────

export interface PricingRule {
  id: string;
  ruleName: string;
  ruleType: string;
  value: number | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T = unknown> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export interface DashboardStats {
  totalMotors: number;
  totalSeries: number;
  totalEnquiries: number;
  pendingReviews: number;
  recentEnquiries: Enquiry[];
}

// ─── Drawing Types ────────────────────────────────────────────────────────────

export interface DrawingCatalog {
  id: string;
  motorType: string;
  motorTypeLabel: string;
  templateFileName: string;
  templateFilePath: string;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { dimensions: number };
  dimensions?: DrawingDimension[];
}

export interface DrawingDimension {
  id: string;
  drawingCatalogId: string;
  frameSize: string;
  dimensions: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export interface GeneratedDrawing {
  id: string;
  enquiryId: string;
  pdfUrl: string;
  pdfPath: string | null;
  motorType: string | null;
  frameSize: string | null;
  generatedAt: string;
}

