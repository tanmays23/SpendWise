-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "paymentMethod" TEXT NOT NULL DEFAULT 'Other';
