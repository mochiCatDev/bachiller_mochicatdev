import { type Request, type Response } from "express";
import prisma from "../database/prisma.js";
import {
  RES,
  esErrorDuplicadoPrisma,
  leerEntero,
  leerTexto,
  parseId,
} from "../utilidades.js";

const camposPublicos = {
  id: true,
  slug: true,
  nombre: true,
  descripcion_corta: true,
  descripcion_larga: true,
  materia: true,
  curso_anio: true,
  tags: true,
  tecnologias: true,
  estado: true,
  visibilidad: true,
  ruta_github: true,
  url_demo: true,
  portada_url: true,
  fecha_creacion: true,
  fecha_actualizacion_github: true,
} as const;

const ESTADOS = ["en_progreso", "terminado", "cancelado"] as const;
const VISIBILIDADES = ["publico", "privado"] as const;

type Estado = (typeof ESTADOS)[number];
type Visibilidad = (typeof VISIBILIDADES)[number];

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const normalizarSlug = (raw: unknown): string | null =>
  typeof raw === "string" && raw.trim() ? raw.trim().toLowerCase() : null;

const enteroBody = (raw: unknown): number | null =>
  typeof raw === "number" ? (Number.isInteger(raw) ? raw : null) : leerEntero(raw);

const arregloTextos = (raw: unknown): string[] | null =>
  Array.isArray(raw) && raw.every((v) => typeof v === "string")
    ? raw.map((v) => v.trim()).filter(Boolean)
    : null;

const textoLibre = (
  raw: unknown,
): { valido: boolean; valor: string | null } => {
  if (raw === undefined || raw === null) return { valido: true, valor: null };
  if (typeof raw !== "string") return { valido: false, valor: null };
  return { valido: true, valor: raw.trim() || null };
};

// ── Públicos ──

export const listarProyectos = async (req: Request, res: Response) => {
  const q = leerTexto(req.query.q);
  const materia = leerTexto(req.query.materia);
  const tecnologia = leerTexto(req.query.tecnologia);
  const tag = leerTexto(req.query.tag);
  const estado = leerTexto(req.query.estado);
  const anio = req.query.anio !== undefined ? leerEntero(req.query.anio) : null;

  if (req.query.anio !== undefined && anio === null) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El año debe ser un número entero."));
  }
  if (estado !== null && !ESTADOS.includes(estado as (typeof ESTADOS)[number])) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Estado inválido."));
  }

  const proyectos = await prisma.proyectos.findMany({
    where: {
      visibilidad: "publico",
      ...(materia ? { materia } : {}),
      ...(anio !== null ? { curso_anio: anio } : {}),
      ...(estado ? { estado: estado as (typeof ESTADOS)[number] } : {}),
      ...(tecnologia ? { tecnologias: { has: tecnologia } } : {}),
      ...(tag ? { tags: { has: tag } } : {}),
      ...(q
        ? {
            OR: [
              { nombre: { contains: q, mode: "insensitive" as const } },
              { descripcion_corta: { contains: q, mode: "insensitive" as const } },
              { materia: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    select: camposPublicos,
    orderBy: { fecha_creacion: "desc" },
  });

  return res.status(200).json(RES.ok(proyectos, "Proyectos obtenidos."));
};

export const obtenerProyecto = async (req: Request, res: Response) => {
  const slug = leerTexto(req.params.slug);
  if (!slug) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El slug no es válido."));
  }

  const proyecto = await prisma.proyectos.findFirst({
    where: { slug, visibilidad: "publico" },
    select: {
      ...camposPublicos,
      comentarios: {
        where: { estado_verificacion: "verificado" },
        select: {
          id: true,
          autor_nombre: true,
          contenido: true,
          fecha_creacion: true,
        },
        orderBy: { fecha_creacion: "asc" },
      },
    },
  });

  if (!proyecto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }

  const resumen = await prisma.calificaciones.aggregate({
    where: { proyectosId: proyecto.id },
    _avg: { puntaje: true },
    _count: { _all: true },
  });

  const { comentarios, ...datos } = proyecto;

  return res.status(200).json(
    RES.ok(
      {
        ...datos,
        promedio: resumen._avg.puntaje,
        total_calificaciones: resumen._count._all,
        comentarios,
      },
      "Proyecto obtenido.",
    ),
  );
};

// ── Administración ──

export const listarAdminProyectos = async (req: Request, res: Response) => {
  const proyectos = await prisma.proyectos.findMany({
    orderBy: { fecha_creacion: "desc" },
  });
  return res.status(200).json(RES.ok(proyectos, "Proyectos obtenidos."));
};

export const crearProyecto = async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const nombre = leerTexto(body.nombre);
  const slug = normalizarSlug(body.slug);
  const descripcion_corta = leerTexto(body.descripcion_corta);
  const materia = leerTexto(body.materia);
  const curso_anio = enteroBody(body.curso_anio);

  if (!nombre || !slug || !SLUG_RE.test(slug) || !descripcion_corta || !materia || curso_anio === null) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Faltan campos obligatorios o tienen formato inválido."));
  }

  const descripcion_larga = textoLibre(body.descripcion_larga);
  const portada_url = textoLibre(body.portada_url);
  const ruta_github = textoLibre(body.ruta_github);
  const url_demo = textoLibre(body.url_demo);
  if (!descripcion_larga.valido || !portada_url.valido || !ruta_github.valido || !url_demo.valido) {
    return res.status(400).json(RES.err("BAD_REQUEST", "Los campos de texto opcionales deben ser cadenas."));
  }

  const tags = body.tags === undefined ? [] : arregloTextos(body.tags);
  const tecnologias =
    body.tecnologias === undefined ? [] : arregloTextos(body.tecnologias);
  if (tags === null || tecnologias === null) {
    return res.status(400).json(RES.err("BAD_REQUEST", "tags y tecnologias deben ser arreglos de texto."));
  }

  const estado = body.estado === undefined ? "en_progreso" : body.estado;
  const visibilidad = body.visibilidad === undefined ? "privado" : body.visibilidad;
  if (!ESTADOS.includes(estado) || !VISIBILIDADES.includes(visibilidad)) {
    return res.status(400).json(RES.err("BAD_REQUEST", "estado o visibilidad inválidos."));
  }

  try {
    const proyecto = await prisma.proyectos.create({
      data: {
        nombre,
        slug,
        descripcion_corta,
        descripcion_larga: descripcion_larga.valor,
        materia,
        curso_anio,
        tags,
        tecnologias,
        estado: estado as Estado,
        visibilidad: visibilidad as Visibilidad,
        ruta_github: ruta_github.valor,
        url_demo: url_demo.valor,
        portada_url: portada_url.valor,
      },
    });
    return res.status(201).json(RES.ok(proyecto, "Proyecto creado."));
  } catch (error) {
    if (esErrorDuplicadoPrisma(error)) {
      return res.status(409).json(RES.err("CONFLICT", "Ya existe un proyecto con ese slug."));
    }
    console.error("Error al crear proyecto:", error);
    return res.status(500).json(RES.err("INTERNAL_ERROR", "Error en el sistema."));
  }
};

export const actualizarProyecto = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El ID no es válido."));
  }

  const existente = await prisma.proyectos.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existente) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }

  const body = req.body ?? {};
  const datos: {
    nombre?: string;
    slug?: string;
    descripcion_corta?: string;
    descripcion_larga?: string | null;
    materia?: string;
    curso_anio?: number;
    tags?: string[];
    tecnologias?: string[];
    estado?: Estado;
    visibilidad?: Visibilidad;
    ruta_github?: string | null;
    url_demo?: string | null;
    portada_url?: string | null;
  } = {};

  if ("nombre" in body) {
    const valor = leerTexto(body.nombre);
    if (!valor) return res.status(400).json(RES.err("BAD_REQUEST", "nombre inválido."));
    datos.nombre = valor;
  }
  if ("slug" in body) {
    const valor = normalizarSlug(body.slug);
    if (!valor || !SLUG_RE.test(valor)) {
      return res.status(400).json(RES.err("BAD_REQUEST", "slug inválido."));
    }
    datos.slug = valor;
  }
  if ("descripcion_corta" in body) {
    const valor = leerTexto(body.descripcion_corta);
    if (!valor) return res.status(400).json(RES.err("BAD_REQUEST", "descripcion_corta inválida."));
    datos.descripcion_corta = valor;
  }
  if ("descripcion_larga" in body) {
    const valor = textoLibre(body.descripcion_larga);
    if (!valor.valido) return res.status(400).json(RES.err("BAD_REQUEST", "descripcion_larga inválida."));
    datos.descripcion_larga = valor.valor;
  }
  if ("materia" in body) {
    const valor = leerTexto(body.materia);
    if (!valor) return res.status(400).json(RES.err("BAD_REQUEST", "materia inválida."));
    datos.materia = valor;
  }
  if ("curso_anio" in body) {
    const valor = enteroBody(body.curso_anio);
    if (valor === null) return res.status(400).json(RES.err("BAD_REQUEST", "curso_anio inválido."));
    datos.curso_anio = valor;
  }
  if ("tags" in body) {
    const valor = arregloTextos(body.tags);
    if (valor === null) return res.status(400).json(RES.err("BAD_REQUEST", "tags inválidos."));
    datos.tags = valor;
  }
  if ("tecnologias" in body) {
    const valor = arregloTextos(body.tecnologias);
    if (valor === null) return res.status(400).json(RES.err("BAD_REQUEST", "tecnologias inválidas."));
    datos.tecnologias = valor;
  }
  if ("estado" in body) {
    if (!ESTADOS.includes(body.estado)) {
      return res.status(400).json(RES.err("BAD_REQUEST", "estado inválido."));
    }
    datos.estado = body.estado as Estado;
  }
  if ("visibilidad" in body) {
    if (!VISIBILIDADES.includes(body.visibilidad)) {
      return res.status(400).json(RES.err("BAD_REQUEST", "visibilidad inválida."));
    }
    datos.visibilidad = body.visibilidad as Visibilidad;
  }
  for (const campo of ["ruta_github", "url_demo", "portada_url"] as const) {
    if (campo in body) {
      const valor = textoLibre(body[campo]);
      if (!valor.valido) {
        return res.status(400).json(RES.err("BAD_REQUEST", `${campo} inválido.`));
      }
      datos[campo] = valor.valor;
    }
  }

  if (Object.keys(datos).length === 0) {
    return res.status(400).json(RES.err("BAD_REQUEST", "No hay campos para actualizar."));
  }

  try {
    const proyecto = await prisma.proyectos.update({ where: { id }, data: datos });
    return res.status(200).json(RES.ok(proyecto, "Proyecto actualizado."));
  } catch (error) {
    if (esErrorDuplicadoPrisma(error)) {
      return res.status(409).json(RES.err("CONFLICT", "Ya existe un proyecto con ese slug."));
    }
    console.error("Error al actualizar proyecto:", error);
    return res.status(500).json(RES.err("INTERNAL_ERROR", "Error en el sistema."));
  }
};

export const eliminarProyecto = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El ID no es válido."));
  }
  const borrado = await prisma.proyectos.deleteMany({ where: { id } });
  if (borrado.count === 0) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }
  return res.status(204).end();
};

// ── Sincronización con GitHub ──

const parsearRutaGithub = (ruta: string) => {
  const repoBase = process.env.GITHUB_REPO ?? "mochicatdev/bachiller_mochicatdev";
  const [ownerBase, repoBaseNombre] = repoBase.split("/");
  let owner = ownerBase ?? "mochicatdev";
  let repo = repoBaseNombre ?? "bachiller_mochicatdev";
  let branch = process.env.GITHUB_BRANCH ?? "main";
  let path = ruta.trim();

  const match = path.match(
    /github\.com\/([^/]+)\/([^/]+?)(?:\.git)?(?:\/(?:tree|blob)\/([^/]+)\/(.+))?\/?$/,
  );
  if (match) {
    owner = match[1] ?? owner;
    repo = match[2] ?? repo;
    branch = match[3] ?? branch;
    path = match[4] ?? "";
  }

  return { owner, repo, branch, path: path.replace(/^\/+/, "") };
};

export const sincronizarGithub = async (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El ID no es válido."));
  }

  const proyecto = await prisma.proyectos.findUnique({
    where: { id },
    select: { id: true, ruta_github: true },
  });
  if (!proyecto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Proyecto no encontrado."));
  }
  if (!proyecto.ruta_github) {
    return res.status(400).json(RES.err("BAD_REQUEST", "El proyecto no tiene ruta de GitHub."));
  }

  const { owner, repo, branch, path } = parsearRutaGithub(proyecto.ruta_github);
  const url = `https://api.github.com/repos/${owner}/${repo}/commits?sha=${encodeURIComponent(branch)}&path=${encodeURIComponent(path)}&per_page=1`;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "bachiller_mochicatdev-backend",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let respuesta: globalThis.Response;
  try {
    respuesta = await fetch(url, { headers });
  } catch {
    return res.status(502).json(RES.err("BAD_GATEWAY", "No se pudo contactar GitHub."));
  }

  if (!respuesta.ok) {
    return res.status(502).json(RES.err("BAD_GATEWAY", `GitHub respondió ${respuesta.status}.`));
  }

  const commits = (await respuesta.json()) as Array<{
    commit?: { committer?: { date?: string } };
  }>;
  const fechaTexto = commits[0]?.commit?.committer?.date;
  if (!fechaTexto) {
    return res.status(404).json(RES.err("NOT_FOUND", "Sin commits en esa ruta."));
  }

  const fecha = new Date(fechaTexto);
  if (Number.isNaN(fecha.getTime())) {
    return res.status(502).json(RES.err("BAD_GATEWAY", "GitHub devolvió una fecha inválida."));
  }

  const actualizado = await prisma.proyectos.update({
    where: { id },
    data: { fecha_actualizacion_github: fecha },
    select: { id: true, slug: true, fecha_actualizacion_github: true },
  });

  return res.status(200).json(RES.ok(actualizado, "Fecha sincronizada desde GitHub."));
};
