# Arquitectura, integración y permisos

## Aplicación y sesión

Next.js 16 y React 19 organizan las vistas ERP en `src/app/(erp)`. El grupo de rutas queda fuera de las URL públicas. El layout utiliza el proveedor de sesión de `src/context/session.tsx`, que consulta `/auth/me`. `src/lib/api/client.ts` toma la URL de `NEXT_PUBLIC_API_URL`, con `http://localhost:3002` como base local por defecto, y adjunta el token Bearer. La respuesta 401 activa la limpieza y redirección de sesión en el cliente.

## Navegación y permisos

`src/lib/navigation.ts` contiene la estructura de navegación. Sidebar usa los permisos de la sesión validada para decidir qué enlaces aparecen. Cada operación de negocio conserva la autorización en el servidor. Consulta [las reglas de negocio](../../Sterinova-Backend/docs/REQUISITOS_Y_REGLAS.md) y [la arquitectura del backend](../../Sterinova-Backend/docs/ARQUITECTURA_Y_CONTRATOS.md).

## Render documental

El generador del backend utiliza las rutas internas `/internal/pdf/cotizacion` y `/internal/pdf/certificado` para los formatos correspondientes. Estas rutas validan un token de render. Configura `PDF_RENDER_SECRET` como secreto privado y compartido entre los dos procesos. El backend debe poder llegar al frontend por `PDF_RENDER_BASE_URL` o `FRONTEND_INTERNAL_URL`. El frontend presenta la vista y solicita la descarga al backend.

Consulta [Desarrollo y calidad](DESARROLLO_Y_CALIDAD.md) para las comprobaciones locales.
