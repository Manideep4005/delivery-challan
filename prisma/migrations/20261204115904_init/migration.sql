-- CreateTable
CREATE TABLE "CompanySettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "companyName" TEXT NOT NULL DEFAULT 'AMIGO TECHNO PARK PRIVATE LIMITED',
    "operatingAs" TEXT DEFAULT 'Eternal Infra Tech',
    "logoUrl" TEXT,
    "certifications" TEXT,
    "registeredOffice" TEXT,
    "cin" TEXT,
    "udyam" TEXT,
    "startupIndia" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CompanySettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryChallan" (
    "id" TEXT NOT NULL,
    "dcNumber" TEXT NOT NULL,
    "challanDate" TIMESTAMP(3) NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerAddress" TEXT NOT NULL,
    "gstNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliveryChallan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tanker" (
    "id" TEXT NOT NULL,
    "challanId" TEXT NOT NULL,
    "tankerNumber" TEXT NOT NULL,
    "capacityKL" DECIMAL(10,2) NOT NULL,
    "item" TEXT NOT NULL DEFAULT 'STP',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tanker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryEntry" (
    "id" TEXT NOT NULL,
    "tankerId" TEXT NOT NULL,
    "trips" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "deliveryDate" TIMESTAMP(3) NOT NULL,
    "voucherNumbers" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DeliveryEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DeliveryChallan_dcNumber_idx" ON "DeliveryChallan"("dcNumber");

-- CreateIndex
CREATE INDEX "DeliveryChallan_challanDate_idx" ON "DeliveryChallan"("challanDate");

-- CreateIndex
CREATE INDEX "Tanker_challanId_idx" ON "Tanker"("challanId");

-- CreateIndex
CREATE INDEX "DeliveryEntry_tankerId_idx" ON "DeliveryEntry"("tankerId");

-- AddForeignKey
ALTER TABLE "Tanker" ADD CONSTRAINT "Tanker_challanId_fkey" FOREIGN KEY ("challanId") REFERENCES "DeliveryChallan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryEntry" ADD CONSTRAINT "DeliveryEntry_tankerId_fkey" FOREIGN KEY ("tankerId") REFERENCES "Tanker"("id") ON DELETE CASCADE ON UPDATE CASCADE;
