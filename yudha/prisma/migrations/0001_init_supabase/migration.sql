-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN_TPS', 'PEMANTAU', 'WARGA');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('REAL_OPEN_DATA', 'SIMULATED_DUMMY');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('BARU', 'DIPROSES', 'SELESAI');

-- CreateEnum
CREATE TYPE "TpaCondition" AS ENUM ('NORMAL', 'JALUR_BECEK_HUJAN', 'ALAT_BERAT_TERBATAS');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('BOOKED', 'ON_THE_WAY', 'AT_TPA', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('MENUNGGU', 'DIPROSES', 'SELESAI');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "role" "Role" NOT NULL DEFAULT 'WARGA',
    "googleId" TEXT,
    "assignedTpsId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tps" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "kecamatan" TEXT NOT NULL,
    "kelurahan" TEXT NOT NULL,
    "kabupatenKode" TEXT NOT NULL DEFAULT '32.73',
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "elevationM" DOUBLE PRECISION,
    "slopePct" DOUBLE PRECISION,
    "maxCapacityKg" DOUBLE PRECISION NOT NULL,
    "currentVolumeKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "recycledTotalKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "acceptedTypes" TEXT NOT NULL,
    "trustScore" INTEGER NOT NULL DEFAULT 85,
    "dataSource" "DataSource" NOT NULL DEFAULT 'REAL_OPEN_DATA',
    "sourceCitation" TEXT,
    "sourceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WasteDeposit" (
    "id" TEXT NOT NULL,
    "tpsId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "volumeKg" DOUBLE PRECISION NOT NULL,
    "wasteType" TEXT NOT NULL,
    "notes" TEXT,
    "createdById" TEXT,
    "dataSource" "DataSource" NOT NULL DEFAULT 'SIMULATED_DUMMY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WasteDeposit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Kelurahan" (
    "kode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kecamatanKode" TEXT NOT NULL,
    "kecamatanName" TEXT NOT NULL,
    "kabupatenKode" TEXT NOT NULL,
    "kabupatenName" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "dailyVolumeKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "boundarySource" "DataSource" NOT NULL DEFAULT 'REAL_OPEN_DATA',
    "volumeDataSource" "DataSource" NOT NULL DEFAULT 'SIMULATED_DUMMY',
    "sourceCitation" TEXT,
    "sourceUrl" TEXT,

    CONSTRAINT "Kelurahan_pkey" PRIMARY KEY ("kode")
);

-- CreateTable
CREATE TABLE "IllegalDumpReport" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "locationName" TEXT NOT NULL,
    "riverOrArea" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "photoUrl" TEXT,
    "status" "ReportStatus" NOT NULL DEFAULT 'BARU',
    "reporterId" TEXT,
    "handledById" TEXT,
    "dataSource" "DataSource" NOT NULL DEFAULT 'SIMULATED_DUMMY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IllegalDumpReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TpaOperationalStatus" (
    "id" TEXT NOT NULL DEFAULT 'SARIMUKTI',
    "tpaName" TEXT NOT NULL DEFAULT 'TPA Regional Sarimukti',
    "lat" DOUBLE PRECISION NOT NULL DEFAULT -6.8012,
    "lng" DOUBLE PRECISION NOT NULL DEFAULT 107.3504,
    "condition" "TpaCondition" NOT NULL DEFAULT 'NORMAL',
    "maxTrucksPerSlot" INTEGER NOT NULL DEFAULT 4,
    "note" TEXT,
    "updatedByName" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TpaOperationalStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckTicket" (
    "id" TEXT NOT NULL,
    "ticketCode" TEXT NOT NULL,
    "tpsId" TEXT NOT NULL,
    "plateNumber" TEXT NOT NULL,
    "driverName" TEXT NOT NULL,
    "slotDate" TEXT NOT NULL,
    "slotWindow" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'BOOKED',
    "estimatedKg" DOUBLE PRECISION NOT NULL,
    "currentLat" DOUBLE PRECISION,
    "currentLng" DOUBLE PRECISION,
    "createdById" TEXT,
    "dataSource" "DataSource" NOT NULL DEFAULT 'SIMULATED_DUMMY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TruckTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketplaceProduct" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "tpsId" TEXT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priceIdr" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "description" TEXT NOT NULL,
    "imageUrl" TEXT,
    "dataSource" "DataSource" NOT NULL DEFAULT 'SIMULATED_DUMMY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketplaceOrder" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "totalIdr" INTEGER NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'MENUNGGU',
    "shippingNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketplaceOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecyclingRule" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "wasteTypes" TEXT NOT NULL,
    "recommendedProduct" TEXT NOT NULL,
    "processSummary" TEXT NOT NULL,
    "estimatedValuePerKg" INTEGER NOT NULL,
    "marketDemand" TEXT NOT NULL,
    "referenceCitation" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "dataSource" "DataSource" NOT NULL DEFAULT 'REAL_OPEN_DATA',

    CONSTRAINT "RecyclingRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetOtp" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetOtp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "Tps_code_key" ON "Tps"("code");

-- CreateIndex
CREATE INDEX "WasteDeposit_tpsId_date_idx" ON "WasteDeposit"("tpsId", "date");

-- CreateIndex
CREATE INDEX "Kelurahan_kabupatenKode_idx" ON "Kelurahan"("kabupatenKode");

-- CreateIndex
CREATE UNIQUE INDEX "TruckTicket_ticketCode_key" ON "TruckTicket"("ticketCode");

-- CreateIndex
CREATE INDEX "TruckTicket_slotDate_slotWindow_idx" ON "TruckTicket"("slotDate", "slotWindow");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceProduct_slug_key" ON "MarketplaceProduct"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "RecyclingRule_code_key" ON "RecyclingRule"("code");

-- CreateIndex
CREATE INDEX "PasswordResetOtp_email_expiresAt_idx" ON "PasswordResetOtp"("email", "expiresAt");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_assignedTpsId_fkey" FOREIGN KEY ("assignedTpsId") REFERENCES "Tps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteDeposit" ADD CONSTRAINT "WasteDeposit_tpsId_fkey" FOREIGN KEY ("tpsId") REFERENCES "Tps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteDeposit" ADD CONSTRAINT "WasteDeposit_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IllegalDumpReport" ADD CONSTRAINT "IllegalDumpReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IllegalDumpReport" ADD CONSTRAINT "IllegalDumpReport_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckTicket" ADD CONSTRAINT "TruckTicket_tpsId_fkey" FOREIGN KEY ("tpsId") REFERENCES "Tps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckTicket" ADD CONSTRAINT "TruckTicket_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceProduct" ADD CONSTRAINT "MarketplaceProduct_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceProduct" ADD CONSTRAINT "MarketplaceProduct_tpsId_fkey" FOREIGN KEY ("tpsId") REFERENCES "Tps"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceOrder" ADD CONSTRAINT "MarketplaceOrder_productId_fkey" FOREIGN KEY ("productId") REFERENCES "MarketplaceProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceOrder" ADD CONSTRAINT "MarketplaceOrder_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enable RLS on all exposed public tables (Prisma connects server-side with postgres role; locks down direct Data API access)
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Tps" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WasteDeposit" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Kelurahan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "IllegalDumpReport" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TpaOperationalStatus" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TruckTicket" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MarketplaceProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MarketplaceOrder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "RecyclingRule" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PasswordResetOtp" ENABLE ROW LEVEL SECURITY;

