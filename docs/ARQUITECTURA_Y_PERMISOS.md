# Arquitectura, integración y permisos

> Consolidado el 23 de noviembre de 2026. Se conserva la ruta de origen y el estado original. Las afirmaciones fechadas deben contrastarse con el código o la decisión vigente.

## Índice

- [Arquitectura e integración del frontend]( #doc-arquitectura-integracion-y-stack)
- [Navegación y permisos visibles]( #doc-arquitectura-navegacion-y-permisos)

## Fuentes

<a id="doc-arquitectura-integracion-y-stack"></a>

**Origen:** docs/arquitectura/integracion-y-stack.md

## Arquitectura e integración del frontend

> **Estado:** vigente.
> **Verificado contra:** configuración, rutas y componentes frontend el 6 de noviembre de 2026.
> **Alcance:** stack, sesión/API y render PDF desde frontend.
> **No cubre:** comportamiento de servicios desplegados ni aceptación visual.

La aplicación usa Next.js 16.4.5, React 19.3 y TypeScript. Las rutas protegidas viven bajo `src/app/(erp)`; el segmento `(erp)` agrupa rutas y no aparece en la URL. Las páginas visibles se listan en [módulos y rutas].

### API y sesión

> **Fuente canónica:** autenticación, roles y controles backend se documentan en [arquitectura y seguridad del backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-arquitectura-y-stack). Esta página describe cómo la interfaz consume la sesión.

`src/lib/api/client.ts` crea el cliente Axios con `NEXT_PUBLIC_API_URL` y valor local predeterminado `http://localhost:3002`. El interceptor envía `Authorization: Bearer <token>` desde `localStorage` y limpia la sesión ante respuesta 401. El formulario de login usa la misma URL base configurada.

El layout ERP comprueba token en el navegador. La autorización efectiva debe aplicarla el backend con JWT y roles; esconder páginas/enlaces no protege endpoints. La UI de Usuarios y los controles de Calidad dependen de los permisos del API.

El frontend no valida proactivamente el vencimiento del JWT; elimina la sesión y redirige a `/login` cuando el API responde `401`.

### PDF

> **Fuente canónica:** comportamiento del generador, hash, almacenamiento y QR se documenta en [módulos backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-estado-implementado). Aquí solo se describe la integración frontend.

Los PDFs oficiales de cotización y certificado los genera Playwright en el backend abriendo las rutas internas de render (`/internal/pdf/cotizacion` y `/internal/pdf/certificado`). El frontend contiene los componentes React y el QR del certificado. Las páginas internas validan un token de render privado usando `PDF_RENDER_SECRET`; esa variable no debe llevar prefijo público. La UI emite cotizaciones con `POST /cotizaciones/:id/emitir` y descarga cotizaciones/certificados con `GET /cotizaciones/:id/descargar` y `GET /certificados/:id/descargar`; no genera el PDF oficial con `html2pdf.js` o jsPDF.

Los componentes PDF usan `/Logo1.png` y `/certificaciones-icontec-iqnet.jpeg` en cotizaciones y certificados, además de `/sello-calidad.png` en el certificado. Los archivos correspondientes están en `public/`. La dependencia `html2pdf.js` está declarada en el proyecto, pero no se usa en el flujo PDF oficial; no se encontró dependencia o uso de jsPDF. Las referencias y el flujo completo están en la [documentación del backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-estado-implementado).

Consulta el [manual de desarrollo local](./DESARROLLO_Y_CALIDAD.md#doc-manuales-desarrollo-local).

<a id="doc-arquitectura-navegacion-y-permisos"></a>

**Origen:** docs/arquitectura/navegacion-y-permisos.md

## Navegación y permisos visibles

> **Estado:** vigente.
> **Verificado contra:** `src/app`, `src/lib/navigation.ts`, sesión y `src/components/Sidebar.tsx` el 12 de noviembre de 2026.
> **Alcance:** rutas de página y visibilidad de enlaces en frontend.
> **No cubre:** autorización efectiva del API, despliegue ni acceso observado en navegador.
> **Fuente canónica de:** reglas de visibilidad de navegación por permiso.

`src/lib/navigation.ts` declara los permisos requeridos por cada enlace. `SessionProvider` obtiene la sesión validada desde `/auth/me`; `Sidebar.tsx` filtra por sus permisos, sin consultar un rol guardado localmente. `src/app/(erp)/layout.tsx` valida la sesión antes de mostrar las vistas. La visibilidad sigue siendo una ayuda de navegación, no una barrera de seguridad: la API vuelve a comprobar permisos, ámbitos y reglas de negocio.

Las rutas visibles están documentadas en [módulos y rutas]; los permisos de navegación se definen en `src/lib/navigation.ts`.

> **Fuente canónica:** las rutas frontend se detallan en [módulos y rutas]; las reglas de autenticación/autorización API en [arquitectura backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-arquitectura-y-stack). Esta página solo describe visibilidad y navegación.

Las rutas funcionales y la distinción de páginas internas PDF están listadas en [módulos y rutas]; esta página no mantiene una segunda lista de rutas.

Cada enlace aparece cuando la sesión contiene el permiso declarado para esa ruta; por ejemplo, Usuarios requiere `usuarios.ver`, Solicitudes requiere `solicitudes_anulacion.ver` y Sellos requiere `sellos.ver`. El texto o nombre de un perfil, incluido «Admin», no concede acceso por sí solo. La UI puede ocultar un enlace, pero no sustituye la autorización del API.

