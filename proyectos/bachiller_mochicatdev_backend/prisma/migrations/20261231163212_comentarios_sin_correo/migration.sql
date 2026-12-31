/*
  Warnings:

  - You are about to drop the column `correo` on the `Comentarios` table. All the data in the column will be lost.
  - You are about to drop the column `fecha_expiracion_token` on the `Comentarios` table. All the data in the column will be lost.
  - You are about to drop the column `token_verificacion_hash` on the `Comentarios` table. All the data in the column will be lost.
  - Made the column `autor_nombre` on table `Comentarios` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "Comentarios_token_verificacion_hash_key";

-- AlterTable
ALTER TABLE "Comentarios" DROP COLUMN "correo",
DROP COLUMN "fecha_expiracion_token",
DROP COLUMN "token_verificacion_hash",
ALTER COLUMN "autor_nombre" SET NOT NULL;
