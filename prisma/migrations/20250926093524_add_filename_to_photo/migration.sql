/*
  Warnings:

  - Added the required column `filename` to the `StudentActivityPhoto` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."StudentActivityPhoto" ADD COLUMN     "filename" TEXT NOT NULL;
