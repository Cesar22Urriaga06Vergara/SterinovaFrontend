# Desarrollo local y calidad

## Inicio local

Usa Node.js 22 y npm 10. Ejecuta `npm ci` y `npm run dev`. La interfaz local escucha en el puerto 3004. Para los flujos integrados el backend debe estar disponible en la URL configurada con `NEXT_PUBLIC_API_URL`. Consulta [Arquitectura y permisos](ARQUITECTURA_Y_PERMISOS.md) para sesión y render documental.

## Verificación

- `npm test` ejecuta las pruebas Node de `tests/*.test.mjs`.
- `npm run lint` ejecuta ESLint. Ejecuta `npx --no-install next typegen` para generar los tipos de Next.js antes de verificar con `npx --no-install tsc --noEmit`, como hace CI. `npm run build` comprueba el build de producción.
- `npm run test:e2e` ejecuta Playwright con frontend local en 3004 y API configurada en 3002. Antes de usar un escenario con interceptaciones como evidencia, verifica que el puerto del mock coincide con la configuración. Siguen existiendo interceptaciones antiguas que apuntan a 3001.
- Para cotizaciones, aprobación de Calidad o descargas PDF, distingue la ejecución con API simulada de una prueba integrada con el backend. Registra el entorno y el escenario al reportar el resultado.

Consulta [UI, accesibilidad y flujos](GUIA_UI_UX.md) para la revisión manual.
