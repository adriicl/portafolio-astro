import type { APIRoute } from "astro";

export const prerender = false;

const json = (message: string, status: number) =>
  new Response(JSON.stringify({ message }), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

const getField = (formData: FormData, name: string, maxLength: number) => {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
};

export const POST: APIRoute = async ({ request }) => {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return json("No se pudo leer el formulario.", 400);
  }

  if (getField(formData, "website", 200)) {
    return json("No se pudo enviar el mensaje.", 400);
  }

  const name = getField(formData, "name", 100);
  const surname = getField(formData, "surname", 100);
  const email = getField(formData, "email", 254);
  const phone = getField(formData, "phone", 40);
  const company = getField(formData, "company", 120);
  const projectType = getField(formData, "project-type", 40);
  const message = getField(formData, "message", 1000);

  if (
    !name ||
    !surname ||
    !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return json("Revisa el nombre, los apellidos, el email y el mensaje.", 400);
  }

  const apiKey = import.meta.env.RESEND_API_KEY;
  const recipient = import.meta.env.CONTACT_EMAIL;
  const sender = import.meta.env.RESEND_FROM_EMAIL;

  if (!apiKey || !recipient || !sender) {
    console.error("Contact form is missing RESEND_API_KEY, CONTACT_EMAIL, or RESEND_FROM_EMAIL.");
    return json("El formulario no está configurado todavía. Inténtalo más tarde.", 503);
  }

  const details = [
    `Nombre: ${name} ${surname}`,
    `Email: ${email}`,
    `Teléfono: ${phone || "No indicado"}`,
    `Empresa: ${company || "No indicada"}`,
    `Tipo de proyecto: ${projectType || "No indicado"}`,
    "",
    "Mensaje:",
    message,
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: "Nuevo mensaje del formulario de contacto",
        text: details,
      }),
    });

    if (!response.ok) {
      const errorDetails: unknown = await response.json().catch(() => "Respuesta no válida");
      console.error("Resend rejected the contact email:", errorDetails);
      return json("No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.", 502);
    }
  } catch (error) {
    console.error("Could not reach Resend to send the contact email:", error);
    return json("No se pudo conectar para enviar el mensaje. Inténtalo de nuevo más tarde.", 502);
  }

  return json("Mensaje enviado correctamente. Te responderé lo antes posible.", 200);
};
