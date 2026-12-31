export const RES = {
  ok: (data: unknown, message = "Lectura exitosa") => ({
    success: true,
    message,
    data,
  }),
  err: (error: string, message: string) => ({ success: false, error, message }),
};

export const parseId = (raw: unknown): number | null => {
  if (typeof raw !== "string") return null;
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
};

export const leerTexto = (raw: unknown): string | null =>
  typeof raw === "string" && raw.trim() ? raw.trim() : null;

export const leerEntero = (raw: unknown): number | null => {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const n = Number(raw);
  return Number.isInteger(n) ? n : null;
};

export const esErrorDuplicadoPrisma = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2002";
