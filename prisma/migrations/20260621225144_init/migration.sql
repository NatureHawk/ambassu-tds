-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'ENGINEER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "uploaded_catalogs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "catalogType" TEXT NOT NULL DEFAULT 'technical',
    "status" TEXT NOT NULL DEFAULT 'UPLOADING',
    "pageCount" INTEGER,
    "extractedRows" INTEGER,
    "errorMessage" TEXT,
    "uploadedBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "motor_series" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "motorType" TEXT NOT NULL,
    "phase" TEXT,
    "description" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedBy" TEXT,
    "verifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "motor_models" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "seriesId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "poleCount" INTEGER,
    "powerKw" REAL,
    "powerHp" REAL,
    "rpm" INTEGER,
    "efficiency" REAL,
    "powerFactor" REAL,
    "current" REAL,
    "weight" REAL,
    "frameSize" TEXT,
    "voltage" TEXT,
    "frequency" TEXT,
    "efficiencyClass" TEXT,
    "duty" TEXT,
    "mounting" TEXT,
    "cooling" TEXT,
    "protection" TEXT,
    "listPrice" REAL,
    "brakeSize" INTEGER,
    "paintShade" TEXT,
    "ambientTemp" TEXT,
    "insulationClass" TEXT,
    "tempRise" TEXT,
    "enclosure" TEXT,
    "motorCategory" TEXT,
    "sourceFile" TEXT,
    "sourcePage" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "motor_models_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "motor_series" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "brake_data" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "motorModelId" TEXT NOT NULL,
    "brakeType" TEXT,
    "brakeTorque" REAL,
    "brakePower" REAL,
    "cutInTime" REAL,
    "cutOutTime" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "brake_data_motorModelId_fkey" FOREIGN KEY ("motorModelId") REFERENCES "motor_models" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pricing_rules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "category" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "ruleName" TEXT NOT NULL,
    "ruleType" TEXT NOT NULL,
    "value" REAL,
    "unit" TEXT,
    "applicability" TEXT,
    "description" TEXT,
    "notes" TEXT,
    "sourceFile" TEXT,
    "sourcePage" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "enquiries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerName" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "enquiryReference" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdBy" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "enquiries_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "enquiry_specs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "enquiryId" TEXT NOT NULL,
    "motorType" TEXT,
    "powerKw" REAL,
    "voltage" TEXT,
    "frequency" TEXT,
    "poleCount" INTEGER,
    "efficiencyClass" TEXT,
    "duty" TEXT,
    "mounting" TEXT,
    "cooling" TEXT,
    "protection" TEXT,
    "remarks" TEXT,
    "selectedModel" TEXT,
    "selectedData" TEXT,
    "reviewedData" TEXT,
    "reviewStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "enquiry_specs_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "generated_datasheets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "enquiryId" TEXT NOT NULL,
    "pdfUrl" TEXT NOT NULL,
    "pdfPath" TEXT,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "generated_datasheets_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "drawing_catalogs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "motorType" TEXT NOT NULL,
    "motorTypeLabel" TEXT NOT NULL,
    "templateFileName" TEXT NOT NULL,
    "templateFilePath" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedBy" TEXT,
    "verifiedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "drawing_dimensions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "drawingCatalogId" TEXT NOT NULL,
    "frameSize" TEXT NOT NULL,
    "dimensions" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "drawing_dimensions_drawingCatalogId_fkey" FOREIGN KEY ("drawingCatalogId") REFERENCES "drawing_catalogs" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "generated_drawings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "enquiryId" TEXT NOT NULL,
    "pdfUrl" TEXT NOT NULL,
    "pdfPath" TEXT,
    "motorType" TEXT,
    "frameSize" TEXT,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "generated_drawings_enquiryId_fkey" FOREIGN KEY ("enquiryId") REFERENCES "enquiries" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pdf_assets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "assetType" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "createdBy" TEXT NOT NULL DEFAULT 'system',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "pdf_edit_sessions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "originalName" TEXT NOT NULL,
    "originalPath" TEXT NOT NULL,
    "editedPath" TEXT,
    "status" TEXT NOT NULL DEFAULT 'EDITING',
    "annotations" TEXT,
    "createdBy" TEXT NOT NULL DEFAULT 'system',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "motor_series_name_key" ON "motor_series"("name");

-- CreateIndex
CREATE UNIQUE INDEX "drawing_catalogs_motorType_key" ON "drawing_catalogs"("motorType");

-- CreateIndex
CREATE UNIQUE INDEX "drawing_dimensions_drawingCatalogId_frameSize_key" ON "drawing_dimensions"("drawingCatalogId", "frameSize");
