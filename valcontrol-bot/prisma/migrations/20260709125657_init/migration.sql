-- CreateTable
CREATE TABLE "users" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "telegramId" BIGINT NOT NULL,
    "username" TEXT,
    "role" TEXT NOT NULL DEFAULT 'UNSURE',
    "tariff" TEXT NOT NULL DEFAULT 'FREE',
    "subscriptionEnds" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "documents" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "actDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "effectiveDate" DATETIME NOT NULL,
    "tags" TEXT NOT NULL,
    "summary" TEXT
);

-- CreateTable
CREATE TABLE "document_relations" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fromId" INTEGER NOT NULL,
    "toId" INTEGER NOT NULL,
    CONSTRAINT "document_relations_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "documents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "document_relations_toId_fkey" FOREIGN KEY ("toId") REFERENCES "documents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "changes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "documentId" INTEGER NOT NULL,
    "effectiveDate" DATETIME NOT NULL,
    "suspendedUntil" DATETIME,
    "before" TEXT NOT NULL,
    "after" TEXT NOT NULL,
    "practicalConclusion" TEXT NOT NULL,
    "tags" TEXT NOT NULL,
    CONSTRAINT "changes_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "algorithms" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "stepsJson" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "algorithm_documents" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "algorithmId" INTEGER NOT NULL,
    "documentId" INTEGER NOT NULL,
    CONSTRAINT "algorithm_documents_algorithmId_fkey" FOREIGN KEY ("algorithmId") REFERENCES "algorithms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "algorithm_documents_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "documents" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "algorithm_cases" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "algorithmId" INTEGER NOT NULL,
    "caseId" INTEGER NOT NULL,
    CONSTRAINT "algorithm_cases_algorithmId_fkey" FOREIGN KEY ("algorithmId") REFERENCES "algorithms" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "algorithm_cases_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "cases" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "templates" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT
);

-- CreateTable
CREATE TABLE "cases" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "tags" TEXT NOT NULL,
    "industry" TEXT,
    "publishedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "approved" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "digests" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "publishedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "search_queries" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "query" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "search_queries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_telegramId_key" ON "users"("telegramId");

-- CreateIndex
CREATE UNIQUE INDEX "document_relations_fromId_toId_key" ON "document_relations"("fromId", "toId");

-- CreateIndex
CREATE UNIQUE INDEX "algorithm_documents_algorithmId_documentId_key" ON "algorithm_documents"("algorithmId", "documentId");

-- CreateIndex
CREATE UNIQUE INDEX "algorithm_cases_algorithmId_caseId_key" ON "algorithm_cases"("algorithmId", "caseId");
