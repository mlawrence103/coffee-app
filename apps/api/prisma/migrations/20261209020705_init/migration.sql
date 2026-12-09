-- CreateEnum
CREATE TYPE "Visibility" AS ENUM ('PRIVATE', 'FOLLOWERS', 'PUBLIC');

-- CreateEnum
CREATE TYPE "CatalogStatus" AS ENUM ('PRIVATE', 'PENDING', 'VERIFIED', 'MERGED');

-- CreateEnum
CREATE TYPE "WeightUnit" AS ENUM ('G', 'OZ');

-- CreateEnum
CREATE TYPE "TempUnit" AS ENUM ('C', 'F');

-- CreateEnum
CREATE TYPE "VolumeUnit" AS ENUM ('ML', 'FL_OZ');

-- CreateEnum
CREATE TYPE "Process" AS ENUM ('WASHED', 'NATURAL', 'HONEY', 'ANAEROBIC', 'OTHER');

-- CreateEnum
CREATE TYPE "RoastLevel" AS ENUM ('LIGHT', 'MEDIUM_LIGHT', 'MEDIUM', 'MEDIUM_DARK', 'DARK');

-- CreateEnum
CREATE TYPE "BagStatus" AS ENUM ('ACTIVE', 'FINISHED', 'WISHLIST');

-- CreateEnum
CREATE TYPE "GearType" AS ENUM ('GRINDER', 'BREWER', 'ESPRESSO_MACHINE', 'KETTLE', 'SCALE', 'FILTER', 'OTHER');

-- CreateEnum
CREATE TYPE "GrindScaleType" AS ENUM ('CLICKS', 'NUMERIC', 'STEPLESS');

-- CreateEnum
CREATE TYPE "BrewMethod" AS ENUM ('POUR_OVER', 'ESPRESSO', 'FRENCH_PRESS', 'AEROPRESS', 'MOKA', 'COLD_BREW', 'OTHER');

-- CreateEnum
CREATE TYPE "SessionKind" AS ENUM ('HOME', 'CAFE');

-- CreateEnum
CREATE TYPE "BrewGearRole" AS ENUM ('GRINDER', 'BREWER', 'MACHINE', 'KETTLE', 'SCALE', 'OTHER');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "authProviderId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "profileVisibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserSettings" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "weightUnit" "WeightUnit" NOT NULL DEFAULT 'G',
    "tempUnit" "TempUnit" NOT NULL DEFAULT 'C',
    "volumeUnit" "VolumeUnit" NOT NULL DEFAULT 'ML',
    "defaultVisibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "defaultGrinderId" UUID,
    "defaultBrewerId" UUID,
    "defaultRecipeId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Roaster" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "website" TEXT,
    "city" TEXT,
    "country" TEXT,
    "status" "CatalogStatus" NOT NULL DEFAULT 'PRIVATE',
    "createdById" UUID,
    "mergedIntoId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Roaster_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bean" (
    "id" UUID NOT NULL,
    "roasterId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "originCountry" TEXT,
    "region" TEXT,
    "farm" TEXT,
    "variety" TEXT[],
    "process" "Process",
    "roastLevel" "RoastLevel",
    "isBlend" BOOLEAN NOT NULL DEFAULT false,
    "isDecaf" BOOLEAN NOT NULL DEFAULT false,
    "roasterNotes" TEXT,
    "barcode" TEXT,
    "status" "CatalogStatus" NOT NULL DEFAULT 'PRIVATE',
    "createdById" UUID,
    "mergedIntoId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Bean_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Bag" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "beanId" UUID NOT NULL,
    "roastDate" DATE,
    "purchaseDate" DATE,
    "weightG" INTEGER NOT NULL,
    "remainingG" DECIMAL(7,1) NOT NULL,
    "priceCents" INTEGER,
    "currency" CHAR(3),
    "purchasedFrom" TEXT,
    "status" "BagStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Bag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GearModel" (
    "id" UUID NOT NULL,
    "type" "GearType" NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "grindScaleType" "GrindScaleType",
    "grindScaleMin" DECIMAL(6,2),
    "grindScaleMax" DECIMAL(6,2),
    "status" "CatalogStatus" NOT NULL DEFAULT 'PRIVATE',
    "createdById" UUID,
    "mergedIntoId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GearModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserGear" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "gearModelId" UUID NOT NULL,
    "nickname" TEXT,
    "purchaseDate" DATE,
    "lastMaintenanceAt" DATE,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "UserGear_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recipe" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "method" "BrewMethod" NOT NULL,
    "doseG" DECIMAL(6,1),
    "yieldG" DECIMAL(7,1),
    "waterTempC" DECIMAL(4,1),
    "targetTimeS" INTEGER,
    "steps" JSONB,
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Recipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" "SessionKind" NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "bagId" UUID,
    "beanId" UUID,
    "cafeId" UUID,
    "drinkName" TEXT,
    "photoUrl" TEXT,
    "visibility" "Visibility" NOT NULL DEFAULT 'PRIVATE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Brew" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "recipeId" UUID,
    "basedOnBrewId" UUID,
    "method" "BrewMethod" NOT NULL,
    "doseG" DECIMAL(6,1) NOT NULL,
    "yieldG" DECIMAL(7,1) NOT NULL,
    "waterTempC" DECIMAL(4,1),
    "grindSetting" DECIMAL(6,2),
    "brewTimeS" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Brew_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BrewGear" (
    "brewId" UUID NOT NULL,
    "userGearId" UUID NOT NULL,
    "role" "BrewGearRole" NOT NULL,

    CONSTRAINT "BrewGear_pkey" PRIMARY KEY ("brewId","userGearId")
);

-- CreateTable
CREATE TABLE "Tasting" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "acidity" INTEGER,
    "sweetness" INTEGER,
    "body" INTEGER,
    "bitterness" INTEGER,
    "aftertaste" INTEGER,
    "notes" TEXT,
    "wouldBrewAgain" BOOLEAN,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tasting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cafe" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "externalPlaceId" TEXT,
    "status" "CatalogStatus" NOT NULL DEFAULT 'PRIVATE',
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cafe_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_authProviderId_key" ON "User"("authProviderId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "UserSettings_userId_key" ON "UserSettings"("userId");

-- CreateIndex
CREATE INDEX "Roaster_name_idx" ON "Roaster"("name");

-- CreateIndex
CREATE INDEX "Roaster_status_idx" ON "Roaster"("status");

-- CreateIndex
CREATE INDEX "Bean_roasterId_idx" ON "Bean"("roasterId");

-- CreateIndex
CREATE INDEX "Bean_barcode_idx" ON "Bean"("barcode");

-- CreateIndex
CREATE INDEX "Bean_status_idx" ON "Bean"("status");

-- CreateIndex
CREATE INDEX "Bag_userId_status_idx" ON "Bag"("userId", "status");

-- CreateIndex
CREATE INDEX "GearModel_type_brand_idx" ON "GearModel"("type", "brand");

-- CreateIndex
CREATE INDEX "GearModel_status_idx" ON "GearModel"("status");

-- CreateIndex
CREATE INDEX "UserGear_userId_idx" ON "UserGear"("userId");

-- CreateIndex
CREATE INDEX "Recipe_userId_idx" ON "Recipe"("userId");

-- CreateIndex
CREATE INDEX "Session_userId_occurredAt_idx" ON "Session"("userId", "occurredAt" DESC);

-- CreateIndex
CREATE INDEX "Session_bagId_idx" ON "Session"("bagId");

-- CreateIndex
CREATE INDEX "Session_beanId_idx" ON "Session"("beanId");

-- CreateIndex
CREATE UNIQUE INDEX "Brew_sessionId_key" ON "Brew"("sessionId");

-- CreateIndex
CREATE INDEX "BrewGear_userGearId_idx" ON "BrewGear"("userGearId");

-- CreateIndex
CREATE UNIQUE INDEX "Tasting_sessionId_key" ON "Tasting"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "Cafe_externalPlaceId_key" ON "Cafe"("externalPlaceId");

-- AddForeignKey
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_defaultGrinderId_fkey" FOREIGN KEY ("defaultGrinderId") REFERENCES "UserGear"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_defaultBrewerId_fkey" FOREIGN KEY ("defaultBrewerId") REFERENCES "UserGear"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserSettings" ADD CONSTRAINT "UserSettings_defaultRecipeId_fkey" FOREIGN KEY ("defaultRecipeId") REFERENCES "Recipe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Roaster" ADD CONSTRAINT "Roaster_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Roaster" ADD CONSTRAINT "Roaster_mergedIntoId_fkey" FOREIGN KEY ("mergedIntoId") REFERENCES "Roaster"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bean" ADD CONSTRAINT "Bean_roasterId_fkey" FOREIGN KEY ("roasterId") REFERENCES "Roaster"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bean" ADD CONSTRAINT "Bean_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bean" ADD CONSTRAINT "Bean_mergedIntoId_fkey" FOREIGN KEY ("mergedIntoId") REFERENCES "Bean"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bag" ADD CONSTRAINT "Bag_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Bag" ADD CONSTRAINT "Bag_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "Bean"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GearModel" ADD CONSTRAINT "GearModel_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GearModel" ADD CONSTRAINT "GearModel_mergedIntoId_fkey" FOREIGN KEY ("mergedIntoId") REFERENCES "GearModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserGear" ADD CONSTRAINT "UserGear_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserGear" ADD CONSTRAINT "UserGear_gearModelId_fkey" FOREIGN KEY ("gearModelId") REFERENCES "GearModel"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_bagId_fkey" FOREIGN KEY ("bagId") REFERENCES "Bag"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_beanId_fkey" FOREIGN KEY ("beanId") REFERENCES "Bean"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_cafeId_fkey" FOREIGN KEY ("cafeId") REFERENCES "Cafe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brew" ADD CONSTRAINT "Brew_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brew" ADD CONSTRAINT "Brew_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Brew" ADD CONSTRAINT "Brew_basedOnBrewId_fkey" FOREIGN KEY ("basedOnBrewId") REFERENCES "Brew"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrewGear" ADD CONSTRAINT "BrewGear_brewId_fkey" FOREIGN KEY ("brewId") REFERENCES "Brew"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrewGear" ADD CONSTRAINT "BrewGear_userGearId_fkey" FOREIGN KEY ("userGearId") REFERENCES "UserGear"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tasting" ADD CONSTRAINT "Tasting_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cafe" ADD CONSTRAINT "Cafe_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
