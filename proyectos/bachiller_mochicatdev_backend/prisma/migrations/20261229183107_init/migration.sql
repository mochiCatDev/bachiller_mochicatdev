-- CreateEnum
CREATE TYPE "estado_proyecto" AS ENUM ('en_progreso', 'terminado', 'cancelado');

-- CreateEnum
CREATE TYPE "visibilidad" AS ENUM ('publico', 'privado');

-- CreateEnum
CREATE TYPE "estado_verificacion" AS ENUM ('pendiente', 'verificado');

-- CreateTable
CREATE TABLE "Administradores" (
    "id" SERIAL NOT NULL,
    "usuario" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "ultimo_acceso" TIMESTAMP(3),
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Administradores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Proyectos" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "portada_url" TEXT,
    "slug" TEXT NOT NULL,
    "descripcion_corta" TEXT NOT NULL,
    "descripcion_larga" TEXT,
    "materia" TEXT NOT NULL,
    "curso_anio" INTEGER NOT NULL,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "tecnologias" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "estado" "estado_proyecto" NOT NULL DEFAULT 'en_progreso',
    "visibilidad" "visibilidad" NOT NULL DEFAULT 'privado',
    "ruta_github" TEXT,
    "url_demo" TEXT,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion_github" TIMESTAMP(3),
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Proyectos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comentarios" (
    "id" SERIAL NOT NULL,
    "proyectosId" INTEGER NOT NULL,
    "autor_nombre" TEXT,
    "correo" TEXT NOT NULL,
    "estado_verificacion" "estado_verificacion" NOT NULL DEFAULT 'pendiente',
    "token_verificacion_hash" TEXT,
    "fecha_expiracion_token" TIMESTAMP(3),
    "contenido" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Comentarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Calificaciones" (
    "id" SERIAL NOT NULL,
    "proyectosId" INTEGER NOT NULL,
    "puntaje" INTEGER NOT NULL,
    "huella_hash" TEXT NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_actualizacion" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Calificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Administradores_usuario_key" ON "Administradores"("usuario");

-- CreateIndex
CREATE UNIQUE INDEX "Administradores_correo_key" ON "Administradores"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "Proyectos_slug_key" ON "Proyectos"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Comentarios_token_verificacion_hash_key" ON "Comentarios"("token_verificacion_hash");

-- CreateIndex
CREATE UNIQUE INDEX "Calificaciones_proyectosId_huella_hash_key" ON "Calificaciones"("proyectosId", "huella_hash");

-- AddForeignKey
ALTER TABLE "Comentarios" ADD CONSTRAINT "Comentarios_proyectosId_fkey" FOREIGN KEY ("proyectosId") REFERENCES "Proyectos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Calificaciones" ADD CONSTRAINT "Calificaciones_proyectosId_fkey" FOREIGN KEY ("proyectosId") REFERENCES "Proyectos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
