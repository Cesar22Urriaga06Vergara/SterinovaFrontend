# Arquitectura del Frontend — Sterinova

Documento maestro de arquitectura, estructura de rutas, componentes, estados y consumo de API para el frontend de Sterinova (Next.js App Router).

---

## 1. Stack Tecnológico y Dependencias Clave

El frontend de Sterinova está implementado sobre **Next.js 16.4.5 (App Router)** con una arquitectura segmentada por modelo de ejecución y seguridad:

* **Aplicación protegida en cliente (CSR) en `(erp)`:** Las rutas operativas bajo el route group `src/app/(erp)/` funcionan como Client-Side Rendering protegido. La autenticación y autorización se resuelven en el navegador a través de `localStorage` (`access_token`), interceptores de Axios y `SessionProvider` (`src/context/session.tsx`), el cual valida la sesión contra `GET /auth/me` con la cabecera `x-scope-id` y gestiona las capacidades RBAC dinámicas (`can()`, `canManageGlobal()`). Mientras la sesión se inicializa, `ErpLayout` y `SessionProvider` renderizan el skeleton unificado (`src/app/(erp)/loading.tsx`) para eliminar cualquier parpadeo (*flicker*) de UI no autorizada.
* **Vistas públicas en servidor/cliente:** Las rutas de autenticación (`/login`, `/reset-password`) sirven su marco HTML público y manejan formularios interactivos en el cliente.
* **Renderizado en servidor (SSR) para documentos headless (`/internal/pdf/*`):** Las rutas de generación de documentos PDF se ejecutan como Server Components desacoplados de `SessionProvider`, autenticándose exclusivamente mediante tokens criptográficos simétricos (`render_token`) transmitidos por el backend.
* **Ruta de evolución hacia HttpOnly (Hardening de Seguridad):** Para escenarios de endurecimiento contra vectores XSS, la arquitectura contempla una transición coordinada con el backend hacia cookies `HttpOnly; Secure; SameSite=Lax` y validación perimetral en servidor mediante `src/middleware.ts`, preservando `SessionProvider` en cliente para la hidratación de permisos y cambio dinámico de ámbitos.

| Tecnología / Librería | Versión | Propósito Arquitectural |
| :--- | :--- | :--- |
| **Next.js** | `16.4.5` (App Router) | Framework central. Enrutamiento declarativo basado en carpetas, route groups `(erp)`, layouts jerárquicos y optimización de assets. |
| **React & React-DOM** | `19.3.0` | Biblioteca base de interfaz de usuario, concurrencia y hooks modernos. |
| **TypeScript** | `^5.x` | Tipado estático estricto en clientes de API, contratos de datos, DTOs y componentes UI. |
| **Tailwind CSS** | `^4.x` | Motor de estilos basado en utilidades de alto rendimiento (vía `@tailwindcss/turbopack`). |
| **Lucide React** | `^1.67.0` | Set unificado de iconografía vectorial accesible. |
| **Axios** | `^1.21.0` | Cliente HTTP con interceptores de autenticación JWT Bearer, expiración de tokens, redirección y captura global de errores con toasts. |
| **@e965/xlsx** | `^0.20.3` | Procesamiento e importación en cliente de archivos de hojas de cálculo (ej. importación masiva de clientes). |
| **qrcode.react** | `^4.2.0` | Renderizado de códigos QR vectoriales para verificación pública y certificados de calidad. |
| **Node.js Test Runner** | `node:test` (Node 22) | Suite de pruebas unitarias y de integración rápida (`tests/*.test.mjs`). |
| **Playwright & Axe-Core** | `^1.65.0` / `^4.14.0` | Pruebas End-to-End (E2E) y auditoría automatizada de accesibilidad (WCAG/A11y). |

---

## 2. Árbol de Archivos Completo

Estructura de directorios y archivos fuente auditada (`src/`, `public/`, `tests/`):

```text
c:\Users\urria\SterinovaFrontend/
├── public/                                      # Activos estáticos públicos servidos directamente
│   ├── certificaciones-icontec-iqnet.jpeg       # Sellos institucionales de calidad (Icontec e IQNet)
│   ├── Integrantes.jpg                          # Foto/gráfico corporativo de integrantes
│   ├── Logo1.png                                # Variante de logotipo corporativo
│   └── sello-calidad.png                        # Sello gráfico de certificación de calidad
│
├── src/                                         # Código fuente principal de la aplicación
│   ├── app/                                     # Next.js App Router (rutas, páginas, layouts y errores)
│   │   ├── (erp)/                               # Route group principal para el ERP autenticado
│   │   │   ├── administracion/                  # Módulo de administración global
│   │   │   │   └── roles-ambitos/               # Gestión de roles, permisos y asignaciones por ámbito
│   │   │   │       ├── page.tsx                 # Vista de asignación de roles y ámbitos RBAC
│   │   │   │       └── view-model.ts            # Lógica y transformación de datos de roles/ámbitos
│   │   │   ├── auditoria/                       # Módulo de auditoría de seguridad
│   │   │   │   └── page.tsx                     # Vista de logs y eventos de auditoría del sistema
│   │   │   ├── calidad/                         # Módulo de control de calidad y certificados
│   │   │   │   ├── certificados/                # Gestión de certificados de esterilización
│   │   │   │   │   └── [id]/                    # Vista de detalle de certificado emitido
│   │   │   │   │       └── page.tsx             # Detalle y aprobación de certificado de calidad
│   │   │   │   ├── protocolos/                  # Muestreo y protocolos de liberación
│   │   │   │   │   └── page.tsx                 # Catálogo y control de protocolos de calidad
│   │   │   │   ├── revisar/                     # Inspección de ciclos para liberación
│   │   │   │   │   └── [ciclo_id]/              # Evaluación técnica de ciclo de esterilización
│   │   │   │   │       └── page.tsx             # Formulario de revisión técnica y emisión de certificado
│   │   │   │   └── page.tsx                     # Listado general de ciclos pendientes y certificados
│   │   │   ├── comercial/                       # Módulo comercial
│   │   │   │   ├── clientes/                    # Directorio de clientes comerciales
│   │   │   │   │   ├── ClientesPageClient.tsx   # Cliente interactivo: tabla, filtros, importación Excel
│   │   │   │   │   └── page.tsx                 # Punto de entrada de gestión de clientes
│   │   │   │   ├── cotizaciones/                # Submódulo de cotizaciones de servicio
│   │   │   │   │   ├── [id]/                    # Operaciones sobre cotización específica
│   │   │   │   │   │   └── editar/              # Edición de borrador existente
│   │   │   │   │   │       └── page.tsx         # Vista de edición de cotización
│   │   │   │   │   ├── nueva/                   # Generación de nueva cotización
│   │   │   │   │   │   └── page.tsx             # Flujo modular de creación de cotización
│   │   │   │   │   ├── CotizacionesClient.tsx   # Tabla interactiva, estados, filtros y acciones
│   │   │   │   │   ├── layout.tsx               # Sub-layout para el contexto comercial de cotizaciones
│   │   │   │   │   └── page.tsx                 # Listado principal de cotizaciones
│   │   │   │   ├── productos/                   # Catálogo de servicios y productos esterilizables
│   │   │   │   │   ├── page.tsx                 # Punto de entrada del catálogo
│   │   │   │   │   └── ProductosCatalogoClient.tsx # Vista interactiva de precios base, creación y edición
│   │   │   │   ├── ComercialPageClient.tsx      # Dashboard general de métricas comerciales
│   │   │   │   └── page.tsx                     # Vista resumen de la gestión comercial
│   │   │   ├── configuracion/                   # Configuración del sistema y documentos
│   │   │   │   ├── plantillas/                  # Formatos y plantillas documentales dinámicas
│   │   │   │   │   ├── [id]/                    # Historial de versiones por plantilla
│   │   │   │   │   │   └── versiones/           # Listado de versiones documentales
│   │   │   │   │   │       └── page.tsx         # Gestión de versiones de plantillas
│   │   │   │   │   ├── page.tsx                 # Catálogo de plantillas activas
│   │   │   │   │   └── PlantillasDocumentalesClient.tsx # Editor y creador de plantillas
│   │   │   │   ├── sellos/                      # Sellos gráficos para certificados y actas
│   │   │   │   │   ├── _components/             # Componentes privados de la pantalla de sellos
│   │   │   │   │   │   ├── SealsTable.tsx       # Tabla de sellos registrados
│   │   │   │   │   │   └── UploadSealDialog.tsx # Diálogo de carga de sellos y firmas
│   │   │   │   │   └── page.tsx                 # Listado y administración de sellos
│   │   │   │   └── tasas-fiscales/              # Configuración de IVA y retenciones
│   │   │   │       └── page.tsx                 # Mantenimiento de tasas impositivas
│   │   │   ├── gerencia/                        # Módulo directivo y KPIs
│   │   │   │   ├── administradores/             # Asignación de líderes y administradores de área
│   │   │   │   │   └── page.tsx                 # Control de administradores de área
│   │   │   │   ├── detalle/                     # Desglose analítico detallado
│   │   │   │   │   └── page.tsx                 # Métricas extendidas de rendimiento operativo
│   │   │   │   └── page.tsx                     # Dashboard gerencial de throughput y tiempos
│   │   │   ├── logistica/                       # Módulo logístico (recepción, transporte, entrega)
│   │   │   │   ├── conductores/                 # Padrón de conductores y vehículos
│   │   │   │   │   └── page.tsx                 # Gestión de personal de transporte
│   │   │   │   └── page.tsx                     # Órdenes de recolección y actas de servicio
│   │   │   ├── planta/                          # Operación de autoclave y procesamiento
│   │   │   │   ├── ciclo/                       # Ciclos de esterilización
│   │   │   │   │   └── nuevo/                   # Creación de nuevo ciclo operativo
│   │   │   │   │       └── page.tsx             # Asignación de autoclave, carga y parámetros
│   │   │   │   └── page.tsx                     # Tablero de ciclos, etapas y órdenes en planta
│   │   │   ├── solicitudes/                     # Gestión transversal de cancelaciones
│   │   │   │   └── page.tsx                     # Bandeja de aprobación de solicitudes de anulación
│   │   │   ├── usuarios/                        # Gestión de identidades y accesos
│   │   │   │   ├── _components/                 # Componentes privados de la pantalla de usuarios
│   │   │   │   │   ├── UserDialogs.tsx          # Modales de creación y edición de usuario
│   │   │   │   │   ├── UserRolesDialog.tsx      # Modal de asignación de roles a usuario
│   │   │   │   │   └── UsersTable.tsx           # Tabla con acciones de bloqueo, reseteo y roles
│   │   │   │   ├── page.tsx                     # Administración de usuarios del ERP
│   │   │   │   └── types.ts                     # Definiciones de tipos locales para gestión de usuarios
│   │   │   ├── DashboardClient.tsx              # Componente interactivo del dashboard principal
│   │   │   ├── error.tsx                        # Error boundary para el grupo ERP
│   │   │   ├── layout.tsx                       # Layout con Header, Sidebar y SessionProvider
│   │   │   ├── loading.tsx                      # Skeleton de carga unificado para vistas ERP
│   │   │   └── page.tsx                         # Página raíz del ERP (`/`)
│   │   ├── internal/                            # Rutas internas protegidas por tokens de renderizado
│   │   │   └── pdf/                             # Vistas HTML optimizadas para renderizado headless
│   │   │       ├── certificado/                 # Impresión de certificado de esterilización
│   │   │       │   └── page.tsx                 # Vista imprimible/exportable de certificado
│   │   │       └── cotizacion/                  # Impresión de cotización formal
│   │   │           └── page.tsx                 # Vista imprimible/exportable de cotización
│   │   ├── login/                               # Autenticación pública
│   │   │   └── page.tsx                         # Formulario de inicio de sesión
│   │   ├── reset-password/                      # Recuperación de cuenta
│   │   │   └── page.tsx                         # Restablecimiento de contraseña mediante token
│   │   ├── apple-icon.png                       # Icono para dispositivos Apple
│   │   ├── error.tsx                            # Error boundary global
│   │   ├── favicon.ico                          # Favicon de la aplicación
│   │   ├── global-error.tsx                     # Error boundary de raíz con reseteo de app
│   │   ├── globals.css                          # Estilos globales y tokens de diseño Tailwind
│   │   ├── icon.png                             # Icono estándar de aplicación
│   │   ├── layout.tsx                           # RootLayout con HTML, fuentes y ToastProvider
│   │   └── not-found.tsx                        # Vista 404 personalizada
│   │
│   ├── assets/                                  # Recursos gráficos empaquetados
│   │   └── brand/                               # Identidad corporativa
│   │       └── Logo2.png                        # Variante oficial de imagotipo Sterinova
│   │
│   ├── components/                              # Componentes modulares y reutilizables (usados en ≥2 vistas)
│   │   ├── calidad/                             # Componentes del área de aseguramiento de calidad
│   │   │   └── EvaluacionTecnica.tsx            # Formulario de inspección de parámetros de ciclo
│   │   ├── cotizaciones/                        # Flujo modular de cotizaciones comerciales
│   │   │   ├── cotizacion-draft.logic.ts        # Reglas de negocio y cálculo de totales/ítems
│   │   │   ├── cotizacion-draft.types.ts        # Tipos TypeScript para el estado de cotización
│   │   │   ├── CotizacionCatalogSearch.tsx      # Selector y buscador predictivo de productos
│   │   │   ├── CotizacionClienteSection.tsx     # Selector de cliente, sede y contacto
│   │   │   ├── CotizacionCondicionesSection.tsx # Plazos de pago, validez y términos
│   │   │   ├── CotizacionConfiguracionSection.tsx # Moneda, tipo de cambio e impuestos aplicables
│   │   │   ├── CotizacionForm.tsx               # Contenedor maestro orquestador de cotización
│   │   │   ├── CotizacionItemsSection.tsx       # Sección de gestión de productos cotizados
│   │   │   ├── CotizacionItemsTable.tsx         # Tabla de ítems cotizados con edición en línea
│   │   │   ├── CotizacionManualItemDialog.tsx   # Diálogo para agregar ítems manuales/especiales
│   │   │   ├── CotizacionTotalesCard.tsx        # Resumen financiero: Subtotal, Descuentos, IVA, Total
│   │   │   └── useCotizacionDraft.ts            # Hook personalizado para manejo de borrador
│   │   ├── logistica/                           # Componentes operativos de logística
│   │   │   ├── ActaServicioFases.tsx            # Vista de etapas de recepción, procesamiento y entrega
│   │   │   ├── MaterialesEditor.tsx             # Edición de cantidades y empaques recibidos
│   │   │   └── RegistroEventoOrdenModal.tsx     # Registro de novedades (llegada, pesaje, entrega)
│   │   ├── pdf/                                 # Componentes de renderizado para reportes y documentos
│   │   │   ├── CertificadoPdfRenderer.tsx       # Adaptador único de renderizado de certificados (v1/v2)
│   │   │   ├── CertificadoPDF.tsx               # Estructura del certificado de esterilización v2
│   │   │   ├── CotizacionPdfRenderer.tsx        # Adaptador único de renderizado de cotizaciones (v1/v2)
│   │   │   ├── CotizacionPDF.tsx                # Estructura de la cotización comercial formal v2
│   │   │   ├── CotizacionPdfCommon.tsx          # Cabeceras, metadatos y sellos comunes para PDF
│   │   │   ├── CotizacionPdfSignatures.tsx      # Bloque de firmas de aprobación y sellos
│   │   │   ├── CotizacionPdfTables.tsx          # Tablas estructuradas para desglose en PDF
│   │   │   ├── LegacyCertificadoPDF.tsx         # Renderizador heredado para certificados anteriores v1
│   │   │   └── LegacyCotizacionPDF.tsx          # Renderizador heredado para cotizaciones previas v1
│   │   ├── ui/                                  # Sistema de diseño y componentes base accesibles
│   │   │   ├── states/                          # Manejo de estados de carga, vacío y notificaciones
│   │   │   │   ├── EmptyState.tsx               # Componente visual para listados sin datos
│   │   │   │   ├── ErrorState.tsx               # Mensajes de error con reintento
│   │   │   │   ├── LoadingState.tsx             # Animación e indicador de carga de datos
│   │   │   │   ├── TableState.tsx               # Wrapper de estados para tablas de datos
│   │   │   │   ├── toast-events.ts              # Emisor/receptor desacoplado de notificaciones toast
│   │   │   │   └── ToastProvider.tsx            # Contenedor visual de alertas emergentes
│   │   │   ├── Badge.tsx                        # Etiquetas de estado con colores semánticos
│   │   │   ├── Button.tsx                       # Botón estándar accesible con variantes y loading
│   │   │   ├── Card.tsx                         # Contenedor modular de tarjetas con borde y sombra
│   │   │   ├── Input.tsx                        # Campo de texto accesible con labels y errores
│   │   │   ├── Modal.tsx                        # Diálogo modal accesible con focus trap y ESC
│   │   │   ├── PageHeader.tsx                   # Cabecera estándar de página con título y acciones
│   │   │   ├── Select.tsx                       # Selector desplegable personalizado y accesible
│   │   │   ├── Skeleton.tsx                     # Marcador de posición animado para contenido diferido
│   │   │   └── useDialogA11y.ts                 # Hook para garantizar accesibilidad en modales
│   │   ├── BrandLogo.tsx                        # Componente de marca e imagotipo corporativo
│   │   ├── Header.tsx                           # Barra superior: selector de ámbito, usuario y cierre de sesión
│   │   ├── Sidebar.tsx                          # Menú lateral dinámico filtrado por permisos RBAC
│   │   └── SolicitudAnulacionButton.tsx         # Botón y modal estándar para solicitar anulación
│   │
│   ├── context/                                 # Contextos globales de React
│   │   └── session.tsx                          # Contexto `SessionContext` con control de permisos `can()`
│   │
│   ├── hooks/                                   # Hooks personalizados reutilizables
│   │   └── useStoredUser.ts                     # Hook de sincronización del usuario en sesión
│   │
│   └── lib/                                     # Módulos organizados en capas funcionales
│       ├── api/                                 # Capa de comunicación HTTP y servicios
│       │   ├── client.ts                        # Instancia Axios con interceptores y descarga de PDF
│       │   ├── errors.ts                        # Formateador y extractor de mensajes de error de API
│       │   └── solicitud-anulacion.ts           # Servicios de API para gestión de solicitudes de anulación
│       ├── domain/                              # Reglas de negocio puras y validaciones
│       │   ├── calidad-validation.ts            # Validaciones de umbrales físicos de esterilización
│       │   ├── cliente-form.ts                  # Helpers y validaciones de formularios de clientes
│       │   ├── cliente-import.ts                # Lector y validador de archivos Excel de clientes
│       │   ├── cotizacion-pdf-content.ts        # Transformadores de datos para plantillas de cotización
│       │   ├── dashboard.ts                     # Transformación y agregación de métricas de inicio
│       │   ├── iva.ts                           # Cálculos de impuestos, bases gravables y subtotales
│       │   ├── operational-forms.ts             # Validadores y formateadores de formularios de planta/logística
│       │   └── user-validation.ts               # Validaciones de correo, contraseña y datos de usuario
│       ├── types/                               # Contratos TypeScript, interfaces y DTOs
│       │   ├── auditoria.ts                     # Tipos de eventos y filtros de auditoría
│       │   ├── calidad.ts                       # Tipos de parámetros de esterilización y certificados
│       │   ├── cliente.ts                       # Definiciones de interfaces de clientes y sedes
│       │   ├── cotizacion.ts                    # Interfaces completas de cotizaciones comerciales
│       │   ├── gerencia.ts                      # Interfaces de KPIs, tiempos de ciclo y métricas
│       │   ├── logistica.ts                     # Tipos de órdenes de servicio, conductores y fases
│       │   ├── operational.ts                   # Tipos compartidos para operaciones y despachos
│       │   ├── planta.ts                        # Tipos de autoclaves, ciclos, lotes y etapas
│       │   ├── producto.ts                      # Interfaces de productos, unidades y precios
│       │   ├── solicitud-anulacion.ts           # Tipos y estados del flujo de anulación
│       │   └── tasas-fiscales.ts                # Interfaces para tasas de impuestos configurables
│       └── utils/                               # Utilidades transversales y helpers
│           ├── format.ts                        # Formateadores universales (moneda COP/USD, fechas, etc.)
│           ├── navigation.ts                    # Declaración estática de rutas, secciones y permisos RBAC
│           ├── pdf-render-data.ts               # Transformación de snapshots para renderizado de PDFs
│           ├── pdf-render-token.ts              # Validación de tokens seguros AES-256-GCM para PDFs
│           └── stored-user.ts                   # Helpers de persistencia de usuario en `localStorage`
│
└── tests/                                       # Pruebas automatizadas del frontend
    ├── fixtures/                                # Archivos de prueba
    │   └── clientes.xlsx                        # Hoja Excel de prueba para importación
    ├── accessibility-contracts.test.mjs         # Pruebas de contratos de accesibilidad en componentes UI
    ├── api-errors.test.mjs                      # Verificación de normalización de errores HTTP
    ├── cliente-import.test.mjs                  # Pruebas de parseo e importación masiva de clientes
    ├── cotizacion-currency.test.mjs             # Pruebas de cálculo multidivisa (COP / USD)
    ├── cotizacion-modular-flow.test.mjs         # Pruebas de la máquina de estados de cotizaciones
    ├── cotizacion-pdf-content.test.mjs          # Pruebas de generación del payload para PDF
    ├── dashboard.test.mjs                       # Pruebas de agregación de métricas del ERP
    ├── design-system.test.mjs                   # Pruebas de consistencia visual del sistema de diseño
    ├── format.test.mjs                          # Verificación de formateadores de moneda y fechas
    ├── iva.test.mjs                             # Pruebas de cálculo de IVA e impuestos fiscales
    ├── operational-forms.test.mjs               # Verificación de validación de formularios operativos
    ├── pdf-schema-v2.test.mjs                   # Validación del esquema JSON de reportes PDF v2
    ├── phase3-critical-flows.test.mjs           # Pruebas de integración de flujos críticos de negocio
    ├── roles-ambitos-page.test.mjs              # Pruebas de UI y lógica de roles y ámbitos
    ├── sidebar-navigation.test.mjs              # Pruebas de filtrado de navegación por permisos RBAC
    ├── solicitud-anulacion.test.mjs             # Pruebas del flujo de aprobación/rechazo de anulaciones
    └── stored-user.test.mjs                     # Pruebas de serialización/deserialización de usuario
```

---

## 3. Mapa de Rutas y Vistas (App Router)

El sistema de enrutamiento implementa protección jerárquica:
1. **Autenticación:** El layout `src/app/(erp)/layout.tsx` encapsula a todas las rutas operativas mediante el `SessionProvider` (`src/context/session.tsx`), verificando la existencia del token JWT en el cliente y cargando los permisos vía `/auth/me`. Si no hay token, redirige a `/login`.
2. **Autorización granular (RBAC):** El menú y las vistas restringen el renderizado y las acciones mediante funciones `can(permiso)` y `canManageGlobal(permiso)`.

Durante la validación inicial de `/auth/me`, `SessionProvider` y `ErpLayout` renderizan el skeleton unificado de `src/app/(erp)/loading.tsx` mediante `useSyncExternalStore` y el estado de preparación (`ready`). El contenido, la barra de herramientas y la navegación del ERP solo se montan cuando la sesión y el permiso específico de la ruta han sido validados en cliente. La protección de datos y operaciones en última instancia corresponde de forma estricta a los guards del backend.

### Flujo de Generación y Renderizado Interno de PDFs (`/internal/pdf/*`)
Las vistas de impresión `/internal/pdf/cotizacion` y `/internal/pdf/certificado` quedan expresamente fuera del route group `(erp)` y no requieren sesión interactiva de usuario:
1. **Petición del cliente:** El usuario solicita la descarga del documento desde la vista operativa (`GET /cotizaciones/:id/pdf` o `GET /calidad/certificados/:id/pdf`) utilizando `downloadPdfFromBackend()` en `src/lib/api/client.ts`.
2. **Generación del token por el backend:** El backend construye un snapshot con los datos documentales y genera un `render_token` temporal (AES-256-GCM) de corta duración específico para el tipo de documento.
3. **Invocación headless:** El backend levanta un navegador headless (ej. Chromium/Puppeteer) apuntando a la ruta interna correspondiente del frontend (`/internal/pdf/cotizacion` o `/internal/pdf/certificado`), inyectando el token en la cabecera HTTP `x-pdf-render-token`.
4. **Validación del snapshot y renderizado:** La página SSR del frontend lee la cabecera mediante `headers()` de `next/headers`, valida el destinatario (`audience: 'sterinova-pdf-render'`), vigencia y tipo de documento con `src/lib/utils/pdf-render-token.ts`, adapta los datos con `src/lib/utils/pdf-render-data.ts` y renderiza a través de los adaptadores únicos `CotizacionPdfRenderer` o `CertificadoPdfRenderer`.
5. **Captura y entrega del binario:** El backend captura el documento en formato PDF y lo retorna como respuesta binaria con tipo `blob` al frontend, el cual dispara la descarga inmediata en el navegador del usuario y revoca el objeto URL en memoria.

| Ruta URL | Archivo (`page.tsx`) | Layout Aplicado | Permisos / Rol RBAC Requerido | Descripción Funcional de la Vista |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `src/app/(erp)/page.tsx` | ErpLayout + RootLayout | Requiere sesión activa | Tablero central de inicio con resumen operativo según el perfil del usuario. |
| `/login` | `src/app/login/page.tsx` | RootLayout | Público (anónimo) | Inicio de sesión con correo y contraseña. Genera JWT en `localStorage`. |
| `/reset-password` | `src/app/reset-password/page.tsx` | RootLayout | Público (con token URL) | Cambio y restablecimiento de contraseña mediante token de seguridad. |
| `/comercial` | `src/app/(erp)/comercial/page.tsx` | ErpLayout + RootLayout | `cotizaciones.ver` o `clientes.ver` | Tablero comercial: resumen de cotizaciones abiertas, conversión y clientes activos. |
| `/comercial/clientes` | `src/app/(erp)/comercial/clientes/page.tsx` | ErpLayout + RootLayout | `clientes.ver` (gestión: `clientes.gestionar`, `clientes.crear`, `clientes.editar`, `clientes.eliminar`, `clientes.importar`) | Directorio interactivo de clientes, creación/edición, gestión de sedes e importación masiva por Excel. |
| `/comercial/productos` | `src/app/(erp)/comercial/productos/page.tsx` | ErpLayout + RootLayout | `productos.gestionar` | Catálogo de servicios y materiales esterilizables con administración de precios base. |
| `/comercial/cotizaciones` | `src/app/(erp)/comercial/cotizaciones/page.tsx` | CotizacionesLayout + ErpLayout + RootLayout | `cotizaciones.ver` (acciones: `cotizaciones.crear`, `cotizaciones.editar`, `cotizaciones.aprobar`, `cotizaciones.enviar`, `cotizaciones.anular`) | Listado maestro de cotizaciones con filtros por estado, búsqueda de clientes y descarga de PDF. |
| `/comercial/cotizaciones/nueva` | `src/app/(erp)/comercial/cotizaciones/nueva/page.tsx` | CotizacionesLayout + ErpLayout + RootLayout | `cotizaciones.crear` | Asistente de creación de cotizaciones por etapas (cliente, ítems, impuestos, condiciones). |
| `/comercial/cotizaciones/[id]/editar` | `src/app/(erp)/comercial/cotizaciones/[id]/editar/page.tsx` | CotizacionesLayout + ErpLayout + RootLayout | `cotizaciones.editar` | Edición de cotización existente en estado borrador. |
| `/logistica` | `src/app/(erp)/logistica/page.tsx` | ErpLayout + RootLayout | `logistica.ordenes.ver` (acciones: `logistica.ordenes.crear`, `logistica.ordenes.gestionar`, `logistica.actas.crear`) | Gestión de órdenes de recolección y entrega, actas de recepción de material e incidencias. |
| `/logistica/conductores` | `src/app/(erp)/logistica/conductores/page.tsx` | ErpLayout + RootLayout | `logistica.ordenes.ver` (acciones: `logistica.conductores.gestionar`) | Padrón de conductores autorizados, vehículos asignados y control de licencias. |
| `/planta` | `src/app/(erp)/planta/page.tsx` | ErpLayout + RootLayout | `planta.ordenes.ver` o `planta.ciclos.ver` (acciones: `planta.ciclos.crear`, `planta.ciclos.iniciar`, `planta.ciclos.completar`) | Tablero de control de autoclaves, monitoreo de ciclos de esterilización y órdenes en proceso. |
| `/planta/ciclo/nuevo` | `src/app/(erp)/planta/ciclo/nuevo/page.tsx` | ErpLayout + RootLayout | `planta.ciclos.crear` | Configuración e inicio de ciclo: selección de equipo, carga de órdenes y parámetros físicos. |
| `/calidad` | `src/app/(erp)/calidad/page.tsx` | ErpLayout + RootLayout | `calidad.ciclos.ver` o `certificados.ver` (acciones: `calidad.evaluar`, `certificados.crear`, `certificados.emitir`) | Bandeja de liberación de calidad: inspección de ciclos completados y emisión de certificados. |
| `/calidad/revisar/[ciclo_id]` | `src/app/(erp)/calidad/revisar/[ciclo_id]/page.tsx` | ErpLayout + RootLayout | `calidad.evaluar` | Formulario de validación técnica de temperatura, presión y biológicos para liberar un ciclo. |
| `/calidad/certificados/[id]` | `src/app/(erp)/calidad/certificados/[id]/page.tsx` | ErpLayout + RootLayout | `certificados.ver` (acciones: `certificados.descargar`, `certificados.revocar`) | Consulta detallada de certificado emitido con verificación de firma y descarga en PDF. |
| `/calidad/protocolos` | `src/app/(erp)/calidad/protocolos/page.tsx` | ErpLayout + RootLayout | `planta.protocolos.ver` (acciones: `planta.protocolos.gestionar`) | Configuración de protocolos y curvas de esterilización por tipo de material. |
| `/solicitudes` | `src/app/(erp)/solicitudes/page.tsx` | ErpLayout + RootLayout | `solicitudes_anulacion.ver` (acciones: `solicitudes_anulacion.aprobar`, `solicitudes_anulacion.rechazar`) | Bandeja administrativa para revisión, aprobación o rechazo de solicitudes de anulación de documentos. |
| `/usuarios` | `src/app/(erp)/usuarios/page.tsx` | ErpLayout + RootLayout | `usuarios.ver` (acciones: `usuarios.crear`, `usuarios.editar`, `usuarios.bloquear`, `usuarios.roles.gestionar`, `usuarios.reseteo.solicitar`) | Directorio y administración de cuentas de usuario, estado activo/bloqueado y asignación de roles. |
| `/configuracion/plantillas` | `src/app/(erp)/configuracion/plantillas/page.tsx` | ErpLayout + RootLayout | `formatos.ver` (acciones: `formatos.crear`, `formatos.editar`, `formatos.eliminar`) | Catálogo de formatos institucionales parametrizables para documentos y reportes. |
| `/configuracion/plantillas/[id]/versiones` | `src/app/(erp)/configuracion/plantillas/[id]/versiones/page.tsx` | ErpLayout + RootLayout | `formatos.ver` (acciones: `formatos.editar`) | Auditoría y control de versiones históricas de cada plantilla documental. |
| `/configuracion/sellos` | `src/app/(erp)/configuracion/sellos/page.tsx` | ErpLayout + RootLayout | `sellos.ver` (acciones: `sellos.gestionar`, `sellos.subir`, `sellos.activar`, `sellos.eliminar`) | Repositorio de sellos y firmas digitales para impresión en documentos oficiales. |
| `/configuracion/tasas-fiscales` | `src/app/(erp)/configuracion/tasas-fiscales/page.tsx` | ErpLayout + RootLayout | `tasas_fiscales.gestionar` | Parametrización de porcentajes de impuestos (IVA, retenciones en la fuente/ICA). |
| `/gerencia` | `src/app/(erp)/gerencia/page.tsx` | ErpLayout + RootLayout | `gerencia.metricas.ver` | Tablero ejecutivo de rendimiento: indicadores de throughput, volumen procesado y cumplimiento. |
| `/gerencia/administradores` | `src/app/(erp)/gerencia/administradores/page.tsx` | ErpLayout + RootLayout | `gerencia.administradores.gestionar` | Designación de responsables y supervisores por cada área operativa. |
| `/gerencia/detalle` | `src/app/(erp)/gerencia/detalle/page.tsx` | ErpLayout + RootLayout | `gerencia.metricas.ver` | Métricas operativas avanzadas con desglose por cliente, autoclave y tiempos de ciclo. |
| `/auditoria` | `src/app/(erp)/auditoria/page.tsx` | ErpLayout + RootLayout | `auditoria.ver` | Registro inmutable de eventos de auditoría, trazabilidad de acciones, IP y usuario. |
| `/administracion/roles-ambitos` | `src/app/(erp)/administracion/roles-ambitos/page.tsx` | ErpLayout + RootLayout | Global: `ambitos.gestionar` o `asignaciones.gestionar` | Asignación y visualización de permisos RBAC segmentados por ámbito geográfico u operativo. |
| `/internal/pdf/cotizacion` | `src/app/internal/pdf/cotizacion/page.tsx` | RootLayout | Token `render_token` válido | Vista sin cabecera ni navegación diseñada para que el motor de PDF genere el documento comercial. |
| `/internal/pdf/certificado` | `src/app/internal/pdf/certificado/page.tsx` | RootLayout | Token `render_token` válido | Vista sin cabecera diseñada para la generación del certificado de calidad en PDF. |

---

## 4. Inventario de Componentes Reutilizables (`src/components/`)

Regla arquitectónica de colocación de componentes:
* `src/components/<dominio>/`: Reservado para componentes reutilizados en **2 o más rutas distintas**.
* `src/app/(erp)/<ruta>/_components/`: Para componentes exclusivos de una única pantalla o módulo local (ej. `SealsTable`, `UploadSealDialog`, `UserDialogs`, `UserRolesDialog`, `UsersTable`).

### 4.1. Componentes Base y Sistema de Diseño (`src/components/ui/`)

| Componente | Archivo | Props Principales | Vistas Donde se Utiliza |
| :--- | :--- | :--- | :--- |
| `Button` | `src/components/ui/Button.tsx` | `variant` (`primary`, `secondary`, `danger`, `outline`, `ghost`), `size` (`sm`, `md`, `lg`), `loading`, `disabled`, `onClick`, `children` | En todas las vistas del ERP, modales, formularios y barras de herramientas. |
| `Input` | `src/components/ui/Input.tsx` | `label`, `error`, `helperText`, `name`, `type`, `value`, `onChange`, `disabled`, `required` | Formularios de cotización, clientes, usuarios, login y filtros de búsqueda. |
| `Select` | `src/components/ui/Select.tsx` | `label`, `options` (`{value, label}`), `value`, `onChange`, `error`, `placeholder`, `disabled` | Selectores de clientes, sedes, conductores, estados, monedas y tipos de material. |
| `Badge` | `src/components/ui/Badge.tsx` | `variant` (`default`, `success`, `warning`, `danger`, `info`, `neutral`), `children` | Tablas de cotizaciones, órdenes de logística, estados de ciclo, usuarios y certificados. |
| `Card` | `src/components/ui/Card.tsx` | `title`, `description`, `footer`, `className`, `children` | Contenedores de secciones en formularios, tarjetas de dashboard y resúmenes de métricas. |
| `Modal` | `src/components/ui/Modal.tsx` | `isOpen`, `onClose`, `title`, `description`, `children`, `footer`, `size` (`sm`, `md`, `lg`, `xl`) | Diálogos de creación, edición, confirmación de eliminación, solicitud de anulación y roles. |
| `PageHeader` | `src/components/ui/PageHeader.tsx` | `title`, `description`, `actions` (`ReactNode`), `breadcrumbs` | Cabecera superior estándar de cada una de las páginas principales del ERP. |
| `Skeleton` | `src/components/ui/Skeleton.tsx` | `className`, `variant` (`text`, `circular`, `rectangular`) | Marcadores de carga diferida en tablas, dashboards y formularios. |
| `TableState` | `src/components/ui/states/TableState.tsx` | `loading`, `error`, `empty`, `errorMessage`, `emptyMessage`, `children`, `onRetry` | Wrapper consistente para renderizar estados de carga, vacío o error dentro de tablas. |
| `EmptyState` | `src/components/ui/states/EmptyState.tsx` | `title`, `description`, `actionLabel`, `onAction`, `icon` | Mensajes visuales cuando no existen datos en tablas o búsquedas. |
| `ErrorState` | `src/components/ui/states/ErrorState.tsx` | `title`, `message`, `onRetry` | Mensaje amigable con botón de reintento en caso de fallo de conexión de red o API. |
| `LoadingState` | `src/components/ui/states/LoadingState.tsx` | `message` | Spinner y texto de carga centrado para transiciones de página y peticiones diferidas. |
| `ToastProvider` | `src/components/ui/states/ToastProvider.tsx` | `children` | Proveedor global de notificaciones tipo toast montado en el layout raíz (`RootLayout`). |

### 4.2. Layout y Estructura Global (`src/components/`)

| Componente | Archivo | Props Principales | Vistas Donde se Utiliza |
| :--- | :--- | :--- | :--- |
| `Header` | `src/components/Header.tsx` | Sin props (consume `SessionContext`) | `src/app/(erp)/layout.tsx`. Barra superior fija con selector de ámbito activo y menú de usuario. |
| `Sidebar` | `src/components/Sidebar.tsx` | Sin props (consume `SessionContext` y `navigationSections`) | `src/app/(erp)/layout.tsx`. Menú de navegación lateral colapsable y filtrado por RBAC. |
| `BrandLogo` | `src/components/BrandLogo.tsx` | `variant` (`light`, `dark`), `className`, `collapsed` | Utilizado en `Sidebar`, `Header`, pantallas de `login` y pie de página de PDFs. |
| `SolicitudAnulacionButton` | `src/components/SolicitudAnulacionButton.tsx` | `tipoDocumento` (`cotizacion`, `orden`, `certificado`), `documentoId`, `codigoDocumento`, `onSuccess` | Cotizaciones, órdenes logísticas y certificados para iniciar flujo de cancelación. |

### 4.3. Dominio Comercial y Cotizaciones (`src/components/cotizaciones/`)

| Componente | Archivo | Props Principales | Vistas Donde se Utiliza |
| :--- | :--- | :--- | :--- |
| `CotizacionForm` | `src/components/cotizaciones/CotizacionForm.tsx` | `initialData` (opcional), `isEditing`, `onSubmit`, `onCancel` | `src/app/(erp)/comercial/cotizaciones/nueva` y `.../[id]/editar`. |
| `CotizacionClienteSection` | `src/components/cotizaciones/CotizacionClienteSection.tsx` | `draft`, `onClienteChange`, `onSedeChange`, `onContactoChange` | Paso 1 del formulario de cotización: selección y datos de contacto del cliente. |
| `CotizacionConfiguracionSection` | `src/components/cotizaciones/CotizacionConfiguracionSection.tsx` | `draft`, `onMonedaChange`, `onTasaChange`, `onImpuestoChange` | Configuración de moneda (COP/USD), tasa de cambio y tratamiento fiscal. |
| `CotizacionCatalogSearch` | `src/components/cotizaciones/CotizacionCatalogSearch.tsx` | `onSelectProduct`, `selectedIds` | Selector predictivo de productos del catálogo médico/industrial. |
| `CotizacionItemsSection` | `src/components/cotizaciones/CotizacionItemsSection.tsx` | `items`, `onAddItem`, `onUpdateItem`, `onRemoveItem` | Orquestador de la lista de ítems cotizados. |
| `CotizacionItemsTable` | `src/components/cotizaciones/CotizacionItemsTable.tsx` | `items`, `readOnly`, `onUpdateQuantity`, `onUpdatePrice`, `onRemove` | Tabla editable con cantidades, precios unitarios, descuentos y subtotales. |
| `CotizacionManualItemDialog` | `src/components/cotizaciones/CotizacionManualItemDialog.tsx` | `isOpen`, `onClose`, `onAdd` | Modal para ingresar servicios o productos especiales fuera de catálogo. |
| `CotizacionCondicionesSection` | `src/components/cotizaciones/CotizacionCondicionesSection.tsx` | `draft`, `onChange` | Definición de validez de la oferta, forma de pago y observaciones generales. |
| `CotizacionTotalesCard` | `src/components/cotizaciones/CotizacionTotalesCard.tsx` | `totales` (`subtotal`, `descuento`, `iva`, `total`), `moneda` | Panel lateral de resumen financiero con cálculo dinámico en tiempo real. |

### 4.4. Dominio Operativo y Logístico (`src/components/logistica/` y `src/components/calidad/`)

| Componente | Archivo | Props Principales | Vistas Donde se Utiliza |
| :--- | :--- | :--- | :--- |
| `ActaServicioFases` | `src/components/logistica/ActaServicioFases.tsx` | `fases`, `faseActual`, `onAvanzarFase`, `readOnly` | Detalle de orden de servicio y actas en `/logistica`. |
| `MaterialesEditor` | `src/components/logistica/MaterialesEditor.tsx` | `materiales`, `onChange`, `readOnly` | Registro de bultos y cantidades recibidas de material médico/hospitalario. |
| `RegistroEventoOrdenModal` | `src/components/logistica/RegistroEventoOrdenModal.tsx` | `ordenId`, `isOpen`, `onClose`, `onEventSaved` | Registro de hitos (recolección, arribo a planta, pesaje, entrega). |
| `EvaluacionTecnica` | `src/components/calidad/EvaluacionTecnica.tsx` | `cicloId`, `parametros`, `onLiberar`, `onRechazar` | Formulario técnico de aprobación de ciclo en `/calidad/revisar/[ciclo_id]`. |

### 4.5. Renderizado y Estructura Documental PDF (`src/components/pdf/`)

| Componente | Archivo | Props Principales | Vistas Donde se Utiliza |
| :--- | :--- | :--- | :--- |
| `CotizacionPdfRenderer` | `src/components/pdf/CotizacionPdfRenderer.tsx` | `schemaVersion`, `data`, `metadata`, `creatorMode` | **Adaptador único.** Enruta automáticamente a `CotizacionPDF` (v2) o `LegacyCotizacionPDF` (v1) según la versión del documento. Utilizado en `/internal/pdf/cotizacion`. |
| `CertificadoPdfRenderer` | `src/components/pdf/CertificadoPdfRenderer.tsx` | `schemaVersion`, `data` | **Adaptador único.** Enruta automáticamente a `CertificadoPDF` (v2) o `LegacyCertificadoPDF` (v1) según la versión. Utilizado en `/internal/pdf/certificado`. |
| `CotizacionPDF` | `src/components/pdf/CotizacionPDF.tsx` | `data` (`Cotizacion`), `metadata`, `creatorMode` | Estructura formal de cotización comercial v2. |
| `CotizacionPdfCommon` | `src/components/pdf/CotizacionPdfCommon.tsx` | `folio`, `fecha`, `cliente`, `empresa` | Cabecera, logos y datos fiscales del emisor y receptor para documentos PDF. |
| `CotizacionPdfTables` | `src/components/pdf/CotizacionPdfTables.tsx` | `items`, `totales`, `moneda` | Tabla paginada de partidas y desglose monetario en PDF. |
| `CotizacionPdfSignatures` | `src/components/pdf/CotizacionPdfSignatures.tsx` | `firmas`, `sellos` | Bloque inferior con firmas autorizadas, sellos digitales y notas legales. |
| `CertificadoPDF` | `src/components/pdf/CertificadoPDF.tsx` | `data` (`CertificadoEsterilizacion`) | Estructura oficial del certificado de esterilización v2. |
| `LegacyCotizacionPDF` | `src/components/pdf/LegacyCotizacionPDF.tsx` | `data`, `metadata`, `creatorMode` | Renderizador heredado para cotizaciones previas v1. |
| `LegacyCertificadoPDF` | `src/components/pdf/LegacyCertificadoPDF.tsx` | `data` | Renderizador heredado para certificados anteriores v1. |

---

## 5. Gestión de Estado, Contextos y Utilidades

### 5.1. Contextos Globales y Manejo de Sesión (`src/context/session.tsx`)

El archivo `src/context/session.tsx` exporta el proveedor `SessionProvider` y el hook `useSession()`. Este contexto centraliza el ciclo de vida de la sesión del usuario:

- **Estructura del Estado de Sesión:**
  ```typescript
  type Session = {
    user: StoredUser;
    permissions: string[];
    capabilities: { permission: string; scope_ids: number[]; own_scope_ids: number[] }[];
    current_scope: { id: number; name: string; kind: string } | null;
    available_scopes: { id: number; name: string; kind: string }[];
  };
  ```
- **Sincronización con el Backend:** Al montarse o al recibir el foco (`window.onfocus`), ejecuta una petición `api.get<Session>('/auth/me')` enviando el encabezado opcional `x-scope-id` para filtrar capacidades según el ámbito seleccionado por el usuario.
- **Funciones de Autorización:**
  - `can(permission: string): boolean`: Evalúa si el usuario cuenta con el permiso en el ámbito actual o de manera global.
  - `canManageGlobal(permission: string): boolean`: Comprueba si el usuario tiene atribuciones directas sobre un permiso administrativo global.
  - `selectScope(id: number): void`: Conmuta el ámbito operativo del usuario y revalida de inmediato los permisos con el backend.
- **Hook de Sincronización:** `src/hooks/useStoredUser.ts` ofrece lectura reactiva y sincronizada del perfil del usuario almacenado en el navegador.

### 5.2. Cliente HTTP y Manejo de Errores (`src/lib/api/client.ts` y `src/lib/api/errors.ts`)

- **Instancia Centralizada de Axios:** Creada con la URL base proveniente de `NEXT_PUBLIC_API_URL` (por defecto `http://localhost:3002`).
- **Interceptor de Petición:**
  - Verifica la ejecución en navegador.
  - Inyecta el token Bearer (`Authorization: Bearer <token>`) leído desde `localStorage.getItem('access_token')`.
  - Si no existe token y la ruta no es `/login`, aborta la solicitud y redirige automáticamente al usuario al login.
- **Interceptor de Respuesta:**
  - En respuestas `401 Unauthorized`: limpia `access_token` y `user` de `localStorage`, guarda un mensaje pendiente en `sessionStorage` (`PENDING_TOAST_KEY`) y redirige a `/login`.
  - En cualquier otro error de Axios: extrae el mensaje de error normalizado con `getApiErrorMessage(error)` y despacha una notificación toast de tipo error mediante `notifyToast`.
- **Descargas de Archivos Binarios:** Función `downloadPdfFromBackend(endpoint, filename, headers)` que realiza la petición con `responseType: 'blob'`, crea un objeto URL en memoria, genera un enlace de descarga temporal y revoca el objeto URL para prevenir fugas de memoria.

### 5.3. Navegación Estructurada y RBAC (`src/lib/utils/navigation.ts`)

Define la configuración estática de las secciones del menú lateral en el array `navigationSections`:
1. **Principal:** `/` (requiere sesión).
2. **Comercial:** Clientes (`clientes.ver`), Catálogo (`productos.gestionar`), Cotizaciones (`cotizaciones.ver`).
3. **Operación:** Logística (`logistica.ordenes.ver`), Conductores (`logistica.ordenes.ver`), Planta (`planta.ordenes.ver` o `planta.ciclos.ver`), Calidad (`calidad.ciclos.ver` o `certificados.ver`), Protocolos (`planta.protocolos.ver`).
4. **Gestión:** Solicitudes de anulación (`solicitudes_anulacion.ver`), Usuarios (`usuarios.ver`).
5. **Documentos:** Plantillas (`formatos.ver`), Sellos (`sellos.ver`), Tasas fiscales (`tasas_fiscales.gestionar`).
6. **Gerencia:** Métricas (`gerencia.metricas.ver`), Administradores de área (`gerencia.administradores.gestionar`).
7. **Auditoría:** Eventos de auditoría (`auditoria.ver`).
8. **Administración:** Roles y ámbitos (`ambitos.gestionar` o `asignaciones.gestionar`).

Además, provee la función `getHomePath(permissions)` para redirigir al usuario al módulo más relevante según sus permisos tras el inicio de sesión.

---

## 6. Matriz de Consumo de API (Conexión con Backend)

A continuación se detalla la correspondencia entre los endpoints expuestos por el backend de Sterinova y los servicios o vistas del frontend que los consumen:

### 6.1. Flujo de Generación y Descarga de Documentos PDF
El flujo documental entre frontend y backend opera de manera desacoplada:
* La vista operativa en el cliente invoca `downloadPdfFromBackend(endpoint, filename)` (`src/lib/api/client.ts`), realizando una solicitud autenticada con JWT a `GET /cotizaciones/:id/pdf` o `GET /calidad/certificados/:id/pdf`.
* El backend valida la sesión del usuario, genera un snapshot de datos cifrado con un `render_token` (AES-256-GCM) y abre internamente en un navegador headless la URL `/internal/pdf/cotizacion` o `/internal/pdf/certificado`, entregando el token en la cabecera `x-pdf-render-token`.
* La página interna valida criptográficamente el token con `src/lib/utils/pdf-render-token.ts` y adapta el snapshot con `src/lib/utils/pdf-render-data.ts`.
* El renderizado visual se delega en los adaptadores únicos `CotizacionPdfRenderer` y `CertificadoPdfRenderer`, desacoplando la lógica de versiones de esquema (`v1` / `v2`).
* El backend genera el PDF a partir del HTML resultante y lo devuelve al cliente con `responseType: "blob"`. El cliente genera un `blob:` URL transitorio, dispara la descarga nativa y revoca el objeto para prevenir fugas de memoria.
* **Seguridad:** Este `render_token` es simétrico de corta duración, exclusivo para renderizado interno y no comparte el contexto de sesión interactiva del usuario.

### 6.2. Catálogo de Endpoints Consumidos

| Módulo / Dominio | Método | Endpoint Backend | Archivos Fuente Consumidores | Propósito / Acción |
| :--- | :---: | :--- | :--- | :--- |
| **Autenticación** | `POST` | `/auth/login` | `src/app/login/page.tsx` | Autenticar credenciales y obtener JWT. |
| | `GET` | `/auth/me` | `src/context/session.tsx` | Obtener usuario, roles, permisos y ámbitos. |
| | `POST` | `/auth/reset-password` | `src/app/reset-password/page.tsx` | Restablecer contraseña con token. |
| **Clientes** | `GET` | `/clientes` | `ClientesPageClient.tsx`, `CotizacionClienteSection.tsx` | Listar clientes con filtros y paginación. |
| | `POST` | `/clientes` | `src/app/(erp)/comercial/clientes/page.tsx` | Registrar nuevo cliente comercial. |
| | `PUT` | `/clientes/:id` | `src/app/(erp)/comercial/clientes/page.tsx` | Actualizar información fiscal y comercial de cliente. |
| | `DELETE` | `/clientes/:id` | `src/app/(erp)/comercial/clientes/page.tsx` | Eliminar o desactivar cliente. |
| | `POST` | `/clientes/import` | `src/lib/domain/cliente-import.ts` | Importación masiva de clientes desde archivo Excel. |
| | `GET` | `/clientes/:id/sedes` | `CotizacionClienteSection.tsx`, `ClientesPageClient.tsx` | Listar sedes asociadas a un cliente. |
| | `POST` | `/clientes/:id/sedes` | `ClientesPageClient.tsx` | Registrar nueva sede para un cliente. |
| **Productos / Catálogo**| `GET` | `/productos` | `ProductosCatalogoClient.tsx`, `CotizacionCatalogSearch.tsx` | Listar productos y tarifas del catálogo. |
| | `POST` | `/productos` | `src/app/(erp)/comercial/productos/page.tsx` | Crear producto o servicio en catálogo. |
| | `PUT` | `/productos/:id` | `src/app/(erp)/comercial/productos/page.tsx` | Actualizar precio base o datos del producto. |
| | `DELETE` | `/productos/:id` | `src/app/(erp)/comercial/productos/page.tsx` | Desactivar producto del catálogo. |
| **Cotizaciones** | `GET` | `/cotizaciones` | `CotizacionesClient.tsx`, `ComercialPageClient.tsx` | Listado general y métricas de cotizaciones. |
| | `POST` | `/cotizaciones` | `CotizacionForm.tsx` | Crear nueva cotización en estado borrador. |
| | `GET` | `/cotizaciones/:id` | `CotizacionForm.tsx`, `[id]/editar/page.tsx` | Consultar detalle completo de una cotización. |
| | `PUT` | `/cotizaciones/:id` | `CotizacionForm.tsx` | Guardar cambios en cotización en borrador. |
| | `POST` | `/cotizaciones/:id/enviar` | `CotizacionesClient.tsx` | Marcar cotización como enviada al cliente. |
| | `POST` | `/cotizaciones/:id/aprobar` | `CotizacionesClient.tsx` | Aprobación comercial formal de la cotización. |
| | `POST` | `/cotizaciones/:id/rechazar`| `CotizacionesClient.tsx` | Registrar rechazo de la cotización con motivo. |
| | `GET` | `/cotizaciones/:id/pdf` | `CotizacionesClient.tsx`, `src/lib/api/client.ts` | Descargar PDF formal de la cotización. |
| **Logística** | `GET` | `/logistica/ordenes` | `src/app/(erp)/logistica/page.tsx` | Listar órdenes de recolección y entrega. |
| | `POST` | `/logistica/ordenes` | `src/app/(erp)/logistica/page.tsx` | Crear orden de recogida/entrega. |
| | `GET` | `/logistica/ordenes/:id` | `src/app/(erp)/logistica/page.tsx`, `ActaServicioFases.tsx` | Detalle de orden y materiales asociados. |
| | `PUT` | `/logistica/ordenes/:id/fase` | `ActaServicioFases.tsx` | Avanzar fase operativa de la orden. |
| | `POST` | `/logistica/ordenes/:id/eventos` | `RegistroEventoOrdenModal.tsx` | Registrar hito o novedad en la trazabilidad. |
| | `GET` | `/logistica/conductores` | `src/app/(erp)/logistica/conductores/page.tsx` | Listar conductores activos y asignaciones. |
| | `POST` | `/logistica/conductores` | `src/app/(erp)/logistica/conductores/page.tsx` | Registrar nuevo conductor. |
| | `PUT` | `/logistica/conductores/:id` | `src/app/(erp)/logistica/conductores/page.tsx` | Modificar datos o licencia de conductor. |
| **Planta** | `GET` | `/planta/ciclos` | `src/app/(erp)/planta/page.tsx` | Listar ciclos de esterilización y autoclaves. |
| | `POST` | `/planta/ciclos` | `src/app/(erp)/planta/ciclo/nuevo/page.tsx` | Configurar e iniciar nuevo ciclo de autoclave. |
| | `GET` | `/planta/ciclos/:id` | `src/app/(erp)/planta/page.tsx`, `[ciclo_id]/page.tsx`| Ver estado, carga física y lecturas del ciclo. |
| | `PUT` | `/planta/ciclos/:id/completar` | `src/app/(erp)/planta/page.tsx` | Finalizar fase física de esterilización. |
| | `GET` | `/planta/protocolos` | `src/app/(erp)/calidad/protocolos/page.tsx` | Listar curvas y protocolos de esterilización. |
| | `POST` | `/planta/protocolos` | `src/app/(erp)/calidad/protocolos/page.tsx` | Crear o modificar protocolo técnico. |
| **Calidad** | `POST` | `/calidad/ciclos/:id/evaluar` | `EvaluacionTecnica.tsx`, `[ciclo_id]/page.tsx` | Liberar o rechazar ciclo según parámetros. |
| | `GET` | `/calidad/certificados` | `src/app/(erp)/calidad/page.tsx` | Listar certificados de calidad emitidos. |
| | `POST` | `/calidad/certificados` | `[ciclo_id]/page.tsx` | Generar certificado de esterilización. |
| | `GET` | `/calidad/certificados/:id` | `src/app/(erp)/calidad/certificados/[id]/page.tsx` | Consultar detalle de certificado emitido. |
| | `GET` | `/calidad/certificados/:id/pdf` | `src/app/(erp)/calidad/certificados/[id]/page.tsx` | Descargar PDF oficial del certificado. |
| **Solicitudes de Anulación** | `GET` | `/solicitudes-anulacion` | `src/app/(erp)/solicitudes/page.tsx` | Listar solicitudes pendientes, aprobadas o rechazadas. |
| | `POST` | `/solicitudes-anulacion` | `SolicitudAnulacionButton.tsx`, `src/lib/api/solicitud-anulacion.ts` | Solicitar anulación de cotización, orden o certificado. |
| | `POST` | `/solicitudes-anulacion/:id/aprobar` | `src/app/(erp)/solicitudes/page.tsx` | Aprobar anulación del documento y revertir estado. |
| | `POST` | `/solicitudes-anulacion/:id/rechazar` | `src/app/(erp)/solicitudes/page.tsx` | Denegar la solicitud de anulación con justificación. |
| **Usuarios y Roles** | `GET` | `/usuarios` | `UsersTable.tsx`, `src/app/(erp)/usuarios/page.tsx` | Listar usuarios del sistema con sus roles. |
| | `POST` | `/usuarios` | `UserDialogs.tsx` | Crear nuevo usuario administrativo u operativo. |
| | `PUT` | `/usuarios/:id` | `UserDialogs.tsx` | Actualizar nombre, correo o estado de usuario. |
| | `PUT` | `/usuarios/:id/roles` | `UserRolesDialog.tsx` | Asignar roles y ámbitos al usuario. |
| | `POST` | `/usuarios/:id/bloquear` | `UsersTable.tsx` | Bloquear o desbloquear acceso a usuario. |
| | `POST` | `/usuarios/:id/solicitar-reseteo` | `UsersTable.tsx` | Enviar enlace de restablecimiento de contraseña. |
| **Administración y Ámbitos** | `GET` | `/administracion/roles` | `src/app/(erp)/administracion/roles-ambitos/page.tsx` | Obtener catálogo de roles y permisos asignados. |
| | `GET` | `/administracion/ambitos` | `src/app/(erp)/administracion/roles-ambitos/page.tsx` | Listar ámbitos organizacionales y geográficos. |
| | `POST` | `/administracion/asignaciones`| `src/app/(erp)/administracion/roles-ambitos/page.tsx` | Guardar matriz de asignaciones rol-ámbito. |
| **Configuración** | `GET` | `/configuracion/plantillas` | `PlantillasDocumentalesClient.tsx` | Listar plantillas documentales configuradas. |
| | `POST` | `/configuracion/plantillas` | `PlantillasDocumentalesClient.tsx` | Crear plantilla documental nueva. |
| | `GET` | `/configuracion/plantillas/:id/versiones` | `[id]/versiones/page.tsx` | Consultar versiones históricas de plantilla. |
| | `GET` | `/configuracion/sellos` | `SealsTable.tsx`, `UploadSealDialog.tsx` | Listar sellos y firmas digitales configuradas. |
| | `POST` | `/configuracion/sellos` | `UploadSealDialog.tsx` | Subir nuevo sello o firma gráfica (multipart). |
| | `DELETE` | `/configuracion/sellos/:id` | `SealsTable.tsx` | Eliminar sello o firma digital. |
| | `GET` | `/configuracion/tasas-fiscales` | `src/app/(erp)/configuracion/tasas-fiscales/page.tsx` | Listar tasas impositivas e IVA activo. |
| | `PUT` | `/configuracion/tasas-fiscales` | `src/app/(erp)/configuracion/tasas-fiscales/page.tsx` | Actualizar valores porcentuales de impuestos. |
| **Gerencia y Métricas** | `GET` | `/gerencia/metricas` | `src/app/(erp)/gerencia/page.tsx`, `DashboardClient.tsx` | KPIs ejecutivos de producción y tiempos de ciclo. |
| | `GET` | `/gerencia/detalle` | `src/app/(erp)/gerencia/detalle/page.tsx` | Reporte analítico detallado de esterilización. |
| | `GET` | `/gerencia/administradores` | `src/app/(erp)/gerencia/administradores/page.tsx` | Listar administradores de área designados. |
| | `POST` | `/gerencia/administradores` | `src/app/(erp)/gerencia/administradores/page.tsx` | Asignar administrador responsable de área. |
| **Auditoría** | `GET` | `/auditoria` | `src/app/(erp)/auditoria/page.tsx` | Consultar logs de eventos con filtros avanzados. |
