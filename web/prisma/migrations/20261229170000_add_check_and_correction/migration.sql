-- CreateTable
CREATE TABLE "Check" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "inputText" TEXT NOT NULL,
    "correctedText" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "costMicroUsd" INTEGER NOT NULL,
    "inputHash" TEXT NOT NULL,
    "shared" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Check_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Correction" (
    "id" TEXT NOT NULL,
    "checkId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "original" TEXT NOT NULL,
    "fixed" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Correction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Check_userId_createdAt_idx" ON "Check"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Check_userId_inputHash_idx" ON "Check"("userId", "inputHash");

-- CreateIndex
CREATE INDEX "Check_createdAt_idx" ON "Check"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Check_id_userId_key" ON "Check"("id", "userId");

-- CreateIndex
CREATE INDEX "Correction_checkId_position_idx" ON "Correction"("checkId", "position");

-- CreateIndex
CREATE INDEX "Correction_userId_kind_idx" ON "Correction"("userId", "kind");

-- AddForeignKey
ALTER TABLE "Check" ADD CONSTRAINT "Check_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correction" ADD CONSTRAINT "Correction_checkId_userId_fkey" FOREIGN KEY ("checkId", "userId") REFERENCES "Check"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

