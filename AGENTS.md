<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Sterinova Frontend

## Reglas comunes

- Ejecutar únicamente el tramo de trabajo aprobado. Registrar evidencia y esperar aprobación explícita antes de avanzar cuando el roadmap establezca un punto de control.
- Empezar por [Fuentes vigentes](docs/FUENTES_VIGENTES.md) y el contexto rápido. Leer la entrada afectada, sus dependencias directas y sus pruebas. Consultar formatos institucionales únicamente cuando correspondan.
- Aplicar DRY y KISS. Reutilizar las reglas de dominio existentes, resolver la causa raíz y limitar el cambio al alcance aprobado. Se prohíben parches que oculten fallos, duplicación de reglas y abstracciones especulativas.
- Mantener TypeScript estricto, sin introducir `any`. Validar datos externos, gestionar errores explícitamente y preservar contratos y datos anteriores cuando el alcance no los modifique.
- Revisar el estado de Git antes de editar y preservar cambios ajenos. Registrar comandos ejecutados, resultado y limitaciones. No ejecutar migraciones, modificar bases o macros, enviar comunicaciones ni desplegar sin autorización para esa operación.
- Mantener secretos, credenciales, datos operativos y datos personales fuera de Git, logs y archivos de prueba. Usar variables de entorno y ejemplos sin secretos. Los documentos generados y las bases operativas se mantienen fuera del código fuente.
- La referencia funcional oficial de Nómina es la aplicación de escritorio `nomina`. Las carpetas `nomina web` y `app` quedan fuera del alcance como referencia, base de implementación o reparación.

## Frontend — Next.js 16 y React 19

- Localizar la ruta con [Contexto rápido](docs/CONTEXTO_RAPIDO.md). Consultar las guías de la versión instalada de Next.js antes de usar convenciones nuevas.
- Mantener componentes tipados, separar responsabilidades entre servidor y cliente y reutilizar los contratos de API. Verificar autorización en el backend. Mantener secretos en el servidor, fuera de variables públicas y bundles.
- Preservar el flujo aprobado, navegación por teclado, accesibilidad y estados de carga, error y vacío. Comprobar vista previa, exportación e impresión cuando el cambio afecte documentos.
- Ejecutar `npm run lint`, `npx tsc --noEmit` y pruebas focalizadas con `node --test tests/<archivo>.test.mjs` o `npx playwright test e2e/<archivo>.spec.ts`. Ejecutar `npm run build` para cambios que afecten compilación o renderizado. Usar Playwright para la validación de flujos visibles cuando corresponda.
