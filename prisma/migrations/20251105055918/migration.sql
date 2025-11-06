-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "isActive" BOOLEAN DEFAULT false,
    "profilePhotoUrl" TEXT,
    "tenantId" INTEGER,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT,
    "password" TEXT,
    "isSocialLoggedIn" BOOLEAN DEFAULT false,
    "hashedRt" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoleLookup" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER,
    "roleLookupId" INTEGER,

    CONSTRAINT "RoleLookup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lookup" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "lookupTypeId" INTEGER,
    "value" TEXT,
    "lable" TEXT,
    "orderId" INTEGER,
    "metaData" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Lookup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LookupType" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "value" TEXT,
    "lable" TEXT,
    "orderId" INTEGER,
    "metaData" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LookupType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "RoleLookup" ADD CONSTRAINT "RoleLookup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoleLookup" ADD CONSTRAINT "RoleLookup_roleLookupId_fkey" FOREIGN KEY ("roleLookupId") REFERENCES "Lookup"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lookup" ADD CONSTRAINT "Lookup_lookupTypeId_fkey" FOREIGN KEY ("lookupTypeId") REFERENCES "LookupType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
