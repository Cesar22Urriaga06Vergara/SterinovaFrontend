# UI, accesibilidad y flujos

> Consolidado el 23 de noviembre de 2026. Se conserva la ruta de origen y el estado original. Las afirmaciones fechadas deben contrastarse con el código o la decisión vigente.

## Índice

- [Accesibilidad]( #doc-ui-ux-accesibilidad)
- [Design System Sterinova]( #doc-ui-ux-design-system)
- [Flujos críticos de interfaz]( #doc-ui-ux-flujos-criticos)
- [Principios y patrones UI]( #doc-ui-ux-principios-y-patrones)

## Fuentes

<a id="doc-ui-ux-accesibilidad"></a>

**Origen:** docs/ui-ux/accesibilidad.md

## Accesibilidad

> **Estado:** revisión automatizada de las tres vistas piloto completada; no es
> una certificación de conformidad WCAG.
> **Verificado:** 6 de noviembre de 2026.
> **Alcance:** componentes base, Login, Dashboard, Calidad, layout ERP y
> navegación lateral.

### Resultados de la auditoría

Lighthouse en Chrome, escritorio, obtuvo **100/100 en Accesibilidad** en:

| Vista | Ruta | Accesibilidad |
|---|---|---:|
| Login | `/login` | 100 |
| Dashboard | `/` | 100 |
| Calidad | `/calidad` | 100 |

El Dashboard y Calidad se cargaron con una sesión local sintética de rol Admin;
no se usaron credenciales reales. El backend no estaba conectado durante la
auditoría. El Dashboard mostró sus estados vacíos y Calidad mostró el error de
carga de API junto a sus tablas vacías. La nota Lighthouse comprueba reglas
automatizadas sobre la página renderizada: no confirma por sí sola conformidad
WCAG 2.1 AA ni cubre todos los roles, estados, rutas, tamaños de pantalla o
tecnologías de asistencia.

### Criterios y medidas implementadas

| Criterio WCAG 2.1 | Medida |
|---|---|
| 1.3.1 Información y relaciones | Campos base con etiquetas visibles asociadas; navegación y contenido principal con landmarks; enlaces de sección actualizados con `aria-current="page"`. |
| 1.4.3 Contraste mínimo | En las vistas piloto se reemplazaron textos de marca con contraste insuficiente. Texto blanco sobre `primary`: 5.72:1; sobre `secondary`: 6.25:1. `surface-subtle` sobre el fondo gris: 6.89:1. |
| 2.1.1 Teclado | Acciones implementadas con controles HTML nativos; los diálogos existentes manejan `Tab`, `Shift+Tab` y `Escape`; Escape cierra la navegación móvil. El botón Menú precede a los enlaces en el orden del documento para que `Tab` avance hacia ellos al abrir. |
| 2.4.1 Evitar bloques | El layout ERP ofrece el enlace “Saltar al contenido principal”, visible al recibir foco y dirigido a un `<main>` enfocable. |
| 2.4.7 Foco visible | Enlaces, botones, campos y el destino del enlace de salto disponen de estilos `focus-visible`. |
| 4.1.2 Nombre, función y valor | Navegación con nombre accesible; enlaces actuales exponen su estado; controles de icono de cierre tienen nombre. Los atributos ARIA nativos de `Button` permiten pasar `aria-label`. |
| 4.1.3 Mensajes de estado | Login anuncia errores con `role="alert"`; errores de `Input`/`Select` están vinculados mediante `aria-describedby`, marcados como inválidos y anunciados de forma educada; carga y notificaciones usan regiones de estado. |

Las parejas de color citadas cumplen 4.5:1 para texto normal. La medición
automática aprobó contraste en las tres vistas auditadas; no se midieron todos
los estados dinámicos de la aplicación.

### Limitaciones conocidas

- Los PDFs descargados o generados no se han validado para etiquetado,
  estructura de encabezados, orden de lectura, texto alternativo ni formularios.
  No se consideran 100% accesibles.
- Lighthouse no reemplaza pruebas manuales con NVDA, VoiceOver, ampliación,
  alto contraste, dictado ni navegación exclusivamente por teclado.
- La auditoría cubrió únicamente Login, Dashboard y Calidad en escritorio. El
  resto de rutas, estados de carga/error, vistas móviles y todos los diálogos
  requieren revisión adicional.
- La navegación y los diálogos tienen comportamiento de teclado implementado,
  pero el recorrido manual completo debe confirmarse antes de declarar
  conformidad WCAG.

### Prueba manual con teclado

1. Inicia el frontend con `npm run dev` e inicia sesión con una cuenta de prueba.
2. Usa `Tab` y `Shift+Tab` para recorrer controles. Confirma que el foco siempre
   se ve, que el enlace de salto aparece al enfocarlo y que conduce al contenido.
3. En una ventana móvil o viewport estrecho, abre el menú con el teclado y usa
   `Tab` para recorrer sus enlaces y `Escape` para cerrar. Debe devolver el foco
   al botón “Menú”. Cuando está cerrado, los enlaces del panel no deben entrar
   en el orden de tabulación.
4. Abre un diálogo desde una acción disponible. Recorre sus controles con
   `Tab`/`Shift+Tab`, confirma que el foco no sale del diálogo, ciérralo con
   `Escape` y comprueba la devolución del foco al control que lo abrió.
5. Comprueba los campos con error y las acciones que solo muestran iconos.

### Prueba con lectores de pantalla

- **NVDA + Firefox (Windows):** inicia NVDA, abre la aplicación y navega con
  `Tab`/`Shift+Tab`. Usa la navegación por landmarks y la lista de elementos de
  NVDA para verificar encabezados, regiones, enlaces y formularios. Confirma
  que se anuncian los errores del Login y que cada campo conserva su etiqueta.
- **VoiceOver + Safari (macOS):** activa VoiceOver con `Command+F5`; navega por
  controles y landmarks con el cursor de VoiceOver y comprueba etiquetas,
  estados, mensajes y diálogo. Usa el comando de VoiceOver correspondiente a la
  configuración del teclado del equipo.

Registra las combinaciones de navegador, lector de pantalla y sistema operativo
usadas al reportar hallazgos. No marques la aplicación como conforme hasta
completar estas pruebas y revisar el resto de rutas.

<a id="doc-ui-ux-design-system"></a>

**Origen:** docs/ui-ux/design-system.md

## Design System Sterinova

Sistema visual para las vistas App Router de Sterinova. Los componentes están en
`src/components/ui/` y usan los tokens semánticos declarados en
`tailwind.config.ts`. Los nombres de las utilidades de color son estables aunque
se ajuste la paleta de marca.

### Tokens

#### Colores

| Token | Valor base | Uso |
|---|---|---|
| `primary` | `#b83b14` | Acción principal y foco |
| `secondary` | `#0f6b70` | Acción secundaria e información |
| `success` | `#166534` | Éxito y estados aprobados |
| `warning` | `#854d0e` | Pendientes y advertencias |
| `error` | `#b91c1c` | Errores y acciones destructivas |
| `surface` | `#ffffff` | Campos, tarjetas y diálogos |
| `background` | `#f3f4f6` | Fondo neutro |

Las variantes con fondo claro (`success-light`, `warning-light`, `error-light` y
`secondary-light`) tienen colores de texto asociados para badges. Los textos
blancos sobre los colores sólidos de acción alcanzan al menos 4.5:1: primary
5.72:1, secondary 6.25:1 y error 6.47:1. En badges claros, las parejas de texto
y fondo tienen ratios de al menos 7.60:1. Son cálculos de tokens, no sustituyen
la medición de todos los estados renderizados ni una auditoría WCAG completa.

Los colores de marca existentes `sterinova.dark`, `sterinova.orange`,
`sterinova.teal` y `sterinova.light` se conservan para no afectar superficies
aún no migradas.

#### Tipografía y forma

| Clase | Tamaño | Interlineado |
|---|---:|---:|
| `text-h1` | 2.25rem | 2.5rem |
| `text-h2` | 1.875rem | 2.25rem |
| `text-h3` | 1.5rem | 2rem |
| `text-h4` | 1.25rem | 1.75rem |
| `text-h5` | 1.125rem | 1.5rem |
| `text-h6` | 1rem | 1.5rem |
| `text-body` | 0.875rem | 1.5rem |
| `text-caption` | 0.75rem | 1rem |

Radios: `rounded-control` (8px), `rounded-card` (12px) y `rounded-dialog`
(16px). Los campos y botones usan una altura mínima uniforme de 44px o 40px,
respectivamente.

### Componentes

#### `Button`

Props adicionales a `ButtonHTMLAttributes<HTMLButtonElement>`:

- `variant`: `primary` (predeterminado), `secondary`, `danger` o `ghost`.
- `size`: `sm`, `md` (predeterminado) o `lg`.
- `loading`: bloquea el control, muestra un indicador y anuncia estado.
- `loadingLabel`: contenido anunciado mientras carga (predeterminado: contenido
  del botón).

Incluye foco visible, y `disabled`/`aria-busy` asociados a la carga.
También acepta los atributos ARIA nativos de un botón, incluido `aria-label`
para acciones cuyo contenido sea solo un icono.

```tsx
<Button type="submit" loading={saving} loadingLabel="Guardando...">
  Guardar
</Button>
```

#### `Input`

Props adicionales a `InputHTMLAttributes<HTMLInputElement>`:

- `label` (requerido): etiqueta visible asociada al campo.
- `hint`: texto de ayuda.
- `error`: error asociado con `aria-describedby` y `aria-invalid`.
- El texto de error se anuncia con `aria-live="polite"`.
- Admite las props nativas de `input`, como `id`, `name`, `type`, `value`,
  `required`, `disabled` y `onChange`.

```tsx
<Input
  id="email"
  name="email"
  label="Correo electrónico"
  type="email"
  hint="Usaremos este correo para el acceso."
  required
/>
```

#### `Select`

Props adicionales a `SelectHTMLAttributes<HTMLSelectElement>`:

- `label` (requerido), `options` (requerido), `hint`, `error` y `placeholder`.
- `error` se asocia con `aria-describedby`, marca el campo inválido y se anuncia
  con `aria-live="polite"`.
- Cada opción tiene `value`, `label` y `disabled` opcional.
- Admite props nativas de `select`.

```tsx
<Select
  label="Estado"
  name="estado"
  options={[
    { value: "activo", label: "Activo" },
    { value: "inactivo", label: "Inactivo" },
  ]}
  placeholder="Selecciona un estado"
/>
```

#### `Badge`

Props adicionales a `HTMLAttributes<HTMLSpanElement>`:

- `variant`: `success`, `warning`, `error`, `info` o `neutral` (predeterminado).
- El texto visible comunica el estado; no se depende únicamente del color.

```tsx
<Badge variant="success">Emitido</Badge>
```

#### `Modal`

Props: `open`, `title`, `onClose`, `children` y `description` opcional.
Proporciona `role="dialog"`, `aria-modal`, etiqueta/descripción accesibles,
foco inicial, confinamiento de Tab/Shift+Tab, cierre con Escape y clic en el
fondo, bloqueo del scroll de fondo y devolución del foco al elemento previo.

```tsx
<Modal open={open} title="Nuevo cliente" onClose={closeModal}>
  <form>{/* Contenido del diálogo */}</form>
</Modal>
```

### Composición y estados

#### `PageHeader`

Encabezado compartido de las vistas del ERP. Recibe `title`, `description` y
`actions` opcional. Renderiza un único `h1` y agrupa las acciones a la derecha
en pantallas anchas y debajo del título en móvil.

```tsx
<PageHeader
  title="Logística"
  description="Órdenes de servicio y recolección."
  actions={<Button>Generar orden</Button>}
/>
```

#### `Card`

Superficie base para agrupar contenido: `Card`, `CardHeader`, `CardTitle`,
`CardDescription`, `CardContent` y `CardFooter` usan los tokens de superficie,
borde y radio. No sustituye a `Modal` ni a los estados; solo define la
contención visual.

#### `Skeleton` y `TableSkeleton`

Marcadores de carga con `aria-hidden="true"`. El estado debe anunciarse aparte
con `role="status"`, por ejemplo `TableState` con `loading`.

#### Estados de vista

`LoadingState`, `EmptyState`, `ErrorState` y `TableState` comunican espera,
ausencia de datos, fallo recuperable y estados dentro de una tabla. Ubica la
rama de carga antes de la de vacío y ofrece `onRetry` cuando la vista puede
reintentar la carga.

### Vistas piloto

- Login: `Input` para correo/contraseña y `Button` para envío y carga.
- Clientes: `Input` para el formulario, `Button` para acciones y `Modal` para
  creación/edición. El selector oculto de archivos Excel permanece nativo.
- Calidad: `Button` para actualizar/descargar y `Badge` para método, pendientes
  y estado emitido de certificados.

<a id="doc-ui-ux-flujos-criticos"></a>

**Origen:** docs/ui-ux/flujos-criticos.md

## Flujos críticos de interfaz

> **Estado:** vigente como mapa de interfaz y resumen de cobertura E2E.
> **Verificado contra:** rutas, componentes, cliente API y pruebas Playwright el 6 de noviembre de 2026.
> **Alcance:** páginas, transiciones observables y recorridos críticos automatizados con API simulada.
> **No cubre:** aceptación por usuarios ni funcionamiento contra un entorno real.
> **Fuente canónica de:** rutas de los flujos críticos frontend.

Los flujos críticos de login, cotización, estados de Calidad y descarga PDF están cubiertos por pruebas automatizadas E2E de Playwright. Las respuestas API se simulan: esta cobertura no equivale a una prueba de aceptación contra staging ni cubre toda la cadena logística/producción.

| Flujo | Secuencia de páginas/acciones observada | Riesgos y límites |
|---|---|---|
| Login | `/login` envía credenciales a `/auth/login` en la URL configurada por `NEXT_PUBLIC_API_URL`, guarda token/usuario en `localStorage` y entra al ERP. | El vencimiento JWT no se comprueba proactivamente. Backend responde 401 y el interceptor limpia sesión. |
| Cotización a PDF | `/comercial/clientes` → `/comercial/cotizaciones/nueva` → lista/previsualización → emisión → descarga. El formulario ofrece siete tipos de servicio. | La emisión PDF oficial depende de Playwright backend y rutas internas. |
| Logística y Planta | Cotización aprobada → `/logistica` crea orden → `/planta` registra ciclo en `/planta/ciclo/nuevo`. | El detalle de consistencia depende de la API; no se ejecutó el flujo. |
| Calidad y certificado | `/calidad` → `/calidad/revisar/[ciclo_id]` → aprobar con contraseña o rechazar con motivo → lista/detalle y descarga en `/calidad/certificados/[id]`. | Aprobar emite certificado; el UI no sustituye autorización de backend. Los estados de error, reintento y aprobación se verifican con API simulada en las pruebas E2E. |
| Usuarios | `/usuarios` lista; diálogos crean/editar/actualizan contraseña/estado. | Backend restringe a Admin. Gestión de foco de diálogos debe probarse con teclado. |
| Formatos y sellos | `/configuracion/plantillas` mantiene formatos/versiones; `/configuracion/sellos` mantiene recursos gráficos. | Backend restringe a Admin; sello no representa firma digital. |

> **Fuentes canónicas:** rutas frontend en [módulos y rutas], API/permisos en [API backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-api-y-contratos), reglas funcionales de flujos y PDF en [módulos backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-estado-implementado). Esta página sintetiza los recorridos de interfaz.

Fuentes: páginas bajo `src/app/(erp)/`, componentes PDF en `src/components/pdf/` y cliente `src/lib/api.ts`. La lógica de negocio y endpoints se documenta en el [mapa API backend](./ARQUITECTURA_Y_CONTRATOS.md#doc-arquitectura-api-y-contratos).

### Pruebas E2E

Ejecuta `npm run test:e2e` desde la raíz de `frontend_sterinova`. Playwright inicia el servidor local en `http://localhost:3004` y ejecuta Chromium en modo headless. La configuración de pruebas usa API en `http://localhost:3002`, aunque algunas intercepciones en `e2e/` siguen en `3001`. La suite está diseñada para ejecutarse sin backend ni base de datos.

Flujos cubiertos actualmente:

- **Login y cotización:** login exitoso y redirección al dashboard; carga del formulario, comprobación de los siete tipos, guardado de una cotización y toast de éxito.
- **Carga y descarga PDF:** estado de carga del botón mientras la API responde y evento de descarga con nombre de archivo esperado.
- **Calidad:** respuesta 500, presentación de `ErrorState`, reintento exitoso y aprobación de ciclo con contraseña y toast de confirmación.

Las respuestas de API son fixtures controladas: estas pruebas verifican el comportamiento integrado de la interfaz y no sustituyen una validación contra staging.

<a id="doc-ui-ux-principios-y-patrones"></a>

**Origen:** docs/ui-ux/principios-y-patrones.md

## Principios y patrones UI

> **Estado:** guía de contribución UI/UX vigente.
> **Verificado contra:** App Router, componentes UI, tokens, documentación y pruebas frontend el 6 de noviembre de 2026.
> **Alcance:** creación de páginas, uso del sistema visual, estados y accesibilidad.
> **No cubre:** aceptación visual de negocio ni certificación WCAG.
> **Fuente canónica de:** patrones UI/UX del frontend.

### Crear una página del ERP

Las rutas de negocio viven bajo `src/app/(erp)/`; el grupo `(erp)` comparte el layout autenticado y no forma parte de la URL. Añade la página dentro del módulo correspondiente para heredar automáticamente:

1. **`src/app/(erp)/layout.tsx`** — protección de sesión y rol, estructura responsive, región principal y enlace para saltar al contenido.
2. **`src/components/Sidebar.tsx`** — navegación por módulo, visibilidad según rol y ruta activa desde `src/lib/navigation.ts`.
3. **`src/components/Header.tsx`** — identidad de usuario y cierre de sesión.
4. **`src/components/ui/`** — controles reutilizables con variantes y estados accesibles.

Usa una página servidor como entrada y extrae a un Client Component solo la interacción que necesite hooks, eventos del navegador o estado local. Para una ruta nueva, confirma que el rol requerido y el destino estén representados en `src/lib/navigation.ts`; no dupliques navegación o controles de sesión dentro de la página.

Las páginas de entrada de cada área deben mostrar únicamente funciones
implementadas de esa área. No deben incluir selectores para cambiar de área ni
tarjetas de funcionalidades futuras con apariencia de acción disponible; el
dashboard contextual y la navegación resuelven el cambio entre áreas.

#### Estructura recomendada

```tsx
import { EmptyState } from "@/components/ui/states/EmptyState";
import { ErrorState } from "@/components/ui/states/ErrorState";
import { LoadingState } from "@/components/ui/states/LoadingState";

export default function ModulePage() {
  const loading = false;
  const error = "";
  const items: string[] = [];

  if (loading) return <LoadingState label="Cargando registros..." />;
  if (error) return <ErrorState message={error} />;
  if (items.length === 0) {
    return <EmptyState title="Sin registros" message="Aún no hay registros." />;
  }

  return <section className="mx-auto w-full max-w-6xl space-y-6">{/* contenido */}</section>;
}
```

El fragmento ilustra la jerarquía de estados; reemplaza los valores de ejemplo por datos reales y conserva una acción de reintento en errores recuperables.

### Componentes y tokens

- Antes de crear un control nuevo, comprueba si existe en `src/components/ui/` y reutiliza sus props y estados.
- Si el patrón será compartido, implementa el componente en `src/components/ui/`, añade ejemplos y props a [Design System](./GUIA_UI_UX.md#doc-ui-ux-design-system), y úsalo desde una vista piloto.
- Usa los tokens semánticos del Design System para color, tipografía, radios, foco y superficies; no introduzcas valores de marca repetidos en componentes.
- Reutiliza `LoadingState`, `ErrorState`, `EmptyState`, `TableState`, `Card`, `PageHeader` y `ToastProvider` para comunicar contención, espera, fallos recuperables, ausencia de datos y confirmaciones.
- Conserva las etiquetas y términos de negocio del módulo; las alertas deben explicar el problema y la acción disponible.

### Accesibilidad y calidad

- Asocia etiquetas visibles a los campos; usa elementos HTML nativos para acciones, enlaces, formularios y tablas.
- Asegura un nombre accesible para controles de icono, foco visible, jerarquía de encabezados y estados anunciados con `role="status"`/`role="alert"` según corresponda.
- Los diálogos deben usar `Modal` y soportar foco inicial, ciclo de Tab, Escape y restauración del foco. No agregues roles ARIA redundantes a elementos nativos.
- Comprueba teclado y viewport móvil en cada flujo afectado. Usa Lighthouse como verificación automatizada, no como certificación WCAG; registra alcance y limitaciones.
- Ejecuta `npm run test`, `npm run test:e2e` para recorridos críticos y `npm run build`. Consulta [Accesibilidad](./GUIA_UI_UX.md#doc-ui-ux-accesibilidad), [Flujos críticos](./GUIA_UI_UX.md#doc-ui-ux-flujos-criticos) y [Pruebas frontend](./DESARROLLO_Y_CALIDAD.md#doc-calidad-y-pruebas-pruebas-frontend).

La gobernanza general, los commits y el checklist de pull request están en [CONTRIBUTING.md] y [la plantilla de pull request].

