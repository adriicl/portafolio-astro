# Portafolio

Portafolio creado con Astro y desplegado en Netlify.

## Formulario de contacto

El formulario envía los mensajes a través de [Resend](https://resend.com/) usando una ruta del servidor de Astro. El plan gratuito de Resend sirve para empezar; este servicio envía los correos, pero no crea un buzón de correo.

1. Crea una cuenta en Resend y genera una API key.
2. Verifica un dominio en Resend y configura sus registros DNS. El remitente debe pertenecer a ese dominio.
3. Configura estas variables en Netlify, en **Project configuration → Environment variables**:
   - `RESEND_API_KEY`: la API key de Resend.
   - `RESEND_FROM_EMAIL`: remitente verificado, por ejemplo `Portfolio <contacto@tudominio.com>`.
   - `CONTACT_EMAIL`: dirección que recibirá los mensajes.
4. Vuelve a desplegar el sitio para que Netlify aplique las variables.

Para desarrollo local, copia `.env.example` a `.env` y completa los mismos valores. No publiques ni subas `.env` o la API key al repositorio.

```sh
npm install
npm run dev
```

El endpoint `POST /api/contact` valida los datos en el servidor y usa el email del visitante como dirección de respuesta. Sin las variables configuradas, el formulario muestra un error de configuración en vez de indicar que el envío tuvo éxito.

## Comandos

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la compilación de producción |
| `npm run preview` | Previsualiza la compilación |
