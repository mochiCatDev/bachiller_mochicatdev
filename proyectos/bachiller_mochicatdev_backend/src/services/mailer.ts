import nodemailer from "nodemailer";

// ── Correo ──

const crearTransporte = () => {
  if (process.env.SMTP_HOST) {
    const puerto = Number(process.env.SMTP_PORT ?? 587);
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: puerto,
      secure: process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE === "true"
        : puerto === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" }
        : undefined,
    });
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return nodemailer.createTransport({ jsonTransport: true });
};

export const enviarCorreoVerificacion = async (datos: {
  correo: string;
  enlace: string;
  proyecto: string;
}): Promise<void> => {
  const transporte = crearTransporte();
  if (!transporte) {
    throw new Error("Proveedor de correo no configurado.");
  }

  await transporte.sendMail({
    from: process.env.MAIL_FROM ?? "no-reply@localhost",
    to: datos.correo,
    subject: `Verifica tu comentario en ${datos.proyecto}`,
    text: [
      `Recibiste este correo porque escribiste un comentario en "${datos.proyecto}".`,
      "",
      "Abre este enlace para verificarlo y publicarlo:",
      datos.enlace,
      "",
      "El enlace vence en 24 horas y solo funciona una vez.",
      "Si no fuiste tú, ignora este correo.",
    ].join("\n"),
  });
};
