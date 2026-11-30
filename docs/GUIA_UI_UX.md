# UI, accesibilidad y flujos

El ERP organiza su navegación en el layout y Sidebar. Los componentes de interfaz deben reutilizar las variantes y los tokens existentes del proyecto. Cada vista debe comunicar los estados de carga, error, vacío y finalización de una acción.

## Accesibilidad

- Mantén etiquetas asociadas a campos y nombres accesibles en acciones de icono. Usa controles nativos y conserva el foco visible.
- Verifica que el enlace «Saltar al contenido principal» funcione, que la navegación marque el enlace activo y que el foco vuelva al control que abrió el diálogo. Recorre menú y diálogos con teclado y comprueba el cierre con Escape donde corresponda.
- Vincula los errores con sus campos y anuncia cambios importantes de estado. Para las vistas editadas verifica teclado, contraste, tamaño estrecho y, si corresponde, lector de pantalla. Registra navegador, sistema y alcance.
- Las auditorías automáticas históricas cubrieron vistas piloto y estados limitados. Para afirmar conformidad WCAG o accesibilidad de un PDF hace falta una evaluación con ese alcance.

## Flujos críticos

- Cotización: captura, validación, vista previa, emisión y descarga con estados identificables.
- Calidad y Certificados: revisión, errores visibles, confirmación de acciones y consulta o descarga del documento.
- Logística: recepción, entrega y cierre según los permisos devueltos por la API. Verifica las referencias a documentos desde su contexto operativo.

Los comandos y límites de ejecución están en [Desarrollo y calidad](DESARROLLO_Y_CALIDAD.md).
