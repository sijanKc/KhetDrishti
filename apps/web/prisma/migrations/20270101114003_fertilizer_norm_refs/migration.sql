-- CreateTable
CREATE TABLE "FertilizerNorm" (
    "id" TEXT NOT NULL,
    "crop" TEXT NOT NULL,
    "nKgPerHa" DOUBLE PRECISION,
    "p2o5KgPerHa" DOUBLE PRECISION,
    "k2oKgPerHa" DOUBLE PRECISION,
    "fymTPerHa" DOUBLE PRECISION,
    "applicationNote" TEXT,
    "source" TEXT,
    "references" JSONB,
    "reviewedBy" TEXT,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedNote" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "updatedById" TEXT NOT NULL,

    CONSTRAINT "FertilizerNorm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FertilizerNorm_crop_key" ON "FertilizerNorm"("crop");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "AuditLog_targetId_createdAt_idx" ON "AuditLog"("targetId", "createdAt" DESC);
