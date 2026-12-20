CREATE TYPE "EvidenceType" AS ENUM ('BUSINESS_REGISTRATION','TAX_DOCUMENT','OWNER_ID','PROPERTY_PHOTO','LICENCE','OTHER');

CREATE TABLE "BusinessEvidence" (
  "id" TEXT NOT NULL,
  "businessId" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "documentType" "EvidenceType" NOT NULL,
  "fileName" TEXT NOT NULL,
  "storagePath" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "BusinessEvidence_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "BusinessEvidence_storagePath_key" ON "BusinessEvidence"("storagePath");
CREATE INDEX "BusinessEvidence_businessId_documentType_idx" ON "BusinessEvidence"("businessId","documentType");
ALTER TABLE "BusinessEvidence" ADD CONSTRAINT "BusinessEvidence_businessId_fkey"
  FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BusinessEvidence" ENABLE ROW LEVEL SECURITY;
