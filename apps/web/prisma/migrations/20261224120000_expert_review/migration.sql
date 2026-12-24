-- CreateEnum
CREATE TYPE "CaseStatus" AS ENUM ('PENDING', 'TAKEN', 'ANSWERED', 'CLOSED');

-- CreateTable
CREATE TABLE "ReviewCase" (
    "id" TEXT NOT NULL,
    "farmerId" TEXT NOT NULL,
    "scanId" TEXT,
    "crop" TEXT NOT NULL,
    "modelTopCode" TEXT NOT NULL,
    "modelConfidence" DOUBLE PRECISION NOT NULL,
    "cropMatch" DOUBLE PRECISION NOT NULL,
    "modelTop3" JSONB NOT NULL,
    "farmerNote" TEXT,
    "photoPath" TEXT NOT NULL,
    "status" "CaseStatus" NOT NULL DEFAULT 'PENDING',
    "priority" DOUBLE PRECISION NOT NULL,
    "takenById" TEXT,
    "takenAt" TIMESTAMP(3),
    "answeredAt" TIMESTAMP(3),
    "expertLabel" TEXT,
    "expertAdvice" TEXT,
    "needMorePhotos" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewCase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReviewCase_status_priority_idx" ON "ReviewCase"("status", "priority" DESC);

-- CreateIndex
CREATE INDEX "ReviewCase_farmerId_createdAt_idx" ON "ReviewCase"("farmerId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "ReviewCase_takenById_status_idx" ON "ReviewCase"("takenById", "status");

-- AddForeignKey
ALTER TABLE "ReviewCase" ADD CONSTRAINT "ReviewCase_farmerId_fkey" FOREIGN KEY ("farmerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewCase" ADD CONSTRAINT "ReviewCase_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewCase" ADD CONSTRAINT "ReviewCase_takenById_fkey" FOREIGN KEY ("takenById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
