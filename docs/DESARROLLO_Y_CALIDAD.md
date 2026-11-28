# Desarrollo local y calidad

> Consolidado el 23 de noviembre de 2026. Se conserva la ruta de origen y el estado original. Las afirmaciones fechadas deben contrastarse con el código o la decisión vigente.

## Índice

- [Pruebas frontend]( #doc-calidad-y-pruebas-pruebas-frontend)
- [Desarrollo local del frontend]( #doc-manuales-desarrollo-local)

## Fuentes

<a id="doc-calidad-y-pruebas-pruebas-frontend"></a>

**Origen:** docs/calidad-y-pruebas/pruebas-frontend.md

## Pruebas frontend

> **Estado:** vigente; pruebas unitarias y E2E ejecutadas el 6 de noviembre de 2026.
> **Verificado contra:** `tests/`, `e2e/` y `package.json` del frontend.
> **Alcance:** pruebas unitarias `.mjs` y flujos E2E de Playwright con API simulada.
> **Fuente canónica de:** alcance y comandos de pruebas frontend.

> **Fuente canónica:** el inventario y estado de verificación de ambos repositorios está en [pruebas backend](./OPERACION_Y_CALIDAD.md#doc-calidad-y-pruebas-pruebas). Esta página solo detalla los archivos y límites propios de frontend.

`npm run test` ejecuta la suite `.mjs` de `tests/` mediante `node --test tests/*.test.mjs`.

`npm run test:e2e` ejecuta Playwright Test en Chromium headless y configura el frontend en `http://localhost:3004` y la API simulada en `http://localhost:3002`. Todas las intercepciones usan ahora el mismo host/puerto que `NEXT_PUBLIC_API_URL`, por lo que la suite no depende de un endpoint obsoleto. La suite está diseñada para ejecutarse sin backend ni base de datos. Cubren login → creación de cotización (incluye los siete tipos y estado de carga), recuperación de error 500 y aprobación de Calidad, y descarga de PDF con verificación del estado de carga y el evento de descarga. El detalle de escenarios está en [flujos críticos](./GUIA_UI_UX.md#doc-ui-ux-flujos-criticos).

Estas pruebas no cubren la cadena completa de negocio cotización → orden → ciclo → certificado contra un entorno staging. Tampoco documentan pruebas de accesibilidad con teclado/lector, responsive por breakpoints o aceptación visual de PDF.

<a id="doc-manuales-desarrollo-local"></a>

**Origen:** docs/manuales/desarrollo-local.md

## Desarrollo local del frontend

> **Estado:** vigente.
> **Verificado contra:** scripts, cliente API y configuración frontend el 6 de noviembre de 2026.
> **Alcance:** arranque local e integración local con el backend.
> **No cubre:** configuración de despliegue ni secretos.

### Requisitos y arranque

- Node.js y npm.
- Backend Sterinova con MariaDB disponible en `http://localhost:3002` para usar los flujos integrados.

```powershell
npm install
npm run dev
```

Abre `http://localhost:3004`.

### URL de API

El cliente Axios y el formulario de login utilizan `NEXT_PUBLIC_API_URL`; si no se define, usan `http://localhost:3002`. Configura backend y frontend de manera compatible.

Para renderizado oficial de PDFs, el frontend debe ser accesible desde el backend por `PDF_RENDER_BASE_URL` o `FRONTEND_INTERNAL_URL`, y ambos entornos necesitan el mismo `PDF_RENDER_SECRET` privado. Consulta [integración](./ARQUITECTURA_Y_PERMISOS.md#doc-arquitectura-integracion-y-stack) y el [inicio local del backend].

No guardes credenciales ni secretos en archivos versionados.
