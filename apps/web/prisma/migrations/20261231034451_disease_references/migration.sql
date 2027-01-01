-- CreateTable
CREATE TABLE "DiseaseInfo" (
    "code" TEXT NOT NULL,
    "nameEn" TEXT,
    "nameNe" TEXT,
    "symptomsEn" TEXT,
    "symptomsNe" TEXT,
    "causeEn" TEXT,
    "causeNe" TEXT,
    "preventionEn" TEXT,
    "preventionNe" TEXT,
    "treatmentEn" TEXT,
    "treatmentNe" TEXT,
    "reviewedBy" TEXT,
    "references" JSONB,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "DiseaseInfo_pkey" PRIMARY KEY ("code")
);
